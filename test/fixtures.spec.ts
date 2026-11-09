import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, it } from 'node:test';
import { validate } from '../src/index';
import assert from 'node:assert';

const __dirname = import.meta.dirname;
const supportedExts = new Set(['.json', '.jsonc', '.yml', '.yaml']);

async function* getFixtures(dir: string): AsyncGenerator<string> {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        const entryPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            yield *getFixtures(entryPath);
        }
        else if (entry.isFile() && supportedExts.has(path.extname(entry.name))) {
            yield entryPath;
        }
    }
}

describe('Fixtures', () => {
    describe('pass', async () => {
        const dir = path.join(__dirname, 'fixtures', 'positive');

        for await (const fixture of getFixtures(dir)) {
            const relPath = path.relative(dir, fixture).replaceAll('\\', '/');

            it(relPath, async () => {
                await assert.doesNotReject(validate(fixture));
            });
        }
    });

    describe('fail', async () => {
        const dir = path.join(__dirname, 'fixtures', 'negative');

        for await (const fixture of getFixtures(dir)) {
            const relPath = path.relative(dir, fixture).replaceAll('\\', '/');

            it(relPath, async () => {
                await assert.rejects(validate(fixture));
            });
        }
    });
});
