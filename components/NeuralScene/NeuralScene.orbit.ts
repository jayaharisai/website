/**
 * The brain pulls like a black hole: skills circle it as planets, tied to it by neuron
 * threads, while dust spirals inwards.
 */
import { palette } from "@/lib/theme";
import { bezier, spark, strand, type Point } from "./NeuralScene.lines";
import type { SkillGroup } from "./NeuralScene.types";

const RINGS = 3;
const TILT = -0.06; // radians: the whole system leans a little

export type System = {
  center: Point;
  /** Size of the widest orbit. */
  radius: Point;
};

export type Planet = {
  name: string;
  angle: number;
  ring: number;
  at: Point;
  near: number;
  /** The pill: its text size and box. */
  font: number;
  wide: number;
  tall: number;
};

const ringShare = (ring: number, first: number) => first + ((1 - first) * ring) / (RINGS - 1);

function onRing({ center, radius }: System, ring: number, angle: number): Point {
  const x = Math.cos(angle) * radius[0] * ringShare(ring, 0.68);
  const y = Math.sin(angle) * radius[1] * ringShare(ring, 0.6);
  return [
    center[0] + x * Math.cos(TILT) - y * Math.sin(TILT),
    center[1] + x * Math.sin(TILT) + y * Math.cos(TILT),
  ];
}

/**
 * Where every skill is. All turn at the same rate and no two share a direction,
 * so their names never run into each other.
 */
export function placePlanets(system: System, groups: SkillGroup[], turn: number): Planet[] {
  const skills = groups.flatMap((group) => group.skills);
  return skills.map((name, i) => {
    const angle = (i / skills.length) * Math.PI * 2 + turn;
    const ring = i % RINGS;
    const at = onRing(system, ring, angle);
    return { name, angle, ring, at, near: Math.sin(angle), font: 0, wide: 0, tall: 0 };
  });
}

/** The orbits and the dust falling towards the brain. */
export function drawSpace(
  context: CanvasRenderingContext2D,
  system: System,
  { shown, time }: { shown: number; time: number },
) {
  const { accent: ACCENT } = palette();
  context.lineWidth = 0.7;
  for (let ring = 0; ring < RINGS; ring++) {
    context.strokeStyle = `rgb(${ACCENT} / ${(0.1 - ring * 0.025) * shown})`;
    context.beginPath();
    for (let i = 0; i <= 90; i++) context.lineTo(...onRing(system, ring, (i / 90) * Math.PI * 2));
    context.stroke();
  }

  for (let i = 0; i < 90; i++) {
    // scattered by two unrelated sequences, so no streaks form
    const seed = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    // 0 far out, 1 swallowed
    const fall = (seed + time * (0.00002 + (i % 5) * 0.000004)) % 1;
    const angle = (Math.abs(Math.sin(i * 78.233) * 43758.5453) % 1) * Math.PI * 2 + fall * 5 + time * 0.00008;
    const reach = 1 - fall * 0.72;
    const x = system.center[0] + Math.cos(angle) * system.radius[0] * reach;
    const y = system.center[1] + Math.sin(angle) * system.radius[1] * reach * 0.92;
    context.fillStyle = `rgb(${ACCENT} / ${Math.sin(fall * Math.PI) * 0.5 * shown})`;
    context.fillRect(x, y, 1.3, 1.3);
  }
}

/** Sizes each pill, then nudges any that touch apart, up and down. */
export function sizePlanets(
  context: CanvasRenderingContext2D,
  planets: Planet[],
  { family, size, width }: { family: string; size: number; width: number },
) {
  for (const planet of planets) {
    // nearer ones are a little larger
    planet.font = size * (1 + planet.near * 0.08);
    planet.tall = planet.font * 2.3;
    context.font = `700 ${planet.font}px ${family}`;
    planet.wide = context.measureText(planet.name).width + planet.font * 2.7;
    const half = planet.wide / 2 + 4;
    planet.at = [Math.min(Math.max(planet.at[0], half), width - half), planet.at[1]];
  }
  for (let pass = 0; pass < 4; pass++) {
    planets.forEach((a, i) => {
      for (const b of planets.slice(i + 1)) {
        const across = (a.wide + b.wide) / 2 + 4 - Math.abs(a.at[0] - b.at[0]);
        const down = (a.tall + b.tall) / 2 + 4 - Math.abs(a.at[1] - b.at[1]);
        if (across <= 0 || down <= 0) continue;
        // eases in with the sideways overlap, so a pill never jumps
        const push = (down / 2) * Math.min(across / 24, 1) * (a.at[1] < b.at[1] ? -1 : 1);
        a.at = [a.at[0], a.at[1] + push];
        b.at = [b.at[0], b.at[1] - push];
      }
    });
  }
}

