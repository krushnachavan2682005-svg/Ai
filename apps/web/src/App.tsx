import { useMemo, useState } from "react";
import type { CompileResult, EvaluationCaseResult, EvaluationMetrics, PipelineTraceItem, RepairHistoryItem, ValidationIssue } from "@appspec/compiler";

import { AppRenderer } from "./runtime/AppRenderer";
import "./styles.css";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "";

const samplePrompts = [
  {
    label: "CRM",
    prompt: "Build a CRM with login, contacts, dashboard, role-based access, and premium plan with payments. Admins can see analytics."
  },
  {
    label: "Inventory",
    prompt: "Build an inventory system for multiple shops with products, stock alerts, shopkeeper and admin roles."
  },
  {
    label: "LMS",
    prompt: "Build an LMS with courses, students, teachers, quizzes, and certificates."
  },
  {
    label: "Ecommerce",
    prompt: "Build an ecommerce admin with products, orders, customers, payments, and analytics."
  },
  {
    label: "Vague",
    prompt: "Build an app."
  }
];

type TabId = "json" | "validation" | "runtime" | "trace";

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "json", label: "Generated JSON" },
  { id: "validation", label: "Validation Report" },
  { id: "runtime", label: "Runtime Preview" },
  { id: "trace", label: "Pipeline Trace" }
];

function compilerModeLabel(result: CompileResult | null): string | null {
  const modeTrace = result?.pipelineTrace.find((item) => item.stage === "llm_mode");
  if (!modeTrace) {
    return null;
  }
  return modeTrace.summary.includes("Mode: llm") ? "Mode: LLM assisted" : "Mode: Mock deterministic";
}

function statusClass(status: string): string {
  if (status === "PASS") {
    return "badge badge-pass";
  }
  if (status === "REPAIRED") {
    return "badge badge-repaired";
  }
  return "badge badge-failed";
}

