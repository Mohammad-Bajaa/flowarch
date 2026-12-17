import type { WorkflowDefinition, WorkflowStep } from "./model";

const start: WorkflowStep[] = [
  { nodeId: "retrieve", edgeIds: [], context: { Document: "None", Review: "Awaiting upload", Availability: "No active document", Storage: "No file" } },
  { nodeId: "upload", edgeIds: ["choose"], activity: "Branch user · Selected transaction TX-DEMO-001" },
  { nodeId: "register", edgeIds: ["first-upload", "register-upload"], context: { Document: "Upload A", Review: "Pending", Availability: "Active", Storage: "Branch temporary" }, activity: "Branch user · Uploaded A; new pending document recorded" },
  { nodeId: "queue", edgeIds: ["pending"], activity: "System · A visible to authorized same-branch approvers" },
  { nodeId: "review", edgeIds: ["review"] },
];
const sync: WorkflowStep[] = [
  { nodeId: "schedule", edgeIds: [], title: "A periodic cycle starts independently", activity: "Periodic process · Started a synchronization cycle" },
  { nodeId: "locate", edgeIds: ["cycle", "file-data"], context: { Storage: "Synchronization in progress" } },
  { nodeId: "transfer", edgeIds: ["read-file"] },
  { nodeId: "archive", edgeIds: ["write-archive"], context: { Storage: "Central archive · synchronized" }, activity: "Periodic process · Synchronized the current file; review unchanged" },
];
const approve: WorkflowStep = { nodeId: "approved", edgeIds: ["approve"], context: { Review: "Approved" }, activity: "Authorized approver · Approved the current document" };
const newUpload: WorkflowStep[] = [
  { nodeId: "register", edgeIds: ["repeat-upload", "register-upload"], title: "Record B with fresh review and storage states", context: { Document: "Upload B", Review: "Pending", Availability: "Active", Storage: "Branch temporary" }, activity: "Branch user · Uploaded B; earlier actions retained" },
  { nodeId: "queue", edgeIds: ["pending"], title: "B enters the pending review queue", activity: "System · B requires a new review decision" },
];

