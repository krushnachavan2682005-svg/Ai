import type { AppType, RepairHistoryItem, ValidationReport } from "../types/app-spec.types.js";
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
export declare function runEvaluation(category?: EvaluationCategory): Promise<EvaluationMetrics>;
