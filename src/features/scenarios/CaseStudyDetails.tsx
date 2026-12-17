import { Check, FileText, History, Shield } from "lucide-react";
import type { CaseStudy } from "./caseStudies/model";

export function CaseStudyDetails({ study }: { study: CaseStudy }) {
  return (
    <section className="case-study-details" id="case-study" aria-labelledby="case-study-heading">
      <header className="case-section-heading">
        <span className="section-eyebrow">BEHIND THE WORKFLOW</span>
        <h2 id="case-study-heading">The engineering behind {study.title}.</h2>
        <p>{study.context}. A case study in workflow correctness, traceability and operational visibility.</p>
      </header>
      <div className="case-story-grid">
        <article className="case-story-card">
          <span className="case-story-icon"><FileText size={22} /></span>
          <span className="case-label">THE PROBLEM</span>
          <h3>{study.problemTitle ?? "The operational problem"}</h3>
          <p>{study.problem}</p>
        </article>
        <article className="case-story-card">
          <span className="case-story-icon"><Shield size={22} /></span>
          <span className="case-label">{study.contributionLabel ?? "MY CONTRIBUTION"}</span>
          <h3>{study.role}</h3>
          <p>{study.contribution}</p>
        </article>
      </div>
      <article className="case-challenge">
        <span className="case-story-icon"><History size={24} /></span>
        <div><span className="case-label">THE CORE CHALLENGE</span><h3>{study.challengeTitle ?? "Keep the workflow state correct and traceable."}</h3><p>{study.challenge}</p></div>
      </article>
      <div className="case-decision-grid">
        {study.decisions.map(decision => <article key={decision.title}><span className="case-label">ENGINEERING DECISION</span><h3>{decision.title}</h3><p>{decision.description}</p></article>)}
      </div>
      <div className="case-results-grid">
        <article className="case-outcomes"><span className="case-label">THE OUTCOME</span><h3>{study.outcomeTitle ?? "A traceable operational workflow."}</h3><ul>{study.outcomes.map(outcome => <li key={outcome}><Check size={17} /><span>{outcome}</span></li>)}</ul><p className="case-scale">Operational context: {study.scale}</p></article>
        <article className="case-stack"><span className="case-label">IMPLEMENTATION</span><h3>{study.stackTitle ?? "Technologies and mechanisms used."}</h3><div>{study.technologies.map(technology => <span key={technology}>{technology}</span>)}</div>{study.stackNote && <p>{study.stackNote}</p>}</article>
      </div>
    </section>
  );
}
