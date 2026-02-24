import { Glob } from "bun";
import { logger } from "../utils/logger";
import { type TestMapConfig } from "../utils/config";

export interface ProjectPatterns {
    runner: 'vitest' | 'jest' | 'mocha';
    style: 'nested' | 'flat';
    naming: string;
}

/**
 * Detects existing patterns in the project by scanning existing test files.
 */
export async function detectPatterns(config: TestMapConfig): Promise<ProjectPatterns> {
    logger.info("Detecting project patterns...");
    
    const testGlob = new Glob("**/*.{test,spec}.{ts,tsx,js,jsx}");
    const testFiles = Array.from(testGlob.scanSync({
        cwd: process.cwd(),
        onlyFiles: true,
        ignore: ["node_modules/**"]
    }));

    if (testFiles.length === 0) {
        logger.info("No existing tests found. Using configuration defaults.");
        return {
            runner: (config.testRunner === 'auto' ? 'vitest' : config.testRunner) as any,
            style: config.patterns.describeBlocks,
            naming: config.patterns.testNaming
        };
    }

    // Examine the first few test files for content patterns
    const sampleSize = Math.min(testFiles.length, 5);
    let vitestCount = 0;
    let jestCount = 0;

    for (let i = 0; i < sampleSize; i++) {
        const content = await Bun.file(testFiles[i]).text();
        if (content.includes('vitest')) vitestCount++;
        if (content.includes('jest')) jestCount++;
    }

    const detectedRunner = vitestCount >= jestCount ? 'vitest' : 'jest';
    logger.success(`Detected testing pattern: ${detectedRunner}`);

    return {
        runner: detectedRunner as any,
        style: config.patterns.describeBlocks,
        naming: config.patterns.testNaming
    };
}
