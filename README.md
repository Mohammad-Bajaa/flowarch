# FlowArch

**Engineering experience, made visible.**

FlowArch combines interactive architecture case studies with a local-first visual editor.
Its featured projects are **Transaction Archiving**, **Operational Event Lifecycle** and
**Formal Correspondence Management** for multi-branch operations at Shams.

Follow a document from branch upload through review, rejection, replacement and central archive
synchronization. Waterfall connections, narrated steps, current document state and illustrative
action history explain the engineering decisions behind the workflow.

The home page is a project gallery. Each project opens its own workflow and background, so the
portfolio can grow without placing one project's detailed narrative across the landing page.
The archiving case uses a single branched diagram with responsibility lanes for branch staff,
the Laravel application, authorized review and independent periodic synchronization. Choose a
journey to highlight its route, or select any action to inspect its technologies and outcome.
Solid arrows show action sequence; amber arrows show correction/replacement; dashed links
show data access rather than a scheduling trigger. The diagram supports zoom, Fit and scrolling.

Selecting a journey immediately highlights its entire route and participating actions, before
playback. Playing adds a flowing dash pattern to the current step. Connector and arrowhead
sizes stay fixed during highlighting.

**Operational Event Lifecycle** adds five journeys covering department assignment/completion,
closure without assignment, Risk return/revision, blocked closure and failed email with a saved
event. Its page documents recipient rules, direct delivery, threaded messages and current
implementation limitations. See [the operational-event case](docs/OPERATIONAL_EVENTS.md).

**Formal Correspondence Management** adds six journeys: registration, editing/reply attachment,
related-letter exploration, invalid-input correction, cancellation and current deletion behavior.
The case explicitly distinguishes the requested retained-file soft deletion from the current
physical-deletion implementation. See [the correspondence case](docs/FORMAL_CORRESPONDENCE.md).
The supplied bank logo appears once on each project card with “Built for FMFB”. It identifies
the project client; workflow nodes, lanes and Sandbox use their normal technology icons.
The home page introduces the projects with one short sentence.

## The featured project

Before the system, transaction documents were distributed across branches and required manual
follow-up. The application provided a central workflow with branch-scoped review queues,
permissions, notifications, reports and a Transaction Tracker.

My contribution covered workflow analysis, design and implementation, including interfaces,
transaction retrieval, upload, approval, rejection, logical deletion, re-upload and action history.
The central challenge was preserving every earlier action while keeping the current document
in the correct queue.

Three interactive paths demonstrate this:

- **Upload & approve:** periodic synchronization completes while review is still pending.
- **Reject & re-upload:** a corrected document gets a fresh review; approval precedes synchronization.
- **Approve, delete & replace:** an earlier approved document stays in history while its replacement
  starts with pending review and branch-local storage.

Review and storage are independent states. Synchronization is a periodic, independent process.
The diagram represents one Laravel application and its integrations, with logical modules rather
than separately deployed services.

The actual project used Laravel/PHP, Blade, Tailwind CSS, JavaScript, jQuery/AJAX, Alpine.js,
SweetAlert, MySQL, Eloquent, Query Builder, custom SQL and Laravel Storage, integrated with
enterprise identity and loans/deposits transaction databases.

Read the [full case study](docs/TRANSACTION_ARCHIVING.md) for boundaries, decisions and outcomes.
All transaction identifiers and example document activity shown here are synthetic. This is a
visual presentation of the work, not the original banking source code or production data.

## Run locally

Requires Node.js 22+ and npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite, normally `http://localhost:5173`.
The application has no backend, database server, account requirement, external runtime API or AI
service. Icons and application assets are bundled locally.

## Explore

| Route | Purpose |
| --- | --- |
| `/` | Portfolio landing page, case narrative and three lifecycle paths |
| `/scenarios/transaction-archiving` | Interactive walkthrough with waterfall flow |
| `/scenarios/transaction-archiving?path=reject-reupload` | Rejection and corrected upload |
| `/scenarios/transaction-archiving?path=delete-replace` | Logical deletion and replacement |
| `/scenarios/operational-events` | Operational event lifecycle and five journeys |
| `/scenarios/operational-events?path=risk-revision` | Risk returns an action for revision |
| `/scenarios/operational-events?path=closure-blocked` | Incomplete work prevents closure |
| `/scenarios/operational-events?path=mail-failure` | Email failure without rolling back creation |
| `/scenarios/formal-correspondence` | Formal correspondence and six journeys |
| `/scenarios/formal-correspondence?path=related-tree` | Linked letters and cycle-safe traversal |
| `/scenarios/formal-correspondence?path=current-deletion` | Current deletion and the retention gap |
| `/sandbox` | Editable architecture studio with local projects |

The walkthrough supports play/pause, restart, seeking, previous/next step, playback speed,
diagram scrolling and zoom. Selecting an action pauses playback and opens its explanation;
the separate state panel continues to represent the selected journey's timeline position.
Nothing autoplays or contacts banking services. Timings are illustrative.
**Customize the architecture** creates an independent graph copy in Sandbox; it does not copy an
editable animation timeline. Existing local projects are kept when browsing case studies.

The earlier generic demos are no longer in the public catalog; their source definitions remain
available for reference. Further professional case studies will be added from confirmed details.

## Sandbox

Create projects with a searchable, categorized technology library; drag nodes onto the canvas;
connect services; and edit node and edge properties. The editor includes snap-to-grid, pan/zoom,
minimap, multiselection, undo/redo, resizable panels and dark/light themes.

Projects autosave in IndexedDB and the last project restores on return. JSON import validates the
versioned schema, and JSON export keeps projects portable. Browser-local data can be removed by
clearing site storage; export important work. Sandbox is designed for desktop use.

Keyboard shortcuts include Ctrl/Cmd+S to save, Ctrl/Cmd+Z to undo, Ctrl/Cmd+Shift+Z to redo,
and Delete/Backspace to remove selected elements outside editable fields.

## Architecture

FlowArch uses React, strict TypeScript, Vite, Tailwind CSS, React Flow, Zustand, Lucide,
Simple Icons, IndexedDB and Zod. The domain project model is independent of React Flow;
adapters produce renderer nodes and edges. A central technology registry supplies labels,
icons, categories and defaults.

The feature modules separate editor state, persistence, scenarios and deterministic playback.
The current case adds presentation state without changing the portable project schema v1.
Remotion integration, custom animation authoring and GIF/MP4 export remain future work.

For static hosting, serve `dist/` with an `index.html` fallback for `/sandbox` and `/scenarios/*`.
Vite's development server handles these routes locally.

## Documentation and verification status

- [Product requirements](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Scenario implementation notes](docs/SCENARIOS.md)
- [Transaction Archiving case study](docs/TRANSACTION_ARCHIVING.md)
- [Operational Event Lifecycle case study](docs/OPERATIONAL_EVENTS.md)
- [Formal Correspondence Management case study](docs/FORMAL_CORRESPONDENCE.md)

No tests, build, lint, browser checks or other verification commands were run for this update,
as explicitly requested. Existing automated checks predate the portfolio change and may assume
the previous catalog. No verification result is claimed for this revision.
