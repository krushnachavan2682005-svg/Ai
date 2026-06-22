import type { AppSpec, RepairHistoryItem, ValidationIssue } from "../types/app-spec.types.js";
export interface RepairResult {
    spec: AppSpec;
    repaired: boolean;
    history: RepairHistoryItem[];
}
export declare function repairSpec(spec: AppSpec, issues: ValidationIssue[]): RepairResult;
