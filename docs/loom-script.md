# Loom Video Script

## 0:00-0:30 Intro

Hi, this is AppSpec Compiler. It is an AI Engineer screening MVP that converts natural language app requirements into strict, validated, repairable AppSpec JSON with a config-driven runtime preview.

The key idea is that this is not a one-shot prompt demo. It treats app generation like a compiler pipeline.

## 0:30-1:10 Problem

A lot of AI app generation demos produce JSON or UI from a single prompt, but there is no strong contract. The output may have missing entities, broken routes, invalid permissions, or UI that cannot actually render.

This project focuses on reliability: every generated AppSpec must pass structural validation, cross-layer validation, targeted repair, and runtime simulation.

## 1:10-2:00 Architecture

The pipeline starts with intent extraction. It detects app type, entities, roles, features, auth, billing, analytics, ambiguity, and assumptions.

Then system design converts that intent into an intermediate architecture: pages, APIs, roles, permissions, and business rules.

Schema generation turns that design into AppSpec JSON. Refinement normalizes routes, entity names, CRUD APIs, login pages, dashboard pages, and runtime navigation.

After that, the compiler validates, repairs, and simulates execution before returning the final result.

## 2:00-2:45 Generate Demo

In the frontend, I will use the CRM sample prompt: build a CRM with login, contacts, dashboard, role-based access, premium plan with payments, and admin analytics.

When I click Generate AppSpec, the frontend calls `POST /generate`. The response includes the generated AppSpec, validation report, repair history, executable flag, and pipeline trace.

The Generated JSON tab shows the full AppSpec contract: metadata, assumptions, entities, pages, APIs, auth roles, permissions, billing config, runtime navigation, and actions.

## 2:45-3:25 Validation Report

The Validation Report tab shows status, executable flag, retry count, errors, warnings, repaired items, and repair history.

This is important because the app is not considered executable just because a prompt or model produced JSON. The AppSpec has to satisfy the schema and cross-layer rules.

## 3:25-3:55 Repair Example

The repair engine is targeted. For example, if a page references a missing entity, the repair engine can add a minimal entity. If an API references a missing field, it can add that field. If a premium feature lacks billing config, it can add mock billing config.

It does not blindly regenerate the whole AppSpec. Each repair is recorded with issue, action, and layer.

## 3:55-4:35 Runtime Preview

The Runtime Preview tab renders from the generated AppSpec. The sidebar comes from `appSpec.pages`. Entity pages render table and form previews from `appSpec.dataModel`. Protected pages show role-gated badges, admin pages show admin badges, and premium pages show premium locked badges.

This preview is not hardcoded to CRM. It reads the config and renders whatever AppSpec the compiler produced.

## 4:35-5:15 Evaluation Metrics

The Evaluation section runs 20 prompts through the real compiler pipeline: 10 product prompts and 10 edge cases.

The UI shows total cases, success rate, repaired count, failed count, average retries, average latency, executable count, total repairs, and a results table.

These metrics are not manually faked. They come from actually running `compileAppSpec` over the dataset.

## 5:15-6:05 LLM Safety And Fallback

The project defaults to mock deterministic mode, so no API key is required for the demo.

There is optional LLM-assisted mode using an OpenAI-compatible provider. The LLM can assist intent extraction only. It cannot generate executable code, and its output is not trusted directly.

If LLM config is missing or output is invalid, the compiler falls back to deterministic intent extraction and records that fallback in the pipeline trace.

Even in LLM mode, the output still goes through schema validation, cross-layer validation, targeted repair, and runtime simulation.

## 6:05-6:45 Tradeoffs And Limitations

The main tradeoff is reliability over breadth. Schema generation remains deterministic so the system can be evaluated consistently. The runtime preview is config-driven and illustrative, not a full production app.

Future improvements would include richer relationships, workflow logic, visual repair diffs, broader evaluation datasets, and optional LLM-assisted system design behind strict schemas.

The core point is that this is a controlled AppSpec compiler, not a prompt-to-app black box.
