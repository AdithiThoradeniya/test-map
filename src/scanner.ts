import { glob } from 'glob';
import { TestGenConfig } from './config';

export async function scanFiles(path: string, config: TestGenConfig): Promise<string[]> {
  const patterns = config.include;
  const ignore = config.exclude;

  // If path is a single file, just return it (if it matches include patterns or is directly asked)
  // For now, let's assume if it's a file, we process it.
  
  const files = await glob(patterns, {
    cwd: process.cwd(),
    ignore: ignore,
    nodir: true,
    absolute: true,
  });

  return files;
}
