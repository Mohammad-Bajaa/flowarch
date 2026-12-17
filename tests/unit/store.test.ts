import { beforeEach, describe, expect, it } from "vitest";
import { useEditor } from "../../src/features/editor/store";
import {
  createExample,
  createProject,
  projectSchema,
} from "../../src/domain/project";

describe("editor commands and history", () => {
  it("duplicates a component with independent identity and placement", () => {
    const project = createExample();
    useEditor.getState().replace(project);
    const source = project.nodes[0];
    useEditor.getState().duplicateNode(source.id);
    const copy = useEditor.getState().project.nodes.at(-1)!;
    expect(copy.id).not.toBe(source.id);
    expect(copy.position).toEqual({
      x: source.position.x + 40,
      y: source.position.y + 40,
    });
    useEditor.getState().updateNode(copy.id, { label: "Independent copy" });
    expect(useEditor.getState().project.nodes[0]).toEqual(source);
  });
  beforeEach(() => useEditor.getState().replace(createProject()));
  it("supports add, edit, undo, redo, and discards a branched redo history", () => {
    useEditor.getState().addNode("react", { x: 20, y: 40 });
    const node = useEditor.getState().project.nodes[0];
    useEditor.getState().updateNode(node.id, { label: "Storefront" });
    useEditor.getState().undo();
    expect(useEditor.getState().project.nodes[0].label).toBe("React");
    useEditor.getState().redo();
    expect(useEditor.getState().project.nodes[0].label).toBe("Storefront");
    useEditor.getState().undo();
    useEditor.getState().addNode("redis", { x: 100, y: 200 });
    expect(useEditor.getState().future).toHaveLength(0);
    expect(projectSchema.safeParse(useEditor.getState().project).success).toBe(
      true,
    );
  });
  it("deletes a selection and its incident edges atomically, and restores them on undo", () => {
    const project = createExample();
    useEditor.getState().replace(project);
    useEditor.getState().select({ nodes: [project.nodes[1].id], edges: [] });
    useEditor.getState().removeSelected();
    const updated = useEditor.getState().project;
    expect(updated.nodes).toHaveLength(5);
    expect(updated.edges).toHaveLength(2);
    expect(projectSchema.safeParse(updated).success).toBe(true);
    useEditor.getState().undo();
    expect(useEditor.getState().project).toEqual(project);
  });
  it("groups an entire multi-node drag into one undo step", () => {
    const project = createExample();
    useEditor.getState().replace(project);
    useEditor.getState().checkpoint();
    for (let x = 20; x <= 100; x += 20) {
      useEditor
        .getState()
        .moveNodes(
          project.nodes
            .slice(0, 2)
            .map((node) => ({ id: node.id, position: { x, y: 100 } })),
        );
    }
    expect(useEditor.getState().past).toHaveLength(1);
    useEditor.getState().undo();
    expect(useEditor.getState().project).toEqual(project);
    useEditor.getState().redo();
    expect(useEditor.getState().project.nodes[0].position.x).toBe(100);
  });
  it("connects and edits edge styles, then deletes only selected edges", () => {
    useEditor.getState().addNode("react", { x: 0, y: 0 });
    useEditor.getState().addNode("nodejs", { x: 200, y: 0 });
    const nodes = useEditor.getState().project.nodes;
    useEditor.getState().connect({
      source: nodes[0].id,
      target: nodes[1].id,
      sourceHandle: "right",
      targetHandle: "left",
    });
    const edge = useEditor.getState().project.edges[0];
    useEditor.getState().updateEdge(edge.id, {
      label: "HTTPS",
      direction: "both",
      type: "step",
      width: 3,
    });
    expect(useEditor.getState().project.edges[0]).toMatchObject({
      label: "HTTPS",
      direction: "both",
      width: 3,
    });
    useEditor.getState().select({ nodes: [], edges: [edge.id] });
    useEditor.getState().removeSelected();
    expect(useEditor.getState().project.nodes).toHaveLength(2);
    expect(useEditor.getState().project.edges).toHaveLength(0);
  });
  it("bounds history and resets it when switching projects", () => {
    for (let index = 0; index < 110; index++)
      useEditor
        .getState()
        .commit((project) => ({ ...project, name: `Project ${index}` }));
    expect(useEditor.getState().past).toHaveLength(100);
    useEditor.getState().replace(createProject());
    expect(useEditor.getState().past).toHaveLength(0);
    expect(useEditor.getState().future).toHaveLength(0);
  });
});
