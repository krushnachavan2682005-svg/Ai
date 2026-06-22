import { useEffect, useMemo, useState } from "react";
import type { AppSpec, Page } from "@appspec/compiler";

import { FormRenderer } from "./FormRenderer";
import { TableRenderer } from "./TableRenderer";

function pageSummary(page: Page): string {
  if (page.entity) {
    return `Entity route for ${page.entity.replaceAll("_", " ")}`;
  }
  if (page.id.includes("dashboard") || page.id.includes("analytics")) {
    return "Metrics and operational overview";
  }
  return "Runtime page";
}

function isDashboardLike(page: Page): boolean {
  return page.id.includes("dashboard") || page.id.includes("analytics");
}

function BadgeRow({ page, hasBilling }: { page: Page; hasBilling: boolean }) {
  return (
    <div className="runtime-badges">
      {page.protected && <span className="badge badge-neutral">role gated: {page.allowedRoles.join(", ")}</span>}
      {page.allowedRoles.includes("admin") && <span className="badge badge-repaired">admin</span>}
      {page.premium && <span className="badge badge-premium">premium locked{hasBilling ? "" : " missing billing"}</span>}
    </div>
  );
}

function DashboardCards({ appSpec, page }: { appSpec: AppSpec; page: Page }) {
  const entityCount = appSpec.dataModel.length;
  const apiCount = appSpec.apis.length;
  const roleCount = appSpec.auth.roles.length;
  const premiumPlans = appSpec.billing?.plans.length ?? 0;

  return (
    <div className="dashboard-cards">
      <div className="runtime-card">
        <span>Entities</span>
        <strong>{entityCount}</strong>
      </div>
      <div className="runtime-card">
        <span>APIs</span>
        <strong>{apiCount}</strong>
      </div>
      <div className="runtime-card">
        <span>Roles</span>
        <strong>{roleCount}</strong>
      </div>
      <div className="runtime-card">
        <span>{appSpec.billing?.enabled ? "Billing Plans" : "Page Type"}</span>
        <strong>{appSpec.billing?.enabled ? premiumPlans : page.id.replaceAll("_", " ")}</strong>
      </div>
    </div>
  );
}

export function AppRenderer({ appSpec }: { appSpec: AppSpec }) {
  const entryRoute = appSpec.runtime.entryRoute || appSpec.pages[0]?.route || "/";
  const [activeRoute, setActiveRoute] = useState(entryRoute);

  useEffect(() => {
    setActiveRoute(entryRoute);
  }, [entryRoute, appSpec.app.name]);

  const activePage = useMemo(
    () => appSpec.pages.find((page) => page.route === activeRoute) ?? appSpec.pages[0],
    [activeRoute, appSpec.pages]
  );
  const entity = activePage?.entity ? appSpec.dataModel.find((item) => item.name === activePage.entity) : undefined;
  const hasBilling = Boolean(appSpec.billing?.enabled);

  if (!activePage) {
    return <div className="empty-state"><h2>No runtime pages</h2><p>The AppSpec did not include renderable pages.</p></div>;
  }

  return (
    <section className="runtime-shell">
      <aside className="runtime-sidebar">
        <div className="runtime-brand">
          <strong>{appSpec.app.name}</strong>
          <span>{appSpec.app.appType}</span>
        </div>
        <nav>
          {appSpec.pages.map((page) => (
            <button
              className={page.route === activePage.route ? "selected" : ""}
              key={`${page.id}-${page.route}`}
              type="button"
              onClick={() => setActiveRoute(page.route)}
            >
              <span>{page.title}</span>
              <small>{page.route}</small>
            </button>
          ))}
        </nav>
      </aside>

      <div className="runtime-page">
        <header className="runtime-page-header">
          <div>
            <h2>{activePage.title}</h2>
            <p>{activePage.route} · {pageSummary(activePage)}</p>
          </div>
          <BadgeRow page={activePage} hasBilling={hasBilling} />
        </header>

        {isDashboardLike(activePage) && <DashboardCards appSpec={appSpec} page={activePage} />}

        {activePage.components.map((component) => {
          if (component.type === "table") {
            return <TableRenderer component={component} entity={appSpec.dataModel.find((item) => item.name === component.entity)} key={component.id} />;
          }
          if (component.type === "form") {
            return <FormRenderer component={component} entity={appSpec.dataModel.find((item) => item.name === component.entity)} key={component.id} />;
          }
          return <p className="runtime-text" key={component.id}>{component.text}</p>;
        })}

        {entity && activePage.components.length === 0 && (
          <>
            <TableRenderer entity={entity} />
            <FormRenderer entity={entity} />
          </>
        )}
      </div>
    </section>
  );
}
