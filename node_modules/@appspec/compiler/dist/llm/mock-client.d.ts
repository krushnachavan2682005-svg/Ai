import type { LlmClient, StructuredJsonRequest } from "./llm-client.js";
export declare class MockLlmClient implements LlmClient {
    generateStructuredJson(_input: StructuredJsonRequest): Promise<unknown>;
}
