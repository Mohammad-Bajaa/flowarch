import { memo, useMemo } from "react";
import {
  Background,
  BaseEdge,
  Controls,
  EdgeText,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { TechnologyIcon } from "../../components/Icon";
import { useTheme } from "../../app/Theme";
import type { Scenario, ScenarioVariant, NodeStatus } from "../scenarios/model";
import type { ProjectNode } from "../../domain/project";
import { curveGeometry } from "./geometry";
import { evaluateTimeline, stepStart, type PlaybackFrame } from "./evaluate";
import "@xyflow/react/dist/style.css";

type SceneNode = Node<{ model: ProjectNode; status: NodeStatus }, "scenario">;
type SceneEdge = Edge<
  {
    packets: PlaybackFrame["packets"];
    highlighted: boolean;
    tone: string;
    waterfall: boolean;
    reverse: boolean;
    flowOffset: number;
  },
  "packet"
>;
const sides = [
  ["top", Position.Top],
  ["right", Position.Right],
  ["bottom", Position.Bottom],
  ["left", Position.Left],
] as const;
const colors = { flow: "#8264de", success: "#30a47c", error: "#da6476" };
const SceneNodeView = memo(function SceneNodeView({
  data,
}: NodeProps<SceneNode>) {
  const { model, status } = data;
  return (
    <div
      className={`scene-node node-${status}`}
      data-status={status}
      title={`${model.label}: ${model.description}`}
    >
      <div className="scene-node-top">
        <span className="scene-node-icon">
          <TechnologyIcon technology={model.technology} size={25} />
        </span>
        <span className={`node-status ${status}`}>
          {status === "offline"
            ? "Offline"
            : status === "error"
              ? "Failed"
              : status === "waiting"
                ? "Waiting"
                : status === "success"
                  ? "Ready"
                  : status === "active"
                    ? "Active"
                    : "Service"}
        </span>
      </div>
      <strong>{model.label}</strong>
      <p>{model.description}</p>
      {sides.map(([side, position]) => (
        <span key={side}>
          <Handle
            type="source"
            position={position}
            id={`${side}-source`}
            isConnectable={false}
          />
          <Handle
            type="target"
            position={position}
            id={`${side}-target`}
            isConnectable={false}
          />
        </span>
      ))}
    </div>
  );
});
const PacketEdge = memo(function PacketEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  label,
  data,
  markerEnd,
  markerStart,
}: EdgeProps<SceneEdge>) {
  const geometry = curveGeometry(
    { x: sourceX, y: sourceY },
    { x: targetX, y: targetY },
    sourcePosition,
    targetPosition,
  );
  const labelPoint = geometry.pointAt(0.5);
  const color = data?.highlighted ? data.tone : "var(--scene-edge)";
  return (
    <>
      <BaseEdge
        id={id}
        path={geometry.path}
        markerEnd={markerEnd}
        markerStart={markerStart}
        style={{ stroke: color, strokeWidth: data?.highlighted ? 2.5 : 1.5 }}
      />
      <EdgeText
        x={labelPoint.x}
        y={labelPoint.y - 10}
        label={label}
        labelStyle={{
          fill: "var(--scene-muted)",
          fontSize: 11,
          fontWeight: 500,
        }}
        labelBgStyle={{ fill: "var(--canvas)" }}
        labelBgPadding={[6, 4]}
      />
      {data?.waterfall && data.highlighted && (
        <g className="waterfall-flow" data-edge={id} pointerEvents="none" aria-hidden="true">
          <path d={geometry.path} fill="none" stroke={data.tone} strokeWidth={14} opacity={0.09} strokeLinecap="round" />
          <path d={geometry.path} fill="none" stroke={data.tone} strokeWidth={8} opacity={0.18} strokeLinecap="round" />
          <path
            d={geometry.path}
            pathLength={100}
            fill="none"
            stroke={data.tone}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeDasharray="11 7"
            strokeDashoffset={(data.reverse ? 1 : -1) * data.flowOffset}
            opacity={0.9}
          />
          <path
            d={geometry.path}
            pathLength={100}
            fill="none"
            stroke="var(--surface)"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeDasharray="3 15"
            strokeDashoffset={(data.reverse ? 1 : -1) * data.flowOffset}
            opacity={0.65}
          />
        </g>
      )}
      {!data?.waterfall && data?.packets.map((packet, index) => {
        const point = geometry.pointAt(packet.progress);
        return (
          <g
            key={`${packet.edgeId}-${index}`}
            className="data-packet"
            data-edge={packet.edgeId}
          >
            <circle
              cx={point.x}
              cy={point.y}
              r={10}
              fill={colors[packet.tone]}
              opacity={0.12}
            />
            <circle
              cx={point.x}
              cy={point.y}
              r={4.5}
              fill={colors[packet.tone]}
              stroke="var(--surface)"
              strokeWidth={1.5}
            />
          </g>
        );
      })}
    </>
  );
});
const nodeTypes = { scenario: SceneNodeView };
const edgeTypes = { packet: PacketEdge };
export function ScenarioGraph({
  scenario,
  variant,
  frame,
}: {
  scenario: Scenario;
  variant: ScenarioVariant;
  frame: PlaybackFrame;
}) {
  const { dark } = useTheme();
  const stepIndex = frame.stepIndex;
  const finished = frame.finished;
  const nodes = useMemo<SceneNode[]>(() => {
    const states = evaluateTimeline(
      variant,
      stepStart(variant, stepIndex),
    ).nodeStates;
    const activeNodes = new Set(
      variant.steps[stepIndex].packets.flatMap((packet) => {
        const edge = scenario.project.edges.find(
          (edge) => edge.id === packet.edgeId,
        )!;
        return [edge.source, edge.target];
      }),
    );
    return scenario.project.nodes.map((node) => ({
      id: node.id,
      type: "scenario",
      position: node.position,
      width: node.width,
      height: node.height,
      data: {
        model: node,
        status:
          states[node.id] ??
          (activeNodes.has(node.id)
            ? finished
              ? "success"
              : "active"
            : "idle"),
      },
    }));
  }, [scenario, variant, stepIndex, finished]);
  const edges = useMemo<SceneEdge[]>(
    () =>
      scenario.project.edges.map((edge) => {
        const event = variant.steps[stepIndex].packets.find(
          (packet) => packet.edgeId === edge.id,
        );
        const tone = colors[event?.tone ?? "flow"];
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          sourceHandle: `${edge.sourceHandle}-source`,
          targetHandle: `${edge.targetHandle}-target`,
          type: "packet",
          label: edge.label,
          markerStart: event?.reverse
            ? {
                type: MarkerType.ArrowClosed,
                color: tone,
              }
            : undefined,
          markerEnd: event?.reverse
            ? undefined
            : {
                type: MarkerType.ArrowClosed,
                color: event ? tone : dark ? "#656173" : "#b0a9c2",
              },
          data: {
            packets: frame.packets.filter(
              (packet) => packet.edgeId === edge.id,
            ),
            highlighted: !finished && (scenario.flowStyle === "waterfall"
              ? frame.packets.some(packet => packet.edgeId === edge.id)
              : Boolean(event)),
            tone,
            waterfall: scenario.flowStyle === "waterfall",
            reverse: event?.reverse ?? false,
            // A normalized dash cycle driven by scenario time, never an independent CSS clock.
            flowOffset: (frame.timeMs / 1000 * 24) % 18,
          },
        };
      }),
    [scenario, variant, stepIndex, frame.packets, frame.timeMs, finished, dark],
  );
  return (
    <div className="scenario-graph" aria-label="Scenario architecture">
      <ReactFlow<SceneNode, SceneEdge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        deleteKeyCode={null}
        fitView
        fitViewOptions={{ padding: 0.18, maxZoom: 1.15 }}
        minZoom={0.25}
        maxZoom={1.8}
        panOnDrag
        colorMode={dark ? "dark" : "light"}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={22} size={1} color={dark ? "#37333f" : "#dcd8e7"} />
        <Controls showInteractive={false} />
      </ReactFlow>
      <div className="graph-label">
        <span className="graph-label-dot" />
        ARCHITECTURE VIEW
      </div>
      <div className="graph-legend">
        <span>
          <i className="legend-flow" />
          {scenario.flowStyle === "waterfall" ? "Waterfall stream" : "Data flow"}
        </span>
        <span>
          <i className="legend-success" />
          Success
        </span>
        <span>
          <i className="legend-error" />
          Exception
        </span>
        <span className="graph-pan-hint">Scroll to zoom · Drag to pan</span>
      </div>
    </div>
  );
}
