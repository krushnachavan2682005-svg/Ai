import { edgeCases } from "../datasets/edge-cases.js";
import { productPrompts } from "../datasets/product-prompts.js";
import type { AppType, RepairHistoryItem, ValidationReport } from "../types/app-spec.types.js";
import { compileAppSpec } from "../compiler.js";

export type EvaluationCategory = "all" | "product" | "edge_case";

export interface EvaluationCaseResult {
  id: string;
  category: "product" | "edge_case";
  prompt: string;
  status: ValidationReport["status"];
  executable: boolean;
  retryCount: number;
  latencyMs: number;
  errorCount: number;
  warningCount: number;
  repairCount: number;
  failureTypes: string[];
  appType: AppType;
  pageCount: number;
  entityCount: number;
  repairHistory: RepairHistoryItem[];
}

export interface EvaluationMetrics {
  totalCases: number;
  successCount: number;
  repairedCount: number;
  failedCount: number;
  successRate: number;
  averageRetries: number;
  averageLatencyMs: number;
  failureTypes: Record<string, number>;
  totalRepairs: number;
  executableCount: number;
  results: EvaluationCaseResult[];
}

function selectedCases(category: EvaluationCategory): Array<{ id: string; category: "product" | "edge_case"; prompt: string }> {
  const products = productPrompts.map((prompt, index) => ({ id: `product-${index + 1}`, category: "product" as const, prompt }));
  const edges = edgeCases.map((prompt, index) => ({ id: `edge-${index + 1}`, category: "edge_case" as const, prompt }));

  if (category === "product") {
    return products;
  }
  if (category === "edge_case") {
    return edges;
  }
  return [...products, ...edges];
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function incrementFailureCounts(counts: Record<string, number>, failureTypes: string[]): void {
  for (const failureType of failureTypes) {
    counts[failureType] = (counts[failureType] ?? 0) + 1;
  }
}

export async function runEvaluation(category: EvaluationCategory = "all"): Promise<EvaluationMetrics> {
  const cases = selectedCases(category);
  const failureTypes: Record<string, number> = {};
  const results: EvaluationCaseResult[] = [];

  for (const item of cases) {
    const start = Date.now();
    const compiled = await compileAppSpec(item.prompt);
    const latencyMs = Date.now() - start;
    const caseFailureTypes = [...new Set(compiled.validationReport.errors.map((error) => error.code))];
    incrementFailureCounts(failureTypes, caseFailureTypes);

    results.push({
      id: item.id,
      category: item.category,
      prompt: item.prompt,
      status: compiled.validationReport.status,
      executable: compiled.executable,
      retryCount: compiled.validationReport.retryCount,
      latencyMs,
      errorCount: compiled.validationReport.errors.length,
      warningCount: compiled.validationReport.warnings.length,
      repairCount: compiled.repairHistory.length,
      failureTypes: caseFailureTypes,
      appType: compiled.appSpec.app.appType,
      pageCount: compiled.appSpec.pages.length,
      entityCount: compiled.appSpec.dataModel.length,
      repairHistory: compiled.repairHistory
    });
  }

  const totalCases = results.length;
  const successCount = results.filter((result) => result.executable && (result.status === "PASS" || result.status === "REPAIRED")).length;
  const repairedCount = results.filter((result) => result.status === "REPAIRED").length;
  const failedCount = results.filter((result) => result.status === "FAILED").length;
  const totalRetries = results.reduce((sum, result) => sum + result.retryCount, 0);
  const totalLatency = results.reduce((sum, result) => sum + result.latencyMs, 0);
  const totalRepairs = results.reduce((sum, result) => sum + result.repairCount, 0);
  const executableCount = results.filter((result) => result.executable).length;

  return {
    totalCases,
    successCount,
    repairedCount,
    failedCount,
    successRate: totalCases === 0 ? 0 : round(successCount / totalCases),
    averageRetries: totalCases === 0 ? 0 : round(totalRetries / totalCases),
    averageLatencyMs: totalCases === 0 ? 0 : round(totalLatency / totalCases),
    failureTypes,
    totalRepairs,
    executableCount,
    results
  };
}