function IssueList({ title, issues }: { title: string; issues: ValidationIssue[] }) {
  return (
    <section className="report-section">
      <h3>{title}</h3>
      {issues.length === 0 ? (
        <p className="muted">None</p>
      ) : (
        <div className="issue-list">
          {issues.map((issue, index) => (
            <article className="issue-row" key={`${issue.code}-${issue.path}-${index}`}>
              <div>
                <strong>{issue.code}</strong>
                <p>{issue.message}</p>
              </div>
              <span className="issue-meta">{issue.layer} · {issue.path}</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function RepairHistory({ repairs }: { repairs: RepairHistoryItem[] }) {
  return (
    <section className="report-section">
      <h3>Repair History</h3>
      {repairs.length === 0 ? (
        <p className="success-note">No repairs needed. AppSpec passed validation.</p>
      ) : (
        <div className="repair-list">
          {repairs.map((repair, index) => (
            <article className="repair-row" key={`${repair.layer}-${index}`}>
              <span className="badge badge-neutral">{repair.layer}</span>
              <div>
                <strong>{repair.issue}</strong>
                <p>{repair.action}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function ValidationReportView({ result }: { result: CompileResult }) {
  const report = result.validationReport;

  return (
    <div className="validation-grid">
      <section className="metric-strip">
        <div className="metric-item">
          <span>Status</span>
          <strong className={statusClass(report.status)}>{report.status}</strong>
        </div>
        <div className="metric-item">
          <span>Executable</span>
          <strong>{String(report.executable)}</strong>
        </div>
        <div className="metric-item">
          <span>Retry Count</span>
          <strong>{report.retryCount}</strong>
        </div>
      </section>
      <IssueList title="Errors" issues={report.errors} />
      <IssueList title="Warnings" issues={report.warnings} />
      <section className="report-section">
        <h3>Repaired Items</h3>
        {report.repairedItems.length === 0 ? (
          <p className="muted">None</p>
        ) : (
          <ul className="compact-list">
            {report.repairedItems.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        )}
      </section>
      <RepairHistory repairs={result.repairHistory} />
    </div>
  );
}

function traceStatusClass(status: PipelineTraceItem["status"]): string {
  if (status === "completed") {
    return "badge badge-pass";
  }
  if (status === "fallback") {
    return "badge badge-repaired";
  }
  return "badge badge-failed";
}

function PipelineTrace({ trace }: { trace: PipelineTraceItem[] }) {
  return (
    <div className="trace-list">
      {trace.map((item, index) => (
        <article className="trace-row" key={`${item.stage}-${index}`}>
          <div className="trace-index">{index + 1}</div>
          <div>
            <div className="trace-heading">
              <strong>{item.stage.replaceAll("_", " ")}</strong>
              <span className={traceStatusClass(item.status)}>{item.status}</span>
            </div>
            <p>{item.summary}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function EvaluationMetricCards({ metrics }: { metrics: EvaluationMetrics }) {
  const cards = [
    ["Total Cases", metrics.totalCases],
    ["Success Rate", `${Math.round(metrics.successRate * 100)}%`],
    ["Repaired", metrics.repairedCount],
    ["Failed", metrics.failedCount],
    ["Avg Retries", metrics.averageRetries],
    ["Avg Latency", `${metrics.averageLatencyMs} ms`],
    ["Executable", metrics.executableCount],
    ["Total Repairs", metrics.totalRepairs]
  ];

  return (
    <section className="evaluation-metrics">
      {cards.map(([label, value]) => (
        <div className="metric-item" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </section>
  );
}

function EvaluationResultsTable({ results }: { results: EvaluationCaseResult[] }) {
  return (
    <div className="evaluation-table-wrap">
      <table className="evaluation-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Prompt</th>
            <th>Status</th>
            <th>Executable</th>
            <th>Retries</th>
            <th>Latency</th>
            <th>Repairs</th>
            <th>Errors</th>
            <th>Warnings</th>
            <th>App Type</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={result.id}>
              <td>{result.category}</td>
              <td className="prompt-cell">{result.prompt}</td>
              <td><span className={statusClass(result.status)}>{result.status}</span></td>
              <td>{String(result.executable)}</td>
              <td>{result.retryCount}</td>
              <td>{result.latencyMs} ms</td>
              <td>{result.repairCount}</td>
              <td>{result.errorCount}</td>
              <td>{result.warningCount}</td>
              <td>{result.appType}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RepairedExamples({ results }: { results: EvaluationCaseResult[] }) {
  const repairedExamples = results.filter((result) => result.repairHistory.length > 0).slice(0, 3);

  return (
    <section className="report-section">
      <h3>Repaired Examples</h3>
      {repairedExamples.length === 0 ? (
        <p className="success-note">No repaired examples in this evaluation run.</p>
      ) : (
        <div className="repair-list">
          {repairedExamples.map((example) => (
            <article className="repair-example" key={example.id}>
              <div className="repair-example-heading">
                <strong>{example.prompt}</strong>
                <span className={statusClass(example.status)}>{example.status}</span>
              </div>
              <ul className="compact-list">
                {example.repairHistory.map((repair, index) => (
                  <li key={`${example.id}-${index}`}>{repair.issue}: {repair.action} ({repair.layer})</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function EvaluationPanel({ metrics, loading, error, onRun }: { metrics: EvaluationMetrics | null; loading: boolean; error: string | null; onRun: () => void }) {
  return (
    <section className="evaluation-panel">
      <div className="evaluation-header">
        <div>
          <h2>Evaluation Framework</h2>
          <p>Runs the deterministic compiler over product prompts and edge cases.</p>
        </div>
        <button className="primary-button" disabled={loading} type="button" onClick={onRun}>
          {loading ? "Running Evaluation..." : "Run Evaluation"}
        </button>
      </div>
      {error && <div className="error-banner">{error}</div>}
      {metrics ? (
        <div className="evaluation-results">
          <EvaluationMetricCards metrics={metrics} />
          <RepairedExamples results={metrics.results} />
          <EvaluationResultsTable results={metrics.results} />
        </div>
      ) : (
        <p className="muted">No evaluation run yet.</p>
      )}
    </section>
  );
}

export function App() {
  const [prompt, setPrompt] = useState(samplePrompts[0].prompt);
  const [result, setResult] = useState<CompileResult | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("json");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copyState, setCopyState] = useState("Copy JSON");
  const [evaluationMetrics, setEvaluationMetrics] = useState<EvaluationMetrics | null>(null);
  const [evaluationLoading, setEvaluationLoading] = useState(false);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);

  const formattedJson = useMemo(() => result ? JSON.stringify(result.appSpec, null, 2) : "", [result]);
  const compilerMode = compilerModeLabel(result);

  async function generateAppSpec() {
    const trimmedPrompt = prompt.trim();
    setError(null);
    setCopyState("Copy JSON");

    if (!trimmedPrompt) {
      setError("Enter a prompt before generating an AppSpec.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmedPrompt })
      });

      if (!response.ok) {
        const message = response.status >= 500
          ? "Backend compiler service is unavailable. Start the API server and try again."
          : "The compiler API rejected the request.";
        throw new Error(message);
      }

      const data = await response.json() as CompileResult;
      setResult(data);
      setActiveTab("json");
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Unable to reach the compiler API.";
      setError(message.includes("Failed to fetch") ? "Backend unavailable. Start the API server on port 3000 and try again." : message);
    } finally {
      setIsLoading(false);
    }
  }

  async function runEvaluation() {
    setEvaluationError(null);
    setEvaluationLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/evaluate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: "all" })
      });

      if (!response.ok) {
        throw new Error(response.status >= 500 ? "Backend evaluation service is unavailable." : "The evaluation API rejected the request.");
      }

      const data = await response.json() as EvaluationMetrics;
      setEvaluationMetrics(data);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Unable to run evaluation.";
      setEvaluationError(message.includes("Failed to fetch") ? "Backend unavailable. Start the API server on port 3000 and try again." : message);
    } finally {
      setEvaluationLoading(false);
    }
  }

  async function copyJson() {
    if (!formattedJson) {
      return;
    }
    await navigator.clipboard.writeText(formattedJson);
    setCopyState("Copied");
    window.setTimeout(() => setCopyState("Copy JSON"), 1600);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <h1>AppSpec Compiler</h1>
          <p>Natural language → validated executable app configuration</p>
        </div>
        <div className="topbar-badges">
          {compilerMode && <span className="badge badge-neutral">{compilerMode}</span>}
          {result && <span className={statusClass(result.validationReport.status)}>{result.validationReport.status}</span>}
        </div>
      </header>

      <section className="workspace-grid">
        <aside className="prompt-panel">
          <div className="panel-heading">
            <h2>Prompt</h2>
            <span>{prompt.length} chars</span>
          </div>
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Describe the app you want to compile..."
            rows={12}
          />
          <button className="primary-button" disabled={isLoading} onClick={generateAppSpec}>
            {isLoading ? "Compiling..." : "Generate AppSpec"}
          </button>
          {error && <div className="error-banner">{error}</div>}

          <div className="sample-section">
            <h3>Sample Prompts</h3>
            <div className="sample-list">
              {samplePrompts.map((sample) => (
                <button key={sample.label} type="button" onClick={() => setPrompt(sample.prompt)}>
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="result-panel">
          {!result ? (
            <div className="empty-state">
              <h2>Compiler output appears here</h2>
              <p>Generate an AppSpec to inspect JSON, validation, runtime rendering, and pipeline trace.</p>
            </div>
          ) : (
            <>
              <nav className="tabs" aria-label="Result tabs">
                {tabs.map((tab) => (
                  <button
                    className={activeTab === tab.id ? "active" : ""}
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>

              <div className="tab-surface">
                {activeTab === "json" && (
                  <section className="json-view">
                    <div className="tab-toolbar">
                      <h2>Generated JSON</h2>
                      <button className="secondary-button" type="button" onClick={copyJson}>{copyState}</button>
                    </div>
                    <pre>{formattedJson}</pre>
                  </section>
                )}
                {activeTab === "validation" && <ValidationReportView result={result} />}
                {activeTab === "runtime" && <AppRenderer appSpec={result.appSpec} />}
                {activeTab === "trace" && <PipelineTrace trace={result.pipelineTrace} />}
              </div>
            </>
          )}
        </section>
      </section>

      <EvaluationPanel metrics={evaluationMetrics} loading={evaluationLoading} error={evaluationError} onRun={runEvaluation} />
    </main>
  );
}


