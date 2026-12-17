# Operational Event Lifecycle

## Scope and source

This portfolio case is based on the supplied description of operational-event management and
notifications at Shams. It is an illustrative local workflow, not a live incident-management
system. It sends no email and uses no production records. OE-2026-00050 is an example serial.

The framework, database engine and mail provider were not supplied. Technology chips therefore
describe confirmed mechanisms: direct email delivery, role-based access, threading headers,
attachments, department workflows and error logging. No Laravel, MySQL, queue or service
deployment is inferred from the separate Transaction Archiving project.

## Registration

The creator records title, date, type, branch and department when needed, risk sources, impact
description, financial/non-financial impact, potential damage, controls and their effectiveness,
actions already taken and future recommendations. One optional JPG, PNG or PDF is accepted,
with a 6 MB maximum. Creation generates a serial and saves Pending.

For Head Office, department selection is mandatory and must belong to allowed operational-event
departments. A non-Head Office branch cannot select a Head Office department. Invalid location
or attachment input prevents creation; this is described in the validation action.

## Status boundaries

| Record | States / rules |
| --- | --- |
| Event | Pending → Under Review, Pending → Closed, Under Review → Closed |
| Department workflow | Submitted after an action; Rejected after a Risk return; incomplete until corrected |
| Mail delivery | Separate from persistence; failures are logged without undoing the saved operation |

Closed events cannot be edited. First assignment changes Pending to Under Review and creates
a separate workflow for each department. Available departments are IT, Admin, Operation,
Finance, Safety and Security, Business Development and Risk.

Only newly added departments receive separate request emails. Unchanged assignment saves
do not resend old requests. Department employees can submit only for their own assigned
department while the event is open. Submission records text, author and date, sets Submitted,
and sends email only when the text actually changes.

Risk can return an action with a comment, setting Rejected. The department must revise and
resubmit. The return currently has no standalone email. Changed resubmission uses the normal
action-success email path.

Closure requires action text for every assigned department, no Rejected workflow and completion
of all required work. A failed closure attempt retains the open event and sends no closure mail.
Closure mail is attempted once on the real transition to Closed, not on subsequent saves.

## Recipients and access

Creation recipients include:

- Creator, added directly.
- Active Head Office Risk staff.
- Active Head Office Operations staff with View Operational Event.
- Head Office CEO with both View Operational Event and Edit Operational Event.
- For a Head Office event: active staff actually based at Head Office, in the selected department,
  with both View and Edit.
- Otherwise: eligible staff in the creator's branch, with both View and Edit. This follows the
  supplied rule and does not substitute the selected branch for the creator's branch.

General resolution requires valid email addresses, excludes empty/invalid addresses, and
deduplicates case-insensitively. Accounts must be active except the directly added creator.
Permission checks use item View Operational Incidents with methods View Operational Event
and Edit Operational Event.

Assignment emails add qualified Head Office staff of the newly assigned department to the
creation-recipient set. Action emails include the base recipients and qualified staff of the
acting department. Closure includes the original qualified branch/department staff and qualified
staff of every department previously assigned, alongside creator, Risk, Operations and CEO.

Email receipt is separate from application authorization. CEO notification does not grant global
event access. Head Office Operations can view all events with View Operational Event.

## Notification contents and threading

| Message | Contents | Parent |
| --- | --- | --- |
| Creation | Serial, title, creator and office, selected location, date/type/status, risks, impacts, damage, controls, actions and recommendations; actual optional attachment | Root |
| Assignment | Serial, title, new department, Risk recommendations and action request | Creation |
| Action | Success message, serial, title, department, action text and author | That department's assignment |
| Closure | Serial, title, Closed and closer's name | Creation |

Message-ID, In-Reply-To and References connect the messages. Delivery is direct, without a
queue. Failures are logged; saved creation, assignment, action or closure is retained. The demo
does not claim retries, guaranteed delivery or client-specific thread grouping.

## Current implementation limitations

Business Development is assignable but is missing from the mail-service department-name
mapping. Existing mappings cover IT, Admin, Operation, Finance and Safety and Security. Risk
already receives the base notifications. Risk comments/returns do not currently send a distinct
notification. Both limitations are visible in the project page and relevant action descriptions.

## Five journeys in one diagram

1. **Assign & complete:** assign IT and Finance, send separate requests, submit both actions,
   pass the closure guard, close and notify.
2. **No department actions:** Risk follows up without assignments; closure can proceed directly
   from Pending after the checks.
3. **Risk return & revision:** IT submits, Risk returns without email, IT changes and resubmits,
   Finance also completes, then closure succeeds.
4. **Closure blocked:** IT submitted but Finance has not; the attempt stops at the guard without
   changing Under Review or sending closure mail.
5. **Mail failure, event saved:** creation mail fails and is logged; the saved Pending event
   remains reviewable in the application, with no assumption that recipients were notified.

The workflow has four responsibility lanes: creator, application/email, Head Office Risk and
assigned departments. Each department is represented by the same scoped submission action;
timeline state distinguishes IT and Finance. Email recipients are explained within actions rather
than represented as multiple unexplained arrows to the same status.

The complete route and its actions are highlighted as soon as a journey is selected. Playback
adds a moving dash pattern for the current step. Connector width and arrowhead dimensions
remain fixed when highlighting. The SVG arrow marker uses user-space dimensions so a style
change cannot multiply the arrowhead size through stroke width.

## Files and verification status

- `caseStudies/operationalEvents.ts`: narrative, confirmed mechanisms and implementation notes.
- `workflow/operationalEvents.ts`: actions, lanes, labeled connections, state and five journeys.
- `catalog/operationalEvents.ts`: logical Sandbox template and derived timeline variants.
- `portfolio.ts` and `catalog.ts`: registration alongside Transaction Archiving.
- Shared workflow components provide playback, inspection, route highlighting and fixed arrows.

No tests, build, lint, browser checks or other verification commands were run for this update,
following the user's instruction. No verification result is claimed.
