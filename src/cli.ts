#!/usr/bin/env node

import { program } from 'commander';
import file from '../package.json' with { type: 'json' };
import { convertAction, validateAction } from './commands/index';

program
    .command('convert')
    .description('Convert specification file to a torrc file')
    .argument('<src>', 'Path to the torrc specification file')
    .argument('<dest>', 'Path to save the torrc file to')
    .action(convertAction);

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
