import { z } from "zod";
import { projectSchema, type Project } from "../../domain/project";

export const scenarioCategories = [
  "Applications",
  "Data & messaging",
  "Performance & scale",
  "Reliability & operations",
] as const;
export const nodeStatusSchema = z.enum([
  "idle",
  "active",
  "success",
  "error",
  "waiting",
  "offline",
]);
export type NodeStatus = z.infer<typeof nodeStatusSchema>;
export const packetSchema = z.object({
  edgeId: z.string(),
  reverse: z.boolean(),
  tone: z.enum(["flow", "success", "error"]),
  offsetMs: z.number().int().nonnegative(),
  durationMs: z.number().int().positive(),
});
export const stepSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  durationMs: z.number().int().nonnegative(),
  packets: z.array(packetSchema),
  nodeStates: z.record(z.string(), nodeStatusSchema),
  metric: z.string(),
  context: z.record(z.string(), z.string()).default({}),
  activity: z.string().default(""),
});
export type ScenarioStep = z.infer<typeof stepSchema>;
export type Packet = z.infer<typeof packetSchema>;
export const scenarioSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(1),
    summary: z.string().min(1),
    category: z.enum(scenarioCategories),
    difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
    flowStyle: z.enum(["packet", "waterfall"]).default("packet"),
    learning: z.array(z.string().min(1)).min(1),
    project: projectSchema,
    variants: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1),
          steps: z.array(stepSchema).min(1),
        }),
      )
      .min(1),
  })
  .superRefine((scenario, context) => {
    const nodes = new Set(scenario.project.nodes.map((node) => node.id));
    const edges = new Set(scenario.project.edges.map((edge) => edge.id));
    if (
      new Set(scenario.variants.map((variant) => variant.id)).size !==
      scenario.variants.length
    )
      context.addIssue({ code: "custom", message: "Duplicate variant IDs" });
    scenario.variants.forEach((variant) =>
      variant.steps.forEach((step) => {
        for (const packet of step.packets) {
          if (!edges.has(packet.edgeId))
            context.addIssue({
              code: "custom",
              message: `Missing timeline edge: ${packet.edgeId}`,
            });
          if (packet.offsetMs + packet.durationMs > step.durationMs)
            context.addIssue({
              code: "custom",
              message: "Packet exceeds step duration",
            });
        }
        if (Object.keys(step.nodeStates).some((id) => !nodes.has(id)))
          context.addIssue({
            code: "custom",
            message: "Unknown timeline node",
          });
      }),
    );
  });
export type Scenario = z.infer<typeof scenarioSchema>;
export type ScenarioVariant = Scenario["variants"][number];

export function copyScenarioProject(scenario: Scenario): Project {
  const now = new Date().toISOString();
  return {
    ...structuredClone(scenario.project),
    id: crypto.randomUUID(),
    name: `${scenario.title} — custom`,
    createdAt: now,
    updatedAt: now,
  };
}
