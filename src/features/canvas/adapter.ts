import { MarkerType, type Edge, type Node } from "@xyflow/react";
import type { ProjectNode, ProjectEdge } from "../../domain/project";
export type ArchitectureNode = Node<{ model: ProjectNode }, "architecture">;
const nodeData = new WeakMap<ProjectNode, ArchitectureNode["data"]>();
function dataFor(node: ProjectNode) {
  let data = nodeData.get(node);
  if (!data) {
    data = { model: node };
    nodeData.set(node, data);
  }
  return data;
}
export function toFlowNodes(
  nodes: ProjectNode[],
  selected: string[],
): ArchitectureNode[] {
  return nodes.map((node) => ({
    id: node.id,
    type: "architecture",
    position: node.position,
    width: node.width,
    height: node.height,
    selected: selected.includes(node.id),
    data: dataFor(node),
  }));
}
export function toFlowEdges(edges: ProjectEdge[], selected: string[]): Edge[] {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: `${edge.sourceHandle}-source`,
    targetHandle: `${edge.targetHandle}-target`,
    type:
      edge.type === "bezier"
        ? "default"
        : edge.type === "step"
          ? "smoothstep"
          : "straight",
    label: edge.label,
    selected: selected.includes(edge.id),
    style: { stroke: edge.color, strokeWidth: edge.width },
    labelStyle: { fill: "var(--muted)", fontSize: 10, fontWeight: 500 },
    labelBgStyle: { fill: "var(--canvas)" },
    labelBgPadding: [7, 4],
    markerEnd: ["forward", "both"].includes(edge.direction)
      ? { type: MarkerType.ArrowClosed, color: edge.color }
      : undefined,
    markerStart: ["reverse", "both"].includes(edge.direction)
      ? { type: MarkerType.ArrowClosed, color: edge.color }
      : undefined,
  }));
}
