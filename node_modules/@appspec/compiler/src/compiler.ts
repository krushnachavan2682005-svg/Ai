import { z } from "zod";

import { getCompilerConfig, hasUsableLlmConfig } from "./config/compiler-config.js";
import { OpenAICompatibleClient } from "./llm/openai-compatible-client.js";
import { repairSpec } from "./repair/repair-engine.js";
import { simulateExecution } from "./runtime/simulate-execution.js";
import { extractIntent, type ExtractedIntent } from "./stages/intent-extractor.js";
import { refineSpec } from "./stages/refiner.js";
import { generateSchemaDraft } from "./stages/schema-generator.js";
import { designSystem } from "./stages/system-designer.js";
import type { AppSpec, CompileResult, PipelineTraceItem, RepairHistoryItem, ValidationIssue, ValidationReport } from "./types/app-spec.types.js";
import { validateUnknownWithZod } from "./utils/json-safety.js";
import { appSpecSchema } from "./validator/app-spec.schema.js";
import { validateCrossLayerReferences } from "./validator/cross-layer-validator.js";

const intentSchema = z.object({
  appType: z.enum(["crm", "inventory", "lms", "ecommerce", "clinic", "support", "expense", "project", "event", "job_portal", "generic"]),
  entities: z.array(z.string().min(1)),
  roles: z.array(z.string().min(1)),
  features: z.array(z.string().min(1)),
  requiresAuth: z.boolean(),
  requiresBilling: z.boolean(),
  requiresAnalytics: z.boolean(),
  ambiguityLevel: z.enum(["low", "medium", "high"]),
  assumptions: z.array(z.string().min(1))
});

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

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort();
}

function normalizeIntent(rawPrompt: string, value: unknown): { ok: true; intent: ExtractedIntent } | { ok: false; error: string } {
  const parsed = validateUnknownWithZod(intentSchema, value);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }

  return {
    ok: true,
    intent: {
      rawPrompt,
      appType: parsed.value.appType,
      entities: uniqueSorted(parsed.value.entities.length > 0 ? parsed.value.entities : ["records"]),
      roles: uniqueSorted(parsed.value.roles.length > 0 ? parsed.value.roles : ["user"]),
      features: uniqueSorted(parsed.value.features),
      requiresAuth: parsed.value.requiresAuth,
      requiresBilling: parsed.value.requiresBilling,
      requiresAnalytics: parsed.value.requiresAnalytics,
      ambiguityLevel: parsed.value.ambiguityLevel,
      assumptions: [
        ...parsed.value.assumptions,
        "Intent was proposed by an LLM and normalized before deterministic design generation."
      ]
    }
  };
}

async function extractIntentForMode(prompt: string, pipelineTrace: PipelineTraceItem[]): Promise<ExtractedIntent> {
  const config = getCompilerConfig();
  pipelineTrace.push(trace("llm_mode", `Mode: ${config.llmMode}; provider: ${config.llmProvider}.`));

  if (config.llmMode !== "llm") {
    const intent = extractIntent(prompt);
    pipelineTrace.push(trace("intent_extraction", `Detected ${intent.appType} app with deterministic parser.`));
    return intent;
  }

  if (!hasUsableLlmConfig(config)) {
    const intent = extractIntent(prompt);
    pipelineTrace.push(trace("llm_intent_extraction", "LLM mode requested, but API key, base URL, or model is missing; used deterministic intent extractor instead.", "fallback"));
    return intent;
  }

  try {
    const llmApiKey = config.llmApiKey;
    const llmBaseUrl = config.llmBaseUrl;
    const llmModel = config.llmModel;
    if (!llmApiKey || !llmBaseUrl || !llmModel) {
      throw new Error("LLM config became unavailable after validation");
    }

    const client = new OpenAICompatibleClient({
      llmApiKey,
      llmBaseUrl,
      llmModel,
      llmTemperature: config.llmTemperature
    });
    const output = await client.generateStructuredJson({
      schemaName: "ExtractedIntent",
      systemPrompt: [
        "You extract product intent for an AppSpec compiler.",
        "Return JSON only. Do not generate code.",
        "Use lower_snake_case entity and feature names.",
        "Allowed appType values: crm, inventory, lms, ecommerce, clinic, support, expense, project, event, job_portal, generic.",
        "Include entities, roles, features, requiresAuth, requiresBilling, requiresAnalytics, ambiguityLevel, assumptions."
      ].join(" "),
      userPrompt: prompt
    });
    const normalized = normalizeIntent(prompt, output);
    if (!normalized.ok) {
      const intent = extractIntent(prompt);
      pipelineTrace.push(trace("llm_intent_extraction", `LLM intent failed validation (${normalized.error}); used deterministic intent extractor instead.`, "fallback"));
      return intent;
    }
    pipelineTrace.push(trace("llm_intent_extraction", `LLM intent accepted for ${normalized.intent.appType} with ${normalized.intent.entities.length} entities.`));
    return normalized.intent;
  } catch (error) {
    const intent = extractIntent(prompt);
    const message = error instanceof Error ? error.message : "unknown LLM error";
    pipelineTrace.push(trace("llm_intent_extraction", `LLM intent extraction failed (${message}); used deterministic intent extractor instead.`, "fallback"));
    return intent;
  }
}

export async function compileAppSpec(prompt: string): Promise<CompileResult> {
  const pipelineTrace: PipelineTraceItem[] = [];
  const repairHistory: RepairHistoryItem[] = [];

  const intent = await extractIntentForMode(prompt, pipelineTrace);

  const design = designSystem(intent);
  pipelineTrace.push(trace("system_design", `Designed ${design.entities.length} entities, ${design.pages.length} pages, ${design.roles.length} roles.`));

  const draft = generateSchemaDraft(design);
  pipelineTrace.push(trace("schema_generation", `Generated deterministic AppSpec draft with ${draft.apis.length} APIs. LLM schema generation is intentionally disabled for reliability.`));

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


