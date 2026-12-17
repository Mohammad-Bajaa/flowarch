# Formal Correspondence Management

## Scope and evidence

This case uses the supplied description of formal correspondence at the bank. It illustrates
registration, recipients, internal routing, original/reply files, related-letter trees, editing,
search, permissions and activity. CORR-DEMO-001 is synthetic. The viewer performs no actual
server operation, file upload or deletion.

The source specifies behavior and file paths, without identifying a framework or database vendor.
Only confirmed mechanisms are listed. Sent To records internal associations; automatic dispatch,
email notifications, approval stages and deadline reminders are not specified or invented.

## Inputs and permissions

Basic fields are currently optional. Supplied dates must be valid and supplied related IDs must
exist. Fields are letter number/date, bank receipt date, letter type, issuing authority, subject,
multiple Addressed To and Sent To values, deadline, response number/date, existing-letter links,
remarks, original file and response file.

Types include letter, decision, circular, notice, information request, freeze request, unfreeze
request and email. Internal recipients can include CEO, executive/board secretariats, Compliance,
Internal Banking Controller, Operations, IT, Internal Audit, HR, Finance, Risk, Board of Directors,
Business Development and Admin.

| Action | Permission |
| --- | --- |
| Create | create_correspondence / Create Correspondence |
| Edit | edit_correspondence / Edit Correspondence |
| Delete file | delete_correspondence_files / Delete Correspondence Files |
| Delete correspondence | delete_correspondence / Delete Correspondence |
| View, search, activity and tree | Access to the service under the item's permissions |

Users must be authenticated and hold both service access and the action permission. Unavailable
actions are hidden or their requests rejected. File deletion and record deletion are independent
permissions; one does not imply the other.

## Creation, editing and files

Save asks for confirmation before submitting. Cancel sends no data. Confirm validates values,
generates the internal ID, persists addressed/internal recipients and links, stores supplied
files, records creator/time and appends Created Correspondence. Success resets the form.

Editing loads current fields/associations, permits association changes and new original/reply
files, displays Saving..., validates, saves modified_by, compares old/new values and appends
Updated Correspondence before refreshing the displayed data.

Allowed file types are PDF, PNG, JPG and JPEG. The interface imposes a 6 MB maximum per file;
a matching server-side size rule was not established by the source. Files use generated names
under `local/head-office/Correspondences/{correspondence_id}` with uploader/time recorded.
RESPONSE files appear as reply files and other media as correspondence files. No attachments
displays No media uploaded. Missing/already-deleted media returns Media not found.

Invalid dates, nonexistent related IDs, unsupported types and oversized interface uploads prevent
saving. A connection failure shows an error and keeps the user on the page.

## Search, relations and activity

Non-deleted correspondence is listed newest first, seven records per page. Search covers record
ID, letter number/type/issuer/subject, letter/receipt dates, internal recipient, deadline, response
number/date and remarks. Response number/date are not main-table columns; they appear in edit
and tree details.

Links point to existing letters and can be added/removed during editing. Each tree node exposes
letter/receipt dates, type, issuer, subject, addressed/internal recipients, deadline, response
details, creator, last modifier, file count and remarks; its files can be opened. Traversal stops
infinite repetition when cycles exist. This does not claim that circular relations are forbidden.

Activity records creation, editing, record/file deletion, actor/name and date/time. Updates show
old/new values. Names replace IDs where possible. A deletion activity must not be interpreted as
proof that the record or binary was retained.

## Deletion: implementation gap

The requested policy is logical deletion with retained records/files, `deleted = 1`,
`deleted_by = current_user` and deletion time. The supplied description says current behavior
differs: record deletion physically removes the main record; file deletion physically removes
the binary and then sets `deleted = 1`.

The visible deletion journey explicitly presents current behavior. A prominent implementation
note identifies the soft-delete/retention requirement as pending correction in the original
application. This FlowArch change does not fix that external system or claim recovery, cascade
behavior or deletion-safe history retention that the source did not establish.

## Six journeys

1. Register & archive: confirm, validate, save recipients/links, handle optional files and activity.
2. Edit & attach reply: update fields/associations, add a RESPONSE file and inspect changed values.
3. Explore related letters: search and follow a cycle-safe tree with contextual details.
4. Correct invalid input: reject an illustrative bad date, correct and confirm again.
5. Cancel before save: no submission, stored record or file.
6. Deletion — current behavior: independent permissions, physical file removal and current
   main-record deletion, with the retention gap clearly labeled.

Every selected journey highlights its full route immediately. Current flow stays green with
light glow; endpoints glow in their existing node color. Connector/arrowhead sizes remain fixed.

## Bank identity

The supplied logo is copied unchanged to `public/brands/fmfb-logo.png`. A reusable circular
BrandBadge preserves the blue/white artwork, with local assets and no remote dependency.
The badge appears only on project cards, beside Built for FMFB, to identify the project client.
Project titles, workflow nodes, lanes and Sandbox do not repeat the logo. Technology icons
remain unchanged. The home page uses a single introductory sentence above the project list.

The optional typed `brand` field is presentation metadata on project nodes. It remains optional
under project schema v1, so prior files need no migration and newly copied Sandbox templates
retain the mark through local persistence and JSON export/import in this application.

## Source files and status

- `caseStudies/formalCorrespondence.ts`: narrative, scope and implementation notes.
- `workflow/formalCorrespondence.ts`: actions, lanes, six journeys and state.
- `catalog/formalCorrespondence.ts`: branded, editable Sandbox architecture template.
- `portfolio.ts` / `catalog.ts`: project registration.
- `components/BrandBadge.tsx`, `components/brandBadge.css`, `domain/brands.ts`: shared identity.
- `domain/project.ts` / scenario builders: optional typed node brand metadata.

No tests, build, lint, browser checks or other verification commands were executed, following the
user's instruction. No verification result is claimed.
