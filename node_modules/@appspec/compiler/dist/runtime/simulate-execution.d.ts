import type { AppSpec } from "../types/app-spec.types.js";
export interface RuntimeSimulationResult {
    passed: boolean;
    errors: string[];
    warnings: string[];
}
export declare function simulateExecution(appSpec: AppSpec): RuntimeSimulationResult;
