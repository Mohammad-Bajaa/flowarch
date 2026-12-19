import type { ScenarioVariant } from "../model";
import type { BrandId } from "../../../domain/brands";

export interface WorkflowNode {
  id: string;
  title: string;
  subtitle: string;
  lane: string;
  x: number;
  y: number;
  kind?: "decision" | "junction";
  description: string;
  technologies: string[];
  result: string;
}
export interface WorkflowEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  points: [number, number][];
  labelAt: [number, number];
  kind?: "data" | "exception";
}
export interface WorkflowStep {
  nodeId: string;
  edgeIds: string[];
  title?: string;
  context?: Record<string, string>;
  activity?: string;
}
export interface WorkflowPath {
  id: string;
  title: string;
  summary: string;
  steps: WorkflowStep[];
}
export interface WorkflowDefinition {
  showNodeLogos?: boolean;
  serviceBrand?: BrandId;
  brandedLanes?: string[];
  title: string;
  recordLabel: string;
  stateNote: string;
  width: number;
  height: number;
  lanes: { id: string; label: string; detail: string; y: number; height: number }[];
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  paths: WorkflowPath[];
}

/** Reuse the playback clock; workflow geometry and semantics stay independent of React Flow. */
export function workflowTimeline(workflow: WorkflowDefinition, path: WorkflowPath): ScenarioVariant {
  return {
    id: path.id,
    label: path.title,
    steps: path.steps.map(step => {
      const node = workflow.nodes.find(node => node.id === step.nodeId)!;
      return {
        title: step.title ?? node.title,
        description: node.description,
        durationMs: step.edgeIds.length > 0 ? 1800 : 0,
        packets: [],
        nodeStates: {},
        metric: "",
        context: step.context ?? {},
        activity: step.activity ?? "",
      };
    }),
  };
}
