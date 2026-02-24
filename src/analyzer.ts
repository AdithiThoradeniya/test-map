import { Project, FunctionDeclaration, ClassDeclaration, SyntaxKind, ExportedDeclarations } from 'ts-morph';

export interface AnalysisResult {
  functions: Array<{
    name: string;
    params: Array<{ name: string; type?: string }>;
    returnType?: string;
    isAsync: boolean;
    dependencies: string[];
    complexity: number;
    hasErrorHandling: boolean;
  }>;
  
  classes: Array<{
    name: string;
    methods: Array<any>;
    properties: Array<any>;
    constructorParams: Array<{ name: string; type: string }>;
  }>;
  
  exports: Array<{
    name: string;
    type: 'function' | 'class' | 'variable';
  }>;
}

export function analyzeFile(filePath: string): AnalysisResult {
  const project = new Project();
  const sourceFile = project.addSourceFileAtPath(filePath);
  
  const result: AnalysisResult = {
    functions: [],
    classes: [],
    exports: [],
  };

  const exportedDeclarations = sourceFile.getExportedDeclarations();

  for (const [name, declarations] of exportedDeclarations) {
    for (const declaration of declarations) {
      if (declaration.getKind() === SyntaxKind.FunctionDeclaration) {
        const fn = declaration as FunctionDeclaration;
        result.functions.push({
          name: fn.getName() || 'anonymous',
          params: fn.getParameters().map(p => ({
            name: p.getName(),
            type: p.getType().getText(),
          })),
          returnType: fn.getReturnType().getText(),
          isAsync: fn.isAsync(),
          dependencies: [], // TODO: Trace dependencies
          complexity: calculateComplexity(fn),
          hasErrorHandling: fn.getDescendantsOfKind(SyntaxKind.TryStatement).length > 0,
        });
        result.exports.push({ name, type: 'function' });
      } else if (declaration.getKind() === SyntaxKind.ClassDeclaration) {
        const cls = declaration as ClassDeclaration;
        result.classes.push({
          name: cls.getName() || 'AnonymousClass',
          methods: cls.getMethods().map(m => ({
            name: m.getName(),
            isAsync: m.isAsync(),
          })),
          properties: cls.getProperties().map(p => ({
            name: p.getName(),
          })),
          constructorParams: cls.getConstructors()[0]?.getParameters().map(p => ({
            name: p.getName(),
            type: p.getType().getText(),
          })) || [],
        });
        result.exports.push({ name, type: 'class' });
      }
    }
  }

  return result;
}

function calculateComplexity(node: any): number {
  // Simple complexity measure based on branching
  let score = 1;
  const branchingTokens = [
    SyntaxKind.IfStatement,
    SyntaxKind.ForStatement,
    SyntaxKind.ForInStatement,
    SyntaxKind.ForOfStatement,
    SyntaxKind.WhileStatement,
    SyntaxKind.DoStatement,
    SyntaxKind.CaseClause,
    SyntaxKind.DefaultClause,
    SyntaxKind.ConditionalExpression, // ternary
  ];

  for (const kind of branchingTokens) {
    score += node.getDescendantsOfKind(kind).length;
  }

  return score;
}
