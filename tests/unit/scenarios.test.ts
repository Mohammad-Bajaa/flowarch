import { describe, expect, it } from "vitest";
import { scenarios, findScenario } from "../../src/features/scenarios/catalog";
import {
  scenarioSchema,
  copyScenarioProject,
  type Scenario,
} from "../../src/features/scenarios/model";
import { projectSchema } from "../../src/domain/project";
import {
  durationOf,
  evaluateTimeline,
  stepStart,
} from "../../src/features/playback/evaluate";
import { curveGeometry } from "../../src/features/playback/geometry";

describe("curated scenario catalog", () => {
  it("contains 20 unique, valid scenarios across all four categories", () => {
    expect(scenarios).toHaveLength(20);
    expect(new Set(scenarios.map((scenario) => scenario.id)).size).toBe(20);
    expect(new Set(scenarios.map((scenario) => scenario.category)).size).toBe(
      4,
    );
    for (const scenario of scenarios) {
      expect(scenarioSchema.safeParse(scenario).success, scenario.id).toBe(
        true,
      );
      expect(scenario.variants[0].steps.length).toBeGreaterThanOrEqual(4);
      for (const variant of scenario.variants)
        expect(durationOf(variant)).toBeGreaterThan(0);
    }
  });
  it("rejects invalid timeline references, durations, states and duplicate variant IDs", () => {
    const scenario = structuredClone(scenarios[0]);
    const check = (edit: (copy: Scenario) => void) => {
      const copy = structuredClone(scenario);
      edit(copy);
      expect(scenarioSchema.safeParse(copy).success).toBe(false);
    };
    check((copy) => {
      copy.variants[0].steps[0].packets[0].edgeId = "missing";
    });
    check((copy) => {
      copy.variants[0].steps[0].packets[0].durationMs = 99999;
    });
    check((copy) => {
      copy.variants[0].steps[0].nodeStates.missing = "active";
    });
    check((copy) => {
      copy.variants.push(copy.variants[0]);
    });
    check((copy) => {
      copy.variants[0].steps[0].durationMs = 0;
    });
  });
  it("copies only an independent v1 graph into Sandbox", () => {
    const scenario = scenarios[0];
    const snapshot = JSON.stringify(scenario);
    const copy = copyScenarioProject(scenario);
    expect(projectSchema.safeParse(copy).success).toBe(true);
    expect(copy.id).not.toBe(scenario.project.id);
    expect(copy.name).toContain("custom");
    copy.nodes[0].label = "Edited locally";
    copy.edges[0].label = "Edited edge";
    expect(JSON.stringify(scenario)).toBe(snapshot);
    expect(copy).not.toHaveProperty("variants");
  });
  it("models genuinely different cache and failure paths", () => {
    const cache = findScenario("cache-aside")!;
    const hit = cache.variants.find((variant) => variant.id === "hit")!;
    const miss = cache.variants.find((variant) => variant.id === "miss")!;
    expect(
      hit.steps.flatMap((step) => step.packets.map((packet) => packet.edgeId)),
    ).not.toContain("database");
    expect(
      miss.steps.flatMap((step) => step.packets.map((packet) => packet.edgeId)),
    ).toContain("database");
    const failed = findScenario("retry-and-dead-letter")!.variants.find(
      (variant) => variant.id === "dead-letter",
    )!;
    expect(failed.steps.at(-1)?.packets[0].edgeId).toBe("dead-letter");
  });
});

describe("deterministic playback evaluation", () => {
  const variant = scenarios[0].variants[0];
  it("handles exact step boundaries, clamping, completion and seeking backward", () => {
    expect(evaluateTimeline(variant, -100).timeMs).toBe(0);
    expect(evaluateTimeline(variant, NaN).timeMs).toBe(0);
    expect(evaluateTimeline(variant, 1999).stepIndex).toBe(0);
    expect(evaluateTimeline(variant, 2000).stepIndex).toBe(1);
    const last = evaluateTimeline(variant, durationOf(variant) + 10);
    expect(last.finished).toBe(true);
    expect(last.stepProgress).toBe(1);
    expect(last.packets).toEqual([]);
    const first = evaluateTimeline(variant, 500);
    expect(first.stepIndex).toBe(0);
    expect(first.nodeStates).not.toHaveProperty("db");
    expect(stepStart(variant, 2)).toBe(4000);
  });
  it("evaluates packet positions in both directions and does not mutate definitions", () => {
    const snapshot = JSON.stringify(variant);
    const first = variant.steps[0].packets[0];
    const at = first.offsetMs + first.durationMs * 0.25;
    expect(evaluateTimeline(variant, at).packets[0].progress).toBeCloseTo(0.25);
    const reverse = {
      ...variant,
      steps: [{ ...variant.steps[0], packets: [{ ...first, reverse: true }] }],
    };
    expect(evaluateTimeline(reverse, at).packets[0].progress).toBeCloseTo(0.75);
    expect(evaluateTimeline(variant, first.offsetMs - 1).packets).toHaveLength(
      0,
    );
    expect(
      evaluateTimeline(variant, first.offsetMs + first.durationMs).packets,
    ).toHaveLength(0);
    expect(evaluateTimeline(variant, at)).toEqual(
      evaluateTimeline(variant, at),
    );
    expect(JSON.stringify(variant)).toBe(snapshot);
  });
  it("reconstructs cumulative state without carrying future state into an earlier seek", () => {
    const autoscale = findScenario("horizontal-autoscaling")!.variants[0];
    expect(evaluateTimeline(autoscale, 0).nodeStates.b).toBe("offline");
    expect(
      evaluateTimeline(autoscale, stepStart(autoscale, 3)).nodeStates.b,
    ).toBe("success");
    expect(
      evaluateTimeline(autoscale, durationOf(autoscale)).nodeStates.b,
    ).toBe("offline");
    expect(evaluateTimeline(autoscale, 0).nodeStates.b).toBe("offline");
  });
  it("returns valid, finite geometry whose packet endpoints match the drawn edge", () => {
    const curve = curveGeometry(
      { x: 10, y: 20 },
      { x: 300, y: 200 },
      "right",
      "left",
    );
    expect(curve.pointAt(0)).toEqual({ x: 10, y: 20 });
    expect(curve.pointAt(1)).toEqual({ x: 300, y: 200 });
    expect(curve.path).toContain("C");
    for (const t of [0, 0.25, 0.5, 0.75, 1])
      expect(Number.isFinite(curve.pointAt(t).x)).toBe(true);
    expect(curve.pointAt(-2)).toEqual(curve.pointAt(0));
    expect(curve.pointAt(2)).toEqual(curve.pointAt(1));
  });
});
