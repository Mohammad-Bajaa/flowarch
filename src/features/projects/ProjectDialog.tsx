import { useEffect, useRef } from "react";
import { FilePlus2, FolderOpen, X } from "lucide-react";
import type { Project } from "../../domain/project";
import { IconButton } from "../../components/Controls";

export function ProjectDialog({
  projects,
  onClose,
  onOpen,
  onNew,
}: {
  projects: Project[];
  onClose: () => void;
  onOpen: (project: Project) => void;
  onNew: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="project-dialog"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="project-dialog-title"
    >
      <div className="dialog-heading">
        <div>
          <FolderOpen size={19} />
          <h2 id="project-dialog-title">Your projects</h2>
        </div>
        <IconButton label="Close projects" onClick={onClose}>
          <X size={18} />
        </IconButton>
      </div>
      <p className="dialog-description">
        Saved locally in this browser. Export JSON to take a project with you.
      </p>
      <div className="project-list">
        {projects.map((project) => (
          <button key={project.id} onClick={() => onOpen(project)}>
            <span className="project-file-icon">
              <FolderOpen size={19} />
            </span>
            <span>
              <strong>{project.name}</strong>
              <small>
                {project.nodes.length} components · Updated{" "}
                {new Date(project.updatedAt).toLocaleDateString()}
              </small>
            </span>
            <span className="project-open-arrow">↗</span>
          </button>
        ))}
        {!projects.length && <p>No saved projects yet.</p>}
      </div>
      <div className="dialog-footer">
        <button className="primary-button" onClick={onNew}>
          <FilePlus2 size={15} />
          New project
        </button>
        <button className="secondary-button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}
