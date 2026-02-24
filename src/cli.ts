#!/usr/bin/env bun
import { join } from 'path';
import { Command } from 'commander';
import chalk from 'chalk';
import { loadConfig } from './config';
import { scanFiles } from './scanner';
import { analyzeFile } from './analyzer';
import { generateTests } from './generator';

const program = new Command();

program
  .name('bun-test-gen')
  .description('Automatically generate Bun unit tests for your project')
  .version('1.0.0');

program
  .argument('[path]', 'Path to scan for files', './src')
  .option('-w, --watch', 'Watch mode - regenerate on file changes', false)
  .option('-c, --coverage', 'Include coverage thresholds in tests', false)
  .option('-f, --format <type>', 'Output format (bun, jest, mocha)', 'bun')
  .option('-m, --mock-pattern <pattern>', 'Pattern for auto-mocking', 'node_modules/*')
  .option('-i, --ignore <patterns...>', 'Files/folders to ignore')
  .option('-t, --threshold <number>', 'Minimum test coverage percentage', '80')
  .option('--dry-run', 'Show what would be generated without writing', false)
  .option('-C, --config <path>', 'Path to config file')
  .option('-v, --verbose', 'Verbose output', false)
  .action(async (targetPath, options) => {
    console.log(chalk.blue.bold('\n🚀 bun-test-gen starting...\n'));

    const config = await loadConfig(options.config);
    
    // Override config with CLI options
    if (options.ignore) config.exclude.push(...options.ignore);
    if (options.testSettings && options.threshold) config.testSettings.coverageThreshold = parseInt(options.threshold);

    if (options.verbose) {
      console.log(chalk.gray('Configuration loaded:'));
      console.log(chalk.gray(JSON.stringify(config, null, 2)));
      console.log(chalk.gray(`Target path: ${targetPath}\n`));
    }

    console.log(chalk.yellow(`Scanning files...`));
    const files = await scanFiles(targetPath, config);
    console.log(chalk.green(`Found ${files.length} files to process.\n`));

    async function processFile(file: string) {
      if (options.verbose) console.log(chalk.gray(`Analyzing ${file}...`));
      
      try {
        const analysis = analyzeFile(file);
        
        if (options.dryRun) {
          console.log(chalk.cyan(`[Dry Run] Would generate tests for ${file}`));
          return;
        }

        const testFile = generateTests(file, analysis, config);
        if (testFile) {
          console.log(chalk.green(`✓ Generated: ${testFile}`));
        }
      } catch (error) {
        console.error(chalk.red(`✗ Failed to process ${file}:`), error);
      }
    }

    if (options.watch) {
      console.log(chalk.magenta('👀 Watch mode enabled. Waiting for changes...\n'));
      const { watch } = await import('fs');
      watch(targetPath, { recursive: true }, async (eventType, filename) => {
        if (filename && (filename.endsWith('.ts') || filename.endsWith('.js') || filename.endsWith('.tsx') || filename.endsWith('.jsx'))) {
          if (!filename.includes('.test.')) {
            console.log(chalk.yellow(`Change detected: ${filename}`));
            const fullPath = join(targetPath, filename);
            await processFile(fullPath);
          }
        }
      });
      // Keep process alive
      await new Promise(() => {});
    } else {
      for (const file of files) {
        await processFile(file);
      }
      console.log(chalk.blue.bold('\n✨ Done!\n'));
    }
  });

program.parse();
