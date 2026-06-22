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
export declare function getCompilerConfig(): CompilerConfig;
export declare function hasUsableLlmConfig(config: CompilerConfig): boolean;
