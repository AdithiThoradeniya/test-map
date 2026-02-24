# bun-test-gen

An open-source CLI tool that automatically scans project files and generates comprehensive unit tests using Bun's native test runner.

## Overview

Writing unit tests can be tedious. `bun-test-gen` automates the creation of test files by analyzing your source code's Abstract Syntax Tree (AST). It identifies functions, classes, and exports to generate robust test skeletons that include describe/it blocks, proper imports, and edge case handling.

## Features

- **AST-Powered Analysis**: Understands function parameters, return types, and async nature.
- **Recursive Scanning**: Automatically finds all TypeScript and JavaScript files in your project.
- **Smart Generation**: Infers basic test cases and edge cases based on code patterns.
- **Bun Native**: Designed specifically for Bun's test runner for maximum performance.
- **Configuration-First**: Highly customizable via `bun-test-gen.config.ts`.
- **Watch Mode**: Automatically regenerates tests when files change.

## Installation

```bash
bun add -d bun-test-gen
```

## Quick Start

Generate tests for your `./src` directory:

```bash
bun-test-gen ./src
```

## CLI Options

| Option | Shorthand | Description | Default |
| :--- | :--- | :--- | :--- |
| `--watch` | `-w` | Watch mode - regenerate on file changes | `false` |
| `--coverage` | `-c` | Include coverage thresholds in tests | `false` |
| `--format` | `-f` | Output format (bun, jest, mocha) | `bun` |
| `--mock-pattern`| `-m` | Pattern for auto-mocking | `"node_modules/*"` |
| `--ignore` | `-i` | Files/folders to ignore | - |
| `--threshold` | `-t` | Minimum test coverage percentage | `80` |
| `--dry-run` | | Show what would be generated without writing | `false` |
| `--config` | `-C` | Path to config file | - |
| `--verbose` | `-v` | Verbose output | `false` |

## Configuration

You can customize the behavior by creating a `bun-test-gen.config.ts` file in your root directory.

```typescript
export default {
  include: ['src/**/*.ts', 'src/**/*.tsx'],
  exclude: ['node_modules', 'dist', '**/*.test.ts'],
  testSettings: {
    placement: 'adjacent', // 'adjacent' or 'central'
    mockImports: true,
    generateEdgeCases: true,
    coverageThreshold: 80,
  },
  formatting: {
    useSemicolons: true,
    indentSize: 2,
    quotes: 'single',
  }
};
```

## Supported File Types

- TypeScript (.ts, .tsx)
- JavaScript (.js, .jsx)

## Contributing

Contributions are welcome! Please see the [Contributing Guide](CONTRIBUTING.md) for more details.

## License

MIT
