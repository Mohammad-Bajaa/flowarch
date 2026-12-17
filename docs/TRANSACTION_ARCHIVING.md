# Transaction Archiving — engineering case study

## Context and ownership

This case study presents a real project for multi-branch banking operations at Shams.
Documents were distributed across branches, making completeness, rejection and replacement
tracking dependent on manual follow-up. The system centralizes that workflow and its history.

The portfolio owner's contribution covered analysis, design and implementation of transaction
retrieval, upload, review, rejection, logical deletion, re-upload, interfaces, branch and role
permissions, notifications, reporting, Transaction Tracker and action history.

Operational context includes daily transactions across branches and hundreds of thousands of
related records. Outcomes are qualitative: clearer responsibility and traceability, less manual
follow-up and fewer workflow mistakes, and faster identification of missing or incorrect documents.
No numerical performance improvement is claimed.

## Actual system and diagram boundaries

The implementation used Laravel/PHP, Blade, Tailwind CSS, JavaScript, jQuery/AJAX, Alpine.js,
SweetAlert, MySQL, Eloquent, Query Builder, custom SQL and Laravel Storage. It integrates with
enterprise identity, users, branches and permissions, and loans/deposits transaction databases.
The vendor of those source databases is not specified.

The case viewer presents actions in responsibility lanes: branch employee, application,
authorized reviewer and periodic synchronization. One diagram shows the approval decision,
rejection/correction branch and later logical deletion/replacement branch. Both types of re-upload
merge at an explicitly marked new-document registration rule. Solid arrows describe sequence,
amber arrows describe correction/replacement, and a dashed link describes file metadata access.
The independent periodic cycle has its own starting action, with no approval-to-cycle trigger.

The Sandbox template separately presents the Laravel application and logical integration
boundaries. It does not describe a microservice deployment. Notifications, reporting, review
queues and tracking are application responsibilities. The periodic process's scheduler,
deployment, transport and retry implementation have not been specified.

## Independent state dimensions

The viewer distinguishes the current document, review decision, logical availability and file
storage state. Synchronization runs periodically, independently of approval. A pending document
can already be synchronized; an approved document can still await the next synchronization cycle.

Rejection records a reason, actor and date in the real system. Logical deletion records an action;
this presentation makes no claim about physical file purging or a retention policy. Earlier actions
remain in the transaction history. A new upload receives fresh review and storage states rather
than inheriting the replaced document's approval or central archive status.

## Guided paths

| Path | Key sequence | What it demonstrates |
| --- | --- | --- |
| Upload & approve | Retrieve transactions, upload A, queue, inspect, periodic synchronization, approve | Synchronization can finish before approval. |
| Reject & correct | Upload A, reject with reason, notify, upload B, fresh review, approve, periodic synchronization | Corrected media has its own lifecycle; approval can precede synchronization. |
| Delete & replace | Upload A, approve, synchronize, logically delete, upload B, fresh review queue | Historical approval remains visible while current B is pending and branch-local. |

The last path intentionally ends with the replacement awaiting review and synchronization. It
does not suggest that the earlier approval or archive copy automatically applies to the new upload.

## Presentation implementation

- `portfolio.ts` is the project registry shared by gallery and viewer.
- `caseStudies/transactionArchiving.ts` holds the case narrative.
- `workflow/model.ts` defines renderer-independent actions, links, lanes and journeys, and adapts
  journeys to the existing playback clock.
- `workflow/transactionArchiving.ts` is the source of truth for workflow geometry and steps.
- `WorkflowDiagram` renders SVG links and keyboard-accessible action buttons with zoom and scroll.
- `WorkflowPlayer` connects the timeline to action inspection, state and illustrative history.
- `catalog/transactionArchiving.ts` holds the Sandbox architecture template and derives scenario
  variants from the workflow definition rather than duplicating the journey data.
- `catalog.ts` exposes only this case; earlier generic demo definitions are retained on disk.
- The scenario schema adds optional input context and activity with defaults. The pure playback
  evaluator reconstructs visible state and activity from the selected timeline prefix, including
  when seeking backwards. These fields do not change the portable editor project schema v1.
- Waterfall link highlighting uses the deterministic frame progress from the shared clock, so
  pausing and seeking also stop or reposition the flow. It represents the narrated action, not
  measured traffic or an executing banking application.
- Sandbox receives a separate editable graph copy. Case narration and playback paths stay with
  the curated case, and the original source graph is not edited by Sandbox.

`TX-DEMO-001`, document A/B, role references and example rejection text are synthetic. This
repository contains a visual explanation, not the original banking source code or production data.
The visible activity log is illustrative and does not implement a production audit system.

## Scope and next work

The home page features this case alongside [Operational Event Lifecycle](OPERATIONAL_EVENTS.md)
and [Formal Correspondence Management](FORMAL_CORRESPONDENCE.md).
Unmark Dormant still needs confirmed requirements before being presented as a case study.
Each project gets its own workflow page. Background and contribution are expandable on that page;
the home page contains concise project cards rather than the full narrative of the first case.
Further animation authoring, rendering and GIF/MP4 export remain future work.

No tests, builds, linting, browser checks or other verification commands were executed for this
change, following the user's explicit instruction. Existing automated checks predate this change
and may contain assumptions about the previous generic gallery.
