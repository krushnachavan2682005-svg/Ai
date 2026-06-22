import type { AppType } from "../types/app-spec.types.js";
import type { ExtractedIntent } from "./intent-extractor.js";
export interface DesignedEntity {
    name: string;
    fields: string[];
}
export interface DesignedPage {
    id: string;
    title: string;
    route: string;
    entity?: string;
    protected: boolean;
    allowedRoles: string[];
    premium: boolean;
    kind: "dashboard" | "login" | "entity_list" | "analytics" | "billing";
}
export interface DesignedApiResource {
    entity: string;
    operations: Array<"list" | "read" | "create" | "update" | "delete">;
}
export interface SystemDesignDraft {
    appType: AppType;
    appName: string;
    entities: DesignedEntity[];
    pages: DesignedPage[];
    apiResources: DesignedApiResource[];
    roles: string[];
    permissions: Array<{
        role: string;
        resource: string;
        actions: string[];
    }>;
    businessRules: Array<{
        id: string;
        description: string;
        layer: "auth" | "billing" | "analytics" | "workflow";
    }>;
    assumptions: string[];
    requiresAuth: boolean;
    requiresBilling: boolean;
    requiresAnalytics: boolean;
    features: string[];
}
export declare function designSystem(intent: ExtractedIntent): SystemDesignDraft;
