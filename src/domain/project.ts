import { z } from "zod";
import { technologyById } from "../features/library/registry";
import { brandIds } from "./brands";

export const SCHEMA_VERSION = 1;
const id = z.string().min(1).max(100);
const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Use a six-digit hex color");
const coordinate = z.number().finite().min(-100000).max(100000);
export const nodeSchema = z.object({
  id,
  technology: z
    .string()
    .refine((value) => Boolean(technologyById[value]), "Unknown technology"),
  label: z.string().min(1).max(120),
  description: z.string().max(2000),
  position: z.object({ x: coordinate, y: coordinate }),
  width: z.number().min(160).max(600),
  height: z.number().min(88).max(400),
  background: color,
  border: color,
  brand: z.enum(brandIds).optional(),
});
export const edgeSchema = z.object({
  id,
  source: id,
  target: id,
  sourceHandle: z.enum(["top", "right", "bottom", "left"]).default("right"),
  targetHandle: z.enum(["top", "right", "bottom", "left"]).default("left"),
  label: z.string().max(120),
  color,
  width: z.number().min(1).max(8),
  type: z.enum(["bezier", "straight", "step"]),
  direction: z.enum(["forward", "reverse", "both", "none"]),
});
export const projectSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    id,
    name: z.string().min(1).max(120),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    nodes: z.array(nodeSchema).max(2000),
    edges: z.array(edgeSchema).max(5000),
  })
  .superRefine((project, context) => {
    const nodes = new Set(project.nodes.map((node) => node.id));
    if (
      nodes.size !== project.nodes.length ||
      new Set(project.edges.map((edge) => edge.id)).size !==
        project.edges.length
    ) {
      context.addIssue({
        code: "custom",
        message: "Element IDs must be unique",
      });
    }
    for (const edge of project.edges) {
      if (!nodes.has(edge.source) || !nodes.has(edge.target))
        context.addIssue({
          code: "custom",
          message: "Connection references a missing node",
        });
    }
  });
export type Project = z.infer<typeof projectSchema>;
export type ProjectNode = z.infer<typeof nodeSchema>;
export type ProjectEdge = z.infer<typeof edgeSchema>;

export function parseProject(json: string): Project {
  if (json.length > 10 * 1024 * 1024)
    throw new Error("Project exceeds the 10 MB limit.");
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw new Error("This file is not valid JSON.");
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "schemaVersion" in value &&
    value.schemaVersion !== 1
  ) {
    throw new Error(
      "Unsupported project version. This editor supports schema version 1.",
    );
  }
  const result = projectSchema.safeParse(value);
  if (!result.success)
    throw new Error(
      `Invalid project: ${result.error.issues[0]?.message ?? "Schema mismatch"}`,
    );
  return result.data;
}
export const serializeProject = (project: Project) =>
  JSON.stringify(projectSchema.parse(project), null, 2);
export function createProject(name = "Untitled architecture"): Project {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    id: crypto.randomUUID(),
    name,
    createdAt: now,
    updatedAt: now,
    nodes: [],
    edges: [],
  };
}
export function createNode(
  technology: string,
  position: ProjectNode["position"],
): ProjectNode {
  const item = technologyById[technology];
  if (!item) throw new Error("Unknown technology");
  return {
    id: crypto.randomUUID(),
    technology,
    label: item.label,
    description: "",
    position,
    width: 208,
    height: 100,
    background: "#ffffff",
    border: item.color,
  };
}
export function createExample(): Project {
  const project = createProject("Commerce platform");
  const entries: [string, string, string, number, number][] = [
    ["browser", "Web client", "Customer storefront", 0, 180],
    ["nginx", "API Gateway", "Routing & load balancing", 280, 180],
    ["nodejs", "Order service", "Orders & checkout", 560, 40],
    ["postgresql", "PostgreSQL", "Primary data store", 840, 40],
    ["redis", "Redis cache", "Session & response cache", 560, 330],
    ["rabbitmq", "Event broker", "Asynchronous messaging", 840, 330],
  ];
  project.nodes = entries.map(([tech, label, description, x, y]) => ({
    ...createNode(tech, { x, y }),
    label,
    description,
  }));
  const connect = (
    a: number,
    b: number,
    label: string,
    sourceHandle: ProjectEdge["sourceHandle"] = "right",
    targetHandle: ProjectEdge["targetHandle"] = "left",
  ): ProjectEdge => ({
    id: crypto.randomUUID(),
    source: project.nodes[a].id,
    target: project.nodes[b].id,
    sourceHandle,
    targetHandle,
    label,
    color: "#9b99b0",
    width: 1.5,
    type: "bezier",
    direction: "forward",
  });
  project.edges = [
    connect(0, 1, "HTTPS"),
    connect(1, 2, "REST API"),
    connect(2, 3, "SQL"),
    connect(1, 4, "Cache"),
    connect(2, 5, "Publish events", "bottom", "top"),
  ];
  return project;
}
