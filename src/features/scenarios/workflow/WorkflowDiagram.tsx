import { useId, useRef, useState } from "react";
import { Maximize2, Minus, Plus } from "lucide-react";
import type { WorkflowDefinition } from "./model";
import { WorkflowNodeLogos } from "./WorkflowTechnology";

export function WorkflowDiagram({ workflow, selectedId, activeNodeId, activeEdges, routeEdges, routeNodes, progress, onSelect }: {
  workflow: WorkflowDefinition;
  selectedId: string;
  activeNodeId: string;
  activeEdges: string[];
  routeEdges: string[];
  routeNodes: string[];
  progress: number;
  onSelect: (id: string) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const marker = useId().replace(/:/g, "");
  const flowNodes = new Set(workflow.edges
    .filter(edge => activeEdges.includes(edge.id))
    .flatMap(edge => [edge.from, edge.to]));
  return <section className="wf-diagram" aria-label={workflow.title}>
    <header className="wf-diagram-heading">
      <div><strong>{workflow.title}</strong><span>Selected journey highlighted · choose an action for details</span></div>
      <div className="wf-zoom">
        <button aria-label="Zoom out" onClick={() => setZoom(value => Math.max(.5, value - .15))}><Minus size={15} /></button>
        <span>{Math.round(zoom * 100)}%</span>
        <button aria-label="Zoom in" onClick={() => setZoom(value => Math.min(1.6, value + .15))}><Plus size={15} /></button>
        <button onClick={() => setZoom(Math.max(.4, Math.min(1.6, (viewport.current?.clientWidth ?? workflow.width) / workflow.width)))}><Maximize2 size={14} />Fit</button>
      </div>
    </header>
    <div className="wf-board">
      <div className="wf-lane-labels" aria-label="Responsibilities">
        {workflow.lanes.map(lane => <div key={lane.id} style={{ height: lane.height * zoom }}><strong>{lane.label}</strong><span>{lane.detail}</span></div>)}
      </div>
      <div className="wf-viewport" ref={viewport} tabIndex={0} aria-label="Scrollable workflow diagram. Use arrow keys to scroll.">
        <div className="wf-canvas" style={{ width: workflow.width * zoom, height: workflow.height * zoom }}>
          <svg width="100%" height="100%" viewBox={`0 0 ${workflow.width} ${workflow.height}`} aria-label="Labeled workflow connections">
            <defs>
              <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" /></marker>
            </defs>
            {workflow.lanes.map(lane => <rect key={lane.id} className={`wf-lane wf-lane-${lane.id}`} x={0} y={lane.y} width={workflow.width} height={lane.height} />)}
            {workflow.nodes.filter(node => node.kind === "decision").map(node => <polygon key={node.id} className={`wf-diamond${routeNodes.includes(node.id) ? " on-route" : ""}${selectedId === node.id ? " selected" : ""}${flowNodes.has(node.id) ? " flow-endpoint" : ""}`} points={`${node.x+80},${node.y} ${node.x+160},${node.y+34} ${node.x+80},${node.y+68} ${node.x},${node.y+34}`} />)}
            {[...workflow.edges].sort((a, b) => Number(routeEdges.includes(a.id)) - Number(routeEdges.includes(b.id))).map(edge => {
              const active = activeEdges.includes(edge.id);
              const path = edge.points.map(([x, y], index) => `${index ? "L" : "M"} ${x} ${y}`).join(" ");
              return <g key={edge.id} className={`wf-link ${edge.kind ?? "sequence"}${routeEdges.includes(edge.id) ? " on-route" : ""}${active ? " active" : ""}`}>
                <title>{edge.label}</title>
                <path d={path} fill="none" className="wf-link-clearance" />
                <path d={path} fill="none" className="wf-link-line" markerEnd={`url(#${marker})`} />
                {active && <path d={path} fill="none" className="wf-waterfall" strokeDashoffset={-progress * 140} />}
                <text x={edge.labelAt[0]} y={edge.labelAt[1]} dy="-7" textAnchor="middle">{edge.label}</text>
              </g>;
            })}
          </svg>
          {workflow.nodes.map(node => node.kind === "junction" ? <span key={node.id} className={`wf-junction${routeNodes.includes(node.id) ? " on-route" : ""}${flowNodes.has(node.id) ? " flow-endpoint" : ""}`} style={{ left: node.x / workflow.width * 100 + "%", top: node.y / workflow.height * 100 + "%", width: 8 * zoom, height: 8 * zoom }} title={node.title} /> :
            <button key={node.id} className={`wf-node ${node.kind ?? "action"}${routeNodes.includes(node.id) ? " on-route" : ""}${selectedId === node.id ? " selected" : ""}${activeNodeId === node.id ? " current" : ""}${flowNodes.has(node.id) ? " flow-endpoint" : ""}`} style={{ left: node.x * zoom, top: node.y * zoom, width: 160 * zoom, height: 68 * zoom, fontSize: 13 * zoom }} onClick={() => onSelect(node.id)} aria-pressed={selectedId === node.id} aria-label={`${node.title}. ${workflow.lanes.find(lane => lane.id === node.lane)?.label}.${flowNodes.has(node.id) ? " Current flow endpoint." : ""} Show implementation details.`}>
              <strong>{node.title}</strong>
              {workflow.showNodeLogos && <WorkflowNodeLogos labels={node.technologies} size={15 * zoom} />}
              {node.subtitle && <span style={{ fontSize: 10 * zoom }}>{node.subtitle}</span>}
            </button>)}
        </div>
      </div>
    </div>
    <footer className="wf-legend"><span><i />Action sequence</span><span><i className="exception" />Alternative / rework</span><span><i className="data" />Data access</span><span><i className="active" />Entire selected journey</span><span><i className="flow" />Current flow · endpoints glow in their own color</span><span>Crossing lines join only at a dot</span><span>Scroll to explore · Fit shows the full workflow</span></footer>
  </section>;
}
