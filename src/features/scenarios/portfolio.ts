import { transactionArchivingCase } from "./caseStudies/transactionArchiving";
import { transactionArchivingWorkflow } from "./workflow/transactionArchiving";
import type { WorkflowDefinition } from "./workflow/model";
import type { CaseStudy } from "./caseStudies/model";
import { operationalEventsCase } from "./caseStudies/operationalEvents";
import { operationalEventsWorkflow } from "./workflow/operationalEvents";
import { formalCorrespondenceCase } from "./caseStudies/formalCorrespondence";
import { formalCorrespondenceWorkflow } from "./workflow/formalCorrespondence";

export interface PortfolioProject {
  study: CaseStudy;
  workflow: WorkflowDefinition;
  preview: { input: string; decision: string; outcomes: [string, string] };
}

// Add confirmed projects here. The landing page and viewer share the same registry.
export const portfolioProjects: PortfolioProject[] = [{
  study: transactionArchivingCase,
  workflow: transactionArchivingWorkflow,
  preview: { input: "upload", decision: "review", outcomes: ["approved", "rejected"] },
}, {
  study: operationalEventsCase,
  workflow: operationalEventsWorkflow,
  preview: { input: "create", decision: "closure-gate", outcomes: ["closed", "wait"] },
}, {
  study: formalCorrespondenceCase,
  workflow: formalCorrespondenceWorkflow,
  preview: { input: "form", decision: "confirm", outcomes: ["record", "cancel"] },
}];
export const findPortfolioProject = (id: string) => portfolioProjects.find(project => project.study.id === id);
