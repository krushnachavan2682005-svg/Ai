import type { LlmClient, StructuredJsonRequest } from "./llm-client.js";

export class MockLlmClient implements LlmClient {
  async generateStructuredJson(_input: StructuredJsonRequest): Promise<unknown> {
    return null;
  }
}
