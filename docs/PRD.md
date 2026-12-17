# Product requirements — Phase 1

## Product and audience

FlowArch helps developers and architects describe software systems visually. A project is an
editable graph of technologies and directional connections. The primary workflow is a local
desktop editor with portable JSON files. No user account or network service is involved.

## Delivered scope and acceptance criteria

| Area           | Acceptance criteria                                                                                         |
| -------------- | ----------------------------------------------------------------------------------------------------------- |
| Projects       | Create, rename, save, open saved projects, restore last opened document                                     |
| Library        | 35 technologies in six categories, local icons, search, click-to-add, native drag/drop                      |
| Canvas         | Pan/zoom, grid, snap toggle, minimap, fit view, move nodes, ports, edge creation, multi-selection, deletion |
| Node inspector | Label, description, background/border colors, width/height, X/Y, duplicate and delete                       |
| Edge inspector | Label, color, width, Bezier/straight/step geometry, forward/reverse/both/no arrows                          |
| History        | Reversible changes, one checkpoint per pointer drag, bounded history, redo branching                        |
| Storage        | Debounced IndexedDB save, manual save, visible status, surfaced failures                                    |
| Files          | Validated JSON import as an independent local copy, JSON export, descriptive errors                         |
| Interface      | English, light/dark, resizable panels, labeled controls, shortcuts, visible focus states                    |
| Timeline       | Collapsible structural placeholder with an explicit future-phase notice                                     |

The first launch includes a modifiable example; new projects remain blank. Selection and viewport
navigation are UI changes and do not enter document history.

## Integrity and performance

Strict TypeScript and Zod enforce schema v1. Validation checks finite coordinates, size/color
constraints, registered technologies, unique IDs, and valid edge endpoints. Imported text is
rendered as plain React text. File and element limits bound import work.

Changes use immutable structural sharing. Nodes are memoized; adapter data identities stay stable
for unchanged domain objects. History is capped at 100 snapshots. This phase targets ordinary
architecture diagrams, not a benchmark guarantee at the validation maximum.

## Non-goals

Animation playback, keyframes, media encoding, Remotion, GIF/MP4 downloads, server persistence,
AI generation, collaboration, mobile editing, icon uploads, automatic graph layout, and PWA caching.

## Verification

Required gates are strict production compilation, lint with no warnings, unit/integration tests,
and Chromium workflow tests. Tests cover serialization, validation, state, persistence, and usable
editor workflows. Cross-browser and screen-reader audits remain follow-up work; labeled controls
alone are not a full accessibility certification.

## Phase 2 increment — Scenario discovery and playback

The public entry point is now a responsive scenario gallery with 20 distinct architecture examples.
The Phase 1 editor moves to `/sandbox` and keeps its project lifecycle. Requirements for this increment:

- Discover scenarios by category, difficulty, text, technology and duration/title sorting.
- Open a read-only architecture with deterministic, narrated packet animation and meaningful service states.
- Control play/pause, replay, restart, speed, step selection and absolute timeline seeking.
- Explore distinct successful, alternate and failure paths where applicable.
- Copy a scenario's graph explicitly into an independent Sandbox project without altering saved work.
- Preserve browser history, direct links, themes, existing JSON files and IndexedDB projects.
- Keep gallery viewing separate from persistence and make simulated timing explicit.

Custom animation authoring/persistence and GIF/MP4 rendering remain outside this increment.
