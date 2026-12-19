import { Copy } from "lucide-react";
import { useState } from "react";
import { AppLink, navigate } from "../../app/navigation";
import { SiteHeader } from "../../components/SiteHeader";
import type { Scenario } from "./model";
import { findPortfolioProject } from "./portfolio";
import { WorkflowPlayer } from "./workflow/WorkflowPlayer";
import { WorkflowTechnology } from "./workflow/WorkflowTechnology";
import { CaseStudyDetails } from "./CaseStudyDetails";

export default function ScenarioViewer({ scenario, variantId }: { scenario: Scenario; variantId?: string | null }) {
  const [backgroundOpen, setBackgroundOpen] = useState(false);
  const project = findPortfolioProject(scenario.id);
  if (!project) return <div className="viewer-page"><SiteHeader /><main className="not-found"><h1>Workflow unavailable</h1><AppLink href="/">Back to projects</AppLink></main></div>;
  const { study, workflow } = project;
  const path = workflow.paths.find(path => path.id === variantId) ?? workflow.paths[0];
  return <div className="viewer-page workflow-project-page">
    <SiteHeader />
    <main className="viewer-main" id="main-content">
      <nav className="scenario-breadcrumb" aria-label="Breadcrumb"><AppLink href="/">Projects</AppLink><span>/</span><span>{study.title}</span></nav>
      <header className="viewer-title-row"><div><span className="section-eyebrow">PROJECT WORKFLOW · {study.context}</span><h1>{study.title}</h1><p>{study.subtitle}</p></div><AppLink href={`/sandbox?template=${study.id}`} className="site-button secondary"><Copy size={16} />Open architecture in Sandbox</AppLink></header>
      <div className="wf-project-stack" aria-label="Project technologies and mechanisms">{study.technologies.map(tech => <WorkflowTechnology key={tech} label={tech} />)}</div>
      <div className="wf-journey-heading"><div><h2>One workflow. Different journeys.</h2><p>The entire selected route is highlighted immediately. Play to follow its actions.</p></div><a href="#project-background" onClick={() => setBackgroundOpen(true)}>Project background & decisions ↓</a></div>
      <div className="wf-path-tabs" role="group" aria-label="Choose a journey">{workflow.paths.map(item => <button key={item.id} aria-pressed={path.id === item.id} onClick={() => navigate(`/scenarios/${study.id}?path=${item.id}`)}>{item.title}</button>)}</div>
      <WorkflowPlayer key={`${study.id}-${path.id}`} workflow={workflow} path={path} />
      {study.notes && <section className="wf-implementation-notes" aria-labelledby="implementation-notes-heading"><h2 id="implementation-notes-heading">Current implementation notes</h2><div>{study.notes.map(note => <article key={note.title}><h3>{note.title}</h3><p>{note.description}</p></article>)}</div></section>}
      <details className="wf-background" id="project-background" open={backgroundOpen} onToggle={event => setBackgroundOpen(event.currentTarget.open)}><summary>Project background, engineering decisions & implementation scope</summary><CaseStudyDetails study={study} /></details>
    </main>
  </div>;
}
