#!/usr/bin/env node

import { program } from 'commander';
import file from '../package.json' with { type: 'json' };
import { validateAction } from './commands/index';

program
    .command('validate')
    .description('Validate torrc specification file')
    .argument('<src>', 'Path to the torrc specification file')
    .action(validateAction);

program
    .name(file.name)
    .description(file.description)
    .version(file.version)
    .parse(process.argv);
