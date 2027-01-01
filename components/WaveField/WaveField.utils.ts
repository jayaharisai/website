import type { Point, Size } from "./WaveField.types";

const TILT = -0.5; // radians: the ribbons rise from bottom left to top right
const STEPS = 64; // points along an edge
const STRANDS = 26; // hair lines in a mesh
const REACH = 170; // how far the pointer is felt
const PUSH = 40; // how far ribbons move away from it

/** `at` and `size` are fractions of the screen diagonal. */
const RIBBONS = [
  { at: -0.42, size: 0.2, phase: 0.4, mesh: false },
  { at: -0.24, size: 0.14, phase: 2.6, mesh: true },
  { at: -0.06, size: 0.22, phase: 4.4, mesh: false },
  { at: 0.1, size: 0.15, phase: 1.3, mesh: true },
  { at: 0.27, size: 0.2, phase: 5.5, mesh: false },
  { at: 0.4, size: 0.13, phase: 3.4, mesh: true },
];

// page, ribbon from lit to shaded edge, and hair lines
const LIGHT = {
  page: "#fdfdfe",
  ribbon: ["255 255 255 / 0.95", "236 237 240 / 0.75", "212 214 220 / 0.3"],
  strand: "140 144 156 / 0.22",
};
const DARK: typeof LIGHT = {
  page: "#0c0b14",
  ribbon: ["38 36 60 / 0.7", "27 26 44 / 0.5", "18 17 30 / 0.2"],
  strand: "147 141 255 / 0.14",
};

export function createWaves(canvas: OffscreenCanvas) {
  const context = canvas.getContext("2d")!;
  let target: Point | null = null;
  // follows the pointer with a delay, so the ribbons move like fabric
  const eased = { x: 0, y: 0, strength: 0 };

  let size: Size = { width: 1, height: 1, scale: 1 };
  let drawnAt = 0;
  let colors = LIGHT;

  function resize(next: Size) {
    size = next;
    canvas.width = next.width * next.scale;
    canvas.height = next.height * next.scale;
  }

  function draw(time: number) {
    const { width, height, scale } = size;
    // easing is based on elapsed time, so it feels the same at any frame rate
    const elapsed = Math.min(time - drawnAt, 100);
    drawnAt = time;
    const follow = 1 - Math.exp(-elapsed / 320);
    const fade = 1 - Math.exp(-elapsed / 650);
    const span = Math.hypot(width, height);
    const cos = Math.cos(TILT);
    const sin = Math.sin(TILT);

    if (target) {
      // start where the pointer appears instead of sweeping in from the corner
      if (eased.strength < 0.01) Object.assign(eased, target);
      eased.x += (target.x - eased.x) * follow;
      eased.y += (target.y - eased.y) * follow;
    }
    eased.strength += ((target ? 1 : 0) - eased.strength) * fade;

    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.fillStyle = colors.page;
    context.fillRect(0, 0, width, height);

    // draw in a tilted space centred on the screen, so ribbons are simple waves
    context.translate(width / 2, height / 2);
    context.rotate(TILT);
    const dx = eased.x - width / 2;
    const dy = eased.y - height / 2;
    const pointer = { x: dx * cos + dy * sin, y: dy * cos - dx * sin };
    const wave = Math.max(span, 900);

    for (const { at, size, phase, mesh } of RIBBONS) {
      const middle = at * span;
      const half = (size * span) / 2;

      // the two edges swell differently, so each ribbon twists and folds
      const edge = (side: number) => {
        const points: Point[] = [];
        for (let step = 0; step <= STEPS; step++) {
          const x = (step / STEPS - 0.5) * span * 1.2;
          const u = (x / wave) * Math.PI * 2;
          let y =
            middle +
            side * half * 0.55 +
            Math.sin(u * 1.15 + phase + side * 0.9 + time * 0.00007) * wave * 0.07 +
            Math.sin(u * 2.3 - phase + side * 1.7 - time * 0.000048) * wave * 0.028;

          const fromX = x - pointer.x;
          const fromY = y - pointer.y;
          const near = Math.exp(-(fromX * fromX + fromY * fromY) / (2 * REACH * REACH));
          y += Math.tanh(fromY / 40) * near * PUSH * eased.strength;

          points.push({ x, y });
        }
        return points;
      };
      const top = edge(-1);
      const bottom = edge(1);

      const shade = context.createLinearGradient(0, middle - half, 0, middle + half);
      shade.addColorStop(0, `rgb(${colors.ribbon[0]})`);
      shade.addColorStop(0.3, `rgb(${colors.ribbon[1]})`);
      shade.addColorStop(1, `rgb(${colors.ribbon[2]})`);
      context.fillStyle = shade;
      context.beginPath();
      top.forEach(({ x, y }) => context.lineTo(x, y));
      for (let i = bottom.length - 1; i >= 0; i--) context.lineTo(bottom[i].x, bottom[i].y);
      context.fill();

      if (!mesh) continue;
      context.lineWidth = 0.6;
      context.strokeStyle = `rgb(${colors.strand})`;
      context.beginPath();
      for (let strand = 0; strand <= STRANDS; strand++) {
        const mix = strand / STRANDS;
        top.forEach(({ x, y }, i) => {
          const next = y + (bottom[i].y - y) * mix;
          if (i === 0) context.moveTo(x, next);
          else context.lineTo(x, next);
        });
      }
      context.stroke();
    }
  }

  const setDark = (dark: boolean) => (colors = dark ? DARK : LIGHT);

  return { resize, draw, setDark, setPointer: (next: Point | null) => (target = next) };
}
