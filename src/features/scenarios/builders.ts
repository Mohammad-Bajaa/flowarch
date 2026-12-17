import { technologyById } from "../library/registry";
import {
  scenarioSchema,
  type Scenario,
  type ScenarioStep,
  type NodeStatus,
  type Packet,
} from "./model";
import type { ProjectEdge } from "../../domain/project";
import type { BrandId } from "../../domain/brands";

type NodeSpec = [
  id: string,
  technology: string,
  label: string,
  description: string,
  column: number,
  row: number,
  brand?: BrandId,
];
type EdgeSpec = [
  id: string,
  source: string,
  target: string,
  label: string,
  sourceHandle?: ProjectEdge["sourceHandle"],
  targetHandle?: ProjectEdge["targetHandle"],
];
export function defineScenario(
  metadata: Pick<
    Scenario,
    | "id"
    | "title"
    | "summary"
    | "category"
    | "difficulty"
    | "learning"
    | "variants"
  > & { flowStyle?: Scenario["flowStyle"] },
  nodes: NodeSpec[],
  edges: EdgeSpec[],
): Scenario {
  return scenarioSchema.parse({
    ...metadata,
    schemaVersion: 1,
    project: {
      schemaVersion: 1,
      id: `scenario-${metadata.id}`,
      name: metadata.title,
      createdAt: "2026-12-15T00:00:00.000Z",
      updatedAt: "2026-12-15T00:00:00.000Z",
      nodes: nodes.map(([id, technology, label, description, column, row, brand]) => ({
        id,
        technology,
        label,
        description,
        position: { x: column * 290, y: row * 180 },
        width: 204,
        height: 108,
        background: "#ffffff",
        border: technologyById[technology]?.color ?? "#7960d9",
        ...(brand ? { brand } : {}),
      })),
      edges: edges.map(
        ([
          id,
          source,
          target,
          label,
          sourceHandle = "right",
          targetHandle = "left",
        ]) => ({
          id,
          source,
          target,
          label,
          sourceHandle,
          targetHandle,
          color: "#9994ad",
          width: 1.5,
          type: "bezier",
          direction: "forward",
        }),
      ),
    },
  });
}
export function step(
  title: string,
  description: string,
  edges: string[] = [],
  options: {
    durationMs?: number;
    reverse?: boolean;
    tone?: Packet["tone"];
    nodes?: Record<string, NodeStatus>;
    metric?: string;
    packets?: Packet[];
    context?: Record<string, string>;
    activity?: string;
  } = {},
): ScenarioStep {
  return {
    title,
    description,
    durationMs: options.durationMs ?? 2000,
    metric: options.metric ?? "",
    nodeStates: options.nodes ?? {},
    context: options.context ?? {},
    activity: options.activity ?? "",
    packets:
      options.packets ??
      edges.map((edgeId) => ({
        edgeId,
        reverse: options.reverse ?? false,
        tone: options.tone ?? "flow",
        offsetMs: 150,
        durationMs: 1400,
      })),
  };
}
export const variant = (id: string, label: string, steps: ScenarioStep[]) => ({
  id,
  label,
  steps,
});
