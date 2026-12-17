import type { CaseStudy } from "./model";

export const formalCorrespondenceCase: CaseStudy = {
  id: "formal-correspondence",
  title: "Formal Correspondence Management",
  subtitle: "Official letters, internal routing, original files and connected replies.",
  cardSummary: "Register official correspondence, record multiple recipients, attach originals and replies, and explore related letters with a traceable activity history.",
  context: "Official correspondence and Head Office archiving at Shams",
  role: "Correspondence registration, file management, relationships and activity tracking",
  contributionLabel: "IMPLEMENTATION SCOPE",
  contribution: "The documented implementation covers creation, search, editing, multiple addressed/internal recipients, original and response files, existing-record links, a cycle-safe correspondence tree, permission-scoped deletion and activity entries with old/new values.",
  problemTitle: "Keep the letter, its response and its context together.",
  problem: "Official letters, decisions, circulars and requests need a searchable record that connects the issuing authority, addressed recipients, internal recipients, deadlines, files and related correspondence. The workflow brings those details into one service with action-specific permissions.",
  challengeTitle: "Preserve relationships and distinguish current behavior from retention requirements.",
  challenge: "A letter can have several recipients and links, separate original/response files and repeated edits. The relationship tree must stop circular traversal, while the activity history explains who changed what. Current deletion behavior does not yet satisfy the requested soft-delete and file-retention policy.",
  decisions: [
    { title: "Keep recipients and relationships explicit", description: "Addressed To and Sent To are independent multi-select associations. Links refer to existing correspondence and can change during editing. Internal routing is recorded; automatic email delivery is not specified." },
    { title: "Separate original files from response files", description: "PDF, PNG, JPG and JPEG files use generated names under the correspondence's Head Office folder. RESPONSE files are presented separately, with uploader and upload date recorded. The interface applies a 6 MB limit per file." },
    { title: "Track changes and stop circular traversal", description: "Created/updated correspondence and deletions produce activity entries. Updates compare old and new values and record modified_by. Tree traversal prevents infinite repetition when related letters form a cycle." },
  ],
  outcomeTitle: "What the documented workflow supports.",
  outcomes: [
    "Searchable correspondence with issuing authority, multiple recipients and linked records.",
    "Original and response attachments organized per correspondence.",
    "Related-letter trees that display context, reply details and files without infinite cycles.",
    "Action history showing users, times and changed values.",
  ],
  scale: "Official correspondence routed to several internal bank offices and departments; no volume metric supplied.",
  technologies: ["Permission-based actions", "Head Office file storage", "Multi-select associations", "Old / new value activity log", "Cycle-safe relationship tree", "PDF / PNG / JPG / JPEG"],
  stackTitle: "Documented implementation mechanisms.",
  stackNote: "The supplied description specifies behavior, permissions and storage paths. Its framework and database vendor have not been specified.",
  notes: [
    { title: "Deletion: current behavior differs from the requirement", description: "The current correspondence delete physically removes the main record. File deletion removes the physical file, then sets deleted = 1. Required soft deletion with retained records/files, deleted_by and deletion time still needs implementation correction; it is not shown as completed." },
    { title: "Optional fields and interface file limits", description: "Basic fields are currently optional. Supplied dates and related identifiers must be valid. The 6 MB per-file maximum is an interface rule; a matching server-side size limit was not specified." },
    { title: "Internal routing is a saved association", description: "Sent To records one or more internal recipients. This description does not specify automatic delivery or notifications. Response number/date are shown in edit and tree details rather than as columns in the main listing." },
  ],
};
