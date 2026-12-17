import { defineScenario } from "../builders";
import { transactionArchivingCase as study } from "../caseStudies/transactionArchiving";
import { transactionArchivingWorkflow as workflow } from "../workflow/transactionArchiving";
import { workflowTimeline } from "../workflow/model";

/** The Sandbox template shows architecture; the case viewer shows the responsibility workflow. */
export const transactionArchiving = defineScenario(
  {
    id: study.id,
    title: study.title,
    summary: study.subtitle,
    category: "Applications",
    difficulty: "Advanced",
    flowStyle: "waterfall",
    learning: [
      "Branch- and role-scoped document review",
      "Review decisions independent of periodic file synchronization",
      "Rejection, logical deletion and replacement without lost history",
      "One Laravel application integrating multiple operational sources",
    ],
    variants: workflow.paths.map(path => workflowTimeline(workflow, path)),
  },
  [
    ["identity", "user", "Enterprise identity", "Users, branches & permissions", 0, 0],
    ["sources", "database", "Core banking sources", "Loans & deposits (grouped)", 1.3, 0, "fmfb"],
    ["portal", "html", "Branch & review portal", "Blade · Tailwind · AJAX", 0, 1.5, "fmfb"],
    ["application", "laravel", "Archiving application", "Review, tracker & reports", 1.3, 1.5, "fmfb"],
    ["metadata", "mysql", "Workflow metadata", "Media state & action history", 2.6, 0.6, "fmfb"],
    ["temporary", "server", "Branch temporary files", "Laravel Storage paths", 1.3, 3, "fmfb"],
    ["synchronization", "worker", "Periodic synchronization", "Independent logical process", 2.6, 3, "fmfb"],
    ["archive", "server", "Central archive", "Synchronized document files", 3.9, 3, "fmfb"],
  ],
  [
    ["identity", "portal", "identity", "Sign-in & scope", "top", "bottom"],
    ["portal", "portal", "application", "AJAX / application view"],
    ["sources", "application", "sources", "Read transactions", "top", "bottom"],
    ["metadata", "application", "metadata", "State, history & reports"],
    ["temporary", "application", "temporary", "Store branch upload", "bottom", "top"],
    ["sync-metadata", "synchronization", "metadata", "Locate / mark synchronization", "top", "bottom"],
    ["sync-read", "temporary", "synchronization", "Read temporary file"],
    ["sync-write", "synchronization", "archive", "Transfer to archive"],
  ],
);
