import type { CompilerConfig } from "../config/compiler-config.js";
import { safeJsonParse } from "../utils/json-safety.js";
import type { LlmClient, StructuredJsonRequest } from "./llm-client.js";

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export class OpenAICompatibleClient implements LlmClient {
  constructor(private readonly config: Required<Pick<CompilerConfig, "llmApiKey" | "llmBaseUrl" | "llmModel">> & Pick<CompilerConfig, "llmTemperature">) {}

  async generateStructuredJson(input: StructuredJsonRequest): Promise<unknown> {
    const baseUrl = this.config.llmBaseUrl.replace(/\/$/, "");
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.config.llmApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: this.config.llmModel,
        temperature: this.config.llmTemperature,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: `${input.systemPrompt}\nReturn only JSON for schema ${input.schemaName}.` },
          { role: "user", content: input.userPrompt }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`LLM request failed with ${response.status}`);
    }

    const payload = await response.json() as ChatCompletionResponse;
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("LLM response did not include message content");
    }

    const parsed = safeJsonParse(content);
    if (!parsed.ok) {
      throw new Error(parsed.error ?? "LLM response was not valid JSON");
    }

    return parsed.value;
  }
}
