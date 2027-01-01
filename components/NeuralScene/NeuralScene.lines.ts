/** Smooth curves, faded strands and the sparks that run along them. */
import { palette } from "@/lib/theme";

export type Point = [number, number];
export type Curve = (t: number) => Point;

export function bezier(from: Point, a: Point, b: Point, to: Point): Curve {
  return (t) => {
    const s = 1 - t;
    const [w, x, y, z] = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
    return [
      w * from[0] + x * a[0] + y * b[0] + z * to[0],
      w * from[1] + x * a[1] + y * b[1] + z * to[1],
    ];
  };
}

/** A hair line up to `length` of the curve, fading from `start` to `end` strength. */
export function strand(
  context: CanvasRenderingContext2D,
  curve: Curve,
  length: number,
  start: number,
  end: number,
  width = 1,
) {
  const { accent: ACCENT, spark: SPARK } = palette();
  const from = curve(0);
  const to = curve(1);
  const fade = context.createLinearGradient(from[0], from[1], to[0], to[1]);
  fade.addColorStop(0, `rgb(${ACCENT} / ${start})`);
  fade.addColorStop(0.5, `rgb(${SPARK} / ${(start + end) * 0.3})`);
  fade.addColorStop(1, `rgb(${ACCENT} / ${end})`);
  context.strokeStyle = fade;
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(...from);
  for (let i = 1; i <= 24; i++) context.lineTo(...curve((i / 24) * length));
  context.stroke();
}

export function glow(
  context: CanvasRenderingContext2D,
  [x, y]: Point,
  radius: number,
  strength: number,
  color = palette().spark,
) {
  const halo = context.createRadialGradient(x, y, 0, x, y, radius);
  halo.addColorStop(0, `rgb(${color} / ${strength})`);
  halo.addColorStop(1, `rgb(${color} / 0)`);
  context.fillStyle = halo;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** A bright head at `t` with a thinning tail behind it. */
export function spark(context: CanvasRenderingContext2D, curve: Curve, t: number, strength = 1) {
  const { accent: ACCENT, spark: SPARK } = palette();
  if (t <= 0 || t >= 1) return;
  // fades in and out at the ends of the curve
  const life = Math.min(t, 1 - t, 0.12) / 0.12;
  let last = curve(t);
  for (let i = 1; i <= 8; i++) {
    const next = curve(Math.max(t - i * 0.022, 0));
    context.strokeStyle = `rgb(${SPARK} / ${(1 - i / 9) * life * strength})`;
    context.lineWidth = 2.4 * (1 - i / 10);
    context.beginPath();
    context.moveTo(...last);
    context.lineTo(...next);
    context.stroke();
    last = next;
  }
  const head = curve(t);
  glow(context, head, 6, 0.45 * life * strength);
  context.fillStyle = `rgb(${ACCENT} / ${life * strength})`;
  context.beginPath();
  context.arc(head[0], head[1], 1.7, 0, Math.PI * 2);
  context.fill();
}
