import { Glob } from "bun";
import { logger } from "../utils/logger";
import { type TestMapConfig } from "../utils/config";

/**
 * Scans the project for relevant files based on the configuration.
 */
export async function scanFiles(config: TestMapConfig): Promise<string[]> {
    logger.info("Scanning project for files...");
    
    const includePatterns = config.coverage.include;
    const ignorePatterns = config.ignore;
    
    let allFiles: string[] = [];
    
    for (const pattern of includePatterns) {
        const glob = new Glob(pattern);
        const files = Array.from(glob.scanSync({
            cwd: process.cwd(),
            onlyFiles: true,
        }));
        allFiles = [...allFiles, ...files];
    }
    
    // Filter out ignored files
    const filteredFiles = allFiles.filter(file => {
        return !ignorePatterns.some(ignore => {
            const regex = new RegExp(ignore.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*'));
            return regex.test(file);
        });
    });

    logger.success(`Found ${filteredFiles.length} files to analyze.`);
    return filteredFiles;
}
