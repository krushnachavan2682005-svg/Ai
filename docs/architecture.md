# AppSpec Compiler Architecture

AppSpec Compiler is structured as a pipeline, not a one-shot prompt demo.

Pipeline stages:

1. Mode selection
2. Intent extraction
3. System design
4. Schema generation
5. Refinement
6. Structural validation
7. Cross-layer validation
8. Repair
9. Runtime simulation

## Runtime Modes

The default `LLM_MODE=mock` path uses deterministic parsing for stable demos and evaluation.

Optional `LLM_MODE=llm` uses an OpenAI-compatible provider for intent extraction only. LLM output is parsed as JSON, validated with Zod, normalized, and rejected if it is malformed or incomplete. Any LLM failure falls back to the deterministic intent extractor and is recorded in `pipelineTrace`.

LLM output never generates executable code and never bypasses validation, repair, or runtime simulation.

Schema generation is intentionally deterministic for reliability.
