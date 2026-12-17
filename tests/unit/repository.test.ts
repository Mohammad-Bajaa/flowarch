import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { createExample, createProject } from "../../src/domain/project";
import {
  listProjects,
  restoreProject,
  saveProject,
} from "../../src/features/projects/repository";

describe("IndexedDB repository", () => {
  it("returns no last project in a new browser", async () => {
    expect(await restoreProject()).toBeUndefined();
  });
  it("saves and restores full documents and remembers the last opened project", async () => {
    const first = createExample();
    const second = createProject("Second project");
    await saveProject(first);
    expect(await restoreProject()).toEqual(first);
    await saveProject(second);
    expect(await restoreProject()).toEqual(second);
    expect((await listProjects()).map((project) => project.id)).toEqual(
      expect.arrayContaining([first.id, second.id]),
    );
    await saveProject({ ...first, name: "Updated project" });
    expect(
      (await listProjects()).filter((project) => project.id === first.id),
    ).toHaveLength(1);
    expect((await restoreProject())?.name).toBe("Updated project");
  });
});
