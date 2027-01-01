/**
 * Builds a brain from simple shapes: x runs front (-) to back (+), y up, z side to side.
 * The folds are contour lines of a noise field over the surface, which gives winding gyri.
 */
import type { Dot, Fold, Vec } from "./NeuralScene.types";

type Field = (p: Vec) => number;

const ellipsoid = (p: Vec, c: Vec, r: Vec) =>
  (Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]) - 1) *
  Math.min(...r);
const blend = (a: number, b: number, k = 0.16) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
};

const cerebrum: Field = (p) => {
  let d = ellipsoid(p, [0, 0.16, 0], [1.22, 0.8, 0.86]);
  d = blend(d, ellipsoid(p, [-0.5, 0.08, 0], [0.8, 0.7, 0.76]));
  d = blend(d, ellipsoid(p, [0.62, 0.1, 0], [0.7, 0.64, 0.72]));
  // flat underside, then the temporal lobes hang below it
  d = -blend(-d, -(-0.3 - p[1] + 0.06 * p[0]), 0.12);
  const side: Vec = [p[0], p[1] - 0.22 * (p[0] + 0.2), Math.abs(p[2])];
  d = blend(d, ellipsoid(side, [-0.22, -0.36, 0.42], [0.76, 0.31, 0.4]), 0.08);
  // the gap between the two halves
  return d + (p[1] > 0 ? 0.08 * Math.exp(-(p[2] * p[2]) / 0.004) : 0);
};
const cerebellum: Field = (p) => ellipsoid(p, [0.7, -0.5, 0], [0.52, 0.33, 0.62]);
const stem: Field = (p) => {
  const t = Math.min(Math.max((-0.35 - p[1]) / 0.85, 0), 1);
  return Math.hypot(p[0] - 0.18 - 0.24 * t, p[1] + 0.35 + 0.85 * t, p[2]) - (0.2 - 0.08 * t);
};

function unit([x, y, z]: Vec): Vec {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

/** Same numbers on every visit, so the brain never changes shape. */
function randomFrom(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const gradient = (f: Field, [x, y, z]: Vec): Vec => {
  const e = 0.004;
  return [
    (f([x + e, y, z]) - f([x - e, y, z])) / (2 * e),
    (f([x, y + e, z]) - f([x, y - e, z])) / (2 * e),
    (f([x, y, z + e]) - f([x, y, z - e])) / (2 * e),
  ];
};

/** Newton steps onto the surface of a shape. */
function settle(f: Field, p: Vec, steps: number): Vec {
  for (let i = 0; i < steps; i++) {
    const g = gradient(f, p);
    const k = f(p) / (g[0] ** 2 + g[1] ** 2 + g[2] ** 2 || 1);
    p = [p[0] - g[0] * k, p[1] - g[1] * k, p[2] - g[2] * k];
  }
  return p;
}

// smooth winding noise, warped so the lines never look regular
const folds: Field = ([x, y, z]) => {
  const a = x * 9.4 + 1.9 * Math.sin(y * 4.1 + z * 2.3);
  const b = y * 10 + 1.9 * Math.sin(z * 4.7 + x * 2.9);
  const c = z * 9.1 + 1.9 * Math.sin(x * 3.8 + y * 3.1);
  return Math.sin(a) * Math.cos(b) + Math.sin(b) * Math.cos(c) + Math.sin(c) * Math.cos(a);
};
// the cerebellum has fine, level ridges
const ridges: Field = ([x, y, z]) => Math.sin(y * 42 + Math.sin(x * 5 + z * 3));

const start = (f: Field, random: () => number, steps: number): Vec =>
  settle(f, [random() * 3 - 1.5, random() * 2.4 - 1.35, random() * 2 - 1], steps);

/** A ball of triangles: each level splits every triangle in four. */
function sphere(level: number) {
  const t = (1 + Math.sqrt(5)) / 2;
  const points: Vec[] = (
    [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t],
      [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ] as Vec[]
  ).map(unit);
  let faces = [
    0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6,
    7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7,
    9, 8, 1,
  ];

  for (let l = 0; l < level; l++) {
    const halves = new Map<string, number>();
    const half = (a: number, b: number) => {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      let index = halves.get(key);
      if (index === undefined) {
        const [p, q] = [points[a], points[b]];
        index = points.push(unit([p[0] + q[0], p[1] + q[1], p[2] + q[2]])) - 1;
        halves.set(key, index);
      }
      return index;
    };
    const next: number[] = [];
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, c] = faces.slice(i, i + 3);
      const [ab, bc, ca] = [half(a, b), half(b, c), half(c, a)];
      next.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca);
    }
    faces = next;
  }
  return { points, faces };
}

