import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Box,
  Cable,
  ChevronRight,
  Copy,
  Info,
  MousePointer2,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useEditor } from "../editor/store";
import { Field, IconButton } from "../../components/Controls";
import { TechnologyIcon } from "../../components/Icon";
import { technologyById } from "../library/registry";
import type { ProjectEdge, ProjectNode } from "../../domain/project";

function TextInput({
  value,
  onCommit,
  multiline = false,
  ...props
}: {
  value: string;
  onCommit: (value: string) => void;
  multiline?: boolean;
  required?: boolean;
  maxLength?: number;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState(value);
  const cancelled = useRef(false);
  const commit = () => {
    if (cancelled.current) {
      cancelled.current = false;
      setDraft(value);
      return;
    }
    const next = props.required ? draft.trim() || value : draft;
    setDraft(next);
    if (next !== value) onCommit(next);
  };
  return multiline ? (
    <textarea
      {...props}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      rows={3}
    />
  ) : (
    <input
      {...props}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") {
          cancelled.current = true;
          event.currentTarget.blur();
        }
      }}
    />
  );
}
function NumberInput({
  value,
  min,
  max,
  onCommit,
}: {
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
}) {
  return (
    <input
      type="number"
      min={min}
      max={max}
      step={1}
      defaultValue={value}
      onBlur={(event) => {
        const number = event.target.valueAsNumber;
        const next = Number.isFinite(number)
          ? Math.min(max, Math.max(min, number))
          : value;
        event.target.value = String(next);
        if (next !== value) onCommit(next);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
    />
  );
}
function ColorInput({
  value,
  onCommit,
  label,
}: {
  value: string;
  onCommit: (value: string) => void;
  label: string;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <div className="color-input">
      <input
        type="color"
        aria-label={`Choose ${label.toLowerCase()}`}
        value={/^#[0-9a-f]{6}$/i.test(draft) ? draft : value}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (draft !== value && /^#[0-9a-f]{6}$/i.test(draft)) onCommit(draft);
        }}
      />
      <input
        aria-label={`${label} hex`}
        value={draft.toUpperCase()}
        maxLength={7}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (/^#[0-9a-f]{6}$/i.test(draft)) {
            if (draft !== value) onCommit(draft);
          } else setDraft(value);
        }}
      />
    </div>
  );
}
export function Inspector() {
  const selection = useEditor((state) => state.selection);
  const project = useEditor((state) => state.project);
  const node =
    selection.nodes.length === 1 && !selection.edges.length
      ? project.nodes.find((item) => item.id === selection.nodes[0])
      : undefined;
  const edge =
    selection.edges.length === 1 && !selection.nodes.length
      ? project.edges.find((item) => item.id === selection.edges[0])
      : undefined;
  const count = selection.nodes.length + selection.edges.length;
  return (
    <aside className="inspector panel" aria-label="Properties inspector">
      <div className="panel-heading">
        <div>
          <SlidersHorizontal size={15} />
          <h2>Inspector</h2>
        </div>
        <span className="tiny-label">PROPERTIES</span>
      </div>
      <div className="inspector-scroll">
        {node ? (
          <NodeInspector key={`${node.id}-${project.updatedAt}`} node={node} />
        ) : edge ? (
          <EdgeInspector key={`${edge.id}-${project.updatedAt}`} edge={edge} />
        ) : count > 1 ? (
          <div className="selection-empty">
            <Box size={28} />
            <h3>{count} elements selected</h3>
            <p>Move them together on the canvas or delete the selection.</p>
            <button
              className="danger-button"
              onClick={() => useEditor.getState().removeSelected()}
            >
              <Trash2 size={14} />
              Delete selection
            </button>
          </div>
        ) : (
          <>
            <div className="selection-empty">
              <span className="selection-icon">
                <MousePointer2 size={24} />
              </span>
              <h3>Make it your own</h3>
              <p>
                Select a component or connection
                <br />
                to edit its properties.
              </p>
            </div>
            <div className="project-overview">
              <span className="section-label">PROJECT OVERVIEW</span>
              <h3>{project.name}</h3>
              <p>Your architecture, at a glance.</p>
              <div className="overview-grid">
                <div>
                  <Box size={16} />
                  <strong>{project.nodes.length}</strong>
                  <span>Components</span>
                </div>
                <div>
                  <Cable size={17} />
                  <strong>{project.edges.length}</strong>
                  <span>Connections</span>
                </div>
              </div>
              <div className="schema-row">
                <span>Project schema</span>
                <code>v{project.schemaVersion}</code>
              </div>
            </div>
            <div className="getting-started">
              <span className="section-label">A FEW QUICK TIPS</span>
              <p>
                <span>01</span> Add components from the library
              </p>
              <p>
                <span>02</span> Drag between ports to connect
              </p>
              <p>
                <span>03</span> Select an element to customize
              </p>
            </div>
          </>
        )}
      </div>
      <div className="inspector-footer">
        <Info size={13} />
        <span>Changes are saved on this device</span>
      </div>
    </aside>
  );
}
function NodeInspector({ node }: { node: ProjectNode }) {
  const update = (patch: Partial<ProjectNode>) =>
    useEditor.getState().updateNode(node.id, patch);
  const technology = technologyById[node.technology];
  return (
    <>
      <div className="selected-heading">
        <span className="selected-icon">
          <TechnologyIcon technology={node.technology} size={25} />
        </span>
        <div>
          <h3>{node.label}</h3>
          <span>
            {technology?.category}
            <ChevronRight size={10} />
            {technology?.label}
          </span>
        </div>
      </div>
      <div className="property-section">
        <span className="section-label">GENERAL</span>
        <Field label="Label">
          <TextInput
            value={node.label}
            required
            maxLength={120}
            onCommit={(label) => update({ label })}
          />
        </Field>
        <Field label="Description">
          <TextInput
            value={node.description}
            maxLength={2000}
            multiline
            placeholder="What does this component do?"
            onCommit={(description) => update({ description })}
          />
        </Field>
      </div>
      <div className="property-section">
        <span className="section-label">APPEARANCE</span>
        <Field label="Background" group>
          <ColorInput
            label="Background color"
            value={node.background}
            onCommit={(background) => update({ background })}
          />
        </Field>
        <Field label="Border color" group>
          <ColorInput
            label="Border color"
            value={node.border}
            onCommit={(border) => update({ border })}
          />
        </Field>
        <div className="field-pair">
          <Field label="Width">
            <NumberInput
              value={node.width}
              min={160}
              max={600}
              onCommit={(width) => update({ width })}
            />
          </Field>
          <Field label="Height">
            <NumberInput
              value={node.height}
              min={88}
              max={400}
              onCommit={(height) => update({ height })}
            />
          </Field>
        </div>
      </div>
      <div className="property-section">
        <span className="section-label">POSITION</span>
        <div className="field-pair">
          <Field label="X">
            <NumberInput
              value={node.position.x}
              min={-100000}
              max={100000}
              onCommit={(x) => update({ position: { ...node.position, x } })}
            />
          </Field>
          <Field label="Y">
            <NumberInput
              value={node.position.y}
              min={-100000}
              max={100000}
              onCommit={(y) => update({ position: { ...node.position, y } })}
            />
          </Field>
        </div>
      </div>
      <div className="inspector-actions">
        <button
          className="secondary-button"
          onClick={() => useEditor.getState().duplicateNode(node.id)}
        >
          <Copy size={14} />
          Duplicate
        </button>
        <IconButton
          label="Delete node"
          onClick={() => useEditor.getState().removeSelected()}
        >
          <Trash2 size={15} />
        </IconButton>
      </div>
    </>
  );
}
function EdgeInspector({ edge }: { edge: ProjectEdge }) {
  const update = (patch: Partial<ProjectEdge>) =>
    useEditor.getState().updateEdge(edge.id, patch);
  return (
    <>
      <div className="selected-heading">
        <span className="selected-icon">
          <ArrowUpRight size={24} />
        </span>
        <div>
          <h3>Connection</h3>
          <span>Data flow</span>
        </div>
      </div>
      <div className="property-section">
        <span className="section-label">GENERAL</span>
        <Field label="Edge label">
          <TextInput
            value={edge.label}
            maxLength={120}
            placeholder="e.g. HTTPS"
            onCommit={(label) => update({ label })}
          />
        </Field>
      </div>
      <div className="property-section">
        <span className="section-label">APPEARANCE</span>
        <Field label="Edge color" group>
          <ColorInput
            label="Edge color"
            value={edge.color}
            onCommit={(color) => update({ color })}
          />
        </Field>
        <Field label="Edge width">
          <NumberInput
            value={edge.width}
            min={1}
            max={8}
            onCommit={(width) => update({ width })}
          />
        </Field>
        <Field label="Edge type">
          <select
            value={edge.type}
            onChange={(event) =>
              update({ type: event.target.value as ProjectEdge["type"] })
            }
          >
            <option value="bezier">Bezier</option>
            <option value="straight">Straight</option>
            <option value="step">Step</option>
          </select>
        </Field>
        <Field label="Arrow direction">
          <select
            value={edge.direction}
            onChange={(event) =>
              update({
                direction: event.target.value as ProjectEdge["direction"],
              })
            }
          >
            <option value="forward">Forward →</option>
            <option value="reverse">Reverse ←</option>
            <option value="both">Both ↔</option>
            <option value="none">None</option>
          </select>
        </Field>
      </div>
      <div className="inspector-actions">
        <button
          className="danger-button"
          onClick={() => useEditor.getState().removeSelected()}
        >
          <Trash2 size={14} />
          Delete connection
        </button>
      </div>
    </>
  );
}
