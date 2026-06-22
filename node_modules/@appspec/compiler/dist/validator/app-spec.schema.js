import { z } from "zod";
export const fieldTypeSchema = z.enum(["text", "number", "boolean", "date", "select"]);
export const dataFieldSchema = z.object({
    name: z.string().min(1),
    type: fieldTypeSchema,
    required: z.boolean(),
    options: z.array(z.string().min(1)).optional()
});
export const dataModelEntitySchema = z.object({
    name: z.string().min(1),
    fields: z.array(dataFieldSchema).min(1)
});
const baseComponentSchema = z.object({
    id: z.string().min(1)
});
export const formComponentSchema = baseComponentSchema.extend({
    type: z.literal("form"),
    entity: z.string().min(1),
    submitActionId: z.string().min(1),
    fields: z.array(z.string().min(1)).default([])
});
export const tableComponentSchema = baseComponentSchema.extend({
    type: z.literal("table"),
    entity: z.string().min(1),
    columns: z.array(z.string().min(1)).min(1)
});
export const textComponentSchema = baseComponentSchema.extend({
    type: z.literal("text"),
    text: z.string().min(1)
});
export const screenComponentSchema = z.discriminatedUnion("type", [
    formComponentSchema,
    tableComponentSchema,
    textComponentSchema
]);
export const pageSchema = z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    route: z.string().startsWith("/"),
    entity: z.string().min(1).optional(),
    protected: z.boolean(),
    allowedRoles: z.array(z.string().min(1)),
    premium: z.boolean(),
    components: z.array(screenComponentSchema)
});
export const actionSchema = z.object({
    id: z.string().min(1),
    type: z.enum(["create", "update", "delete", "navigate"]),
    entity: z.string().min(1).optional(),
    targetRoute: z.string().startsWith("/").optional()
});
export const apiResourceSchema = z.object({
    id: z.string().min(1),
    method: z.enum(["GET", "POST", "PUT", "DELETE"]),
    path: z.string().startsWith("/"),
    entity: z.string().min(1),
    operation: z.enum(["list", "read", "create", "update", "delete"]),
    requestFields: z.array(z.string().min(1)),
    responseFields: z.array(z.string().min(1)),
    protected: z.boolean(),
    roles: z.array(z.string().min(1))
});
export const roleSchema = z.object({
    name: z.string().min(1),
    description: z.string().min(1)
});
export const permissionSchema = z.object({
    role: z.string().min(1),
    resource: z.string().min(1),
    actions: z.array(z.string().min(1)).min(1)
});
export const businessRuleSchema = z.object({
    id: z.string().min(1),
    description: z.string().min(1),
    layer: z.enum(["auth", "billing", "analytics", "workflow"])
});
export const billingSchema = z.object({
    enabled: z.boolean(),
    provider: z.literal("mock"),
    plans: z.array(z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        features: z.array(z.string().min(1))
    })).min(1)
});
export const runtimeSchema = z.object({
    entryRoute: z.string().startsWith("/"),
    navigation: z.array(z.object({
        label: z.string().min(1),
        route: z.string().startsWith("/"),
        protected: z.boolean(),
        premium: z.boolean()
    }))
});
export const appSpecSchema = z.object({
    version: z.literal("0.1.0"),
    app: z.object({
        name: z.string().min(1),
        description: z.string().min(1),
        appType: z.enum(["crm", "inventory", "lms", "ecommerce", "clinic", "support", "expense", "project", "event", "job_portal", "generic"])
    }),
    assumptions: z.array(z.string()),
    dataModel: z.array(dataModelEntitySchema),
    pages: z.array(pageSchema),
    screens: z.array(pageSchema),
    apis: z.array(apiResourceSchema),
    auth: z.object({
        required: z.boolean(),
        roles: z.array(roleSchema)
    }),
    permissions: z.array(permissionSchema),
    businessRules: z.array(businessRuleSchema),
    billing: billingSchema.optional(),
    runtime: runtimeSchema,
    actions: z.array(actionSchema)
});