/** Wraps the ball around a shape: from far outside, walk in along each direction. */
function wrap(shape: Field, middle: Vec, level: number) {
  const { points, faces } = sphere(level);
  const positions = points.map((dir) => {
    const at = (r: number): Vec => [
      middle[0] + dir[0] * r,
      middle[1] + dir[1] * r,
      middle[2] + dir[2] * r,
    ];
    let far = 2;
    while (far > 0.05 && shape(at(far)) > 0) far -= 0.04;
    let near = far;
    far += 0.04;
    for (let i = 0; i < 8; i++) {
      const mid = (near + far) / 2;
      if (shape(at(mid)) > 0) far = mid;
      else near = mid;
    }
    return at(near);
  });
  return { positions, faces };
}

/** The line where `pattern` equals `value`, as one short segment per triangle it crosses. */
function contour(
  shape: Field,
  { positions, faces }: ReturnType<typeof wrap>,
  pattern: Field,
  value: number,
  others: Field[],
): Fold[] {
  const heights = positions.map((p) => pattern(p) - value);
  const segments: Fold[] = [];
  for (let i = 0; i < faces.length; i += 3) {
    const points: Vec[] = [];
    for (let side = 0; side < 3; side++) {
      const a = faces[i + side];
      const b = faces[i + ((side + 1) % 3)];
      if (heights[a] < 0 === heights[b] < 0) continue;
      const t = heights[a] / (heights[a] - heights[b]);
      const [p, q] = [positions[a], positions[b]];
      points.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]);
    }
    if (points.length < 2 || others.some((other) => other(points[0]) < 0)) continue;
    const normal = unit(gradient(shape, points[0]));
    segments.push({ points, normals: [normal, normal] });
  }
  return segments;
}

export function createBrain() {
  const random = randomFrom(7);
  const parts = [
    { shape: cerebrum, middle: [0, 0.05, 0] as Vec, level: 6, pattern: folds, dots: 12000, floor: 0 },
    { shape: cerebellum, middle: [0.7, -0.5, 0] as Vec, level: 5, pattern: ridges, dots: 2800, floor: 0.25 },
    { shape: stem, middle: [0.3, -0.78, 0] as Vec, level: 4, pattern: folds, dots: 2200, floor: 0.75 },
  ];
  const lines: Fold[] = [];
  const soft: Fold[] = [];
  const dots: Dot[] = [];

  for (const part of parts) {
    // the cerebrum covers the parts under it
    const others = part.shape === cerebrum ? [] : [cerebrum];
    const mesh = wrap(part.shape, part.middle, part.level);
    lines.push(...contour(part.shape, mesh, part.pattern, 0, others));
    // a fainter line on each side of a fold gives it depth
    for (const value of [-0.6, 0.6]) {
      soft.push(...contour(part.shape, mesh, part.pattern, value, others));
    }
    for (let i = 0; i < part.dots; i++) {
      const at = start(part.shape, random, 7);
      if (Math.abs(part.shape(at)) > 0.02 || others.some((other) => other(at) < 0)) continue;
      const groove = Math.max(Math.exp(-((part.pattern(at) / 0.35) ** 2)), part.floor);
      dots.push({ at, normal: unit(gradient(part.shape, at)), groove });
    }
  }

  // the deep groove along each side, above the temporal lobe: what makes a brain look like one
  for (const side of [-1, 1]) {
    for (const lift of [0, 0.035, 0.07]) {
      const fold: Fold = { points: [], normals: [] };
      for (let i = 0; i <= 30; i++) {
        const t = i / 30;
        const guess: Vec = [-0.86 + 1.36 * t, -0.24 + 0.4 * t * t + lift + 0.03 * Math.sin(t * 17), side * 0.75];
        const p = settle(cerebrum, guess, 10);
        fold.points.push(p);
        fold.normals.push(unit(gradient(cerebrum, p)));
      }
      lines.push(fold);
    }
  }

  // neurons inside, each wired to its nearest neighbours
  const inner: Vec[] = [];
  while (inner.length < 55) {
    const p: Vec = [random() * 2.6 - 1.3, random() * 1.7 - 0.75, random() * 1.6 - 0.8];
    if (cerebrum(p) < -0.08) inner.push(p);
  }
  const distance = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const web = inner.flatMap((from) =>
    [...inner]
      .sort((a, b) => distance(from, a) - distance(from, b))
      .slice(1, 3)
      .map((to) => [from, to] as const),
  );
  return { lines, soft, dots, inner, web };
}
