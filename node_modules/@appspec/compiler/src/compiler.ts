import { repairSpec } from "./repair/repair-engine.js";
import { simulateExecution } from "./runtime/simulate-execution.js";
import { extractIntent } from "./stages/intent-extractor.js";
import { refineSpec } from "./stages/refiner.js";
import { generateSchemaDraft } from "./stages/schema-generator.js";
import { designSystem } from "./stages/system-designer.js";
import type { AppSpec, CompileResult, PipelineTraceItem, RepairHistoryItem, ValidationIssue, ValidationReport } from "./types/app-spec.types.js";
import { appSpecSchema } from "./validator/app-spec.schema.js";
import { validateCrossLayerReferences } from "./validator/cross-layer-validator.js";

function trace(stage: string, summary: string, status: PipelineTraceItem["status"] = "completed"): PipelineTraceItem {
  return { stage, status, summary };
}

function zodErrors(spec: unknown): ValidationIssue[] {
  const parsed = appSpecSchema.safeParse(spec);
  if (parsed.success) {
    return [];
  }
  return parsed.error.issues.map((issue) => ({
    code: "SCHEMA_VALIDATION_FAILED",
    message: issue.message,
    layer: "database",
    path: issue.path.join(".")
  }));
}

function validateSpec(spec: AppSpec): { errors: ValidationIssue[]; warnings: ValidationIssue[]; executable: boolean } {
  const structuralErrors = zodErrors(spec);
  if (structuralErrors.length > 0) {
    return { errors: structuralErrors, warnings: [], executable: false };
  }
  const crossLayer = validateCrossLayerReferences(spec);
  const simulation = simulateExecution(spec);
  return {
    errors: crossLayer.errors,
    warnings: crossLayer.warnings,
    executable: crossLayer.errors.length === 0 && simulation.passed
  };
}

function report(status: ValidationReport["status"], errors: ValidationIssue[], warnings: ValidationIssue[], repairHistory: RepairHistoryItem[], retryCount: number, executable: boolean): ValidationReport {
  return {
    status,
    errors,
    warnings,
    repairedItems: repairHistory.map((item) => item.action),
    retryCount,
    executable
  };
}

export function compileAppSpec(prompt: string): CompileResult {
  const pipelineTrace: PipelineTraceItem[] = [];
  const repairHistory: RepairHistoryItem[] = [];

  const intent = extractIntent(prompt);
  pipelineTrace.push(trace("intent_extraction", `Detected ${intent.appType} app with features: ${intent.features.join(", ") || "none"}.`));

  const design = designSystem(intent);
  pipelineTrace.push(trace("system_design", `Designed ${design.entities.length} entities, ${design.pages.length} pages, ${design.roles.length} roles.`));

  const draft = generateSchemaDraft(design);
  pipelineTrace.push(trace("schema_generation", `Generated AppSpec draft with ${draft.apis.length} APIs.`));

  let appSpec = refineSpec(draft);
  pipelineTrace.push(trace("refinement", "Normalized names, routes, roles, CRUD APIs, and runtime navigation."));

  let validation = validateSpec(appSpec);
  pipelineTrace.push(trace("schema_validation", validation.errors.length === 0 ? "Structural and cross-layer validation passed." : `Validation found ${validation.errors.length} errors.`));

  let retryCount = 0;
  while (validation.errors.length > 0 && retryCount < 3) {
    const repair = repairSpec(appSpec, validation.errors);
    retryCount += 1;
    repairHistory.push(...repair.history);
    pipelineTrace.push(trace("repair", repair.repaired ? `Repair pass ${retryCount} applied ${repair.history.length} targeted fixes.` : `Repair pass ${retryCount} found no applicable fixes.`));

    appSpec = refineSpec(repair.spec);
    validation = validateSpec(appSpec);

    if (!repair.repaired) {
      break;
    }
  }

  const runtime = simulateExecution(appSpec);
  pipelineTrace.push(trace("runtime_simulation", runtime.passed ? "Runtime simulation passed." : `Runtime simulation failed with ${runtime.errors.length} errors.`, runtime.passed ? "completed" : "failed"));

  const errors = [...validation.errors];
  const warnings = [...validation.warnings];
  const executable = errors.length === 0 && runtime.passed;
  const status: ValidationReport["status"] = executable ? (repairHistory.length > 0 ? "REPAIRED" : "PASS") : "FAILED";

  return {
    appSpec,
    validationReport: report(status, errors, warnings, repairHistory, retryCount, executable),
    repairHistory,
    executable,
    pipelineTrace
  };
}
