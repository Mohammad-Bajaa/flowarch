# Guided scenarios — Phase 2, first increment

## Current portfolio catalog

Formal Correspondence Management adds six journeys, bringing the current portfolio to three
projects and fourteen journeys. Its retained-file soft-delete policy is explicitly pending
correction in the original application; current physical deletion is labeled accordingly.
Circular bank badges identify internal service ownership in workflows and Sandbox templates.
See [correspondence details](FORMAL_CORRESPONDENCE.md).

The home page is a project gallery featuring Transaction Archiving (three journeys),
Operational Event Lifecycle (five journeys) and Formal Correspondence Management (six journeys).
Each detail page shows one branched responsibility
workflow. Selecting a journey highlights all its connections and actions before playback;
the current step adds a flowing dash pattern without changing connector or arrow size. Action inspection
explains ownership, technologies and outcomes; the project narrative is expandable. The active
catalog excludes earlier generic demos. Waterfall connections, independent review/storage
context and illustrative action history explain the document lifecycle. See
[the archiving case](TRANSACTION_ARCHIVING.md) and [operational events](OPERATIONAL_EVENTS.md).
The gallery descriptions and counts below document
the earlier generic-demo increment, not the current public interface.

## Earlier routes and user experience

The home route `/` is the scenario library. It contains 20 scenarios across four categories, with
search by name, concepts or technology; category/difficulty filters; sorting; and a clear empty state.
Each card has a graph-derived thumbnail, stack icons, difficulty, default duration and step count.

`/scenarios/<id>` is a read-only simulation. The viewer includes pan/zoom, moving packets,
service states, narrated steps, seeking, pause/play/replay/restart, previous/next step, and speed.
29 paths across the 20 scenarios show successful flows, alternatives, failures and recovery. No
scene autoplays. Variant links use `?path=<variant-id>` and browser Back/Forward works between paths.

`/sandbox` retains the Phase 1 editor and its saved projects. Copying a scenario is an explicit action:
the editor flushes the current project, clones the template graph with a new project ID, then saves
the copy. Templates and their timelines remain unchanged. Viewing scenarios alone never opens IndexedDB.

## Catalog

| ID                       | Scenario                                 | Category                 |
| ------------------------ | ---------------------------------------- | ------------------------ |
| `order-checkout`         | From cart to confirmed order             | Applications             |
| `session-authentication` | A session's first request                | Applications             |
| `realtime-notifications` | One event. Every connected user.         | Applications             |
| `live-chat`              | A message across the room                | Applications             |
| `seat-reservation`       | Two people. One last seat.               | Applications             |
| `dashboard-aggregation`  | One dashboard, three services            | Applications             |
| `background-processing`  | Upload now. Process in the background.   | Data & messaging         |
| `product-search`         | From a product update to a search result | Data & messaging         |
| `event-analytics`        | Turn activity into insights              | Data & messaging         |
| `inventory-sync`         | One sale, consistent stock views         | Data & messaging         |
| `webhook-delivery`       | The same webhook, only one effect        | Data & messaging         |
| `cqrs-read-model`        | Write once. Read a different model.      | Data & messaging         |
| `cache-aside`            | The shortcut to a faster response        | Performance & scale      |
| `load-balancing`         | Share the traffic                        | Performance & scale      |
| `horizontal-autoscaling` | More traffic. More room.                 | Performance & scale      |
| `rate-limiting`          | A fair share of the API                  | Performance & scale      |
| `retry-and-dead-letter`  | When a job needs another chance          | Reliability & operations |
| `circuit-breaker`        | Keep serving when a dependency fails     | Reliability & operations |
| `blue-green-deployment`  | A new release, a controlled switch       | Reliability & operations |
| `centralized-logging`    | Follow one request through the noise     | Reliability & operations |

## Data contracts

Scenario schema v1 is a separate document from editable project schema v1. A scenario contains
metadata, a validated v1 project graph, learning goals and one or more variants. A variant contains
ordered steps. Each step has a positive duration, narration, optional metric, cumulative node-state
updates, and packet events referencing graph edge IDs. Packets have an offset, duration, direction
and tone. The schema checks references, packet bounds, node state references and unique variant IDs.
No migration of existing project files or IndexedDB stores is necessary for this increment.

Definitions live in four category modules under `src/features/scenarios/catalog/`. Add technologies
only through the existing technology registry. Use `defineScenario`, `step` and `variant` builders;
each definition is validated when the catalog loads. Keep titles, narration and graph IDs specific
to the scenario, and add tests for alternative paths rather than creating duplicate card content.

## Deterministic playback

`evaluateTimeline(variant, timeMs)` is a pure evaluator. It clamps time, uses half-open step boundaries,
reconstructs cumulative state from the beginning, and returns visible packet progress. Seeking
backward does not retain states from the future. At exact completion there are no moving packets.
`curveGeometry` provides both the drawn cubic path and the packet position on that same curve.
These modules have no React, React Flow, DOM or wall-clock dependencies.

`usePlayback` supplies a browser animation-frame clock and caps UI updates at roughly 30 fps.
Pause, resume and speed changes anchor the clock again; visibility changes prevent catch-up jumps
after a background tab resumes. Changing path remounts the playback session. Playback never writes
to the editor store or to persistence. React Flow is only a renderer/navigation adapter: unchanged
nodes are memoized across packet frames. Arrowheads reverse for response packets.

## Scope and next work

This increment delivers curated scenario playback, not a customizable animation editor. Sandbox
still exports architecture graph v1; it does not serialize scenario timelines. A later increment
should add editable animation tracks, schema v2 with a v1 migration, undoable timeline commands,
and animation persistence. Remotion can later consume the pure time and geometry evaluation layer.
No media encoder, Remotion package, backend, API calls or new runtime dependency was added.

These are educational simplifications. Narration calls out eventual consistency, durable hand-offs,
idempotency, rate-limit atomicity, database constraints, Pub/Sub limitations, readiness and rollback
compatibility. Timings are explanation pacing, not performance or reliability guarantees.

## Verification

`npm run build`, `npm run lint`, and `npm test` pass (21 unit/integration tests). Browser testing with
`PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` passes all nine workflows, including the four original
editor tests. Tests open every scenario, check graph/edge counts and completion, verify pause,
scrubbing, variant history and reverse arrowheads, and exercise independent template copying and
unsaved Sandbox navigation. They assert no console/page errors and check responsive layouts at
390 px and 320 px. Screenshots are in ignored `test-results/` output.

Primary changes are `src/App.tsx`, `src/app/`, `src/features/scenarios/`, `src/features/playback/`,
`src/components/SiteHeader.tsx`, the moved `src/features/editor/Sandbox.tsx`, editor toolbar/session
navigation, CSS, the scenario test files, and project documentation. Existing project model and
IndexedDB schema remain unchanged. As in Phase 1, the build prints harmless Rollup annotation
warnings from Zod and completes successfully; lint and browser consoles are clean.
