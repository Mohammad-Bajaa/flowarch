import { describe, expect, it } from "vitest";
import { createExample } from "../../src/domain/project";
import { toFlowEdges, toFlowNodes } from "../../src/features/canvas/adapter";

describe("React Flow adapter", () => {
  it("maps dimensions, ports, edge styles and arrow directions without changing the model", () => {
    const project = createExample();
    const before = JSON.stringify(project);
    const nodes = toFlowNodes(project.nodes, [project.nodes[0].id]);
    expect(nodes[0]).toMatchObject({ selected: true, width: 208, height: 100 });
    const edge = {
      ...project.edges[0],
      direction: "both" as const,
      type: "step" as const,
    };
    expect(toFlowEdges([edge], [edge.id])[0]).toMatchObject({
      sourceHandle: "right-source",
      targetHandle: "left-target",
      type: "smoothstep",
      selected: true,
    });
    expect(toFlowEdges([edge], [])[0].markerStart).toBeDefined();
    expect(
      toFlowEdges([{ ...edge, direction: "none" }], [])[0].markerEnd,
    ).toBeUndefined();
    expect(JSON.stringify(project)).toBe(before);
  });
});
