import { defineScenario } from "../builders";
import { formalCorrespondenceCase as study } from "../caseStudies/formalCorrespondence";
import { formalCorrespondenceWorkflow as workflow } from "../workflow/formalCorrespondence";
import { workflowTimeline } from "../workflow/model";

export const formalCorrespondence = defineScenario({
  id: study.id,
  title: study.title,
  summary: study.subtitle,
  category: "Applications",
  difficulty: "Advanced",
  flowStyle: "waterfall",
  learning: [
    "Multiple addressed and internal recipients with existing-record links",
    "Separate original and response files under each correspondence folder",
    "Old/new value activity and cycle-safe correspondence trees",
    "Action-specific permissions and documented deletion-policy gaps",
  ],
  variants: workflow.paths.map(path => workflowTimeline(workflow, path)),
}, [
  ["staff", "user", "Authorized staff", "Service access & action permissions", 0, 0],
  ["application", "server", "Correspondence service", "Validate, create, edit & search", 1, 0, "fmfb"],
  ["records", "server", "Correspondence records", "Letter metadata, recipients & reply details", 2, 0, "fmfb"],
  ["storage", "server", "Head Office storage", "Original / RESPONSE files; generated names", 1, 1.3, "fmfb"],
  ["relations", "server", "Correspondence relations", "Existing-record links & cycle-safe tree", 2, 1.3, "fmfb"],
  ["history", "server", "Activity history", "Actor, time and old/new values", 3, 0, "fmfb"],
  ["internal", "user", "Internal recipients", "Sent To associations; no delivery assumed", 3, 1.3],
], [
  ["access", "staff", "application", "Authorized action"],
  ["save", "application", "records", "Persist metadata & associations"],
  ["files", "application", "storage", "Optional originals / replies", "bottom", "top"],
  ["links", "records", "relations", "Link existing letters", "bottom", "top"],
  ["log", "records", "history", "Record activity & changed values"],
  ["routing", "records", "internal", "Record internal recipients", "bottom", "top"],
]);
