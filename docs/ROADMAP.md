# Roadmap

Formal Correspondence Management is now represented with six journeys and a documented gap
between current deletion and desired retention. Three projects share circular bank-service
branding with a local asset. Correcting deletion in the original correspondence application
is outside this visual portfolio repository. Unmark Dormant still needs its project description.

Current portfolio increment: the home page is a concise project gallery. Transaction Archiving
opens a single branched workflow with four responsibility lanes, three highlighted journeys,
per-action technology inspection, separate review/storage state and illustrative history.
Project background and contribution are expandable on the project page.
Operational Event Lifecycle now adds five journeys covering department completion, no-assignment
closure, Risk revision, blocked closure and mail failure without rollback. All journeys highlight
their full route immediately; arrow and connector sizes stay fixed during playback. See
[the operational-event case](OPERATIONAL_EVENTS.md) for documented rules and limitations.
See [the case study](TRANSACTION_ARCHIVING.md). Earlier generic gallery counts below describe
the previous increment. Further real project cases require confirmed details. Verification is
currently suspended at the user's request; historical check references are not current results.

## Phase 1 — Core architecture editor

Implemented: versioned model, 35-component registry, visual graph editing, inspectors, selection,
connections, history, local projects, JSON import/export, persistence, themes, resizable panels,
keyboard shortcuts, automated tests, and a reserved timeline region.

## Phase 2 — Data-flow authoring and preview

First increment delivered: a 20-scenario home gallery, 29 narrated paths, deterministic packet
playback, pause/replay/seeking/speed, read-only interactive graphs, and explicit graph copies into
Sandbox. Existing project schema v1 remains unchanged. See [scenario guide](SCENARIOS.md).

Remaining work for custom animation authoring:

1. Define animation use cases and schema v2, including a tested v1 migration.
2. Introduce renderer-independent tracks referencing node/edge IDs, durations, ordering, and styles.
3. Implement a deterministic pure frame evaluator and a controllable playback clock.
4. Build track editing, scrubbing, selection, and play/pause preview using that evaluator.
5. Include animation commands in history and persistence; validate broken references.
6. Test frame evaluation, timing boundaries, migration, and timeline editing.

Before scaling, measure interaction and history memory on representative large graphs. Follow-up
quality work includes Firefox/WebKit coverage, contrast and screen-reader audits, cross-tab
coordination, viewport persistence, and project deletion with recovery.

## Phase 3 — Rendering and media export

Add a Remotion adapter consuming the same model and evaluated animation frames. Design GIF/MP4
encoding, local rendering capabilities, progress/cancellation, fonts, resolution/frame-rate
controls, and licensing requirements explicitly. Keep browser editing independent of rendering
availability and avoid a hosted backend as an implicit dependency.

## Later possibilities

Reusable templates, registry extensions, grouping, auto-layout, importers, and optional offline
caching. Scope these from usage; no speculative plugin system or server architecture is included.
