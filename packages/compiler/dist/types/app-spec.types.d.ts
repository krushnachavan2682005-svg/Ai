export type AppSpecVersion = "0.1.0";
export type FieldType = "text" | "number" | "boolean" | "date" | "select";
export type AppType = "crm" | "inventory" | "lms" | "ecommerce" | "clinic" | "support" | "expense" | "project" | "event" | "job_portal" | "generic";
export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
export type IssueLayer = "ui" | "api" | "database" | "auth" | "business" | "runtime";
export interface AppSpec {
    version: AppSpecVersion;
    app: AppMetadata;
    assumptions: string[];
    dataModel: DataModelEntity[];
    pages: Page[];
    screens: Page[];
    apis: ApiResource[];
    auth: AuthConfig;
    permissions: Permission[];
    businessRules: BusinessRule[];
    billing?: BillingConfig;
    runtime: RuntimeConfig;
    actions: Action[];
}
export interface AppMetadata {
    name: string;
    description: string;
    appType: AppType;
}
export interface DataModelEntity {
    name: string;
    fields: DataField[];
}
export interface DataField {
    name: string;
    type: FieldType;
    required: boolean;
    options?: string[];
}
export type Page = Screen;
export interface Screen {
    id: string;
    title: string;
    route: string;
    entity?: string;
    protected: boolean;
    allowedRoles: string[];
    premium: boolean;
    components: ScreenComponent[];
}
export type ScreenComponent = FormComponent | TableComponent | TextComponent;
export interface FormComponent {
    type: "form";
    id: string;
    entity: string;
    submitActionId: string;
    fields: string[];
}
export interface TableComponent {
    type: "table";
    id: string;
    entity: string;
    columns: string[];
}
export interface TextComponent {
    type: "text";
    id: string;
    text: string;
}
export interface ApiResource {
    id: string;
    method: HttpMethod;
    path: string;
    entity: string;
    operation: "list" | "read" | "create" | "update" | "delete";
    requestFields: string[];
    responseFields: string[];
    protected: boolean;
    roles: string[];
}
export interface AuthConfig {
    required: boolean;
    roles: Role[];
}
export interface Role {
    name: string;
    description: string;
}
export interface Permission {
    role: string;
    resource: string;
    actions: string[];
}
export interface BusinessRule {
    id: string;
    description: string;
    layer: "auth" | "billing" | "analytics" | "workflow";
}
export interface BillingConfig {
    enabled: boolean;
    provider: "mock";
    plans: BillingPlan[];
}
export interface BillingPlan {
    id: string;
    name: string;
    features: string[];
}
export interface RuntimeConfig {
    entryRoute: string;
    navigation: RuntimeNavigationItem[];
}
export interface RuntimeNavigationItem {
    label: string;
    route: string;
    protected: boolean;
    premium: boolean;
}
export interface Action {
    id: string;
    type: "create" | "update" | "delete" | "navigate";
    entity?: string;
    targetRoute?: string;
}
export interface ValidationIssue {
    code: string;
    message: string;
    layer: IssueLayer;
    path: string;
}
export interface ValidationReport {
    status: "PASS" | "REPAIRED" | "FAILED";
    errors: ValidationIssue[];
    warnings: ValidationIssue[];
    repairedItems: string[];
    retryCount: number;
    executable: boolean;
}
export interface RepairHistoryItem {
    issue: string;
    action: string;
    layer: IssueLayer;
}
export interface PipelineTraceItem {
    stage: string;
    status: "completed" | "failed" | "fallback";
    summary: string;
}
export interface CompileResult {
    appSpec: AppSpec;
    validationReport: ValidationReport;
    repairHistory: RepairHistoryItem[];
    executable: boolean;
    pipelineTrace: PipelineTraceItem[];
}
