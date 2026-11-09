import type { PathLike } from 'node:fs';
import fs from 'node:fs/promises';
import { validateAction } from './validate';

// TODO Add keys
export const keyConverters = new Map<string, (v: any) => string>([
    ['SafeSocks', (v: number) => `SafeSocks ${v}`],
    ['TestSocks', (v: number) => `TestSocks ${v}`],
]);

export function convert(spec: Record<string, any>): string {
    const out: string[] = [];

    if ('options' in spec) {
        for (const [key, value] of Object.entries(spec['options'])) {
            const converter = keyConverters.get(key);

            if (converter) {
                out.push(converter(value));
            }
        }
    }
    if ('raw' in spec) {
        if ('prepend' in spec['raw']) {
            out.unshift(spec['raw']['prepend']);
        }
        if ('append' in spec['raw']) {
            out.push(spec['raw']['append']);
        }
    }

    return out.join('\n');
}

export async function convertAction(src: PathLike, dest: PathLike): Promise<void> {
    const spec = await validateAction(src);
    
    if (spec === undefined) {
        return;
    }

    const contents = convert(spec);

    return await fs.writeFile(dest.toString(), contents);
}
