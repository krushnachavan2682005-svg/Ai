import type { AppSpec, IssueLayer, ValidationIssue } from "../types/app-spec.types.js";
import { simulateExecution } from "../runtime/simulate-execution.js";

function issue(code: string, message: string, layer: IssueLayer, path: string): ValidationIssue {
  return { code, message, layer, path };
}

export type CrossLayerIssue = ValidationIssue;

export interface CrossLayerValidationResult {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export function validateCrossLayerReferences(spec: AppSpec): CrossLayerValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const entityMap = new Map(spec.dataModel.map((entity) => [entity.name, new Set(entity.fields.map((field) => field.name))]));
  const roleNames = new Set(spec.auth.roles.map((role) => role.name));
  const routeCounts = new Map<string, number>();

  spec.pages.forEach((page, index) => {
    routeCounts.set(page.route, (routeCounts.get(page.route) ?? 0) + 1);

    if (page.entity && !entityMap.has(page.entity)) {
      errors.push(issue("UNKNOWN_ENTITY", `Page references unknown entity "${page.entity}".`, "ui", `pages[${index}].entity`));
    }

    for (const role of page.allowedRoles) {
      if (!roleNames.has(role)) {
        errors.push(issue("UNKNOWN_ROLE", `Page references unknown role "${role}".`, "auth", `pages[${index}].allowedRoles`));
      }
    }

    if (page.allowedRoles.includes("admin") && !roleNames.has("admin")) {
      errors.push(issue("MISSING_ADMIN_ROLE", "Admin-only page requires an admin role.", "auth", `pages[${index}].allowedRoles`));
    }

    if (page.premium && !spec.billing?.enabled) {
      errors.push(issue("MISSING_BILLING_CONFIG", "Premium-gated page requires billing config.", "business", `pages[${index}].premium`));
    }

    page.components.forEach((component, componentIndex) => {
      if (component.type === "text") {
        return;
      }
      const fields = entityMap.get(component.entity);
      if (!fields) {
        errors.push(issue("UNKNOWN_ENTITY", `Component references unknown entity "${component.entity}".`, "ui", `pages[${index}].components[${componentIndex}].entity`));
        return;
      }
      const referencedFields = component.type === "form" ? component.fields : component.columns;
      for (const field of referencedFields) {
        if (!fields.has(field)) {
          errors.push(issue("UNKNOWN_FIELD", `Component references missing field "${component.entity}.${field}".`, "ui", `pages[${index}].components[${componentIndex}]`));
        }
      }
    });
  });

  for (const [route, count] of routeCounts.entries()) {
    if (count > 1) {
      errors.push(issue("DUPLICATE_ROUTE", `Route "${route}" is defined ${count} times.`, "ui", "pages[].route"));
    }
  }

  spec.apis.forEach((api, index) => {
    const fields = entityMap.get(api.entity);
    if (!fields) {
      errors.push(issue("UNKNOWN_ENTITY", `API references unknown entity "${api.entity}".`, "api", `apis[${index}].entity`));
      return;
    }

    for (const field of api.requestFields) {
      if (!fields.has(field)) {
        errors.push(issue("UNKNOWN_FIELD", `API request references missing field "${api.entity}.${field}".`, "api", `apis[${index}].requestFields`));
      }
    }

    for (const field of api.responseFields) {
      if (!fields.has(field)) {
        errors.push(issue("UNKNOWN_FIELD", `API response references missing field "${api.entity}.${field}".`, "api", `apis[${index}].responseFields`));
      }
    }

    for (const role of api.roles) {
      if (!roleNames.has(role)) {
        errors.push(issue("UNKNOWN_ROLE", `API references unknown role "${role}".`, "auth", `apis[${index}].roles`));
      }
    }
  });

  spec.permissions.forEach((permission, index) => {
    if (!roleNames.has(permission.role)) {
      errors.push(issue("UNKNOWN_ROLE", `Permission references unknown role "${permission.role}".`, "auth", `permissions[${index}].role`));
    }
  });

  for (const entity of spec.dataModel) {
    const operations = new Set(spec.apis.filter((api) => api.entity === entity.name).map((api) => api.operation));
    if (!operations.has("list") || !operations.has("read")) {
      warnings.push(issue("MISSING_READ_API", `Entity "${entity.name}" should have list and read APIs.`, "api", `apis.${entity.name}`));
    }
  }

  const simulation = simulateExecution(spec);
  for (const runtimeError of simulation.errors) {
    errors.push(issue("RUNTIME_SIMULATION_FAILED", runtimeError, "runtime", "runtime"));
  }
  for (const runtimeWarning of simulation.warnings) {
    warnings.push(issue("RUNTIME_WARNING", runtimeWarning, "runtime", "runtime"));
  }

  return { errors, warnings };
}
