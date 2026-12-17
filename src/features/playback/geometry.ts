type Point = { x: number; y: number };
type Side = "top" | "right" | "bottom" | "left";
const directions: Record<Side, Point> = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};
export function curveGeometry(
  source: Point,
  target: Point,
  sourceSide: Side,
  targetSide: Side,
) {
  const bend = Math.max(
    45,
    Math.min(
      160,
      Math.abs(target.x - source.x) * 0.45 +
        Math.abs(target.y - source.y) * 0.15,
    ),
  );
  const a = directions[sourceSide],
    b = directions[targetSide];
  const c1 = { x: source.x + a.x * bend, y: source.y + a.y * bend };
  const c2 = { x: target.x + b.x * bend, y: target.y + b.y * bend };
  return {
    path: `M ${source.x},${source.y} C ${c1.x},${c1.y} ${c2.x},${c2.y} ${target.x},${target.y}`,
    pointAt: (progress: number): Point => {
      const t = Math.min(1, Math.max(0, progress)),
        u = 1 - t;
      return {
        x:
          u ** 3 * source.x +
          3 * u ** 2 * t * c1.x +
          3 * u * t ** 2 * c2.x +
          t ** 3 * target.x,
        y:
          u ** 3 * source.y +
          3 * u ** 2 * t * c1.y +
          3 * u * t ** 2 * c2.y +
          t ** 3 * target.y,
      };
    },
  };
}
