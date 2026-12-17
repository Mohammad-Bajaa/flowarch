import { defineScenario } from "../builders";
import { operationalEventsCase as study } from "../caseStudies/operationalEvents";
import { operationalEventsWorkflow as workflow } from "../workflow/operationalEvents";
import { workflowTimeline } from "../workflow/model";

/** Logical responsibilities only: no framework, database vendor or mail provider is assumed. */
export const operationalEvents = defineScenario({
  id: study.id,
  title: study.title,
  summary: study.subtitle,
  category: "Applications",
  difficulty: "Advanced",
  flowStyle: "waterfall",
  learning: [
    "Location-aware registration and permission-based recipients",
    "Independent department workflows with Submitted and Rejected states",
    "Closure guards and immutable Closed events",
    "Threaded, change-driven email delivery without operation rollback",
  ],
  variants: workflow.paths.map(path => workflowTimeline(workflow, path)),
}, [
  ["creator", "user", "Event creator", "Branch or Head Office", 0, 0],
  ["application", "server", "Event application", "Validation, state & closure guard", 1, 0, "fmfb"],
  ["records", "server", "Stored event records", "Event, department actions & comments", 2, 0, "fmfb"],
  ["risk", "user", "Head Office Risk", "Review, assign & return", 1, 1.2],
  ["departments", "user", "Assigned departments", "Department-specific action workflows", 2, 1.2],
  ["mail", "server", "Direct email delivery", "Thread headers, recipient rules & attachments", 1, 2.4, "fmfb"],
  ["recipients", "user", "Qualified recipients", "Creator, Risk, Operations, CEO & staff", 2, 2.4],
  ["errors", "server", "Application logs", "Delivery failures without rollback", 0, 2.4, "fmfb"],
], [
  ["create", "creator", "application", "Register event"],
  ["persist", "application", "records", "Save event & workflow state"],
  ["review", "risk", "application", "Recommendations & assignments", "top", "bottom"],
  ["act", "departments", "application", "Submit / revise actions"],
  ["notify", "application", "mail", "Lifecycle notification", "bottom", "top"],
  ["deliver", "mail", "recipients", "Scoped, deduplicated recipients"],
  ["failure", "mail", "errors", "Log error; retain saved operation", "left", "right"],
]);
