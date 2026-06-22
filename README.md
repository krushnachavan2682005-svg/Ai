# AppSpec Compiler

AppSpec Compiler converts natural language product requirements into a strict, validated, repairable AppSpec JSON configuration.

## Modes

The compiler supports two modes through environment variables:

```bash
LLM_MODE=mock # mock | llm
LLM_PROVIDER=openai_compatible
LLM_API_KEY=
LLM_BASE_URL=
LLM_MODEL=
LLM_TEMPERATURE=0.1
```

`mock` is the default. It uses the deterministic compiler pipeline and does not require an API key.

`llm` enables optional LLM-assisted intent extraction through an OpenAI-compatible chat completions API. If `LLM_API_KEY`, `LLM_BASE_URL`, or `LLM_MODEL` is missing, the compiler falls back to deterministic mode and records that fallback in `pipelineTrace`.

## Safety Model

LLM output is never trusted directly and never generates executable code. The LLM may only propose structured intent JSON. That intent is parsed, validated, normalized, and then passed into the same deterministic compiler pipeline:

1. System design
2. Schema generation
3. Refinement
4. Zod schema validation
5. Cross-layer validation
6. Targeted repair
7. Runtime simulation

Schema generation remains deterministic for reliability. This keeps the project compiler-like: model output can assist interpretation, but validated compiler stages decide whether the AppSpec is executable.
