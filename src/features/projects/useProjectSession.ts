import { useCallback, useEffect, useRef, useState } from "react";
import { createExample, type Project } from "../../domain/project";
import { useEditor } from "../editor/store";
import { restoreProject, saveProject } from "./repository";

export type SaveStatus = "loading" | "saving" | "saved" | "error";
// The editor store survives route changes. Restore from disk only on the first mount.
let initialized = false;
// Keep save ordering across editor unmount/remount, not just within a single hook instance.
let saveQueue: Promise<void> = Promise.resolve();
export function useProjectSession() {
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("loading");
  const [notice, setNotice] = useState("");
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const save = useCallback((project = useEditor.getState().project) => {
    clearTimeout(pending.current);
    setStatus("saving");
    const operation = saveQueue
      .catch(() => {})
      .then(() => saveProject(project));
    saveQueue = operation;
    return operation.then(
      () => {
        if (useEditor.getState().project === project) setStatus("saved");
        return true;
      },
      () => {
        setStatus("error");
        setNotice(
          "Could not save locally. Export JSON to keep a copy, then retry saving.",
        );
        return false;
      },
    );
  }, []);
  useEffect(() => {
    let active = true;
    if (initialized) {
      setReady(true);
      void save();
      return;
    }
    restoreProject()
      .then((project) => {
        if (active) {
          initialized = true;
          useEditor.getState().replace(project ?? createExample());
          setReady(true);
          void save();
        }
      })
      .catch(() => {
        if (active) {
          initialized = true;
          useEditor.getState().replace(createExample());
          setNotice(
            "Local storage could not be restored. Your editor is available; export JSON to keep your work.",
          );
          setReady(true);
          setStatus("error");
        }
      });
    return () => {
      active = false;
    };
  }, [save]);
  useEffect(() => {
    if (!ready) return;
    const unsubscribe = useEditor.subscribe((state, previous) => {
      if (state.project === previous.project) return;
      setStatus("saving");
      clearTimeout(pending.current);
      pending.current = setTimeout(() => {
        void save(state.project);
      }, 650);
    });
    const flush = () => {
      void save();
    };
    const visibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      unsubscribe();
      clearTimeout(pending.current);
      // Flush even when leaving through browser Back, rather than the toolbar.
      void save(useEditor.getState().project);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [ready, save]);
  const switchProject = useCallback(
    async (project: Project) => {
      if (!(await save())) return false;
      useEditor.getState().replace(project);
      return save(project);
    },
    [save],
  );
  return { ready, status, notice, setNotice, save, switchProject };
}
