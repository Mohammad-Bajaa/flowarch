import { useMemo, useState } from "react";
import { ArrowRight, Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { usePlayback } from "../../playback/usePlayback";
import { workflowTimeline, type WorkflowDefinition, type WorkflowPath } from "./model";
import { WorkflowDiagram } from "./WorkflowDiagram";
import { WorkflowTechnology } from "./WorkflowTechnology";

const timeLabel = (time: number) => `${Math.floor(time / 60000)}:${String(Math.floor(time / 1000) % 60).padStart(2, "0")}`;

export function WorkflowPlayer({ workflow, path }: { workflow: WorkflowDefinition; path: WorkflowPath }) {
  const timeline = useMemo(() => workflowTimeline(workflow, path), [workflow, path]);
  const routeEdges = useMemo(() => [...new Set(path.steps.flatMap(step => step.edgeIds))], [path]);
  const routeNodes = useMemo(() => [...new Set([
    ...path.steps.map(step => step.nodeId),
    ...workflow.edges.filter(edge => routeEdges.includes(edge.id)).flatMap(edge => [edge.from, edge.to]),
  ])], [workflow, path, routeEdges]);
  const { frame, playing, speed, setSpeed, seek, toggle, restart, goToStep } = usePlayback(timeline);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const current = path.steps[frame.stepIndex];
  const selected = workflow.nodes.find(node => node.id === (inspectedId ?? current.nodeId))!;
  const lane = workflow.lanes.find(lane => lane.id === selected.lane)!;
  const follow = (action: () => void) => { setInspectedId(null); action(); };
  return <>
    <div className="wf-path-summary"><ArrowRight size={17} /><p>{path.summary}</p></div>
    <WorkflowDiagram workflow={workflow} selectedId={selected.id} activeNodeId={current.nodeId} activeEdges={frame.finished ? [] : current.edgeIds} routeEdges={routeEdges} routeNodes={routeNodes} progress={frame.stepProgress} onSelect={id => { setInspectedId(id); seek(frame.timeMs); }} />
    <div className="wf-controls">
      <div className="wf-transport">
        <button aria-label="Restart journey" onClick={() => follow(restart)}><RotateCcw size={17} /></button>
        <button aria-label="Previous step" disabled={frame.stepIndex === 0} onClick={() => follow(() => goToStep(frame.stepIndex - 1))}><SkipBack size={17} /></button>
        <button className="wf-play" disabled={frame.durationMs === 0} onClick={() => follow(toggle)}>{playing ? <Pause size={17} /> : <Play size={17} />}{playing ? "Pause" : frame.finished ? "Replay journey" : "Play journey"}</button>
        <button aria-label="Next step" disabled={frame.stepIndex === path.steps.length - 1} onClick={() => follow(() => goToStep(frame.stepIndex + 1))}><SkipForward size={17} /></button>
      </div>
      <span className="wf-time">{timeLabel(frame.timeMs)}</span>
      <input type="range" aria-label="Journey timeline" min={0} max={frame.durationMs} step={25} value={frame.timeMs} onChange={event => follow(() => seek(Number(event.target.value)))} />
      <span className="wf-time">{timeLabel(frame.durationMs)}</span>
      <label className="wf-speed">Speed<select value={speed} onChange={event => setSpeed(Number(event.target.value))}>{[.5, 1, 1.5, 2].map(value => <option key={value} value={value}>{value}×</option>)}</select></label>
    </div>
    <div className="wf-now" aria-live="polite"><span>STEP {frame.stepIndex + 1} / {path.steps.length}</span><strong>{timeline.steps[frame.stepIndex].title}</strong>{frame.finished && <span>Journey complete</span>}</div>
    <div className="wf-detail-grid">
      <section className="wf-inspector" aria-labelledby="action-heading">
        <div className="wf-inspector-top"><span className="case-label">{inspectedId ? "SELECTED ACTION" : "CURRENT ACTION"} · {lane.label}</span>{inspectedId && <button onClick={() => setInspectedId(null)}>Follow journey</button>}</div>
        <h2 id="action-heading">{selected.title}</h2><p>{selected.description}</p>
        <span className="case-label">USED IN THIS ACTION</span><div className="wf-tech-tags">{selected.technologies.map(technology => <WorkflowTechnology key={technology} label={technology} />)}</div>
        <div className="wf-action-result"><ArrowRight size={16} /><p>{selected.result}</p></div>
      </section>
      <section className="wf-state" aria-label="Illustrative current record state"><span className="case-label">{workflow.recordLabel}</span><dl>{Object.entries(frame.context).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p>{workflow.stateNote}</p></section>
    </div>
    <details className="wf-history"><summary>Journey steps & illustrative history</summary><div className="wf-history-grid"><ol>{timeline.steps.map((step, index) => <li key={index}><button aria-current={index === frame.stepIndex ? "step" : undefined} onClick={() => follow(() => goToStep(index))}>{index + 1}. {step.title}</button></li>)}</ol><div><h3>Actions so far</h3>{frame.activity.length ? <ul>{frame.activity.map(event => <li key={event.stepIndex}>{event.text}</li>)}</ul> : <p>No actions yet.</p>}<p>Synthetic records and example roles, not production audit data. Timings are illustrative.</p></div></div></details>
  </>;
}
