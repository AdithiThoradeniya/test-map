import { type Dependency } from "../mapper/dependencyGraph";

/**
 * Generates mock statements for a list of dependencies.
 */
export function generateMocks(dependencies: Dependency[]): string {
    const internalDeps = dependencies.filter(d => !d.isExternal);
    
    return internalDeps.map(dep => {
        const name = dep.path.split('/').pop()?.split('.').shift() || 'module';
        // Basic vi.mock generator
        return `vi.mock('${dep.path}', () => ({\n  // TODO: Add specific mocks for ${name}\n  default: vi.fn(),\n}));`;
    }).join('\n\n');
}

/**
 * Generates import statements for a list of dependencies.
 */
export function generateImports(dependencies: Dependency[]): string {
    return dependencies.map(dep => {
        const basename = dep.path.split('/').pop()?.split('.').shift() || 'module';
        if (dep.isExternal) {
            return `import ${basename} from '${dep.path}';`;
        }
        return `import { ${basename} } from '${dep.path}';`;
    }).join('\n');
}
