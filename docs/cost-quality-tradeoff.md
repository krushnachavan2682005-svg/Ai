# Cost Quality Tradeoff

The compiler pipeline should make quality observable at each stage so expensive model calls can be targeted where they matter.

Planned tradeoffs:

- Cheap deterministic validators before repair
- Small repair prompts for localized failures
- Runtime simulation before user-facing preview
- Evaluation datasets split between common product prompts and edge cases
