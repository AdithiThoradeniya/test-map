import { existsSync } from 'fs';
import { join } from 'path';

export interface TestGenConfig {
  include: string[];
  exclude: string[];
  testSettings: {
    placement: 'adjacent' | 'central';
    mockImports: boolean;
    generateEdgeCases: boolean;
    coverageThreshold: number;
    centralDir?: string;
  };
  templates?: {
    testFile?: string;
    mockFile?: string;
  };
  formatting: {
    useSemicolons: boolean;
    indentSize: number;
    quotes: 'single' | 'double';
  };
  ai?: {
    provider: 'openai' | 'none';
    apiKey?: string;
    generateAssertions: boolean;
  };
}

export const DEFAULT_CONFIG: TestGenConfig = {
  include: ['src/**/*.ts', 'src/**/*.js', 'src/**/*.tsx', 'src/**/*.jsx'],
  exclude: ['node_modules', 'dist', 'build', '**/*.test.ts', '**/*.test.js', '**/*.test.tsx', '**/*.test.jsx'],
  testSettings: {
    placement: 'adjacent',
    mockImports: true,
    generateEdgeCases: true,
    coverageThreshold: 80,
  },
  formatting: {
    useSemicolons: true,
    indentSize: 2,
    quotes: 'single',
  },
  ai: {
    provider: 'none',
    generateAssertions: false,
  },
};

export async function loadConfig(configPath?: string): Promise<TestGenConfig> {
  const root = process.cwd();
  const searchPaths = configPath 
    ? [configPath] 
    : [
        join(root, 'bun-test-gen.config.ts'),
        join(root, 'bun-test-gen.config.js')
      ];

  for (const path of searchPaths) {
    if (existsSync(path)) {
      try {
        const userConfig = await import(path);
        return {
          ...DEFAULT_CONFIG,
          ...userConfig.default,
          testSettings: { ...DEFAULT_CONFIG.testSettings, ...userConfig.default?.testSettings },
          formatting: { ...DEFAULT_CONFIG.formatting, ...userConfig.default?.formatting },
          ai: { ...DEFAULT_CONFIG.ai, ...userConfig.default?.ai },
        };
      } catch (error) {
        console.error(`Error loading config at ${path}:`, error);
      }
    }
  }

  return DEFAULT_CONFIG;
}
