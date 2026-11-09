import Ajv, { type AnySchemaObject } from 'ajv';
import addFormats from 'ajv-formats';
import { parse as parseJsonc } from 'jsonc-parser';
import assert, { AssertionError } from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import util from 'node:util';
import { parse as parseYaml } from 'yaml';
import { NO_COLOR } from '../env';

async function readDocument(file: string): Promise<unknown> {
    // Removing dot prefix from file extension
    const ext = path.extname(file).slice(1);

    assert.ok(
        /^ya?ml|jsonc?$/.test(ext),
        `Unsupported file extension: "${ext}"`
    );

    const contents = await fs.readFile(file, 'utf8');

    return ext.startsWith('.json')
        ? parseJsonc(contents)
        : parseYaml(contents);
}

/**
 * Parses file metadata to determine its schema definition
 * @param file The file path
 * @param doc The parsed file contents
 * @returns The file's schema URI reference, if any
 */
async function schemaReference(
    file: string,
    doc: unknown
): Promise<string | undefined> {
    if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) {
        return;
    }

    const ext = path.extname(file);
    let ref: unknown;

    if (/^\.ya?ml$/.test(ext)) {
        // Schema declaration must be the first line and follow strict spacing requirements
        const header = (await fs.readFile(file, 'utf8')).trimStart().split('\n')[0];

        if (header) {
            ref = /^# yaml-language-server: \$schema=(?<$schema>.+)$/.exec(header)?.groups?.['$schema'];
        }
    }
    else {
        ref = (doc as Record<string, unknown>)['$schema'];
    }

    return typeof ref === 'string' ? ref : undefined;
}

/**
 * Loads a schema by its URI
 * @param uri The schema URI
 * @returns The schema object
 */
async function loadSchema(uri: string): Promise<AnySchemaObject> {
    if (uri.startsWith('file:')) {
        return await readDocument(fileURLToPath(uri)) as Promise<AnySchemaObject>;
    }

    const response = await fetch(uri);

    assert.ok(
        response.ok,
        `Unable to load schema ${uri}: ${response.status} ${response.statusText}`
    );

    return await response.json() as Promise<AnySchemaObject>;
}

export async function validate(file: string): Promise<any> {
    const doc = await readDocument(file);
    const ref = await schemaReference(file, doc);

    assert.ok(ref !== undefined, `Cannot find schema reference in "${file}"`);

    const schemaUri = new URL(ref, pathToFileURL(file)).href;
    const ajv = new Ajv({
        loadSchema,
        strict: true
    });

    addFormats(ajv);

    const validator = ajv.getSchema(schemaUri)
        ?? await ajv.compileAsync(await loadSchema(schemaUri));

    console.log(`Schema: ${JSON.stringify(validator.schema, null, 2)}\n`);
    console.log(`Document: ${JSON.stringify(doc, null, 2)}`);

    await validator(doc);

    if (validator.errors != null) {
        throw new AssertionError({
            message: `Failed to validate file "${file}" against schema file "${ref}"\n`
                + `Showing first error out of ${validator.errors.length} total error(s)\n`
                + util.formatWithOptions({ colors: !NO_COLOR }, '%O', validator.errors[0])
        });
    }

    return doc;
}

export async function validateAction(target: string): Promise<any> {
    try {
        return await validate(target);
    }
    catch (err) {
        process.exitCode = 1;
        console.error(`File "${target}" failed validation: ${err instanceof Error ? err.message : err}`);
    }
}
