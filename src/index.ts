#!/usr/bin/env bun
import { Command } from "commander";
import { logger } from "./utils/logger";
import { loadConfig } from "./utils/config";
import { scanFiles } from "./mapper/fileScanner";
import { mapGraph } from "./mapper/dependencyGraph";
import { detectPatterns } from "./mapper/patternDetector";
import { writeTestFile } from "./generator/testWriter";
import { analyzeComplexity } from "./analyzer/complexity";

const program = new Command();

program
  .name("testmap")
  .description("Context-Aware Unit Test Generator")
  .version("1.0.0");

program
  .command("generate")
  .description("Generate tests for a specific file or the entire project")
  .argument("[path]", "Path to the file or directory")
  .option("-o, --out-dir <dir>", "Output directory")
  .action(async (path, options) => {
    const config = await loadConfig();
    if (options.outDir) config.outDir = options.outDir;
    
    logger.header("TestMap Generation");
    
    const patterns = await detectPatterns(config);
    const files = path ? [path] : await scanFiles(config);
    
    for (const file of files) {
        logger.info(`Processing ${file}...`);
        const graph = await mapGraph(file, 1);
        const node = graph.get(file);
        
        if (node) {
            await writeTestFile(node, config, patterns.runner);
        }
    }
    
    logger.success("Generation complete!");
  });

program
  .command("map")
  .description("Visualize dependency map for a file")
  .argument("<path>", "Path to the file")
  .action(async (path) => {
    const config = await loadConfig();
    logger.header(`Dependency Map: ${path}`);
    
    const graph = await mapGraph(path, 3);
    
    for (const [filePath, node] of graph.entries()) {
        logger.map(`${filePath}`);
        node.dependencies.forEach(dep => {
            console.log(`  └─ ${dep.path} ${dep.isExternal ? '(external)' : ''}`);
        });
    }
  });

program
  .command("report")
  .description("Generate complexity and coverage report")
  .action(async () => {
    const config = await loadConfig();
    logger.header("Project Report");
    
    const files = await scanFiles(config);
    let totalComplexity = 0;
    
    for (const file of files) {
        const graph = await mapGraph(file, 1);
        const node = graph.get(file);
        if (node) {
            const analysis = analyzeComplexity(node);
            totalComplexity += analysis.complexityScore;
            logger.pair(file, `${analysis.dependencyCount} deps | complexity: ${analysis.complexityScore}`);
        }
    }
    
    logger.pair("Total Files", files.length);
    logger.pair("Avg Complexity", (totalComplexity / files.length).toFixed(2));
  });

program.parse();
