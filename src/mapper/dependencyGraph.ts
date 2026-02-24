import { logger } from "../utils/logger";
import { dirname, join, relative } from "node:path";

export interface Dependency {
    path: string;
    isExternal: boolean;
    specifiers: string[];
}

export interface FileNode {
    path: string;
    dependencies: Dependency[];
}

/**
 * Builds a dependency graph for a given file.
 * Uses Bun.Transpiler to quickly extract imports.
 */
export async function mapDependencies(filePath: string): Promise<FileNode> {
    const file = Bun.file(filePath);
    if (!(await file.exists())) {
        throw new Error(`File not found: ${filePath}`);
    }

    const content = await file.text();
    const transpiler = new Bun.Transpiler({
        loader: filePath.endsWith('.tsx') ? 'tsx' : 'ts',
    });

    // Bun.Transpiler scanImports is very fast
    const imports = transpiler.scanImports(content);
    
    const dependencies: Dependency[] = imports.map(imp => {
        const isExternal = !imp.path.startsWith('.') && !imp.path.startsWith('/');
        return {
            path: imp.path,
            isExternal,
            specifiers: [], // For now we just track paths, could expand to specific names
        };
    });

    return {
        path: filePath,
        dependencies,
    };
}

/**
 * Recursively maps dependencies up to a certain depth.
 */
export async function mapGraph(entryPath: string, depth = 3): Promise<Map<string, FileNode>> {
    const graph = new Map<string, FileNode>();
    const queue: { path: string; currentDepth: number }[] = [{ path: entryPath, currentDepth: 0 }];
    const processed = new Set<string>();

    while (queue.length > 0) {
        const { path, currentDepth } = queue.shift()!;
        if (processed.has(path) || currentDepth > depth) continue;

        processed.add(path);
        try {
            const node = await mapDependencies(path);
            graph.set(path, node);

            for (const dep of node.dependencies) {
                if (!dep.isExternal) {
                    // Resolve relative path
                    const resolvedPath = await resolveLocalPath(path, dep.path);
                    if (resolvedPath) {
                        queue.push({ path: resolvedPath, currentDepth: currentDepth + 1 });
                    }
                }
            }
        } catch (e) {
            logger.warn(`Could not map dependencies for ${path}: ${e}`);
        }
    }

    return graph;
}

/**
 * Helper to resolve local imports to actual file paths.
 */
async function resolveLocalPath(fromFile: string, importPath: string): Promise<string | null> {
    const baseDir = dirname(fromFile);
    const candidateBase = join(baseDir, importPath);
    
    const extensions = ['.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx'];
    
    for (const ext of extensions) {
        const fullPath = candidateBase + ext;
        if (await Bun.file(fullPath).exists()) {
            return fullPath;
        }
    }
    
    return null;
}
