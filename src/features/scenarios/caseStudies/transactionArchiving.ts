export const TRANSACTION_ARCHIVING_ID = "transaction-archiving";

export const transactionArchivingCase = {
  id: TRANSACTION_ARCHIVING_ID,
  title: "Transaction Archiving",
  subtitle: "A traceable document workflow across branches.",
  cardSummary: "A central document workflow with branch-scoped review, corrections and independent archive synchronization.",
  context: "Multi-branch banking operations at Shams",
  role: "Workflow analysis, design and implementation",
  stackTitle: "One Laravel application, integrated with its environment.",
  stackNote: "The diagram groups logical modules and integrations. It does not imply that each box is a separately deployed service.",
  problem: "Transaction documents were distributed across branches. Finding missing or rejected documents required manual follow-up across multiple files, with no central view of who uploaded, reviewed or replaced a document.",
  contribution: "I analyzed, designed and implemented the archiving workflow: transaction retrieval, document upload, approval, rejection, logical deletion and re-upload. My work also covered interfaces, branch and role permissions, notifications, reports, the Transaction Tracker and action history.",
  challenge: "A transaction can have an approved document that is later logically deleted, or a rejected document that is uploaded again. The current document must appear in the right queue without losing the history of earlier actions. Branch-local files and central archive copies also have independent storage states.",
  decisions: [
    { title: "Separate review from storage", description: "Approval describes the review decision. Synchronization describes where the file is stored. A periodic, independent process moves or synchronizes branch files with the central archive." },
    { title: "Keep the history, evaluate the current document", description: "Earlier approvals, rejection reasons and deletions remain visible in the action history. A replacement upload receives its own current state and does not inherit an earlier document's approval or synchronization state." },
    { title: "Scope every operational view", description: "Transaction retrieval, review queues, reporting and tracking respect the user's branch and functional permissions, with filters such as date, branch and teller." },
  ],
  outcomes: [
    "A central, auditable view of each transaction's document lifecycle.",
    "Clear visibility into the current state and the user responsible for each action.",
    "Less manual follow-up and fewer workflow mistakes.",
    "Faster identification and handling of missing, rejected or incorrect documents.",
  ],
  scale: "Daily transactions across branches and hundreds of thousands of related operational records.",
  technologies: ["Laravel / PHP", "Blade / Tailwind CSS", "JavaScript / jQuery / AJAX", "Alpine.js / SweetAlert", "MySQL", "Eloquent / Query Builder / SQL", "Laravel Storage", "Enterprise identity & permissions"],
  paths: [
    { id: "upload-approve", title: "Upload & approve", description: "Follow an upload into the branch-scoped review queue. See a periodic synchronization finish while the document is still pending, then watch the review decision.", focus: "Independent review and storage states" },
    { id: "reject-reupload", title: "Reject & re-upload", description: "Record a rejection reason, upload a corrected document, and review it again while retaining the earlier actions. Approval can happen before the next synchronization cycle.", focus: "A fresh review for a corrected upload" },
    { id: "delete-replace", title: "Approve, delete & replace", description: "Start with an approved, synchronized document. Logically delete incorrect media, then replace it without carrying the earlier approval or storage state into the new upload.", focus: "History preserved; current state reset" },
  ],
};
