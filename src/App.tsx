import { lazy, Suspense, useEffect } from "react";
import { ThemeProvider } from "./app/Theme";
import { AppLink, useLocation } from "./app/navigation";
import { findScenario } from "./features/scenarios/catalog";
import { SiteHeader } from "./components/SiteHeader";
import "./features/scenarios/scenarios.css";
import "./features/scenarios/caseStudies.css";
import "./features/scenarios/workflow/workflow.css";

const Gallery = lazy(() => import("./features/scenarios/Gallery"));
const ScenarioViewer = lazy(
  () => import("./features/scenarios/ScenarioViewer"),
);
const Sandbox = lazy(() => import("./features/editor/Sandbox"));
function Routes() {
  const location = useLocation();
  const match = /^\/scenarios\/([a-z0-9-]+)\/?$/.exec(location.pathname);
  const scenario = match ? findScenario(match[1]) : undefined;
  const sandbox = /^\/sandbox\/?$/.test(location.pathname);
  const home = location.pathname === "/" || location.pathname === "/index.html";
  useEffect(() => {
    document.title = `${home ? "Engineering case studies" : sandbox ? "Sandbox" : (scenario?.title ?? "Page not found")} — FlowArch`;
  }, [home, sandbox, scenario]);
  return (
    <Suspense
      fallback={
        <div className="route-loading" role="status">
          Opening FlowArch…
        </div>
      }
    >
      {home ? (
        <Gallery />
      ) : sandbox ? (
        <Sandbox templateId={location.searchParams.get("template")} />
      ) : scenario ? (
        <ScenarioViewer
          key={scenario.id}
          scenario={scenario}
          variantId={location.searchParams.get("path")}
        />
      ) : (
        <>
          <SiteHeader />
          <main className="not-found">
            <h1>This page isn't on the map.</h1>
            <p>Explore an engineering case study or build your own architecture in Sandbox.</p>
            <AppLink href="/" className="site-button primary">
              Back to case studies
            </AppLink>
          </main>
        </>
      )}
    </Suspense>
  );
}
export default function App() {
  return (
    <ThemeProvider>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Routes />
    </ThemeProvider>
  );
}
