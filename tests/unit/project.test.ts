import { describe, expect, it } from "vitest";
import {
  createExample,
  createNode,
  createProject,
  parseProject,
  projectSchema,
  serializeProject,
} from "../../src/domain/project";
import { technologies } from "../../src/features/library/registry";

describe("versioned project files", () => {
  it("round-trips an architecture without renderer-specific state", () => {
    const project = createExample();
    const json = serializeProject(project);
    expect(parseProject(json)).toEqual(project);
    expect(json).not.toContain("selected");
    expect(json).not.toContain("measured");
  });
  it("creates valid empty projects and every registered technology", () => {
    const project = createProject();
    project.nodes = technologies.map((technology) =>
      createNode(technology.id, { x: 0, y: 0 }),
    );
    expect(projectSchema.safeParse(project).success).toBe(true);
    expect(new Set(technologies.map((item) => item.id)).size).toBe(
      technologies.length,
    );
    expect(technologies).toHaveLength(35);
  });
  it("rejects malformed, oversized, and future-version files with useful messages", () => {
    expect(() => parseProject("{broken")).toThrow("not valid JSON");
    expect(() => parseProject(" ".repeat(10 * 1024 * 1024 + 1))).toThrow(
      "10 MB",
    );
    expect(() =>
      parseProject(JSON.stringify({ ...createProject(), schemaVersion: 9 })),
    ).toThrow("Unsupported project version");
    expect(() => parseProject("{}")).toThrow("Invalid project");
  });
  it("rejects duplicate IDs, dangling connections, invalid geometry and technology", () => {
    const project = createExample();
    expect(
      projectSchema.safeParse({
        ...project,
        nodes: [...project.nodes, project.nodes[0]],
      }).success,
    ).toBe(false);
    expect(
      projectSchema.safeParse({
        ...project,
        edges: [{ ...project.edges[0], target: "missing" }],
      }).success,
    ).toBe(false);
    for (const patch of [
      { width: -1 },
      { technology: "unknown" },
      { technology: "__proto__" },
      { background: "javascript:alert(1)" },
      { position: { x: Infinity, y: 0 } },
    ]) {
      expect(
        projectSchema.safeParse({
          ...project,
          nodes: [{ ...project.nodes[0], ...patch }],
        }).success,
      ).toBe(false);
    }
  });
});
