import type { CompilerConfig } from "../config/compiler-config.js";
import type { LlmClient, StructuredJsonRequest } from "./llm-client.js";
export declare class OpenAICompatibleClient implements LlmClient {
    private readonly config;
    constructor(config: Required<Pick<CompilerConfig, "llmApiKey" | "llmBaseUrl" | "llmModel">> & Pick<CompilerConfig, "llmTemperature">);
    generateStructuredJson(input: StructuredJsonRequest): Promise<unknown>;
}
