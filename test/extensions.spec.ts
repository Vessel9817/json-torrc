import assert from 'node:assert';
import { describe, it } from 'node:test';
import { validate } from '../src/index';

describe('Extensions', () => {
    describe('fail', () => {
        // A supported extension as a prefix, then as a suffix
        for (const file of ['spec.yamlx', 'spec.geojson']) {
            it(file, async () => {
                await assert.rejects(
                    validate(file),
                    /Unsupported file extension/
                );
            });
        }
    });
});
