import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import type { PathLike } from 'node:fs';
import fs from 'node:fs/promises';
import schema from '../schema.json' with { type: 'json' };

export async function validate(doc: any): Promise<void> {
    const ajv = new Ajv({
        schemas: [schema],
        strict: true
    });

    addFormats(ajv);

    const validator = ajv.getSchema<any>(schema.$id)!;

    return await validator(doc);
}

export async function validateAction(target: PathLike): Promise<any> {
    const filePath = target.toString();
    const file = JSON.parse(await fs.readFile(filePath, 'utf8'));

    try {
        await validate(file);
    }
    catch (err) {
        process.exitCode = 1;
        console.error(`File "${filePath}" failed validation: ${err instanceof Error ? err.message : err}`);

        return;
    }

    return file;
}
