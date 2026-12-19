import type { WorkflowDefinition, WorkflowStep } from "./model";

const start: WorkflowStep[] = [
  { nodeId: "upload", edgeIds: [], context: { Document: "File A", Review: "Pending", Storage: "Branch storage" } },
  { nodeId: "review", edgeIds: ["review"] },
];
const approve: WorkflowStep = { nodeId: "approved", edgeIds: ["approve"], context: { Review: "Approved" } };
const archive: WorkflowStep[] = [
  { nodeId: "schedule", edgeIds: [] },
  { nodeId: "archive", edgeIds: ["copy"], context: { Storage: "Central archive" } },
];

export const transactionArchivingWorkflow: WorkflowDefinition = {
  title: "Transaction archiving",
  recordLabel: "Example transaction",
  stateNote: "Files are copied to the central archive on a schedule, independently of review.",
  showNodeLogos: true,
  width: 920,
  height: 450,
  lanes: [
    { id: "branch", label: "Branch employee", detail: "Submit a file", y: 0, height: 120 },
    { id: "approver", label: "Branch reviewer", detail: "Review the file", y: 120, height: 215 },
    { id: "sync", label: "Scheduled job", detail: "Copy files", y: 335, height: 115 },
  ],
  nodes: [
    { id: "upload", title: "Upload document", subtitle: "", lane: "branch", x: 30, y: 20, description: "The employee opens the Blade screen, selects the transaction and uploads its document.", technologies: ["Blade", "Laravel", "MySQL"], result: "Laravel stores the file at the branch and creates a pending document record in MySQL." },
    { id: "review", title: "Review document", subtitle: "", lane: "approver", x: 30, y: 145, description: "An authorized reviewer at the same branch opens the document and decides whether to approve it or return it for correction.", technologies: ["Blade", "Laravel"], result: "The reviewer submits a decision from the Blade screen." },
    { id: "approved", title: "Approve document", subtitle: "", lane: "approver", x: 330, y: 145, description: "The reviewer approves the document.", technologies: ["Laravel", "MySQL"], result: "Laravel records the approval, reviewer and date in MySQL." },
    { id: "rejected", title: "Return for correction", subtitle: "", lane: "approver", x: 430, y: 250, description: "The reviewer returns the document to the branch and explains what needs fixing, for example an unreadable scan.", technologies: ["Laravel", "MySQL"], result: "Laravel saves the rejection reason in MySQL so the employee can see it before uploading a corrected file." },
    { id: "deleted", title: "Remove incorrect file", subtitle: "", lane: "approver", x: 680, y: 145, description: "An authorized user marks an approved file inactive after discovering it belongs to the wrong transaction.", technologies: ["Laravel", "MySQL"], result: "Laravel marks the record inactive in MySQL and keeps the earlier approval in its history." },
    { id: "reupload", title: "Upload a new file", subtitle: "", lane: "branch", x: 680, y: 20, description: "The employee returns to the transaction in Blade and uploads the corrected or replacement file.", technologies: ["Blade", "Laravel", "MySQL"], result: "Laravel stores the new file at the branch and creates a pending record in MySQL for a fresh review." },
    { id: "schedule", title: "Scheduled copy", subtitle: "", lane: "sync", x: 30, y: 360, description: "The scheduled job finds branch files ready to copy.", technologies: [], result: "The job starts transferring the file to central storage." },
    { id: "archive", title: "Copy to central archive", subtitle: "", lane: "sync", x: 330, y: 360, description: "A scheduled job copies files from branch storage to the central archive.", technologies: ["Branch / central file storage", "MySQL"], result: "After copying the file, the job updates its storage status in MySQL." },
  ],
  edges: [
    { id: "review", from: "upload", to: "review", label: "Pending", points: [[110,88],[110,145]], labelAt: [145,128] },
    { id: "approve", from: "review", to: "approved", label: "Approve", points: [[190,185],[330,185]], labelAt: [260,185] },
    { id: "reject", from: "review", to: "rejected", label: "Needs correction", kind: "exception", points: [[110,213],[110,284],[430,284]], labelAt: [270,284] },
    { id: "delete", from: "approved", to: "deleted", label: "Wrong file found later", kind: "exception", points: [[490,179],[680,179]], labelAt: [585,179] },
    { id: "correction", from: "rejected", to: "reupload", label: "Corrected file", kind: "exception", points: [[590,284],[880,284],[880,54],[840,54]], labelAt: [735,284] },
    { id: "replacement", from: "deleted", to: "reupload", label: "Replacement file", kind: "exception", points: [[760,145],[760,88]], labelAt: [810,126] },
    { id: "review-again", from: "reupload", to: "review", label: "Fresh review", points: [[680,54],[235,54],[235,155],[190,155]], labelAt: [455,54] },
    { id: "copy", from: "schedule", to: "archive", label: "Copy file", points: [[190,394],[330,394]], labelAt: [260,394] },
  ],
  paths: [
    { id: "upload-approve", title: "Upload & approve", summary: "The employee uploads a file in Blade. The reviewer approves it, and Laravel saves the decision in MySQL. The scheduled job copies the file to the central archive and updates its storage status.", steps: [...start, approve, ...archive] },
    { id: "reject-reupload", title: "Reject & correct", summary: "The reviewer returns an unreadable file. The employee uploads a clearer copy in Blade. After a fresh review, Laravel saves the approval in MySQL, and the scheduled job copies the file to the central archive.", steps: [...start,
      { nodeId: "rejected", edgeIds: ["reject"], context: { Review: "Rejected" }, activity: "The scan was unreadable." },
      { nodeId: "reupload", edgeIds: ["correction"], context: { Document: "File B", Review: "Pending", Storage: "Branch storage" } },
      { nodeId: "review", edgeIds: ["review-again"] }, approve, ...archive] },
    { id: "delete-replace", title: "Remove & replace", summary: "An approved file turns out to be wrong. Laravel marks it inactive in MySQL. The employee uploads a replacement in Blade, and Laravel creates a new pending record in MySQL.", steps: [...start, approve,
      { nodeId: "deleted", edgeIds: ["delete"], context: { Review: "Approved (inactive)" } },
      { nodeId: "reupload", edgeIds: ["replacement"], context: { Document: "File B", Review: "Pending", Storage: "Branch storage" } }] },
  ],
};
