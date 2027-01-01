/** Flattens the brain into plain number arrays: quick to hand over, and quick to draw. */
import type { createBrain } from "./NeuralScene.brain";
import type { Fold, Vec } from "./NeuralScene.types";

/** Which of the four colours a spot takes; the edges between colours are left ragged. */
export const hueAt = ([x, y, z]: Vec, grain = 0) => {
  const t = (x + 1.3) / 2.6 + 0.1 * Math.sin(y * 4 + z * 3) + grain;
  return Math.min(Math.max(Math.floor(t * 4), 0), 3);
};

/** `ends[i]` is where fold `i` stops in `points`, counted in points. */
const packFolds = (folds: Fold[]) => {
  let count = 0;
  return {
    points: new Float32Array(folds.flatMap((fold) => fold.points.flat())),
    normals: new Float32Array(folds.flatMap((fold) => fold.normals[0])),
    ends: new Uint32Array(folds.map((fold) => (count += fold.points.length))),
  };
};

export const packBrain = ({ dots, lines, soft, inner, web }: ReturnType<typeof createBrain>) => ({
  dots: {
    at: new Float32Array(dots.flatMap((dot) => dot.at)),
    normals: new Float32Array(dots.flatMap((dot) => dot.normal)),
    grooves: new Float32Array(dots.map((dot) => dot.groove)),
    hues: new Uint8Array(
      dots.map((dot, i) => hueAt(dot.at, (Math.abs(Math.sin(i * 12.9) * 43758.5) % 1) * 0.22 - 0.11)),
    ),
  },
  lines: packFolds(lines),
  soft: packFolds(soft),
  inner,
  web,
});

export type Brain = ReturnType<typeof packBrain>;
export type PackedFolds = Brain["lines"];
