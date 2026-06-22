import type { ApiResource, AppSpec, DataField, DataModelEntity, IssueLayer, RepairHistoryItem, ValidationIssue } from "../types/app-spec.types.js";

export interface RepairResult {
  spec: AppSpec;
  repaired: boolean;
  history: RepairHistoryItem[];
}

function minimalField(name: string): DataField {
  return {
    name,
    type: name.endsWith("_at") ? "date" : "text",
    required: ["id", "name", "created_at"].includes(name)
  };
}

function minimalEntity(name: string): DataModelEntity {
  return {
    name,
    fields: [minimalField("id"), minimalField("name"), minimalField("created_at")]
  };
}

function addHistory(history: RepairHistoryItem[], issue: string, action: string, layer: IssueLayer): void {
  history.push({ issue, action, layer });
}

function ensureEntity(spec: AppSpec, entityName: string, history: RepairHistoryItem[], issue: string, layer: IssueLayer): DataModelEntity {
  let entity = spec.dataModel.find((candidate) => candidate.name === entityName);
  if (!entity) {
    entity = minimalEntity(entityName);
    spec.dataModel.push(entity);
    addHistory(history, issue, `Added minimal ${entityName} entity`, layer);
  }
  return entity;
}

function ensureField(entity: DataModelEntity, fieldName: string, history: RepairHistoryItem[], issue: string, layer: IssueLayer): void {
  if (!entity.fields.some((field) => field.name === fieldName)) {
    entity.fields.push(minimalField(fieldName));
    addHistory(history, issue, `Added ${fieldName} field to ${entity.name} entity`, layer);
  }
}

function ensureRole(spec: AppSpec, roleName: string, history: RepairHistoryItem[], issue: string): void {
  if (!spec.auth.roles.some((role) => role.name === roleName)) {
    spec.auth.roles.push({ name: roleName, description: `${roleName} role` });
    addHistory(history, issue, `Added ${roleName} role`, "auth");
  }
}

function ensureBilling(spec: AppSpec, history: RepairHistoryItem[], issue: string): void {
  if (!spec.billing?.enabled) {
    spec.billing = {
      enabled: true,
      provider: "mock",
      plans: [
        { id: "free", name: "Free", features: ["core_preview"] },
        { id: "premium", name: "Premium", features: ["analytics", "premium_gating"] }
      ]
    };
    addHistory(history, issue, "Added mock billing config", "business");
  }
}

function defaultApi(entity: DataModelEntity, operation: ApiResource["operation"], protectedResource: boolean, roles: string[]): ApiResource {
  const route = entity.name.replaceAll("_", "-");
  const fields = entity.fields.map((field) => field.name);
  const writableFields = fields.filter((field) => !["id", "created_at"].includes(field));
  const methodByOperation: Record<ApiResource["operation"], ApiResource["method"]> = {
    list: "GET",
    read: "GET",
    create: "POST",
    update: "PUT",
    delete: "DELETE"
  };
  return {
    id: `${operation}-${entity.name}`,
    method: methodByOperation[operation],
    path: operation === "list" || operation === "create" ? `/api/${route}` : `/api/${route}/:id`,
    entity: entity.name,
    operation,
    requestFields: ["create", "update"].includes(operation) ? writableFields : [],
    responseFields: operation === "delete" ? ["id"] : fields,
    protected: protectedResource,
    roles
  };
}

function repairDuplicateRoutes(spec: AppSpec, history: RepairHistoryItem[]): void {
  const seen = new Map<string, number>();
  for (const page of spec.pages) {
    const count = seen.get(page.route) ?? 0;
    if (count > 0) {
      const original = page.route;
      page.route = `${page.route}-${count + 1}`;
      addHistory(history, `Duplicate route ${original}`, `Renamed duplicate route to ${page.route}`, "ui");
    }
    seen.set(originalRoute(page.route), count + 1);
  }
}

function originalRoute(route: string): string {
  return route.replace(/-\d+$/, "");
}