/** Neuron branches that grow out of the brain and fade as they spread towards the edges. */
export function drawDendrites(
  context: CanvasRenderingContext2D,
  { center, radius }: System,
  {
    shown,
    flow,
    unit,
    area,
  }: { shown: number; flow: number; unit: number; area: { top: number; bottom: number } },
) {
  if (!shown) return;
  // fixed "random" numbers, so the branches keep their shape
  const noise = (n: number) => Math.abs(Math.sin(n * 91.7) * 43758.5453) % 1;
  const point = (angle: number, reach: number): Point => [
    center[0] + Math.cos(angle) * radius[0] * reach,
    Math.min(Math.max(center[1] + Math.sin(angle) * radius[1] * reach, area.top), area.bottom),
  ];
  const limb = (from: Point, to: Point, bend: number, start: number, end: number, length: number) => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const curve = bezier(
      from,
      [from[0] + dx * 0.35 - dy * bend, from[1] + dy * 0.35 + dx * bend],
      [from[0] + dx * 0.7 + dy * bend * 0.5, from[1] + dy * 0.7 - dx * bend * 0.5],
      to,
    );
    strand(context, curve, length, start, end, 0.8);
    return curve;
  };

  for (let i = 0; i < 9; i++) {
    // more to the sides, where there is room
    const even = ((i + 0.5) / 9) * Math.PI * 2;
    const angle = even - Math.sin(even * 2) * 0.28 + (noise(i) - 0.5) * 0.25;
    const sway = Math.sin(flow * 5 + i * 1.7) * 0.025;
    // it starts on the brain itself, just under its surface
    const root: Point = [
      center[0] + Math.cos(angle) * unit * 0.95,
      center[1] + Math.sin(angle) * unit * 0.62,
    ];
    const fork = point(angle + sway + (noise(i + 40) - 0.5) * 0.2, 1 + noise(i + 7) * 0.18);
    const grow = Math.min(shown * 1.6, 1);
    const trunk = limb(root, fork, (noise(i + 3) - 0.5) * 0.3, 0.2, 0.08, grow);
    const head = (flow * 2.5 + i * 0.41) % 2.6;
    if (grow === 1 && i % 3 === 0) spark(context, trunk, head, 0.45);

    const twigs = Math.max(shown * 2.5 - 1.5, 0);
    if (!twigs) continue;
    for (let k = 0; k < 2; k++) {
      const spread = (k - 0.5) * 0.26 + (noise(i * 5 + k) - 0.5) * 0.1;
      const tip = point(angle + spread + sway * 2, 1.4 + noise(i * 3 + k) * 0.45);
      // fades to nothing by the tip
      limb(fork, tip, (noise(i + k * 11) - 0.5) * 0.45, 0.08, 0, twigs);
    }
  }
}

type State = { shown: number; flow: number; unit: number; family: string };

// they arrive one after another
const arrival = (shown: number, i: number, count: number) =>
  Math.min(Math.max(shown * (count + 6) - i, 0) / 6, 1);

/** The threads from the brain to the planets. Drawn first, so they never cross a name. */
export function drawThreads(
  context: CanvasRenderingContext2D,
  system: System,
  planets: Planet[],
  { shown, flow, unit }: State,
) {
  planets.forEach((planet, i) => {
    const t = arrival(shown, i, planets.length);
    if (!t) return;
    // a thread wound in from the planet, as if the brain were pulling it
    const swirl = planet.angle - 0.9;
    const start: Point = [
      system.center[0] + Math.cos(swirl) * unit * 0.85,
      system.center[1] + Math.sin(swirl) * unit * 0.55,
    ];
    const bow = onRing(system, planet.ring, planet.angle - 0.55);
    const curve = bezier(
      start,
      [(start[0] + bow[0]) / 2, (start[1] + bow[1]) / 2],
      bow,
      planet.at,
    );
    strand(context, curve, t, 0.28, 0.14, 0.8);
    const head = (flow * 3 + i * 0.37) % 1.8;
    // sparks go out to some and fall back in from others
    if (t === 1 && head < 1 && i % 2 === 0) spark(context, curve, i % 4 ? head : 1 - head, 0.7);
  });
}

/** The planets, as pills like the site's badges: those behind the brain, or in front. */
export function drawPlanets(
  context: CanvasRenderingContext2D,
  planets: Planet[],
  front: boolean,
  { shown, family }: State,
) {
  const { accent: ACCENT, ink: INK, surface, border: BORDER } = palette();
  planets.forEach((planet, i) => {
    const t = arrival(shown, i, planets.length);
    if (!t || planet.near >= 0 !== front) return;
    const [x, y] = planet.at;
    const grow = 0.6 + 0.4 * t;
    const [font, wide, tall] = [planet.font * grow, planet.wide * grow, planet.tall * grow];
    const left = x - wide / 2;
    context.font = `700 ${font}px ${family}`;
    context.textAlign = "left";
    context.textBaseline = "middle";

    context.globalAlpha = t * (0.82 + 0.18 * Math.max(planet.near, 0));
    context.shadowColor = `rgb(${INK} / 0.1)`;
    context.shadowBlur = 18;
    context.shadowOffsetY = 6;
    context.fillStyle = surface;
    context.beginPath();
    context.roundRect(left, y - tall / 2, wide, tall, tall / 2);
    context.fill();
    context.shadowColor = "transparent";
    context.strokeStyle = BORDER;
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = `rgb(${ACCENT})`;
    context.beginPath();
    context.arc(left + font * 1.05, y, font * 0.3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = `rgb(${INK})`;
    context.fillText(planet.name, left + font * 1.75, y + 0.5);
    context.globalAlpha = 1;
  });
  context.textBaseline = "alphabetic";
}
