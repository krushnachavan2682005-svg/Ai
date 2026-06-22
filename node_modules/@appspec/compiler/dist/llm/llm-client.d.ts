export interface StructuredJsonRequest {
    systemPrompt: string;
    userPrompt: string;
    schemaName: string;
}
export interface LlmClient {
    generateStructuredJson(input: StructuredJsonRequest): Promise<unknown>;
}
