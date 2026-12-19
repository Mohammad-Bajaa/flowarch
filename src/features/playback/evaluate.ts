import type { ScenarioVariant, NodeStatus, Packet } from "../scenarios/model";

export const durationOf = (variant: ScenarioVariant) =>
  variant.steps.reduce((sum, step) => sum + step.durationMs, 0);
export function stepStart(variant: ScenarioVariant, index: number) {
  return variant.steps
    .slice(0, Math.max(0, index))
    .reduce((sum, step) => sum + step.durationMs, 0);
}
export interface PlaybackFrame {
  timeMs: number;
  durationMs: number;
  stepIndex: number;
  stepProgress: number;
  finished: boolean;
  nodeStates: Record<string, NodeStatus>;
  context: Record<string, string>;
  activity: { stepIndex: number; text: string }[];
  packets: (Packet & { progress: number })[];
}
/** Pure, deterministic evaluation. No clock, DOM, or React dependency. Boundaries are half-open. */
export function evaluateTimeline(
  variant: ScenarioVariant,
  requestedTime: number,
  atStep?: number,
): PlaybackFrame {
  const durationMs = durationOf(variant);
  const timeMs = Number.isFinite(requestedTime)
    ? Math.min(durationMs, Math.max(0, requestedTime))
    : 0;
  const finished = timeMs === durationMs;
  let stepIndex = 0;
  let start = 0;
  while (
    stepIndex < (atStep ?? variant.steps.length - 1) &&
    timeMs >= start + variant.steps[stepIndex].durationMs
  )
    start += variant.steps[stepIndex++].durationMs;
  const step = variant.steps[stepIndex];
  const elapsed = timeMs - start;
  const nodeStates: Record<string, NodeStatus> = {};
  const context: Record<string, string> = {};
  const activity: PlaybackFrame["activity"] = [];
  for (let index = 0; index <= stepIndex; index++) {
    Object.assign(nodeStates, variant.steps[index].nodeStates);
    Object.assign(context, variant.steps[index].context);
    if (variant.steps[index].activity) activity.push({ stepIndex: index, text: variant.steps[index].activity });
  }
  const packets = finished
    ? []
    : step.packets.flatMap((packet) => {
        const progress = (elapsed - packet.offsetMs) / packet.durationMs;
        return progress >= 0 && progress < 1
          ? [{ ...packet, progress: packet.reverse ? 1 - progress : progress }]
          : [];
      });
  return {
    timeMs,
    durationMs,
    stepIndex,
    stepProgress: step.durationMs === 0 ? 1 : Math.min(1, elapsed / step.durationMs),
    finished,
    nodeStates,
    context,
    activity,
    packets,
  };
}
