import { type FileNode } from "../mapper/dependencyGraph";

export interface AnalysisReport {
    complexityScore: number;
    dependencyCount: number;
    recommendedTestCases: number;
}

/**
 * Analyzes a file node to calculate complexity and recommendations.
 */
export function analyzeComplexity(node: FileNode): AnalysisReport {
    const dependencyCount = node.dependencies.length;
    
    // Simple complexity score: 1 point per direct dependency
    // Could be more advanced by looking at AST (branches, hooks, etc.)
    const complexityScore = dependencyCount * 2;
    
    const recommendedTestCases = Math.max(3, Math.ceil(complexityScore / 4));

    return {
        complexityScore,
        dependencyCount,
        recommendedTestCases
    };
}

/**
 * Estimates overall project coverage based on generated tests.
 */
export function estimateCoverage(totalFiles: number, generatedTests: number): number {
    if (totalFiles === 0) return 0;
    return Math.round((generatedTests / totalFiles) * 100);
}
