import Ajv, { type AsyncValidateFunction, type ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import { type ParseError, parse, printParseErrorCode, stripComments } from 'jsonc-parser';
import assert, { AssertionError } from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import util from 'node:util';
import { parse as parseYaml } from 'yaml';
import { NO_COLOR } from '../env';
import schema from '../schema.json' with { type: 'json' };

function parseJsonc(contents: string): unknown {
    const errors: ParseError[] = [];

    // The parser collects syntax errors instead of throwing
    parse(contents, errors);

    const [error] = errors;

    if (error) {
        throw new SyntaxError(
            `${printParseErrorCode(error.error)} at offset ${error.offset}`
        );
    }

    // JSON.parse, unlike the parser, keeps a "__proto__" key as plain data
    return JSON.parse(stripComments(contents));
}

async function readDocument(file: string): Promise<unknown> {
    // Removing dot prefix from file extension
    const ext = path.extname(file).slice(1);

    assert.ok(
        /^(?:ya?ml|jsonc?)$/.test(ext),
        `Unsupported file extension: "${ext}"`
    );

    const contents = await fs.readFile(file, 'utf8');

    return ext.startsWith('json')
        ? parseJsonc(contents)
        : parseYaml(contents);
}

function createValidator(): ValidateFunction | AsyncValidateFunction {
    const ajv = new Ajv({
        schemas: [schema],
        strict: true
    });

    addFormats(ajv);

    return ajv.getSchema(schema.$id)!;
}

export async function validate(file: string): Promise<any> {
    const doc = await readDocument(file);
    const validator = createValidator();

    await validator(doc);

    if (validator.errors != null) {
        throw new AssertionError({
            message: `Failed to validate file "${file}" against schema\n`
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
