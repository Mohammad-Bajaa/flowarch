import { create } from "zustand";
import {
  createNode,
  createProject,
  type Project,
  type ProjectNode,
  type ProjectEdge,
} from "../../domain/project";

type Selection = { nodes: string[]; edges: string[] };
interface EditorState {
  project: Project;
  past: Project[];
  future: Project[];
  selection: Selection;
  replace: (project: Project) => void;
  commit: (update: (project: Project) => Project) => void;
  checkpoint: () => void;
  moveNodes: (
    positions: { id: string; position: ProjectNode["position"] }[],
  ) => void;
  addNode: (technology: string, position: ProjectNode["position"]) => void;
  updateNode: (id: string, patch: Partial<Omit<ProjectNode, "id">>) => void;
  duplicateNode: (id: string) => void;
  updateEdge: (id: string, patch: Partial<Omit<ProjectEdge, "id">>) => void;
  connect: (
    edge: Omit<
      ProjectEdge,
      "id" | "label" | "color" | "width" | "type" | "direction"
    >,
  ) => void;
  select: (selection: Selection) => void;
  removeSelected: () => void;
  undo: () => void;
  redo: () => void;
}
export const useEditor = create<EditorState>((set, get) => ({
  project: createProject(),
  past: [],
  future: [],
  selection: { nodes: [], edges: [] },
  replace: (project) =>
    set({ project, past: [], future: [], selection: { nodes: [], edges: [] } }),
  commit: (update) =>
    set((state) => {
      const project = update(state.project);
      if (project === state.project) return state;
      return {
        project: { ...project, updatedAt: new Date().toISOString() },
        past: [...state.past.slice(-99), state.project],
        future: [],
      };
    }),
  checkpoint: () =>
    set((state) => ({
      past: [...state.past.slice(-99), state.project],
      future: [],
    })),
  moveNodes: (positions) =>
    set((state) => ({
      project: {
        ...state.project,
        updatedAt: new Date().toISOString(),
        nodes: state.project.nodes.map((node) => {
          const movement = positions.find(
            (position) => position.id === node.id,
          );
          return movement ? { ...node, position: movement.position } : node;
        }),
      },
    })),
  addNode: (technology, position) => {
    const node = createNode(technology, position);
    get().commit((project) => ({
      ...project,
      nodes: [...project.nodes, node],
    }));
    get().select({ nodes: [node.id], edges: [] });
  },
  updateNode: (id, patch) =>
    get().commit((project) => ({
      ...project,
      nodes: project.nodes.map((node) =>
        node.id === id ? { ...node, ...patch } : node,
      ),
    })),
  duplicateNode: (id) => {
    const node = get().project.nodes.find((item) => item.id === id);
    if (!node) return;
    const copy = {
      ...node,
      id: crypto.randomUUID(),
      position: { x: node.position.x + 40, y: node.position.y + 40 },
    };
    get().commit((project) => ({
      ...project,
      nodes: [...project.nodes, copy],
    }));
    get().select({ nodes: [copy.id], edges: [] });
  },
  updateEdge: (id, patch) =>
    get().commit((project) => ({
      ...project,
      edges: project.edges.map((edge) =>
        edge.id === id ? { ...edge, ...patch } : edge,
      ),
    })),
  connect: (edge) =>
    get().commit((project) => ({
      ...project,
      edges: [
        ...project.edges,
        {
          ...edge,
          id: crypto.randomUUID(),
          label: "",
          color: "#9b99b0",
          width: 1.5,
          type: "bezier",
          direction: "forward",
        },
      ],
    })),
  select: (selection) => set({ selection }),
  removeSelected: () => {
    const { selection } = get();
    if (!selection.nodes.length && !selection.edges.length) return;
    get().commit((project) => ({
      ...project,
      nodes: project.nodes.filter((node) => !selection.nodes.includes(node.id)),
      edges: project.edges.filter(
        (edge) =>
          !selection.edges.includes(edge.id) &&
          !selection.nodes.includes(edge.source) &&
          !selection.nodes.includes(edge.target),
      ),
    }));
    get().select({ nodes: [], edges: [] });
  },
  undo: () =>
    set((state) =>
      state.past.length
        ? {
            project: state.past[state.past.length - 1],
            past: state.past.slice(0, -1),
            future: [state.project, ...state.future],
            selection: { nodes: [], edges: [] },
          }
        : state,
    ),
  redo: () =>
    set((state) =>
      state.future.length
        ? {
            project: state.future[0],
            past: [...state.past, state.project],
            future: state.future.slice(1),
            selection: { nodes: [], edges: [] },
          }
        : state,
    ),
}));
