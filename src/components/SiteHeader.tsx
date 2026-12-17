import { Box, Moon, Sun, Workflow } from "lucide-react";
import { AppLink } from "../app/navigation";
import { useTheme } from "../app/Theme";

export function SiteHeader({
  active = "scenarios",
}: {
  active?: "scenarios" | "sandbox";
}) {
  const { dark, toggle } = useTheme();
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <AppLink
          href="/"
          className="brand site-brand"
          aria-label="FlowArch home"
        >
          <span className="brand-mark">
            <Workflow size={23} />
          </span>
          <span>
            Flow<span>Arch</span>
          </span>
        </AppLink>
        <nav aria-label="Main navigation">
          <AppLink
            href="/"
            aria-current={active === "scenarios" ? "page" : undefined}
          >
            Projects
          </AppLink>
          <AppLink
            href="/sandbox"
            aria-current={active === "sandbox" ? "page" : undefined}
          >
            Sandbox
          </AppLink>
        </nav>
        <div className="site-header-actions">
          <button
            className="site-theme-button"
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            onClick={toggle}
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <AppLink href="/sandbox" className="site-button secondary">
            <Box size={17} />
            Open Sandbox
          </AppLink>
        </div>
      </div>
    </header>
  );
}
