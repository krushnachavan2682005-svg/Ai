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
  permissions: Array<{ role: string; resource: string; actions: string[] }>;
  businessRules: Array<{ id: string; description: string; layer: "auth" | "billing" | "analytics" | "workflow" }>;
  assumptions: string[];
  requiresAuth: boolean;
  requiresBilling: boolean;
  requiresAnalytics: boolean;
  features: string[];
}

const fieldsByEntity: Record<string, string[]> = {
  users: ["id", "name", "email", "role", "created_at"],
  contacts: ["id", "name", "email", "company", "status", "created_at"],
  subscriptions: ["id", "user_id", "plan", "status", "created_at"],
  products: ["id", "name", "price", "status", "created_at"],
  orders: ["id", "customer_id", "total", "status", "created_at"],
  inventory_items: ["id", "name", "sku", "quantity", "created_at"],
  courses: ["id", "title", "status", "created_at"],
  enrollments: ["id", "user_id", "course_id", "status", "created_at"],
  tickets: ["id", "subject", "status", "priority", "created_at"],
  expenses: ["id", "title", "amount", "status", "created_at"],
  projects: ["id", "name", "status", "owner_id", "created_at"],
  events: ["id", "name", "date", "status", "created_at"],
  jobs: ["id", "title", "status", "company", "created_at"],
  appointments: ["id", "patient_name", "date", "status", "created_at"],
  records: ["id", "name", "status", "created_at"]
};

function titleCase(value: string): string {
  return value.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function appNameFor(type: AppType): string {
  const names: Record<AppType, string> = {
    crm: "CRM Workspace",
    inventory: "Inventory Manager",
    lms: "Learning Portal",
    ecommerce: "Commerce Console",
    clinic: "Clinic Operations",
    support: "Support Desk",
    expense: "Expense Tracker",
    project: "Project Hub",
    event: "Event Manager",
    job_portal: "Job Portal",
    generic: "Generated App"
  };
  return names[type];
}

export function designSystem(intent: ExtractedIntent): SystemDesignDraft {
  const roles = [...new Set(intent.roles)].sort();
  const defaultRoles = intent.requiresAuth ? roles : [];
  const entities = intent.entities.map((name) => ({
    name,
    fields: fieldsByEntity[name] ?? fieldsByEntity.records
  }));
  const pages: DesignedPage[] = [];

  if (intent.requiresAuth) {
    pages.push({
      id: "login",
      title: "Login",
      route: "/login",
      protected: false,
      allowedRoles: [],
      premium: false,
      kind: "login"
    });
  }

  if (intent.features.includes("dashboard") || intent.requiresAnalytics) {
    pages.push({
      id: "dashboard",
      title: "Dashboard",
      route: "/dashboard",
      protected: intent.requiresAuth,
      allowedRoles: defaultRoles,
      premium: false,
      kind: "dashboard"
    });
  }

  for (const entity of entities.filter((item) => item.name !== "subscriptions")) {
    pages.push({
      id: entity.name,
      title: titleCase(entity.name),
      route: `/${entity.name.replaceAll("_", "-")}`,
      entity: entity.name,
      protected: intent.requiresAuth,
      allowedRoles: defaultRoles,
      premium: false,
      kind: "entity_list"
    });
  }

  if (intent.requiresAnalytics) {
    pages.push({
      id: "analytics",
      title: "Analytics",
      route: "/analytics",
      protected: true,
      allowedRoles: ["admin"],
      premium: intent.requiresBilling,
      kind: "analytics"
    });
  }

  if (intent.requiresBilling) {
    pages.push({
      id: "billing",
      title: "Billing",
      route: "/billing",
      entity: "subscriptions",
      protected: intent.requiresAuth,
      allowedRoles: defaultRoles.length > 0 ? defaultRoles : ["user"],
      premium: false,
      kind: "billing"
    });
  }

  const apiResources = entities.map((entity) => ({
    entity: entity.name,
    operations: ["list", "read", "create", "update", "delete"] as Array<"list" | "read" | "create" | "update" | "delete">
  }));

  const permissions = roles.flatMap((role) => entities.map((entity) => ({
    role,
    resource: entity.name,
    actions: role === "admin" ? ["list", "read", "create", "update", "delete"] : ["list", "read", "create"]
  })));

  const businessRules = [
    ...(intent.requiresAuth ? [{ id: "auth-required", description: "Protected resources require an authenticated role.", layer: "auth" as const }] : []),
    ...(intent.requiresBilling ? [{ id: "mock-billing-only", description: "Premium access uses mock billing and no real payment integration.", layer: "billing" as const }] : []),
    ...(intent.requiresAnalytics ? [{ id: "admin-analytics", description: "Analytics pages are restricted to administrators.", layer: "analytics" as const }] : [])
  ];

  return {
    appType: intent.appType,
    appName: appNameFor(intent.appType),
    entities,
    pages,
    apiResources,
    roles,
    permissions,
    businessRules,
    assumptions: intent.assumptions,
    requiresAuth: intent.requiresAuth,
    requiresBilling: intent.requiresBilling,
    requiresAnalytics: intent.requiresAnalytics,
    features: intent.features
  };
}
