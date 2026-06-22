# AppSpec Compiler

Natural language to validated executable app configuration.

AppSpec Compiler is an AI Engineer screening MVP that turns product requirements into a strict AppSpec JSON, validates it across layers, repairs safe structural issues, simulates runtime renderability, and previews the generated app configuration in React.

## Problem Statement

One-shot prompt demos can generate impressive-looking JSON, but they often fail at consistency, validation, repairability, and execution. The goal here is to show a compiler-like approach for AI-assisted app generation: model or mock output is only one input to a staged system that checks and improves the result before it is shown as executable.

## What This Project Builds

- A TypeScript monorepo with compiler, API, and React frontend workspaces
- A deterministic AppSpec compiler pipeline for stable demos and evaluation
- Optional LLM-assisted intent extraction with safe fallback
- Fastify API endpoints for generation and evaluation
- React dashboard UI for prompts, generated JSON, validation, runtime preview, pipeline trace, and evaluation metrics
- Config-driven runtime preview that renders pages, tables, forms, roles, and premium badges from AppSpec JSON
- Evaluation framework that runs 20 prompts through the compiler and reports aggregate metrics

## What This Project Does Not Claim

- It is not a production app generator.
- It does not generate executable application code.
- It does not connect to a real database.
- It does not integrate real payments.
- It does not blindly trust LLM output.
- It is not a Base44 clone or one-shot prompt demo.

## Architecture Pipeline

```text
User prompt
  -> Mode selection
  -> Intent extraction
  -> System design
  -> Schema generation
  -> Refinement
  -> Zod schema validation
  -> Cross-layer validation
  -> Targeted repair
  -> Runtime simulation
  -> AppSpec JSON + reports + preview
```

## Why This Is Compiler-Like

The system separates parsing, intermediate design, schema generation, validation, repair, and execution simulation. Each stage has a clear responsibility and produces traceable output. The final AppSpec is not accepted because a model said it is valid; it is accepted only after deterministic checks pass.

## Multi-Stage Pipeline

- **Intent extraction:** Detects app type, entities, roles, features, auth, billing, analytics, ambiguity, and assumptions.
- **System design:** Converts intent into intermediate architecture: entities, pages, APIs, roles, permissions, and business rules.
- **Schema generation:** Produces strict AppSpec JSON from the intermediate design.
- **Refinement:** Normalizes names, routes, CRUD APIs, dashboard/login defaults, roles, and runtime navigation.
- **Validation:** Runs Zod structural checks and cross-layer consistency checks.
- **Repair:** Applies targeted fixes where safe, such as adding missing fields, roles, APIs, billing config, or unique routes.
- **Runtime simulation:** Verifies that the generated AppSpec can be rendered by the config-driven preview.

## AppSpec Contract

The AppSpec includes:

- app metadata and app type
- assumptions
- data model entities and fields
- pages/screens and components
- API resources
- auth roles
- permissions
- business rules
- optional mock billing config
- runtime navigation
- actions

The React runtime reads this configuration directly. It does not hardcode a CRM, LMS, or ecommerce UI.

## Validation Rules

Validation includes structural and cross-layer rules such as:

- page routes must be unique
- page entities must exist in the data model
- API entities must exist in the data model
- API request and response fields must exist on the matching entity
- referenced roles must exist
- admin-only pages require an admin role
- premium-gated pages require billing config
- entities should have list/read APIs
- runtime simulation must pass before `executable` is true

## Repair Engine Examples

The repair engine does not regenerate the whole AppSpec. It applies local fixes such as:

- adding a minimal missing entity with `id`, `name`, and `created_at`
- adding a missing field referenced by an API or component
- adding a missing role referenced by permissions or protected pages
- adding mock billing config for premium-gated features
- renaming duplicate routes deterministically
- adding login page when auth is required
- adding basic entity APIs when missing

Every repair is recorded in `repairHistory`.

## Runtime Preview

The frontend includes a config-driven runtime preview that renders from `appSpec.pages` and `appSpec.dataModel`:

- sidebar navigation from generated pages
- page title and route
- dashboard metrics
- table previews for entity pages
- create form previews from entity fields
- role-gated/admin badges
- premium locked badges when billing rules apply

## Evaluation Framework