export const transactionArchivingWorkflow: WorkflowDefinition = {
  serviceBrand: "fmfb",
  brandedLanes: ["system", "sync"],
  title: "Document lifecycle",
  recordLabel: "CURRENT DOCUMENT · TX-DEMO-001",
  stateNote: "Review and storage change independently. Selecting an action explains it; the state here follows the journey timeline.",
  width: 1480,
  height: 740,
  lanes: [
    { id: "branch", label: "Branch employee", detail: "Select & upload", y: 0, height: 180 },
    { id: "system", label: "Laravel application", detail: "State & permissions", y: 180, height: 180 },
    { id: "approver", label: "Authorized reviewer", detail: "Same-branch scope", y: 360, height: 180 },
    { id: "sync", label: "Periodic synchronization", detail: "Independent schedule", y: 540, height: 200 },
  ],
  nodes: [
    { id: "retrieve", title: "Select transaction", subtitle: "Date · branch · teller", lane: "branch", x: 50, y: 56, description: "Retrieve loans and deposits transactions using date, branch or teller filters. Enterprise sign-in and functional permissions determine the user's scope.", technologies: ["Blade", "Laravel / PHP", "Query Builder / SQL", "Core banking databases", "Enterprise identity"], result: "A transaction is selected for document upload." },
    { id: "upload", title: "Upload document", subtitle: "First upload", lane: "branch", x: 290, y: 56, description: "The branch employee uploads a transaction document without reloading the page. The application stores the file in the branch's temporary storage.", technologies: ["Blade / Tailwind CSS", "JavaScript / jQuery / AJAX", "Laravel Storage"], result: "A file is submitted for registration; submitting it is not an approval." },
    { id: "upload-junction", title: "Every upload follows the same registration rule", subtitle: "", lane: "branch", x: 366, y: 166, kind: "junction", description: "First, corrected and replacement uploads all create a current document that requires review.", technologies: ["Laravel / PHP"], result: "Review and storage state are initialized for the new upload." },
    { id: "register", title: "Register new document", subtitle: "Pending · branch-local", lane: "system", x: 290, y: 236, description: "Record the current document, user and action date. Each new upload starts with pending review and its own temporary-file state. Earlier actions remain in history.", technologies: ["Laravel / PHP", "Eloquent / MySQL", "Laravel Storage"], result: "New current document: pending review, branch-temporary file." },
    { id: "queue", title: "Build review queue", subtitle: "Branch & role permissions", lane: "system", x: 530, y: 236, description: "Show the current pending document to reviewers authorized for the same branch. Reporting and Transaction Tracker use the current state while retaining earlier actions.", technologies: ["Laravel authorization", "Eloquent / Query Builder", "MySQL", "Blade"], result: "The document appears in the correct pending queue." },
    { id: "review", title: "Review", subtitle: "Approve / reject?", lane: "approver", x: 530, y: 416, kind: "decision", description: "The authorized reviewer inspects the document and makes an explicit approval or rejection decision. File synchronization has its own schedule.", technologies: ["Blade", "JavaScript / AJAX", "Laravel authorization"], result: "Choose Approve or Reject. Review does not start synchronization." },
    { id: "approved", title: "Approve document", subtitle: "Record reviewer & date", lane: "approver", x: 770, y: 416, description: "Record approval for this document. Approval changes the review decision only; it does not prove that the branch file has been synchronized.", technologies: ["Laravel / PHP", "Eloquent / MySQL"], result: "Review is Approved. Storage state stays unchanged." },
    { id: "rejected", title: "Reject with reason", subtitle: "Notify the branch", lane: "approver", x: 1250, y: 416, description: "Record the rejection reason, reviewer and date. Notifications and rejected-document reports make the required correction visible to the branch user.", technologies: ["Laravel / PHP", "MySQL", "Blade / AJAX"], result: "Review is Rejected; the reason remains in the history." },
    { id: "deleted", title: "Logically delete", subtitle: "Incorrect media found", lane: "approver", x: 1010, y: 416, description: "An authorized user logically deletes incorrect media. The earlier approval remains historical. This action does not claim that the stored binary is physically purged.", technologies: ["Laravel authorization", "Eloquent / MySQL"], result: "The old document is inactive; its earlier actions remain traceable." },
    { id: "reupload", title: "Upload again", subtitle: "Corrected / replacement file", lane: "branch", x: 1130, y: 56, description: "After a rejection or logical deletion, the branch user uploads a corrected or replacement file. Both routes follow the same new-document registration rule.", technologies: ["Blade / Tailwind CSS", "jQuery / AJAX", "Laravel Storage"], result: "A new upload is submitted. The old approval and storage state are not reused." },
    { id: "schedule", title: "Periodic cycle", subtitle: "Independent of review", lane: "sync", x: 50, y: 616, description: "Synchronization runs periodically and independently. The implementation of its scheduler or transfer protocol is not specified in this case study.", technologies: ["Independent periodic process"], result: "A scheduled cycle starts; no review decision is changed." },
    { id: "locate", title: "Find files to sync", subtitle: "Read storage metadata", lane: "sync", x: 290, y: 616, description: "The process locates branch-temporary files awaiting synchronization. The dashed link represents access to file metadata, not an approval trigger.", technologies: ["Workflow metadata / MySQL", "Branch temporary storage"], result: "The current file is selected for transfer regardless of its review decision." },
    { id: "transfer", title: "Transfer file", subtitle: "Branch → central archive", lane: "sync", x: 530, y: 616, description: "Read the branch-temporary file and transfer it to the central archive. This is a storage operation, separate from the review workflow.", technologies: ["Laravel Storage paths", "Branch / central file storage"], result: "The file is transferred; synchronization is not yet marked complete." },
    { id: "archive", title: "Mark synchronized", subtitle: "Update storage state only", lane: "sync", x: 770, y: 616, description: "After transfer completes, record that the file is synchronized with central storage. The existing pending or approved review decision is retained.", technologies: ["Central archive storage", "MySQL metadata"], result: "Storage is synchronized. Review remains unchanged." },
  ],
  edges: [
    { id: "choose", from: "retrieve", to: "upload", label: "Choose transaction", points: [[210,90],[290,90]], labelAt: [250,54] },
    { id: "first-upload", from: "upload", to: "upload-junction", label: "First file", points: [[370,124],[370,170]], labelAt: [410,150] },
    { id: "register-upload", from: "upload-junction", to: "register", label: "New document", points: [[370,174],[370,236]], labelAt: [431,210] },
    { id: "pending", from: "register", to: "queue", label: "Pending", points: [[450,270],[530,270]], labelAt: [490,252] },
    { id: "review", from: "queue", to: "review", label: "Inspect file", points: [[610,304],[610,416]], labelAt: [654,365] },
    { id: "approve", from: "review", to: "approved", label: "Approve", points: [[690,450],[770,450]], labelAt: [730,432] },
    { id: "reject", from: "review", to: "rejected", label: "Reject", kind: "exception", points: [[610,484],[610,516],[1330,516],[1330,484]], labelAt: [970,513] },
    { id: "correction", from: "rejected", to: "reupload", label: "Correction required", kind: "exception", points: [[1330,416],[1330,90],[1290,90]], labelAt: [1330,330] },
    { id: "delete", from: "approved", to: "deleted", label: "Later: incorrect media", kind: "exception", points: [[930,450],[1010,450]], labelAt: [970,410] },
    { id: "replacement", from: "deleted", to: "reupload", label: "Replacement required", kind: "exception", points: [[1090,416],[1090,90],[1130,90]], labelAt: [1090,330] },
    { id: "repeat-upload", from: "reupload", to: "upload-junction", label: "Corrected or replacement → fresh review", points: [[1210,124],[1210,170],[374,170]], labelAt: [790,170] },
    { id: "cycle", from: "schedule", to: "locate", label: "Scheduled start", points: [[210,650],[290,650]], labelAt: [250,608] },
    { id: "file-data", from: "register", to: "locate", label: "File metadata · not a trigger", kind: "data", points: [[370,304],[370,616]], labelAt: [370,550] },
    { id: "read-file", from: "locate", to: "transfer", label: "Read file", points: [[450,650],[530,650]], labelAt: [490,632] },
    { id: "write-archive", from: "transfer", to: "archive", label: "Transfer complete", points: [[690,650],[770,650]], labelAt: [730,608] },
  ],
  paths: [
    { id: "upload-approve", title: "Upload & approve", summary: "Synchronization finishes while review is pending. Approval happens separately afterwards.", steps: [...start, ...sync, approve] },
    { id: "reject-reupload", title: "Reject & correct", summary: "Follow the rejection branch, submit a corrected file and give it a fresh review before synchronization.", steps: [...start,
      { nodeId: "rejected", edgeIds: ["reject"], context: { Review: "Rejected" }, activity: "Approver · Rejected A: unreadable scan (example reason)" },
      { nodeId: "reupload", edgeIds: ["correction"], activity: "Branch user · Preparing a corrected upload" },
      ...newUpload, { nodeId: "review", edgeIds: ["review"] }, approve, ...sync] },
    { id: "delete-replace", title: "Delete & replace", summary: "An approved file is later found incorrect. Replace it; the new file starts pending and unsynchronized.", steps: [...start, approve, ...sync,
      { nodeId: "deleted", edgeIds: ["delete"], context: { Review: "Approved · historical", Availability: "Logically deleted" }, activity: "Authorized user · Logically deleted A after approval" },
      { nodeId: "reupload", edgeIds: ["replacement"], activity: "Branch user · Preparing a replacement upload" },
      ...newUpload] },
  ],
};
