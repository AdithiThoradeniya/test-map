import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname, basename, relative } from 'path';
import Handlebars from 'handlebars';
import { AnalysisResult } from './analyzer';
import { TestGenConfig } from './config';

export function generateTests(
  filePath: string, 
  analysis: AnalysisResult, 
  config: TestGenConfig
) {
  const templatePath = config.templates?.testFile 
    ? join(process.cwd(), config.templates.testFile)
    : join(process.cwd(), 'templates', 'test.test.hbs');

  const templateSource = readFileSync(templatePath, 'utf8');
  const template = Handlebars.compile(templateSource);

  const fileName = basename(filePath, '.ts').replace('.js', '').replace('.tsx', '').replace('.jsx', '');
  
  const context = {
    fileName,
    functions: analysis.functions,
    classes: analysis.classes,
    exports: analysis.exports,
    testSettings: config.testSettings,
  };

  const testCode = template(context);

  let testFilePath: string;
  if (config.testSettings.placement === 'adjacent') {
    testFilePath = filePath.replace(/\.(ts|js|tsx|jsx)$/, '.test.$1');
  } else {
    const centralDir = config.testSettings.centralDir || '__tests__';
    const relPath = relative(process.cwd(), dirname(filePath));
    const targetDir = join(process.cwd(), centralDir, relPath);
    if (!existsSync(targetDir)) {
      mkdirSync(targetDir, { recursive: true });
    }
    testFilePath = join(targetDir, `${fileName}.test.ts`);
  }

  if (existsSync(testFilePath)) {
    console.log(`Skipping existing test file: ${testFilePath}`);
    return;
  }

  writeFileSync(testFilePath, testCode);
  return testFilePath;
}
