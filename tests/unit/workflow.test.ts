import { describe, expect, it } from "vitest";
import { durationOf, evaluateTimeline, stepStart } from "../../src/features/playback/evaluate";
import { scenarios } from "../../src/features/scenarios/catalog";
import { workflowTimeline } from "../../src/features/scenarios/workflow/model";
import { transactionArchivingWorkflow } from "../../src/features/scenarios/workflow/transactionArchiving";

describe("archiving journey playback", () => {
  const workflow = transactionArchivingWorkflow;

  it("loads the public catalog with instantaneous workflow states", () => {
    const scenario = scenarios.find(({ id }) => id === "transaction-archiving");
    expect(scenario?.variants[0].steps[0].durationMs).toBe(0);
  });

  it.each(workflow.paths)("plays only the arrows in $title", (path) => {
    const timeline = workflowTimeline(workflow, path);
    const transitions = path.steps.filter((step) => step.edgeIds.length > 0);

    expect(timeline.steps[0].durationMs).toBe(0);
    expect(evaluateTimeline(timeline, 0, 0).stepIndex).toBe(0);
    expect(evaluateTimeline(timeline, 0).stepIndex).toBe(1);
    expect(durationOf(timeline)).toBe(transitions.length * 1800);

    path.steps.forEach((step, index) => {
      if (step.edgeIds.length === 0) {
        expect(timeline.steps[index].durationMs).toBe(0);
        return;
      }
      expect(evaluateTimeline(timeline, stepStart(timeline, index)).stepIndex).toBe(index);
      for (const id of step.edgeIds) {
        expect(workflow.edges.find((edge) => edge.id === id)?.to).toBe(step.nodeId);
      }
    });

    const final = evaluateTimeline(timeline, durationOf(timeline));
    expect(final.finished).toBe(true);
    expect(final.stepIndex).toBe(path.steps.length - 1);
    expect(final.context).toMatchObject(path.steps.at(-1)?.context ?? {});
  });
});
