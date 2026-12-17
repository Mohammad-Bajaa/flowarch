import { ArrowRight, Box, GitBranch } from "lucide-react";
import { AppLink } from "../../app/navigation";
import { SiteHeader } from "../../components/SiteHeader";
import { portfolioProjects, type PortfolioProject } from "./portfolio";
import { BrandBadge } from "../../components/BrandBadge";

function WorkflowPreview({ project }: { project: PortfolioProject }) {
  const label = (id: string) => project.workflow.nodes.find(node => node.id === id)?.title;
  return <svg className="project-workflow-preview" viewBox="0 0 560 200" role="img" aria-label={`${project.study.title}: simplified workflow preview`}>
    <path d="M160 100 H222 M302 100 H340 V55 H382 M340 100 V145 H382" />
    <rect x="20" y="72" width="140" height="56" rx="8" /><text x="90" y="104">{label(project.preview.input)}</text>
    <polygon points="262,60 302,100 262,140 222,100" /><text x="262" y="104">{label(project.preview.decision)}</text>
    <rect x="382" y="27" width="158" height="56" rx="8" /><text x="461" y="59">{label(project.preview.outcomes[0])}</text>
    <rect className="preview-exception" x="382" y="117" width="158" height="56" rx="8" /><text x="461" y="149">{label(project.preview.outcomes[1])}</text>
  </svg>;
}

export default function Gallery() {
  return <div className="discovery-page projects-page">
    <SiteHeader />
    <main id="main-content" className="discovery-main">
      <p className="projects-description">Explore the projects and workflows I worked on.</p>
      <section aria-labelledby="projects-heading" className="projects-section"><div className="projects-section-heading"><h2 id="projects-heading">Selected projects</h2><span>{portfolioProjects.length} case {portfolioProjects.length === 1 ? "study" : "studies"}</span></div>
        <div className="projects-grid">{portfolioProjects.map(project => <AppLink key={project.study.id} href={`/scenarios/${project.study.id}`} className="portfolio-project-card">
          <div className="project-card-preview"><span><GitBranch size={13} />Interactive workflow</span>{project.workflow.serviceBrand && <span className="project-client"><BrandBadge brand={project.workflow.serviceBrand} size={22} />Built for FMFB</span>}<WorkflowPreview project={project} /></div>
          <div className="project-card-body"><span className="case-label">{project.study.context}</span><h3>{project.study.title}</h3><p>{project.study.cardSummary}</p><div className="project-card-tech">{project.study.technologies.slice(0, 3).map(tech => <span key={tech}>{tech}</span>)}</div><div className="project-card-footer"><span>{project.workflow.paths.length} journeys · {project.workflow.lanes.length} responsibility lanes</span><strong>Explore project<ArrowRight size={16} /></strong></div></div>
        </AppLink>)}</div>
      </section>
      <section className="sandbox-banner"><span className="banner-icon"><Box size={28} /></span><div><h2>Design your own architecture.</h2><p>Use Sandbox to create, connect and save your own system diagrams locally.</p></div><AppLink href="/sandbox" className="site-button secondary">Open Sandbox<ArrowRight size={16} /></AppLink></section>
    </main>
    <footer className="site-footer"><span>FlowArch · Engineering experience, made visible.</span><span>Project workflows & local-first architecture tools</span></footer>
  </div>;
}
