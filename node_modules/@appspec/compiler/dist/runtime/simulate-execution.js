export function simulateExecution(appSpec) {
    const errors = [];
    const warnings = [];
    const entities = new Map(appSpec.dataModel.map((entity) => [entity.name, new Set(entity.fields.map((field) => field.name))]));
    const roles = new Set(appSpec.auth.roles.map((role) => role.name));
    if (appSpec.pages.length === 0) {
        errors.push("Runtime requires at least one page.");
    }
    appSpec.pages.forEach((page, pageIndex) => {
        if (!page.route || !page.title) {
            errors.push(`Page at index ${pageIndex} must have route and title.`);
        }
        if (page.entity && !entities.has(page.entity)) {
            errors.push(`Page ${page.id} references missing entity ${page.entity}.`);
        }
        if (page.protected && page.allowedRoles.length === 0) {
            errors.push(`Protected page ${page.id} must declare allowed roles.`);
        }
        for (const role of page.allowedRoles) {
            if (!roles.has(role)) {
                errors.push(`Protected page ${page.id} references missing role ${role}.`);
            }
        }
        if (page.premium && !appSpec.billing?.enabled) {
            errors.push(`Premium page ${page.id} requires billing config.`);
        }
        for (const component of page.components) {
            if (component.type === "text") {
                continue;
            }
            const fields = entities.get(component.entity);
            if (!fields) {
                errors.push(`Component ${component.id} references missing entity ${component.entity}.`);
                continue;
            }
            const referencedFields = component.type === "form" ? component.fields : component.columns;
            for (const field of referencedFields) {
                if (!fields.has(field)) {
                    errors.push(`Component ${component.id} references missing field ${component.entity}.${field}.`);
                }
            }
        }
    });
    if (!appSpec.runtime.navigation.some((item) => item.route === appSpec.runtime.entryRoute)) {
        warnings.push("Runtime entry route is not present in navigation.");
    }
    return {
        passed: errors.length === 0,
        errors,
        warnings
    };
}