`POST /evaluate` runs 20 prompts through the actual compiler pipeline:

- 10 product prompts
- 10 edge cases

Metrics include:

- total cases
- success count and success rate
- repaired count
- failed count
- average retries
- average latency
- failure type counts
- total repairs
- executable count
- per-case results

These metrics are computed from real compiler runs, not hardcoded.

## Cost vs Quality Tradeoff

The default deterministic mode is cheap, fast, stable, and testable. Optional LLM mode can improve open-ended intent extraction, but it is intentionally limited to structured intent assistance. Schema generation remains deterministic for reliability. This keeps expensive or unstable model behavior away from the final executable contract.

## Mock Mode vs LLM-Assisted Mode

Configuration is controlled by environment variables:

```bash
LLM_MODE=mock
LLM_PROVIDER=openai_compatible
LLM_API_KEY=
LLM_BASE_URL=
LLM_MODEL=
LLM_TEMPERATURE=0.1
```

- `LLM_MODE=mock` is the default and requires no API key.
- `LLM_MODE=llm` attempts OpenAI-compatible intent extraction.
- If key, base URL, or model is missing, the compiler falls back to deterministic mode and records the fallback in `pipelineTrace`.
- LLM output is parsed as JSON, validated with Zod, normalized, and never trusted directly.

All outputs still pass through schema validation, cross-layer validation, targeted repair, and runtime simulation.

## How To Run Locally

Install dependencies:

```bash
npm install
```

Run typecheck:

```bash
npm run typecheck
```

Build all workspaces:

```bash
npm run build
```

Start the API:

```bash
npm run dev:api
```

Start the frontend:

```bash
npm run dev:web
```

Open the Vite URL, usually:

```text
http://127.0.0.1:5173
```

## API Endpoints

### `GET /health`

Returns service health.

### `POST /generate`

Request:

```json
{
  "prompt": "Build a CRM with login, contacts, dashboard, role-based access, and premium plan with payments. Admins can see analytics."
}
```

Response includes:

- `appSpec`
- `validationReport`
- `repairHistory`
- `executable`
- `pipelineTrace`

### `POST /evaluate`

Request:

```json
{
  "category": "all"
}
```

Allowed categories: `all`, `product`, `edge_case`.

## Demo Prompts

- Build a CRM with login, contacts, dashboard, role-based access, and premium plan with payments. Admins can see analytics.
- Build an inventory system for multiple shops with products, stock alerts, shopkeeper and admin roles.
- Build an LMS with courses, students, teachers, quizzes, and certificates.
- Build an ecommerce admin with products, orders, customers, payments, and analytics.
- Build an app.

## Limitations

- AppSpec coverage is intentionally small and MVP-oriented.
- Runtime preview is illustrative and config-driven, not a real deployed application.
- Billing and persistence are represented as configuration only.
- LLM-assisted mode currently supports intent extraction, while schema generation remains deterministic.
- The repair engine handles structural consistency, not full product reasoning.

## Future Improvements

- Broader AppSpec schema with workflows, relationships, and richer UI controls
- More adversarial evaluation datasets
- Optional LLM-assisted system design with strict intermediate schemas
- Snapshot tests for representative AppSpecs
- Export/import AppSpec files
- Visual diff of repairs between draft and final specs

## Deployment

### Backend on Render

Create a Render Web Service from this repository.

Build command:

```bash
npm install && npm run build:api
```

Start command:

```bash
npm run start:api
```

Recommended environment variables:

```bash
NODE_ENV=production
LLM_MODE=mock
LLM_PROVIDER=openai_compatible
LLM_API_KEY=
LLM_BASE_URL=
LLM_MODEL=
LLM_TEMPERATURE=0.1
```

Render provides `PORT`; the Fastify server listens on `process.env.PORT || 3000` and binds to `0.0.0.0` in production.

Health check path:

```text
/health
```

### Frontend on Vercel

Create a Vercel project using the `apps/web` workspace.

Build command:

```bash
npm run build:web
```

Output directory:

```text
apps/web/dist
```

Environment variable:

```bash
VITE_API_URL=https://your-render-backend-url.onrender.com
```

If `VITE_API_URL` is not set, the frontend falls back to local proxy paths such as `/generate` and `/evaluate` for development.
