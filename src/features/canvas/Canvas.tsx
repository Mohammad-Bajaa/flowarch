import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  SelectionMode,
  useReactFlow,
  type Connection,
  type NodeChange,
  type EdgeChange,
} from "@xyflow/react";
import {
  Expand,
  Hand,
  Minus,
  MousePointer2,
  Plus,
  ScanLine,
} from "lucide-react";
import { useEditor } from "../editor/store";
import { ArchitectureNode } from "./ArchitectureNode";
import {
  toFlowNodes,
  toFlowEdges,
  type ArchitectureNode as FlowNode,
} from "./adapter";
import { IconButton } from "../../components/Controls";
import type { ProjectEdge } from "../../domain/project";
import { technologyById } from "../library/registry";

const nodeTypes = { architecture: ArchitectureNode };
export function Canvas({ dark }: { dark: boolean }) {
  const modelNodes = useEditor((state) => state.project.nodes);
  const modelEdges = useEditor((state) => state.project.edges);
  const selection = useEditor((state) => state.selection);
  const nodes = useMemo(
    () => toFlowNodes(modelNodes, selection.nodes),
    [modelNodes, selection.nodes],
  );
  const edges = useMemo(
    () => toFlowEdges(modelEdges, selection.edges),
    [modelEdges, selection.edges],
  );
  const flow = useReactFlow<FlowNode>();
  const [initialHasNodes] = useState(modelNodes.length > 0);
  useEffect(() => {
    if (!initialHasNodes) void flow.setViewport({ x: 0, y: 0, zoom: 1 });
  }, [initialHasNodes, flow]);
  const [pan, setPan] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [snap, setSnap] = useState(true);
  const dragging = useRef(false);
  const selectChanges = useCallback(
    (
      changes: NodeChange<FlowNode>[] | EdgeChange[],
      kind: "nodes" | "edges",
    ) => {
      const state = useEditor.getState();
      const selected = new Set(state.selection[kind]);
      changes.forEach((change) => {
        if (change.type === "select") {
          if (change.selected) selected.add(change.id);
          else selected.delete(change.id);
        }
      });
      if (changes.some((change) => change.type === "select"))
        state.select({ ...state.selection, [kind]: [...selected] });
    },
    [],
  );
  const onNodesChange = useCallback(
    (changes: NodeChange<FlowNode>[]) => {
      selectChanges(changes, "nodes");
      const movements = changes.flatMap((change) =>
        change.type === "position" && change.position
          ? [{ id: change.id, position: change.position }]
          : [],
      );
      if (movements.length) {
        if (
          !dragging.current &&
          changes.some(
            (change) =>
              change.type === "position" && change.dragging === undefined,
          )
        )
          useEditor.getState().checkpoint();
        useEditor.getState().moveNodes(movements);
      }
    },
    [selectChanges],
  );
  const connect = useCallback((connection: Connection) => {
    if (!connection.source || !connection.target) return;
    const side = (
      handle: string | null,
      fallback: ProjectEdge["sourceHandle"],
    ) => (handle?.split("-")[0] ?? fallback) as ProjectEdge["sourceHandle"];
    useEditor.getState().connect({
      source: connection.source,
      target: connection.target,
      sourceHandle: side(connection.sourceHandle, "right"),
      targetHandle: side(connection.targetHandle, "left"),
    });
  }, []);
  return (
    <main className="canvas-wrap" aria-label="Architecture canvas">
      <div className="canvas-breadcrumb">
        <span className="status-dot" />
        Workspace<span>/</span>
        <strong>Architecture</strong>
        <span className="canvas-mode">DESIGN</span>
      </div>
      <div className="canvas-tools">
        <IconButton
          label="Select tool (V)"
          aria-pressed={!pan}
          onClick={() => setPan(false)}
        >
          <MousePointer2 size={16} />
        </IconButton>
        <IconButton
          label="Pan tool (H)"
          aria-pressed={pan}
          onClick={() => setPan(true)}
        >
          <Hand size={17} />
        </IconButton>
        <i />
        <IconButton
          label="Snap to grid"
          aria-pressed={snap}
          onClick={() => setSnap((value) => !value)}
        >
          <ScanLine size={17} />
        </IconButton>
      </div>
      <ReactFlow<FlowNode>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={(changes) => selectChanges(changes, "edges")}
        onNodeDragStart={() => {
          dragging.current = true;
          useEditor.getState().checkpoint();
        }}
        onNodeDragStop={() => {
          dragging.current = false;
        }}
        onSelectionDragStart={() => {
          dragging.current = true;
          useEditor.getState().checkpoint();
        }}
        onSelectionDragStop={() => {
          dragging.current = false;
        }}
        onConnect={connect}
        connectionMode={ConnectionMode.Loose}
        onPaneClick={() =>
          useEditor.getState().select({ nodes: [], edges: [] })
        }
        onMove={(_, viewport) => setZoom(Math.round(viewport.zoom * 100))}
        fitView={initialHasNodes}
        fitViewOptions={{ padding: 0.18 }}
        minZoom={0.2}
        maxZoom={2}
        snapToGrid={snap}
        snapGrid={[20, 20]}
        deleteKeyCode={null}
        panOnDrag={pan ? true : [1, 2]}
        selectionOnDrag={!pan}
        selectionMode={SelectionMode.Partial}
        multiSelectionKeyCode={["Meta", "Control", "Shift"]}
        colorMode={dark ? "dark" : "light"}
        proOptions={{ hideAttribution: true }}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }}
        onDrop={(event) => {
          event.preventDefault();
          const technology = event.dataTransfer.getData("application/flowarch");
          if (technologyById[technology]) {
            const point = flow.screenToFlowPosition(
              { x: event.clientX, y: event.clientY },
              { snapToGrid: snap },
            );
            useEditor.getState().addNode(technology, point);
          }
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color={dark ? "#353440" : "#d8d8e2"}
        />
        <MiniMap<FlowNode>
          nodeColor={(node) => node.data.model.border}
          nodeStrokeWidth={0}
          maskColor={dark ? "#19191eaa" : "#f6f6faaa"}
          pannable
          zoomable
          ariaLabel="Architecture minimap"
        />
      </ReactFlow>
      {!nodes.length && (
        <div className="canvas-empty">
          <div>
            <Plus size={28} />
          </div>
          <h2>A little space for your next big idea.</h2>
          <p>Drag components here to start your architecture.</p>
        </div>
      )}
      <div className="canvas-bottom">
        <div className="canvas-hint">
          <MousePointer2 size={12} />
          <span>Drag to select</span>
          <kbd>Space</kbd>
          <span>to pan</span>
        </div>
        <div className="zoom-controls">
          <IconButton label="Zoom out" onClick={() => void flow.zoomOut()}>
            <Minus size={14} />
          </IconButton>
          <span>{zoom}%</span>
          <IconButton label="Zoom in" onClick={() => void flow.zoomIn()}>
            <Plus size={14} />
          </IconButton>
          <i />
          <IconButton
            label="Fit to view"
            onClick={() => void flow.fitView({ padding: 0.2 })}
          >
            <Expand size={15} />
          </IconButton>
        </div>
      </div>
      <ToolShortcuts onPan={setPan} />
    </main>
  );
}

function ToolShortcuts({ onPan }: { onPan: (pan: boolean) => void }) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (
        (event.target as HTMLElement).closest(
          "input, textarea, select, [contenteditable]",
        ) ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return;
      if (event.key.toLowerCase() === "h") onPan(true);
      if (event.key.toLowerCase() === "v") onPan(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onPan]);
  return null;
}
