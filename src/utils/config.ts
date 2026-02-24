import { join } from 'node:path';

/**
 * TestMap configuration interface.
 * Defines the structure of .testmap.json.
 */
export interface TestMapConfig {
    framework: 'react' | 'vue' | 'svelte' | 'auto';
    testRunner: 'vitest' | 'jest' | 'mocha' | 'auto';
    outDir: string;
    patterns: {
        mocking: 'manual' | 'auto';
        describeBlocks: 'nested' | 'flat';
        testNaming: string;
    };
    ignore: string[];
    templates: Record<string, string>;
    coverage: {
        threshold: number;
        include: string[];
    };
}

/**
 * Baseline defaults if no config is found.
 */
const DEFAULT_CONFIG: TestMapConfig = {
    framework: 'auto',
    testRunner: 'auto',
    outDir: '__tests__',
    patterns: {
        mocking: 'manual',
        describeBlocks: 'nested',
        testNaming: 'should + description',
    },
    ignore: ['**/*.d.ts', '**/dist/**', '**/node_modules/**'],
    templates: {},
    coverage: {
        threshold: 80,
        include: ['src/**/*.tsx', 'src/**/*.ts'],
    },
};

/**
 * Loads the TestMap configuration using Bun APIs.
 * Searches for .testmap.json in the specified or current directory.
 */
export async function loadConfig(cwd: string = process.cwd()): Promise<TestMapConfig> {
    const configPath = join(cwd, '.testmap.json');
    const configFile = Bun.file(configPath);

    if (await configFile.exists()) {
        try {
            const userConfig = await configFile.json();
            return {
                ...DEFAULT_CONFIG,
                ...userConfig,
                patterns: { ...DEFAULT_CONFIG.patterns, ...userConfig.patterns },
                coverage: { ...DEFAULT_CONFIG.coverage, ...userConfig.coverage },
            };
        } catch (e) {
            console.error(`Failed to parse .testmap.json: ${e}`);
            return DEFAULT_CONFIG;
        }
    }

    return DEFAULT_CONFIG;
}
