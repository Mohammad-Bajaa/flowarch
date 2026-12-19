import { Archive, ArrowDown, ArrowRight, Box, Check, ClipboardCheck, Files, Upload } from "lucide-react";
import { AppLink } from "../../app/navigation";
import { SiteHeader } from "../../components/SiteHeader";
import { portfolioProjects } from "./portfolio";
import { WorkflowTechnology } from "./workflow/WorkflowTechnology";
import "./gallery.css";

const projectIcons = [Archive, ClipboardCheck, Files];

export default function Gallery() {
  return <div className="discovery-page projects-page">
    <SiteHeader />
    <main id="main-content" className="discovery-main">
      <section className="projects-hero" aria-labelledby="home-heading">
        <div className="projects-hero-copy">
          <h1 id="home-heading">How these systems <em>work.</em></h1>
          <p>Explore three projects I worked on, step through their workflows, and see where each piece of the stack is used.</p>
          <a href="#projects-heading" className="projects-hero-button">Explore projects <ArrowDown size={17} /></a>
        </div>
        <AppLink href="/scenarios/transaction-archiving" className="projects-hero-example">
          <span className="projects-example-title">Transaction Archiving <ArrowRight size={16} /></span>
          <span className="projects-example-route">
            <span><Upload size={20} />Upload</span>
            <ArrowRight size={16} aria-hidden="true" />
            <span><ClipboardCheck size={20} />Review</span>
            <ArrowRight size={16} aria-hidden="true" />
            <span><Check size={20} />Approve</span>
          </span>
        </AppLink>
      </section>
      <section aria-labelledby="projects-heading" className="projects-section">
        <h2 id="projects-heading" tabIndex={-1}>Selected projects</h2>
        <div className="projects-grid">
          {portfolioProjects.map(({ study, workflow }, index) => {
            const Icon = projectIcons[index] ?? Box;
            return <AppLink key={study.id} href={`/scenarios/${study.id}`} className="portfolio-project-card">
              <div className="project-card-body">
                <span className="project-card-icon"><Icon size={22} aria-hidden="true" /></span>
                <h3>{study.title}</h3>
                <p>{study.subtitle}</p>
                <div className="project-card-tech">
                  {study.technologies.slice(0, 3).map(tech => <WorkflowTechnology key={tech} label={tech} />)}
                </div>
                <div className="project-card-footer">
                  <span>{workflow.paths.length} journeys</span>
                  <strong>View workflow <ArrowRight size={15} /></strong>
                </div>
              </div>
            </AppLink>;
          })}
        </div>
      </section>
      <section className="sandbox-banner">
        <span className="banner-icon"><Box size={24} aria-hidden="true" /></span>
        <div><h2>Build your own diagram</h2><p>Add components, connect them, and save your work locally.</p></div>
        <AppLink href="/sandbox" className="site-button secondary">Open Sandbox <ArrowRight size={16} /></AppLink>
      </section>
    </main>
    <footer className="site-footer"><span>FlowArch</span></footer>
  </div>;
}
