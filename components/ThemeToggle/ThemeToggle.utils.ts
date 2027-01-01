/**
 * The neural switch: neurons branch out from the button, and the new theme soaks through
 * behind them with a soft edge. The branches light up as they grow, then fade away.
 */
import { palette } from "@/lib/theme";

const DURATION_MS = 1600;
const FRAMES = 30;
// a soft edge: solid in the middle, fading out over the outer half
const MASK = "radial-gradient(closest-side, #000 50%, rgb(0 0 0 / 0.5) 74%, transparent)";

/** One piece of a branch; `far` is how far along the branches it starts. */
type Piece = { length: number;  from: [number, number]; bend: [number, number]; to: [number, number]; far: number; size: number; tip: boolean };

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const ease = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/** Dendrites from (x, y): they wander, fork and thin out until they leave the screen. */
function grow(x: number, y: number, width: number, height: number) {
  const pieces: Piece[] = [];
  // longer and thicker on large screens, so the branches still reach the far corner
  const scale = Math.max(Math.hypot(width, height) / 1500, 1);
  const length = 24 * scale;
  const inside = (px: number, py: number) => px > -40 && px < width + 40 && py > -40 && py < height + 40;

  function branch(px: number, py: number, angle: number, size: number, far: number, forks: number) {
    let heading = angle;
    let previous = heading;
    for (let i = 0; size > 0.35 * scale && inside(px, py) && pieces.length < 1600; i++) {
      // wanders, but keeps drifting back to its own direction
      previous = heading;
      heading += (Math.random() - 0.5) * 0.55 + (angle - heading) * 0.25;
      const to: [number, number] = [px + Math.cos(heading) * length, py + Math.sin(heading) * length];
      const bend: [number, number] = [px + Math.cos(previous) * length * 0.5, py + Math.sin(previous) * length * 0.5];
      const forked = forks > 0 && i > 2 && Math.random() < 0.13;
      size *= 0.972;
      pieces.push({ length, from: [px, py], bend, to, far, size, tip: forked });
      far += length;
      [px, py] = to;
      if (forked) {
        const side = Math.random() < 0.5 ? -1 : 1;
        branch(px, py, angle + side * (0.5 + Math.random() * 0.5), size * 0.72, far, forks - 1);
      }
    }
  }

  // main trunks fan out towards the middle of the screen
  const towards = Math.atan2(height / 2 - y, width / 2 - x);
  const count = width < 700 ? 6 : 9;
  for (let i = 0; i < count; i++) {
    branch(x, y, towards + ((i / (count - 1)) - 0.5) * 2.3, 3.2 * scale, 0, 2);
  }
  return pieces;
}

/** `front` is how far the growth has reached. */
function drawBranches(context: CanvasRenderingContext2D, pieces: Piece[], front: number, fade: number) {
  const { accent, spark } = palette();
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.lineCap = "round";

  for (const { length, from, bend, to, far, size, tip } of pieces) {
    const grown = clamp((front - far) / length);
    if (!grown) continue;
    // brightest just behind the growing end, fading further back
    const age = (front - far) / 520;
    const strength = (0.16 + 0.7 * Math.max(1 - age, 0)) * fade;
    const end: [number, number] = [from[0] + (to[0] - from[0]) * grown, from[1] + (to[1] - from[1]) * grown];
    context.strokeStyle = `rgb(${age < 0.25 ? spark : accent} / ${strength})`;
    context.lineWidth = size;
    context.beginPath();
    context.moveTo(...from);
    context.quadraticCurveTo(...bend, ...end);
    context.stroke();

    // a soft glow at the growing ends, and a small cell where a branch forks
    const leading = grown < 1;
    if (!leading && !(tip && age < 1.2)) continue;
    const radius = leading ? 5 + size * 3 : 4 + size * 2;
    const halo = context.createRadialGradient(end[0], end[1], 0, end[0], end[1], radius);
    halo.addColorStop(0, `rgb(${spark} / ${strength})`);
    halo.addColorStop(1, `rgb(${spark} / 0)`);
    context.fillStyle = halo;
    context.fillRect(end[0] - radius, end[1] - radius, radius * 2, radius * 2);
  }
}

/** Runs `apply`, revealing its result from the point (x, y). */
export function neuralSwitch(x: number, y: number, apply: () => void) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  if (still || !document.startViewTransition) return apply();
  if (root.dataset.theming) return;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const pieces = grow(x, y, width, height);
  // wide enough that the solid middle of the mask ends up covering the farthest corner
  const full = (Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * 2) / 0.5;

  // drawn live above the two snapshots (see globals.css)
  const canvas = document.createElement("canvas");
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647;view-transition-name:synapse";
  const context = canvas.getContext("2d")!;
  context.scale(ratio, ratio);

  root.dataset.theming = "true";
  const transition = document.startViewTransition(() => {
    apply();
    document.body.append(canvas);
  });
  let frame = 0;
  transition.ready.then(() => {
    const shapes = Array.from({ length: FRAMES + 1 }, (_, i) => {
      const size = Math.max(ease(i / FRAMES) * full, 1);
      return {
        maskImage: MASK,
        maskRepeat: "no-repeat",
        maskSize: `${size}px ${size}px`,
        maskPosition: `${x - size / 2}px ${y - size / 2}px`,
      };
    });
    root.animate(shapes, {
      duration: DURATION_MS,
      fill: "both",
      pseudoElement: "::view-transition-new(root)",
    });
    const start = performance.now();
    const draw = (now: number) => {
      const time = clamp((now - start) / DURATION_MS);
      // the branches run just ahead of the colour, then fade
      drawBranches(context, pieces, ease(time) * full * 0.42, clamp((1 - time) / 0.4));
      if (time < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    // skipped, e.g. when the window is resized: the theme has changed all the same
  }, () => {});
  transition.finished.finally(() => {
    cancelAnimationFrame(frame);
    canvas.remove();
    delete root.dataset.theming;
  });
}
