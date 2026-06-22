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

const appTypeKeywords: Array<[AppType, string[]]> = [
  ["crm", ["crm", "contact", "lead", "customer relationship"]],
  ["inventory", ["inventory", "stock", "warehouse", "sku"]],
  ["lms", ["lms", "course", "lesson", "student", "learning"]],
  ["ecommerce", ["ecommerce", "e-commerce", "store", "cart", "product", "checkout"]],
  ["clinic", ["clinic", "patient", "appointment", "doctor"]],
  ["support", ["support", "ticket", "helpdesk"]],
  ["expense", ["expense", "receipt", "reimbursement"]],
  ["project", ["project", "task", "kanban", "milestone"]],
  ["event", ["event", "attendee", "registration"]],
  ["job_portal", ["job", "candidate", "resume", "recruiter"]]
];

const entityKeywords: Array<[string, string[]]> = [
  ["users", ["user", "login", "auth", "account", "admin"]],
  ["contacts", ["contact", "lead", "customer", "crm"]],
  ["subscriptions", ["premium", "payment", "billing", "subscription", "plan"]],
  ["products", ["product", "sku", "item"]],
  ["orders", ["order", "checkout", "cart"]],
  ["inventory_items", ["inventory", "stock", "warehouse"]],
  ["courses", ["course", "lms", "lesson"]],
  ["enrollments", ["student", "enrollment"]],
  ["tickets", ["ticket", "support", "helpdesk"]],
  ["expenses", ["expense", "receipt"]],
  ["projects", ["project", "task", "milestone"]],
  ["events", ["event", "attendee"]],
  ["jobs", ["job", "candidate", "recruiter"]],
  ["appointments", ["appointment", "clinic", "doctor", "patient"]]
];

const featureKeywords: Array<[string, string[]]> = [
  ["login", ["login", "auth", "sign in"]],
  ["dashboard", ["dashboard", "overview", "home"]],
  ["contacts", ["contact", "lead", "crm"]],
  ["analytics", ["analytics", "metrics", "report", "admin analytics"]],
  ["billing", ["billing", "payment", "payments", "subscription"]],
  ["premium_gating", ["premium", "plan", "paid"]],
  ["role_based_access", ["role-based", "role based", "permission", "admin"]],
  ["catalog", ["catalog", "product", "store"]],
  ["checkout", ["checkout", "cart", "order"]],
  ["course_management", ["course", "lesson", "lms"]],
  ["inventory_tracking", ["inventory", "stock", "warehouse"]]
];

function includesAny(prompt: string, keywords: string[]): boolean {
  return keywords.some((keyword) => prompt.includes(keyword));
}

function unique(values: string[]): string[] {
  return [...new Set(values)].sort();
}

export function extractIntent(rawPrompt: string): ExtractedIntent {
  const prompt = rawPrompt.toLowerCase();
  const appType = appTypeKeywords.find(([, keywords]) => includesAny(prompt, keywords))?.[0] ?? "generic";
  const features = unique(featureKeywords.filter(([, keywords]) => includesAny(prompt, keywords)).map(([feature]) => feature));
  const entities = unique(entityKeywords.filter(([, keywords]) => includesAny(prompt, keywords)).map(([entity]) => entity));
  const roles = unique([
    ...(prompt.includes("admin") ? ["admin"] : []),
    ...(prompt.includes("manager") ? ["manager"] : []),
    ...(prompt.includes("student") ? ["student"] : []),
    ...(prompt.includes("teacher") || prompt.includes("instructor") ? ["instructor"] : []),
    ...(prompt.includes("customer") ? ["customer"] : []),
    "user"
  ]);
  const requiresAuth = includesAny(prompt, ["login", "auth", "role-based", "role based", "permission", "admin"]);
  const requiresBilling = includesAny(prompt, ["premium", "payment", "payments", "billing", "subscription", "plan"]);
  const requiresAnalytics = includesAny(prompt, ["analytics", "metric", "report"]);
  const assumptions = [
    "Generated deterministically without external LLM calls.",
    "Payment behavior is represented as mock billing configuration only.",
    "Persistence is represented as an AppSpec data model, not a real database connection."
  ];

  if (entities.length === 0) {
    assumptions.push("No explicit domain entity was found, so a generic records entity is used.");
    entities.push("records");
  }

  if (requiresAuth && !entities.includes("users")) {
    entities.unshift("users");
  }

  if (requiresBilling && !entities.includes("subscriptions")) {
    entities.push("subscriptions");
  }

  const signalCount = features.length + entities.length + (appType === "generic" ? 0 : 2);
  const ambiguityLevel = signalCount >= 6 ? "low" : signalCount >= 3 ? "medium" : "high";

  return {
    rawPrompt,
    appType,
    entities: unique(entities),
    roles,
    features,
    requiresAuth,
    requiresBilling,
    requiresAnalytics,
    ambiguityLevel,
    assumptions
  };
}
