import type { Action, ApiResource, AppSpec, DataModelEntity, Page, Role } from "../types/app-spec.types.js";

function snakeCase(value: string): string {
  return value.trim().replace(/([a-z])([A-Z])/g, "$1_$2").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase();
}

function kebabRoute(value: string): string {
  const slug = value.trim().replace(/([a-z])([A-Z])/g, "$1-$2").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase();
  return `/${slug || "page"}`;
}

function uniqueByName<T extends { name: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.name)) {
      return false;
    }
    seen.add(item.name);
    return true;
  });
}

function ensureRole(roles: Role[], name: string): Role[] {
  return roles.some((role) => role.name === name) ? roles : [...roles, { name, description: `${name} role` }];
}

function entityFields(entity: DataModelEntity): string[] {
  return entity.fields.map((field) => field.name);
}

function defaultApi(entity: DataModelEntity, operation: ApiResource["operation"], protectedResource: boolean, roles: string[]): ApiResource {
  const route = entity.name.replaceAll("_", "-");
  const methodByOperation: Record<ApiResource["operation"], ApiResource["method"]> = {
    list: "GET",
    read: "GET",
    create: "POST",
    update: "PUT",
    delete: "DELETE"
  };
  const fields = entityFields(entity);
  const writableFields = fields.filter((field) => !["id", "created_at"].includes(field));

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

function ensurePage(pages: Page[], page: Page): Page[] {
  return pages.some((item) => item.id === page.id || item.route === page.route) ? pages : [...pages, page];
}

function syncRuntime(spec: AppSpec): void {
  spec.screens = spec.pages;
  spec.runtime = {
    entryRoute: spec.auth.required ? "/login" : spec.pages[0]?.route ?? "/",
    navigation: spec.pages.map((page) => ({ label: page.title, route: page.route, protected: page.protected, premium: page.premium }))
  };
}

export function refineSpec(spec: AppSpec): AppSpec {
  const refined: AppSpec = structuredClone(spec);
  const entityNameMap = new Map(refined.dataModel.map((entity) => [entity.name, snakeCase(entity.name)]));

  refined.dataModel = uniqueByName(refined.dataModel.map((entity) => ({
    ...entity,
    name: snakeCase(entity.name),
    fields: uniqueByName(entity.fields.map((field) => ({ ...field, name: snakeCase(field.name) }))).sort((a, b) => a.name.localeCompare(b.name))
  }))).sort((a, b) => a.name.localeCompare(b.name));

  refined.auth.roles = uniqueByName(refined.auth.roles.map((role) => ({ ...role, name: snakeCase(role.name) }))).sort((a, b) => a.name.localeCompare(b.name));

  if (refined.pages.some((page) => page.allowedRoles.includes("admin") || page.id.includes("analytics"))) {
    refined.auth.roles = ensureRole(refined.auth.roles, "admin").sort((a, b) => a.name.localeCompare(b.name));
  }

  const roleNames = refined.auth.roles.map((role) => role.name);
  refined.pages = refined.pages.map((page) => ({
    ...page,
    id: snakeCase(page.id),
    route: kebabRoute(page.route),
    entity: page.entity ? entityNameMap.get(page.entity) ?? snakeCase(page.entity) : undefined,
    allowedRoles: [...new Set(page.allowedRoles.map(snakeCase))].sort(),
    components: page.components.map((component) => {
      if (component.type === "form") {
        return { ...component, id: snakeCase(component.id), entity: entityNameMap.get(component.entity) ?? snakeCase(component.entity), fields: component.fields.map(snakeCase) };
      }
      if (component.type === "table") {
        return { ...component, id: snakeCase(component.id), entity: entityNameMap.get(component.entity) ?? snakeCase(component.entity), columns: component.columns.map(snakeCase) };
      }
      return { ...component, id: snakeCase(component.id) };
    })
  })).sort((a, b) => a.route.localeCompare(b.route));

  if (refined.auth.required) {
    refined.pages = ensurePage(refined.pages, {
      id: "login",
      title: "Login",
      route: "/login",
      protected: false,
      allowedRoles: [],
      premium: false,
      components: [{ type: "text", id: "login_copy", text: "Mock login screen for authenticated preview flows." }]
    });
  }

  if (refined.businessRules.some((rule) => rule.layer === "analytics") && !refined.pages.some((page) => page.id === "dashboard")) {
    refined.pages = ensurePage(refined.pages, {
      id: "dashboard",
      title: "Dashboard",
      route: "/dashboard",
      protected: refined.auth.required,
      allowedRoles: roleNames,
      premium: false,
      components: [{ type: "text", id: "dashboard_summary", text: "Dashboard summary and metrics." }]
    });
  }

  refined.apis = refined.apis.map((api) => ({
    ...api,
    id: snakeCase(api.id),
    entity: entityNameMap.get(api.entity) ?? snakeCase(api.entity),
    requestFields: api.requestFields.map(snakeCase),
    responseFields: api.responseFields.map(snakeCase),
    roles: [...new Set(api.roles.map(snakeCase))].sort()
  }));

  for (const entity of refined.dataModel) {
    const operations = new Set(refined.apis.filter((api) => api.entity === entity.name).map((api) => api.operation));
    for (const operation of ["list", "read", "create", "update", "delete"] as const) {
      if (!operations.has(operation)) {
        refined.apis.push(defaultApi(entity, operation, refined.auth.required, roleNames));
      }
    }
  }

  refined.apis = refined.apis.sort((a, b) => a.entity.localeCompare(b.entity) || a.operation.localeCompare(b.operation));
  refined.actions = refined.dataModel.flatMap<Action>((entity) => [
    { id: `create-${entity.name}`, type: "create", entity: entity.name },
    { id: `update-${entity.name}`, type: "update", entity: entity.name },
    { id: `delete-${entity.name}`, type: "delete", entity: entity.name }
  ]);
  refined.permissions = refined.permissions.map((permission) => ({
    ...permission,
    role: snakeCase(permission.role),
    resource: entityNameMap.get(permission.resource) ?? snakeCase(permission.resource),
    actions: [...new Set(permission.actions)].sort()
  })).sort((a, b) => a.role.localeCompare(b.role) || a.resource.localeCompare(b.resource));

  syncRuntime(refined);
  return refined;
}