function ensureEntityApis(spec: AppSpec, history: RepairHistoryItem[]): void {
  const roleNames = spec.auth.roles.map((role) => role.name);
  for (const entity of spec.dataModel) {
    const operations = new Set(spec.apis.filter((api) => api.entity === entity.name).map((api) => api.operation));
    for (const operation of ["list", "read", "create"] as const) {
      if (!operations.has(operation)) {
        spec.apis.push(defaultApi(entity, operation, spec.auth.required, roleNames));
        addHistory(history, `Entity ${entity.name} missing ${operation} API`, `Added ${operation} API for ${entity.name}`, "api");
      }
    }
  }
}

function ensureLoginPage(spec: AppSpec, history: RepairHistoryItem[]): void {
  if (spec.auth.required && !spec.pages.some((page) => page.route === "/login")) {
    spec.pages.unshift({
      id: "login",
      title: "Login",
      route: "/login",
      protected: false,
      allowedRoles: [],
      premium: false,
      components: [{ type: "text", id: "login_copy", text: "Mock login screen for authenticated preview flows." }]
    });
    addHistory(history, "Auth required but login page missing", "Added login page", "ui");
  }
}

function syncRuntime(spec: AppSpec): void {
  spec.screens = spec.pages;
  spec.runtime = {
    entryRoute: spec.auth.required ? "/login" : spec.pages[0]?.route ?? "/",
    navigation: spec.pages.map((page) => ({ label: page.title, route: page.route, protected: page.protected, premium: page.premium }))
  };
}

export function repairSpec(spec: AppSpec, issues: ValidationIssue[]): RepairResult {
  const repairedSpec: AppSpec = structuredClone(spec);
  const history: RepairHistoryItem[] = [];

  for (const page of repairedSpec.pages) {
    if (page.entity) {
      ensureEntity(repairedSpec, page.entity, history, `Page referenced missing entity ${page.entity}`, "database");
    }
    for (const role of page.allowedRoles) {
      ensureRole(repairedSpec, role, history, `Page referenced missing role ${role}`);
    }
    if (page.allowedRoles.includes("admin")) {
      ensureRole(repairedSpec, "admin", history, "Admin-only page missing admin role");
    }
    if (page.premium) {
      ensureBilling(repairedSpec, history, `Premium page ${page.id} missing billing config`);
    }
    for (const component of page.components) {
      if (component.type === "text") {
        continue;
      }
      const entity = ensureEntity(repairedSpec, component.entity, history, `Component referenced missing entity ${component.entity}`, "database");
      const fields = component.type === "form" ? component.fields : component.columns;
      for (const field of fields) {
        ensureField(entity, field, history, `Component referenced missing field ${component.entity}.${field}`, "database");
      }
    }
  }

  for (const api of repairedSpec.apis) {
    const entity = ensureEntity(repairedSpec, api.entity, history, `API referenced missing entity ${api.entity}`, "database");
    for (const field of [...api.requestFields, ...api.responseFields]) {
      ensureField(entity, field, history, `API referenced missing field ${api.entity}.${field}`, "database");
    }
    for (const role of api.roles) {
      ensureRole(repairedSpec, role, history, `API referenced missing role ${role}`);
    }
  }

  for (const permission of repairedSpec.permissions) {
    ensureRole(repairedSpec, permission.role, history, `Permission referenced missing role ${permission.role}`);
  }

  if (issues.some((issue) => issue.code === "DUPLICATE_ROUTE")) {
    repairDuplicateRoutes(repairedSpec, history);
  }

  if (issues.some((issue) => issue.code === "MISSING_BILLING_CONFIG")) {
    ensureBilling(repairedSpec, history, "Premium feature missing billing config");
  }

  ensureLoginPage(repairedSpec, history);
  ensureEntityApis(repairedSpec, history);
  syncRuntime(repairedSpec);

  return {
    spec: repairedSpec,
    repaired: history.length > 0,
    history
  };
}
