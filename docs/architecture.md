# AppSpec Compiler Architecture

AppSpec Compiler is structured as a pipeline, not a one-shot prompt demo.

Planned stages:

1. Intent extraction
2. System design
3. Schema generation
4. Refinement
5. Structural validation
6. Cross-layer validation
7. Repair
8. Runtime simulation

The first scaffold implements shared AppSpec types, the Zod structural schema, cross-layer validation scaffolding, and a Fastify health route.
