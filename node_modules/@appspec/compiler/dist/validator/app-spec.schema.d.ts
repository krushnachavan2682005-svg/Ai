import { z } from "zod";
export declare const fieldTypeSchema: z.ZodEnum<["text", "number", "boolean", "date", "select"]>;
export declare const dataFieldSchema: z.ZodObject<{
    name: z.ZodString;
    type: z.ZodEnum<["text", "number", "boolean", "date", "select"]>;
    required: z.ZodBoolean;
    options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name: string;
    type: "number" | "boolean" | "text" | "date" | "select";
    required: boolean;
    options?: string[] | undefined;
}, {
    name: string;
    type: "number" | "boolean" | "text" | "date" | "select";
    required: boolean;
    options?: string[] | undefined;
}>;
export declare const dataModelEntitySchema: z.ZodObject<{
    name: z.ZodString;
    fields: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodEnum<["text", "number", "boolean", "date", "select"]>;
        required: z.ZodBoolean;
        options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        type: "number" | "boolean" | "text" | "date" | "select";
        required: boolean;
        options?: string[] | undefined;
    }, {
        name: string;
        type: "number" | "boolean" | "text" | "date" | "select";
        required: boolean;
        options?: string[] | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    name: string;
    fields: {
        name: string;
        type: "number" | "boolean" | "text" | "date" | "select";
        required: boolean;
        options?: string[] | undefined;
    }[];
}, {
    name: string;
    fields: {
        name: string;
        type: "number" | "boolean" | "text" | "date" | "select";
        required: boolean;
        options?: string[] | undefined;
    }[];
}>;
export declare const formComponentSchema: z.ZodObject<{
    id: z.ZodString;
} & {
    type: z.ZodLiteral<"form">;
    entity: z.ZodString;
    submitActionId: z.ZodString;
    fields: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    id: string;
    entity: string;
    submitActionId: string;
    fields: string[];
    type: "form";
}, {
    id: string;
    entity: string;
    submitActionId: string;
    type: "form";
    fields?: string[] | undefined;
}>;
export declare const tableComponentSchema: z.ZodObject<{
    id: z.ZodString;
} & {
    type: z.ZodLiteral<"table">;
    entity: z.ZodString;
    columns: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    entity: string;
    columns: string[];
    type: "table";
}, {
    id: string;
    entity: string;
    columns: string[];
    type: "table";
}>;
export declare const textComponentSchema: z.ZodObject<{
    id: z.ZodString;
} & {
    type: z.ZodLiteral<"text">;
    text: z.ZodString;
}, "strip", z.ZodTypeAny, {
    text: string;
    id: string;
    type: "text";
}, {
    text: string;
    id: string;
    type: "text";
}>;
export declare const screenComponentSchema: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    id: z.ZodString;
} & {
    type: z.ZodLiteral<"form">;
    entity: z.ZodString;
    submitActionId: z.ZodString;
    fields: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    id: string;
    entity: string;
    submitActionId: string;
    fields: string[];
    type: "form";
}, {
    id: string;
    entity: string;
    submitActionId: string;
    type: "form";
    fields?: string[] | undefined;
}>, z.ZodObject<{
    id: z.ZodString;
} & {
    type: z.ZodLiteral<"table">;
    entity: z.ZodString;
    columns: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    entity: string;
    columns: string[];
    type: "table";
}, {
    id: string;
    entity: string;
    columns: string[];
    type: "table";
}>, z.ZodObject<{
    id: z.ZodString;
} & {
    type: z.ZodLiteral<"text">;
    text: z.ZodString;
}, "strip", z.ZodTypeAny, {
    text: string;
    id: string;
    type: "text";
}, {
    text: string;
    id: string;
    type: "text";
}>]>;
export declare const pageSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    route: z.ZodString;
    entity: z.ZodOptional<z.ZodString>;
    protected: z.ZodBoolean;
    allowedRoles: z.ZodArray<z.ZodString, "many">;
    premium: z.ZodBoolean;
    components: z.ZodArray<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
        id: z.ZodString;
    } & {
        type: z.ZodLiteral<"form">;
        entity: z.ZodString;
        submitActionId: z.ZodString;
        fields: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        entity: string;
        submitActionId: string;
        fields: string[];
        type: "form";
    }, {
        id: string;
        entity: string;
        submitActionId: string;
        type: "form";
        fields?: string[] | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
    } & {
        type: z.ZodLiteral<"table">;
        entity: z.ZodString;
        columns: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        entity: string;
        columns: string[];
        type: "table";
    }, {
        id: string;
        entity: string;
        columns: string[];
        type: "table";
    }>, z.ZodObject<{
        id: z.ZodString;
    } & {
        type: z.ZodLiteral<"text">;
        text: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        text: string;
        id: string;
        type: "text";
    }, {
        text: string;
        id: string;
        type: "text";
    }>]>, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    premium: boolean;
    title: string;
    route: string;
    protected: boolean;
    allowedRoles: string[];
    components: ({
        id: string;
        entity: string;
        submitActionId: string;
        fields: string[];
        type: "form";
    } | {
        id: string;
        entity: string;
        columns: string[];
        type: "table";
    } | {
        text: string;
        id: string;
        type: "text";
    })[];
    entity?: string | undefined;
}, {
    id: string;
    premium: boolean;
    title: string;
    route: string;
    protected: boolean;
    allowedRoles: string[];
    components: ({
        id: string;
        entity: string;
        submitActionId: string;
        type: "form";
        fields?: string[] | undefined;
    } | {
        id: string;
        entity: string;
        columns: string[];
        type: "table";
    } | {
        text: string;
        id: string;
        type: "text";
    })[];
    entity?: string | undefined;
}>;
export declare const actionSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["create", "update", "delete", "navigate"]>;
    entity: z.ZodOptional<z.ZodString>;
    targetRoute: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "create" | "update" | "delete" | "navigate";
    entity?: string | undefined;
    targetRoute?: string | undefined;
}, {
    id: string;
    type: "create" | "update" | "delete" | "navigate";
    entity?: string | undefined;
    targetRoute?: string | undefined;
}>;
export declare const apiResourceSchema: z.ZodObject<{
    id: z.ZodString;
    method: z.ZodEnum<["GET", "POST", "PUT", "DELETE"]>;
    path: z.ZodString;
    entity: z.ZodString;
    operation: z.ZodEnum<["list", "read", "create", "update", "delete"]>;
    requestFields: z.ZodArray<z.ZodString, "many">;
    responseFields: z.ZodArray<z.ZodString, "many">;
    protected: z.ZodBoolean;
    roles: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    method: "POST" | "GET" | "PUT" | "DELETE";
    id: string;
    operation: "list" | "read" | "create" | "update" | "delete";
    entity: string;
    path: string;
    protected: boolean;
    requestFields: string[];
    responseFields: string[];
    roles: string[];
}, {
    method: "POST" | "GET" | "PUT" | "DELETE";
    id: string;
    operation: "list" | "read" | "create" | "update" | "delete";
    entity: string;
    path: string;
    protected: boolean;
    requestFields: string[];
    responseFields: string[];
    roles: string[];
}>;
export declare const roleSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    description: string;
}, {
    name: string;
    description: string;
}>;
export declare const permissionSchema: z.ZodObject<{
    role: z.ZodString;
    resource: z.ZodString;
    actions: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    role: string;
    resource: string;
    actions: string[];
}, {
    role: string;
    resource: string;
    actions: string[];
}>;
export declare const businessRuleSchema: z.ZodObject<{
    id: z.ZodString;
    description: z.ZodString;
    layer: z.ZodEnum<["auth", "billing", "analytics", "workflow"]>;
}, "strip", z.ZodTypeAny, {
    id: string;
    description: string;
    layer: "auth" | "billing" | "analytics" | "workflow";
}, {
    id: string;
    description: string;
    layer: "auth" | "billing" | "analytics" | "workflow";
}>;
export declare const billingSchema: z.ZodObject<{
    enabled: z.ZodBoolean;
    provider: z.ZodLiteral<"mock">;
    plans: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        features: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        name: string;
        features: string[];
    }, {
        id: string;
        name: string;
        features: string[];
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    enabled: boolean;
    provider: "mock";
    plans: {
        id: string;
        name: string;
        features: string[];
    }[];
}, {
    enabled: boolean;
    provider: "mock";
    plans: {
        id: string;
        name: string;
        features: string[];
    }[];
}>;
export declare const runtimeSchema: z.ZodObject<{
    entryRoute: z.ZodString;
    navigation: z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        route: z.ZodString;
        protected: z.ZodBoolean;
        premium: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        premium: boolean;
        route: string;
        protected: boolean;
        label: string;
    }, {
        premium: boolean;
        route: string;
        protected: boolean;
        label: string;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    entryRoute: string;
    navigation: {
        premium: boolean;
        route: string;
        protected: boolean;
        label: string;
    }[];
}, {
    entryRoute: string;
    navigation: {
        premium: boolean;
        route: string;
        protected: boolean;
        label: string;
    }[];
}>;
export declare const appSpecSchema: z.ZodObject<{
    version: z.ZodLiteral<"0.1.0">;
    app: z.ZodObject<{
        name: z.ZodString;
        description: z.ZodString;
        appType: z.ZodEnum<["crm", "inventory", "lms", "ecommerce", "clinic", "support", "expense", "project", "event", "job_portal", "generic"]>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        description: string;
        appType: "crm" | "inventory" | "lms" | "ecommerce" | "clinic" | "support" | "expense" | "project" | "event" | "job_portal" | "generic";
    }, {
        name: string;
        description: string;
        appType: "crm" | "inventory" | "lms" | "ecommerce" | "clinic" | "support" | "expense" | "project" | "event" | "job_portal" | "generic";
    }>;
    assumptions: z.ZodArray<z.ZodString, "many">;
    dataModel: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        fields: z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodEnum<["text", "number", "boolean", "date", "select"]>;
            required: z.ZodBoolean;
            options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            name: string;
            type: "number" | "boolean" | "text" | "date" | "select";
            required: boolean;
            options?: string[] | undefined;
        }, {
            name: string;
            type: "number" | "boolean" | "text" | "date" | "select";
            required: boolean;
            options?: string[] | undefined;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        name: string;
        fields: {
            name: string;
            type: "number" | "boolean" | "text" | "date" | "select";
            required: boolean;
            options?: string[] | undefined;
        }[];
    }, {
        name: string;
        fields: {
            name: string;
            type: "number" | "boolean" | "text" | "date" | "select";
            required: boolean;
            options?: string[] | undefined;
        }[];
    }>, "many">;
    pages: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        route: z.ZodString;
        entity: z.ZodOptional<z.ZodString>;
        protected: z.ZodBoolean;
        allowedRoles: z.ZodArray<z.ZodString, "many">;
        premium: z.ZodBoolean;
        components: z.ZodArray<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
            id: z.ZodString;
        } & {
            type: z.ZodLiteral<"form">;
            entity: z.ZodString;
            submitActionId: z.ZodString;
            fields: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            entity: string;
            submitActionId: string;
            fields: string[];
            type: "form";
        }, {
            id: string;
            entity: string;
            submitActionId: string;
            type: "form";
            fields?: string[] | undefined;
        }>, z.ZodObject<{
            id: z.ZodString;
        } & {
            type: z.ZodLiteral<"table">;
            entity: z.ZodString;
            columns: z.ZodArray<z.ZodString, "many">;
        }, "strip", z.ZodTypeAny, {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        }, {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        }>, z.ZodObject<{
            id: z.ZodString;
        } & {
            type: z.ZodLiteral<"text">;
            text: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            text: string;
            id: string;
            type: "text";
        }, {
            text: string;
            id: string;
            type: "text";
        }>]>, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        premium: boolean;
        title: string;
        route: string;
        protected: boolean;
        allowedRoles: string[];
        components: ({
            id: string;
            entity: string;
            submitActionId: string;
            fields: string[];
            type: "form";
        } | {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        } | {
            text: string;
            id: string;
            type: "text";
        })[];
        entity?: string | undefined;
    }, {
        id: string;
        premium: boolean;
        title: string;
        route: string;
        protected: boolean;
        allowedRoles: string[];
        components: ({
            id: string;
            entity: string;
            submitActionId: string;
            type: "form";
            fields?: string[] | undefined;
        } | {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        } | {
            text: string;
            id: string;
            type: "text";
        })[];
        entity?: string | undefined;
    }>, "many">;
    screens: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        route: z.ZodString;
        entity: z.ZodOptional<z.ZodString>;
        protected: z.ZodBoolean;
        allowedRoles: z.ZodArray<z.ZodString, "many">;
        premium: z.ZodBoolean;
        components: z.ZodArray<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
            id: z.ZodString;
        } & {
            type: z.ZodLiteral<"form">;
            entity: z.ZodString;
            submitActionId: z.ZodString;
            fields: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            entity: string;
            submitActionId: string;
            fields: string[];
            type: "form";
        }, {
            id: string;
            entity: string;
            submitActionId: string;
            type: "form";
            fields?: string[] | undefined;
        }>, z.ZodObject<{
            id: z.ZodString;
        } & {
            type: z.ZodLiteral<"table">;
            entity: z.ZodString;
            columns: z.ZodArray<z.ZodString, "many">;
        }, "strip", z.ZodTypeAny, {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        }, {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        }>, z.ZodObject<{
            id: z.ZodString;
        } & {
            type: z.ZodLiteral<"text">;
            text: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            text: string;
            id: string;
            type: "text";
        }, {
            text: string;
            id: string;
            type: "text";
        }>]>, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        premium: boolean;
        title: string;
        route: string;
        protected: boolean;
        allowedRoles: string[];
        components: ({
            id: string;
            entity: string;
            submitActionId: string;
            fields: string[];
            type: "form";
        } | {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        } | {
            text: string;
            id: string;
            type: "text";
        })[];
        entity?: string | undefined;
    }, {
        id: string;
        premium: boolean;
        title: string;
        route: string;
        protected: boolean;
        allowedRoles: string[];
        components: ({
            id: string;
            entity: string;
            submitActionId: string;
            type: "form";
            fields?: string[] | undefined;
        } | {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        } | {
            text: string;
            id: string;
            type: "text";
        })[];
        entity?: string | undefined;
    }>, "many">;
    apis: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        method: z.ZodEnum<["GET", "POST", "PUT", "DELETE"]>;
        path: z.ZodString;
        entity: z.ZodString;
        operation: z.ZodEnum<["list", "read", "create", "update", "delete"]>;
        requestFields: z.ZodArray<z.ZodString, "many">;
        responseFields: z.ZodArray<z.ZodString, "many">;
        protected: z.ZodBoolean;
        roles: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        method: "POST" | "GET" | "PUT" | "DELETE";
        id: string;
        operation: "list" | "read" | "create" | "update" | "delete";
        entity: string;
        path: string;
        protected: boolean;
        requestFields: string[];
        responseFields: string[];
        roles: string[];
    }, {
        method: "POST" | "GET" | "PUT" | "DELETE";
        id: string;
        operation: "list" | "read" | "create" | "update" | "delete";
        entity: string;
        path: string;
        protected: boolean;
        requestFields: string[];
        responseFields: string[];
        roles: string[];
    }>, "many">;
    auth: z.ZodObject<{
        required: z.ZodBoolean;
        roles: z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            description: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            name: string;
            description: string;
        }, {
            name: string;
            description: string;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        required: boolean;
        roles: {
            name: string;
            description: string;
        }[];
    }, {
        required: boolean;
        roles: {
            name: string;
            description: string;
        }[];
    }>;
    permissions: z.ZodArray<z.ZodObject<{
        role: z.ZodString;
        resource: z.ZodString;
        actions: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        role: string;
        resource: string;
        actions: string[];
    }, {
        role: string;
        resource: string;
        actions: string[];
    }>, "many">;
    businessRules: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        description: z.ZodString;
        layer: z.ZodEnum<["auth", "billing", "analytics", "workflow"]>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        description: string;
        layer: "auth" | "billing" | "analytics" | "workflow";
    }, {
        id: string;
        description: string;
        layer: "auth" | "billing" | "analytics" | "workflow";
    }>, "many">;
    billing: z.ZodOptional<z.ZodObject<{
        enabled: z.ZodBoolean;
        provider: z.ZodLiteral<"mock">;
        plans: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            features: z.ZodArray<z.ZodString, "many">;
        }, "strip", z.ZodTypeAny, {
            id: string;
            name: string;
            features: string[];
        }, {
            id: string;
            name: string;
            features: string[];
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        enabled: boolean;
        provider: "mock";
        plans: {
            id: string;
            name: string;
            features: string[];
        }[];
    }, {
        enabled: boolean;
        provider: "mock";
        plans: {
            id: string;
            name: string;
            features: string[];
        }[];
    }>>;
    runtime: z.ZodObject<{
        entryRoute: z.ZodString;
        navigation: z.ZodArray<z.ZodObject<{
            label: z.ZodString;
            route: z.ZodString;
            protected: z.ZodBoolean;
            premium: z.ZodBoolean;
        }, "strip", z.ZodTypeAny, {
            premium: boolean;
            route: string;
            protected: boolean;
            label: string;
        }, {
            premium: boolean;
            route: string;
            protected: boolean;
            label: string;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        entryRoute: string;
        navigation: {
            premium: boolean;
            route: string;
            protected: boolean;
            label: string;
        }[];
    }, {
        entryRoute: string;
        navigation: {
            premium: boolean;
            route: string;
            protected: boolean;
            label: string;
        }[];
    }>;
    actions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["create", "update", "delete", "navigate"]>;
        entity: z.ZodOptional<z.ZodString>;
        targetRoute: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        type: "create" | "update" | "delete" | "navigate";
        entity?: string | undefined;
        targetRoute?: string | undefined;
    }, {
        id: string;
        type: "create" | "update" | "delete" | "navigate";
        entity?: string | undefined;
        targetRoute?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    auth: {
        required: boolean;
        roles: {
            name: string;
            description: string;
        }[];
    };
    runtime: {
        entryRoute: string;
        navigation: {
            premium: boolean;
            route: string;
            protected: boolean;
            label: string;
        }[];
    };
    actions: {
        id: string;
        type: "create" | "update" | "delete" | "navigate";
        entity?: string | undefined;
        targetRoute?: string | undefined;
    }[];
    version: "0.1.0";
    app: {
        name: string;
        description: string;
        appType: "crm" | "inventory" | "lms" | "ecommerce" | "clinic" | "support" | "expense" | "project" | "event" | "job_portal" | "generic";
    };
    assumptions: string[];
    dataModel: {
        name: string;
        fields: {
            name: string;
            type: "number" | "boolean" | "text" | "date" | "select";
            required: boolean;
            options?: string[] | undefined;
        }[];
    }[];
    pages: {
        id: string;
        premium: boolean;
        title: string;
        route: string;
        protected: boolean;
        allowedRoles: string[];
        components: ({
            id: string;
            entity: string;
            submitActionId: string;
            fields: string[];
            type: "form";
        } | {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        } | {
            text: string;
            id: string;
            type: "text";
        })[];
        entity?: string | undefined;
    }[];
    screens: {
        id: string;
        premium: boolean;
        title: string;
        route: string;
        protected: boolean;
        allowedRoles: string[];
        components: ({
            id: string;
            entity: string;
            submitActionId: string;
            fields: string[];
            type: "form";
        } | {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        } | {
            text: string;
            id: string;
            type: "text";
        })[];
        entity?: string | undefined;
    }[];
    apis: {
        method: "POST" | "GET" | "PUT" | "DELETE";
        id: string;
        operation: "list" | "read" | "create" | "update" | "delete";
        entity: string;
        path: string;
        protected: boolean;
        requestFields: string[];
        responseFields: string[];
        roles: string[];
    }[];
    permissions: {
        role: string;
        resource: string;
        actions: string[];
    }[];
    businessRules: {
        id: string;
        description: string;
        layer: "auth" | "billing" | "analytics" | "workflow";
    }[];
    billing?: {
        enabled: boolean;
        provider: "mock";
        plans: {
            id: string;
            name: string;
            features: string[];
        }[];
    } | undefined;
}, {
    auth: {
        required: boolean;
        roles: {
            name: string;
            description: string;
        }[];
    };
    runtime: {
        entryRoute: string;
        navigation: {
            premium: boolean;
            route: string;
            protected: boolean;
            label: string;
        }[];
    };
    actions: {
        id: string;
        type: "create" | "update" | "delete" | "navigate";
        entity?: string | undefined;
        targetRoute?: string | undefined;
    }[];
    version: "0.1.0";
    app: {
        name: string;
        description: string;
        appType: "crm" | "inventory" | "lms" | "ecommerce" | "clinic" | "support" | "expense" | "project" | "event" | "job_portal" | "generic";
    };
    assumptions: string[];
    dataModel: {
        name: string;
        fields: {
            name: string;
            type: "number" | "boolean" | "text" | "date" | "select";
            required: boolean;
            options?: string[] | undefined;
        }[];
    }[];
    pages: {
        id: string;
        premium: boolean;
        title: string;
        route: string;
        protected: boolean;
        allowedRoles: string[];
        components: ({
            id: string;
            entity: string;
            submitActionId: string;
            type: "form";
            fields?: string[] | undefined;
        } | {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        } | {
            text: string;
            id: string;
            type: "text";
        })[];
        entity?: string | undefined;
    }[];
    screens: {
        id: string;
        premium: boolean;
        title: string;
        route: string;
        protected: boolean;
        allowedRoles: string[];
        components: ({
            id: string;
            entity: string;
            submitActionId: string;
            type: "form";
            fields?: string[] | undefined;
        } | {
            id: string;
            entity: string;
            columns: string[];
            type: "table";
        } | {
            text: string;
            id: string;
            type: "text";
        })[];
        entity?: string | undefined;
    }[];
    apis: {
        method: "POST" | "GET" | "PUT" | "DELETE";
        id: string;
        operation: "list" | "read" | "create" | "update" | "delete";
        entity: string;
        path: string;
        protected: boolean;
        requestFields: string[];
        responseFields: string[];
        roles: string[];
    }[];
    permissions: {
        role: string;
        resource: string;
        actions: string[];
    }[];
    businessRules: {
        id: string;
        description: string;
        layer: "auth" | "billing" | "analytics" | "workflow";
    }[];
    billing?: {
        enabled: boolean;
        provider: "mock";
        plans: {
            id: string;
            name: string;
            features: string[];
        }[];
    } | undefined;
}>;
export type AppSpecInput = z.input<typeof appSpecSchema>;
