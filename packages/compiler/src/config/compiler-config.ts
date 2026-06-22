export type LlmMode = "mock" | "llm";
export type LlmProvider = "openai_compatible";

export interface CompilerConfig {
  llmMode: LlmMode;
  llmProvider: LlmProvider;
  llmApiKey?: string;
  llmBaseUrl?: string;
  llmModel?: string;
  llmTemperature: number;
}

function envValue(name: string): string | undefined {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const value = env?.[name]?.trim();
  return value ? value : undefined;
}

function mode(value: string | undefined): LlmMode {
  return value === "llm" ? "llm" : "mock";
}

function temperature(value: string | undefined): number {
  if (!value) {
    return 0.1;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0.1;
}

export function getCompilerConfig(): CompilerConfig {
  return {
    llmMode: mode(envValue("LLM_MODE")),
    llmProvider: "openai_compatible",
    llmApiKey: envValue("LLM_API_KEY"),
    llmBaseUrl: envValue("LLM_BASE_URL"),
    llmModel: envValue("LLM_MODEL"),
    llmTemperature: temperature(envValue("LLM_TEMPERATURE"))
  };
}

export function hasUsableLlmConfig(config: CompilerConfig): boolean {
  return Boolean(config.llmApiKey && config.llmBaseUrl && config.llmModel);
}
