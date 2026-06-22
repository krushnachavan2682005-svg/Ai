import type { z } from "zod";
export interface JsonParseResult {
    ok: boolean;
    value?: unknown;
    error?: string;
}
export declare function extractJsonFromText(text: string): string;
export declare function safeJsonParse(input: string): JsonParseResult;
export declare function validateUnknownWithZod<T>(schema: z.ZodType<T>, value: unknown): {
    ok: true;
    value: T;
} | {
    ok: false;
    error: string;
};
