import chalk from 'chalk';

/**
 * Standardized logger for the TestMap CLI.
 * Provides distinct styles for different types of output.
 */
export const logger = {
    info: (msg: string) => console.log(`${chalk.blue('ℹ')} ${msg}`),
    success: (msg: string) => console.log(`${chalk.green('✔')} ${msg}`),
    warn: (msg: string) => console.log(`${chalk.yellow('⚠')} ${msg}`),
    error: (msg: string) => console.error(`${chalk.red('✖')} ${msg}`),
    map: (msg: string) => console.log(`${chalk.magenta('🗺 ')} ${msg}`),
    report: (msg: string) => console.log(`${chalk.cyan('📊')} ${msg}`),
    
    /**
     * Prints a bold header with a separator line.
     */
    header: (msg: string) => {
        console.log(chalk.bold.white(`\n${msg.toUpperCase()}`));
        console.log(chalk.gray('─'.repeat(50)));
    },

    /**
     * Prints a key-value style line for reports.
     */
    pair: (key: string, value: string | number) => {
        console.log(`${chalk.gray(key.padEnd(20))} ${chalk.white(value)}`);
    }
};
