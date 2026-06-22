import type { AppType } from "../types/app-spec.types.js";
export interface ExtractedIntent {
    rawPrompt: string;
    appType: AppType;
    entities: string[];
    roles: string[];
    features: string[];
    requiresAuth: boolean;
    requiresBilling: boolean;
    requiresAnalytics: boolean;
    ambiguityLevel: "low" | "medium" | "high";
    assumptions: string[];
}
export declare function extractIntent(rawPrompt: string): ExtractedIntent;
