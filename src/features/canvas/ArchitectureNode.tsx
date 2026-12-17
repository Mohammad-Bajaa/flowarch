import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { TechnologyIcon } from "../../components/Icon";
import { technologyById } from "../library/registry";
import type { ArchitectureNode as ArchitectureNodeType } from "./adapter";

const sides = [
  ["top", Position.Top],
  ["right", Position.Right],
  ["bottom", Position.Bottom],
  ["left", Position.Left],
] as const;
export const ArchitectureNode = memo(function ArchitectureNode({
  data,
  selected,
}: NodeProps<ArchitectureNodeType>) {
  const node = data.model;
  const technology = technologyById[node.technology];
  const rgb = [1, 3, 5].map((offset) =>
    parseInt(node.background.slice(offset, offset + 2), 16),
  );
  const darkBackground =
    (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000 < 128;
  return (
    <div
      className={`architecture-node ${selected ? "is-selected" : ""}`}
      style={{
        background: node.background,
        color: darkBackground ? "#eeecf5" : "#373544",
        borderColor: `${node.border}65`,
        borderTopColor: node.border,
      }}
    >
      <div className="node-heading">
        <span
          className="node-icon"
          style={{ background: `${technology?.color}12` }}
        >
          <TechnologyIcon technology={node.technology} size={24} />
        </span>
        <span className="node-kind">{technology?.label}</span>
        <span className="node-dot" style={{ background: technology?.color }} />
      </div>
      <strong>{node.label}</strong>
      <p>{node.description || "Add a description"}</p>
      {sides.map(([side, position]) => (
        <span key={side}>
          <Handle
            type="source"
            position={position}
            id={`${side}-source`}
            className={`port port-${side}`}
          />
          <Handle
            type="target"
            position={position}
            id={`${side}-target`}
            className={`port port-${side}`}
          />
        </span>
      ))}
    </div>
  );
});
