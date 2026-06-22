import type { AppSpec, ValidationIssue } from "../types/app-spec.types.js";
export type CrossLayerIssue = ValidationIssue;
export interface CrossLayerValidationResult {
    errors: ValidationIssue[];
    warnings: ValidationIssue[];
}
export declare function validateCrossLayerReferences(spec: AppSpec): CrossLayerValidationResult;
