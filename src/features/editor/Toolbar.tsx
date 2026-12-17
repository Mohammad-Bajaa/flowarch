import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  ChevronDown,
  Command,
  FilePlus2,
  FolderOpen,
  HelpCircle,
  LoaderCircle,
  Moon,
  Redo2,
  Save,
  Sun,
  Undo2,
  Workflow,
  LayoutGrid,
} from "lucide-react";
import { useEditor } from "./store";
import { IconButton } from "../../components/Controls";
import type { SaveStatus } from "../projects/useProjectSession";

export function Toolbar({
  status,
  dark,
  onTheme,
  onNew,
  onOpen,
  onSave,
  onImport,
  onExport,
  onExit,
}: {
  status: SaveStatus;
  dark: boolean;
  onTheme: () => void;
  onNew: () => void;
  onOpen: () => void;
  onSave: () => void;
  onImport: () => void;
  onExport: () => void;
  onExit: () => void;
}) {
  const name = useEditor((state) => state.project.name);
  const canUndo = useEditor((state) => state.past.length > 0);
  const canRedo = useEditor((state) => state.future.length > 0);
  const [help, setHelp] = useState(false);
  return (
    <>
      <header className="app-header">
        <button
          className="sandbox-home"
          onClick={onExit}
          title="Save and return to projects"
        >
          <LayoutGrid size={15} />
          Projects
        </button>
        <div className="brand">
          <span className="brand-mark">
            <Workflow size={21} strokeWidth={2} />
          </span>
          <span>
            Flow<span>Arch</span>
          </span>
          <span className="version-badge">BETA</span>
        </div>
        <span className="header-divider" />
        <div className="project-title">
          <input
            aria-label="Project name"
            key={name}
            defaultValue={name}
            maxLength={120}
            onBlur={(event) => {
              const next = event.target.value.trim() || name;
              event.target.value = next;
              if (next !== name)
                useEditor
                  .getState()
                  .commit((project) => ({ ...project, name: next }));
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          <IconButton label="Browse local projects" onClick={onOpen}>
            <ChevronDown size={13} />
          </IconButton>
        </div>
        <span className={`save-status ${status}`} role="status">
          {status === "saving" || status === "loading" ? (
            <LoaderCircle className="spin" size={12} />
          ) : (
            <Check size={12} />
          )}
          {status === "saved"
            ? "All changes saved"
            : status === "error"
              ? "Save failed"
              : status === "loading"
                ? "Opening workspace"
                : "Saving..."}
        </span>
        <div className="header-right">
          <span className="local-badge">
            <span />
            LOCAL WORKSPACE
          </span>
          <IconButton
            label={dark ? "Switch to light theme" : "Switch to dark theme"}
            onClick={onTheme}
          >
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </IconButton>
          <IconButton
            label="Keyboard shortcuts"
            aria-expanded={help}
            onClick={() => setHelp((value) => !value)}
          >
            <HelpCircle size={17} />
          </IconButton>
          <span className="avatar" title="Local workspace">
            FA
          </span>
        </div>
      </header>
      <nav className="toolbar" aria-label="Project toolbar">
        <div className="toolbar-actions">
          <button onClick={onNew} title="New project (Ctrl/⌘+Alt+N)">
            <FilePlus2 size={15} />
            New<span className="wide-label"> project</span>
          </button>
          <button onClick={onOpen} title="Open project (Ctrl/⌘+O)">
            <FolderOpen size={16} />
            Open
          </button>
          <button onClick={onSave} title="Save project (Ctrl/⌘+S)">
            <Save size={15} />
            Save
          </button>
          <i />
          <button onClick={onImport}>
            <ArrowDownToLine size={15} />
            Import JSON
          </button>
          <button onClick={onExport}>
            <ArrowUpFromLine size={15} />
            Export JSON
          </button>
          <i />
          <IconButton
            label="Undo (Ctrl/⌘+Z)"
            disabled={!canUndo}
            onClick={() => useEditor.getState().undo()}
          >
            <Undo2 size={16} />
          </IconButton>
          <IconButton
            label="Redo (Ctrl/⌘+Shift+Z)"
            disabled={!canRedo}
            onClick={() => useEditor.getState().redo()}
          >
            <Redo2 size={16} />
          </IconButton>
        </div>
        <div className="editor-badge">
          <span />
          Architecture editor<span className="phase-chip">PHASE 1</span>
        </div>
      </nav>
      {help && (
        <div
          className="shortcuts-popover"
          role="dialog"
          aria-label="Keyboard shortcuts"
        >
          <div>
            <Command size={15} />
            <strong>Keyboard shortcuts</strong>
            <button onClick={() => setHelp(false)} aria-label="Close shortcuts">
              ×
            </button>
          </div>
          {[
            ["Save project", "Ctrl / ⌘ S"],
            ["Open projects", "Ctrl / ⌘ O"],
            ["New project", "Ctrl / ⌘ Alt N"],
            ["Undo", "Ctrl / ⌘ Z"],
            ["Redo", "Ctrl / ⌘ Shift Z"],
            ["Select all", "Ctrl / ⌘ A"],
            ["Delete selection", "Delete / Backspace"],
            ["Search library", "/"],
            ["Select / Pan tool", "V / H"],
            ["Pan canvas", "Hold Space"],
            ["Multi-select", "Shift + click"],
          ].map(([label, shortcut]) => (
            <p key={label}>
              <span>{label}</span>
              <kbd>{shortcut}</kbd>
            </p>
          ))}
        </div>
      )}
    </>
  );
}
