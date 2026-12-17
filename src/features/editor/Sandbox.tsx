import { useCallback, useEffect, useRef, useState } from "react";
import { ReactFlowProvider, useReactFlow } from "@xyflow/react";
import { CheckCircle2, CircleHelp, GitBranch, X } from "lucide-react";
import {
  createProject,
  parseProject,
  serializeProject,
  type Project,
} from "../../domain/project";
import { useEditor } from "./store";
import { Toolbar } from "./Toolbar";
import { Library } from "../library/Library";
import { Canvas } from "../canvas/Canvas";
import { Inspector } from "../inspector/Inspector";
import { Timeline } from "../timeline/Timeline";
import { ProjectDialog } from "../projects/ProjectDialog";
import { listProjects } from "../projects/repository";
import { useProjectSession } from "../projects/useProjectSession";
import { ResizeHandle } from "../../components/ResizeHandle";
import { navigate } from "../../app/navigation";
import { useTheme } from "../../app/Theme";
import { findScenario } from "../scenarios/catalog";
import { copyScenarioProject } from "../scenarios/model";
import "@xyflow/react/dist/style.css";

function Editor({ templateId }: { templateId?: string | null }) {
  const session = useProjectSession();
  const { setNotice, ready, save } = session;
  const { dark, toggle } = useTheme();
  const copiedTemplate = useRef<string | null>(null);
  const [leftWidth, setLeftWidth] = useState(248);
  const [rightWidth, setRightWidth] = useState(272);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const flow = useReactFlow();
  const nodeCount = useEditor((state) => state.project.nodes.length);
  const edgeCount = useEditor((state) => state.project.edges.length);
  const projectId = useEditor((state) => state.project.id);
  const switchProject = session.switchProject;
  useEffect(() => {
    if (!ready || !templateId || copiedTemplate.current === templateId) return;
    copiedTemplate.current = templateId;
    const scenario = findScenario(templateId);
    if (!scenario) {
      setNotice(
        "That scenario template was not found. Your current project is unchanged.",
      );
      return;
    }
    void switchProject(copyScenarioProject(scenario)).then((success) => {
      if (success) navigate("/sandbox", true);
    });
  }, [ready, templateId, switchProject, setNotice]);
  const open = useCallback(async () => {
    await save();
    try {
      setProjects(await listProjects());
    } catch {
      setNotice(
        "Could not read local projects. You can still import a JSON file.",
      );
    }
  }, [save, setNotice]);
  const changeProject = useCallback(
    async (project: Project) => {
      const switched = await switchProject(project);
      if (!switched) return false;
      setProjects(null);
      return true;
    },
    [switchProject],
  );
  const newProject = useCallback(() => {
    void changeProject(createProject());
  }, [changeProject]);
  const exportJSON = useCallback(() => {
    try {
      const project = useEditor.getState().project;
      const url = URL.createObjectURL(
        new Blob([serializeProject(project)], { type: "application/json" }),
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${project.name.replace(/[^a-z0-9_-]/gi, "-").toLowerCase() || "flowarch"}.flowarch.json`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setNotice(
        "Could not export this project. Check its properties and try again.",
      );
    }
  }, [setNotice]);
  useEffect(() => {
    if (!ready) return;
    const handler = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest(
        "input, textarea, select, [contenteditable]",
      );
      const command = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (command && key === "s") {
        event.preventDefault();
        (document.activeElement as HTMLElement)?.blur();
        void save();
        return;
      }
      if (typing || document.querySelector("dialog[open]")) return;
      const state = useEditor.getState();
      if (command && key === "z") {
        event.preventDefault();
        if (event.shiftKey) state.redo();
        else state.undo();
      } else if (command && key === "y") {
        event.preventDefault();
        state.redo();
      } else if (command && key === "a") {
        event.preventDefault();
        state.select({
          nodes: state.project.nodes.map((node) => node.id),
          edges: state.project.edges.map((edge) => edge.id),
        });
      } else if (command && key === "o") {
        event.preventDefault();
        void open();
      } else if (command && event.altKey && key === "n") {
        event.preventDefault();
        newProject();
      } else if (key === "delete" || key === "backspace") {
        event.preventDefault();
        state.removeSelected();
      } else if (key === "escape") state.select({ nodes: [], edges: [] });
      else if (key === "/") {
        event.preventDefault();
        document
          .querySelector<HTMLInputElement>('[aria-label="Search components"]')
          ?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [ready, save, open, newProject]);
  return (
    <div className="app-shell" id="main-content">
      <Toolbar
        status={session.status}
        dark={dark}
        onTheme={toggle}
        onExit={() => {
          void save().then((success) => {
            if (success) navigate("/");
          });
        }}
        onNew={newProject}
        onOpen={() => void open()}
        onSave={() => void session.save()}
        onImport={() => input.current?.click()}
        onExport={exportJSON}
      />
      <input
        ref={input}
        hidden
        type="file"
        aria-label="Import project file"
        accept=".json,application/json"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          try {
            if (file.size > 10 * 1024 * 1024)
              throw new Error("Project exceeds the 10 MB limit.");
            const project = parseProject(await file.text());
            if (await changeProject({ ...project, id: crypto.randomUUID() }))
              setNotice("Project imported successfully.");
          } catch (error) {
            setNotice(
              error instanceof Error
                ? error.message
                : "Could not import this file.",
            );
          }
        }}
      />
      <div
        className="editor-workspace"
        style={{
          gridTemplateColumns: `${leftWidth}px 1px minmax(0, 1fr) 1px ${rightWidth}px`,
        }}
      >
        <Library
          onAdd={(technology) => {
            const canvas = document
              .querySelector(".canvas-wrap")
              ?.getBoundingClientRect();
            const position = canvas
              ? flow.screenToFlowPosition(
                  {
                    x: canvas.x + canvas.width / 2 - 100,
                    y: canvas.y + canvas.height / 2 - 50,
                  },
                  { snapToGrid: true },
                )
              : { x: 0, y: 0 };
            useEditor.getState().addNode(technology, position);
          }}
        />
        <ResizeHandle
          label="Resize component library"
          width={leftWidth}
          onChange={setLeftWidth}
        />
        {session.ready ? (
          <Canvas key={projectId} dark={dark} />
        ) : (
          <main className="loading-workspace">Opening your workspace…</main>
        )}
        <ResizeHandle
          label="Resize inspector"
          width={rightWidth}
          onChange={setRightWidth}
          reverse
        />
        <Inspector />
      </div>
      <Timeline />
      <footer className="statusbar">
        <div>
          <span className="status-dot" />
          <span>Local-first. Yours, always.</span>
          <i />
          <span>{nodeCount} components</span>
          <span>{edgeCount} connections</span>
        </div>
        <div>
          <GitBranch size={12} />
          <span>Schema v1</span>
          <i />
          <CircleHelp size={12} />
          <span>FlowArch · Sandbox</span>
        </div>
      </footer>
      {projects && (
        <ProjectDialog
          projects={projects}
          onClose={() => setProjects(null)}
          onOpen={(project) => void changeProject(project)}
          onNew={newProject}
        />
      )}
      {session.notice && (
        <div className="notice" role="alert">
          <CheckCircle2 size={17} />
          <span>{session.notice}</span>
          <button aria-label="Dismiss message" onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
export default function Sandbox({
  templateId,
}: {
  templateId?: string | null;
}) {
  return (
    <ReactFlowProvider>
      <Editor templateId={templateId} />
    </ReactFlowProvider>
  );
}
