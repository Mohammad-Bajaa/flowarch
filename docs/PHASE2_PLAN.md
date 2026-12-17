# Phase 2 — Scenario gallery and playback

1. Move the existing editor to `/sandbox`, preserving v1 files, IndexedDB and editor behavior.
2. Introduce 20 curated, versioned scenario definitions with validated graphs and narrated timelines.
3. Implement a pure timeline evaluator and geometry, then a local playback clock with pause, replay,
   scrubbing, step navigation and speed controls. Do not introduce media export or external services.
4. Build a searchable, filterable home gallery and an interactive scenario viewer. Allow users to
   explicitly copy a scenario's graph into Sandbox without modifying the original or existing projects.
5. Test all definitions, timing boundaries, routing, playback and project isolation; rerun Phase 1 checks.

Custom animation authoring and animation persistence in Sandbox remain a later Phase 2 increment.
Scenario playback is a separate document type; existing project schema v1 remains compatible.

## Completed validation

All five steps are complete for this increment. Strict production build and warning-free lint pass.
21 unit/integration tests and nine Chromium workflow tests pass, including the original four editor
workflows, all 20 scenario routes, playback, reverse response arrows, filters, copying templates,
pending-save navigation, no persistence from viewing scenarios, and mobile layouts down to 320 px.
No browser console or page errors were recorded. No runtime dependencies were added.
