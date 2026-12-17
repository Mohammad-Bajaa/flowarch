# Architecture

## Portfolio workflows

Formal Correspondence Management joins the catalog with six journeys and explicit implementation
notes separating current physical deletion from the required soft-delete policy. Shared branding
uses a local logo and reusable circular BrandBadge only on project cards, beside Built for FMFB.
Workflow lanes, nodes and Sandbox do not render bank badges. Optional legacy node-brand metadata
under schema v1 remains accepted for compatibility with saved files; it requires no migration.
See [the case](FORMAL_CORRESPONDENCE.md).

The home page uses `features/scenarios/portfolio.ts` to list independent project cases.
Transaction Archiving and Operational Event Lifecycle each supply their own narrative,
workflow definition and Sandbox architecture template. Shared `CaseStudy` metadata keeps
project-specific state labels, implementation notes and technology claims out of generic UI.
Operational Events lists only mechanisms confirmed in its supplied description, without
inheriting the archiving application's framework or database.

`workflow/model.ts` defines actions, responsibility lanes, typed connections and journeys,
independently of React Flow. `workflowTimeline` adapts each journey to the shared deterministic
clock. State and illustrative activity derive from the timeline prefix. Full-route membership
derives separately from every step's edge IDs and their endpoint nodes, so selecting a journey
lights the entire route immediately, regardless of playback time or play/pause state.

The SVG diagram uses fixed connector widths and `markerUnits="userSpaceOnUse"` for arrowheads.
Highlighting changes color; the active step adds a frame-driven dash overlay without enlarging
the line or arrow. HTML action buttons provide keyboard inspection. Sandbox still uses the
separate versioned Project model and React Flow adapter described below.

Project descriptions document real-system behavior; the local viewer does not execute event
transitions, send email, contact operational systems or implement a production audit log.

## Data flow

```mermaid
flowchart LR
  UI[Library / inspector / toolbar] --> Commands[Zustand document commands]
  Commands --> Project[Renderer-independent Project v1]
  Project --> Adapter[Canvas adapter]
  Adapter --> Canvas[React Flow]
  Canvas --> Commands
  Project --> Validation[Zod / serialization]
  Validation --> Files[JSON files]
  Validation --> Repository[IndexedDB repository]
  Repository --> Session[Project session lifecycle]
  Session --> Commands
```

## Feature boundaries

`domain/project.ts` defines the source of truth as plain JSON-compatible data, inferred from
Zod schemas. It imports no React or React Flow types. Nodes describe a technology, text, position,
dimensions, and colors. Edges describe endpoint IDs, semantic cardinal ports, label, style, and
arrow direction. Technology IDs resolve against the central registry, which contains no React
components. Generic glyph names and SVG paths are data; `components/Icon.tsx` renders them.

UI calls commands in `features/editor/store.ts`. Selection is stored alongside, but outside, the
project document. Project replacement clears selection and history. The canvas maps domain data
into React Flow objects through `features/canvas/adapter.ts`; measurements, selection flags, marker
definitions, and renderer handle IDs never enter JSON. Unchanged node data objects are cached with
a WeakMap to support memoized node rendering.

## State and undo

Zustand exposes commands for additions, edits, duplication, connections, deletion, movement, undo,
and redo. Edits use immutable updates and structural sharing. A commit records the previous
project, clears redo history, and updates the document timestamp. History keeps 100 snapshots.
Deleting nodes removes incident edges in the same commit.

Pointer drags create a checkpoint at drag start, then stream positions without recording a
snapshot for each pointer event. A multi-node drag is one user action. Selection and navigation
are not undoable. Inspector text/number/color drafts commit on blur, avoiding a history entry
for each keystroke. History is session-local, not serialized.

## Persistence and concurrency

The `flowarch` IndexedDB database uses version 1 with `projects` and `settings` stores. Project
rows contain an ID and validated JSON. One transaction writes a project and its last-opened ID,
so restore metadata cannot advance independently. Database format and project schema versions
are distinct concerns.

`useProjectSession` restores before mounting the canvas, subscribes to document changes, and
debounces saves by 650 ms. Save promises are serialized so earlier writes cannot finish after
newer writes in this session. Switching projects flushes the current document first. If that
save fails, switching is blocked and JSON export remains available. Visibility/pagehide events
make a best-effort flush; browser termination can still interrupt a write.

Different tabs are independent editors with last-write-wins persistence. There is no cross-tab
synchronization or locking. Local storage holds only the theme preference, guarded so unavailable
preference storage does not prevent editing. Project data, fonts, and icons require no external
runtime network requests.

## Scenario library and routing (Phase 2)

The native History API routes `/` to the gallery, `/scenarios/:id` to a viewer, and `/sandbox` to
the original editor. `useSyncExternalStore` subscribes to push/replace navigation and popstate;
links preserve native modified-click/new-tab behavior. Page modules are lazy-loaded. Static hosts
must serve `index.html` for application routes. A shared theme provider handles all routes.

Curated scenario schema v1 embeds a graph project v1 plus validated, narrated timeline variants.
It is a separate contract and does not change saved editor documents. The evaluator and cubic
geometry in `features/playback` are renderer-neutral pure functions. The browser clock is separate
from evaluation, so pausing, scrubbing and speed changes all use the same state reconstruction.
See [scenario contracts and extension guide](SCENARIOS.md).

Watching a scenario never touches editor state or IndexedDB. An explicit template copy creates
a deep-cloned graph with a new project ID after saving the current document. The in-memory editor
survives page navigation; disk restore occurs only on its first mount. A module-level save queue
preserves write order across editor instances, and unmount cleanup flushes pending changes even
when navigation occurs through browser history.

## Schema and file trust

`schemaVersion: 1` is explicit. Future versions are rejected. A future upgrade should add pure
version-to-version migrations at the parse boundary, then validate the migrated document before
replacement. No speculative migration framework is installed.

Import enforces a 10 MB limit, known technologies, bounded arrays, finite coordinates, dimension
ranges, six-digit hex colors, text lengths, unique element IDs, and valid endpoints. Zod removes
unknown object fields. Failed parsing never replaces the document. Imports receive new local
project IDs so re-importing cannot silently overwrite original local copies. Exports validate
again and contain no transient renderer state.

## UI and dependencies

React, strict TypeScript and Vite provide the shell. Tailwind v4 is integrated through its Vite
plugin; custom CSS tokens establish light/dark themes. React Flow handles graph interactions.
Zustand handles state; Zod validates files. Lucide and tree-shaken Simple Icons are bundled.
Native IndexedDB avoids another storage dependency; native dialog, pointer events and drag/drop
avoid a UI framework. Production chunks separate canvas and schema dependencies.

Panels use a grid with pointer- and keyboard-resizable separators. UI-only state lives in feature
components. Vitest, fake-indexeddb, Oxlint and Playwright are development-only dependencies.

## Animation and Remotion boundary

Future animation data should reference stable domain node/edge IDs and use an explicit clock
(e.g. frame numbers with a project frame rate). Put animation evaluation in a pure module taking
a project, timeline, and frame and returning renderer-neutral visual state. Build separate
adapters for editor preview and Remotion compositions. Neither renderer should own project
data. Add schema v2 plus a v1 migration when requirements are concrete.

Sandbox's timeline feature reserves a collapsible bottom region for custom animation authoring.
Curated scenarios now have a separate functional playback timeline and pure evaluator. No Remotion
package or media encoder is installed. Custom animation persistence will require an explicit future
project schema migration; scenario playback alone does not change project files.
