import type { Project } from "../../domain/project";
import { curveGeometry } from "../playback/geometry";
import { technologyById } from "../library/registry";

export function MiniGraph({ project }: { project: Project }) {
  const width = Math.max(
    ...project.nodes.map((node) => node.position.x + node.width),
  );
  const height = Math.max(
    ...project.nodes.map((node) => node.position.y + node.height),
  );
  const port = (id: string, side: "left" | "right" | "top" | "bottom") => {
    const node = project.nodes.find((node) => node.id === id)!;
    return {
      x:
        node.position.x +
        (side === "left" ? 0 : side === "right" ? node.width : node.width / 2),
      y:
        node.position.y +
        (side === "top"
          ? 0
          : side === "bottom"
            ? node.height
            : node.height / 2),
    };
  };
  return (
    <svg
      className="mini-graph"
      viewBox={`-30 -30 ${width + 60} ${height + 60}`}
      aria-hidden="true"
    >
      {project.edges.map((edge) => (
        <path
          key={edge.id}
          d={
            curveGeometry(
              port(edge.source, edge.sourceHandle),
              port(edge.target, edge.targetHandle),
              edge.sourceHandle,
              edge.targetHandle,
            ).path
          }
          fill="none"
          stroke="var(--preview-edge)"
          strokeWidth={3}
        />
      ))}
      {project.nodes.map((node) => {
        const tech = technologyById[node.technology]!;
        return (
          <g
            key={node.id}
            transform={`translate(${node.position.x} ${node.position.y})`}
          >
            <rect
              width={node.width}
              height={node.height}
              rx={12}
              fill="var(--surface)"
              stroke="var(--preview-border)"
              strokeWidth={2}
            />
            <rect
              y={0}
              x={12}
              width={node.width - 24}
              height={3}
              rx={2}
              fill={tech.color}
            />
            {tech.path ? (
              <g transform="translate(16 18) scale(1.2)">
                <path d={tech.path} fill={tech.color} />
              </g>
            ) : (
              <rect
                x={16}
                y={18}
                width={28}
                height={28}
                rx={7}
                fill={`${tech.color}25`}
              />
            )}
            <text
              x={16}
              y={74}
              fill="var(--text)"
              fontFamily="inherit"
              fontWeight={600}
              fontSize={17}
            >
              {node.label.length > 21
                ? `${node.label.slice(0, 20)}…`
                : node.label}
            </text>
            <circle
              cx={0}
              cy={node.height / 2}
              r={4}
              fill="var(--preview-edge)"
            />
            <circle
              cx={node.width}
              cy={node.height / 2}
              r={4}
              fill="var(--preview-edge)"
            />
          </g>
        );
      })}
    </svg>
  );
}
