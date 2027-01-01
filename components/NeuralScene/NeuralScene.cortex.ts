/** Draws the brain: faded dots and fold lines around a web of neurons that sparks. */
import { palette } from "@/lib/theme";
import { bezier, glow, spark, type Point } from "./NeuralScene.lines";
import { hueAt, type Brain, type PackedFolds } from "./NeuralScene.pack";
import type { Vec } from "./NeuralScene.types";

const SHADES = 5; // lines and dots are drawn in batches of equal strength

/** Looks at the brain from one side. Thousands of points a frame, so it returns no arrays. */
export type Camera = {
  /** Puts a point on the screen, at `x` and `y`. */
  project: (x: number, y: number, z: number) => void;
  x: number;
  y: number;
  /** How far a direction points towards the viewer, -1 to 1. */
  facing: (x: number, y: number, z: number) => number;
};

type Frame = {
  camera: Camera;
  unit: number;
  /** 0 to 1: dots gather, then the folds draw themselves. */
  build: number;
  /** 0 to 1: how strongly the neurons spark. */
  fire: number;
  flow: number;
  /** Draws fewer dots, for small screens. */
  sparse: boolean;
  /** Screen pixels per CSS pixel. */
  ratio: number;
};

const batches = () => Array.from({ length: SHADES }, () => new Path2D());
const batch = (paths: Path2D[], strength: number) =>
  paths[Math.min(Math.floor(Math.max(strength, 0) * SHADES), SHADES - 1)];

export function drawBrain(
  context: CanvasRenderingContext2D,
  { lines, soft, dots, inner, web }: Brain,
  { camera, unit, build, fire, flow, sparse, ratio }: Frame,
) {
  const HUES = palette().hues;
  const place = ([x, y, z]: Vec): Point => {
    camera.project(x, y, z);
    return [camera.x, camera.y];
  };
  const gathered = Math.min(build * 1.6, 1);
  const drawn = Math.min(Math.max(build * 1.6 - 0.5, 0), 1);

  // pools of coloured light inside
  const pools: Vec[] = [[-0.8, 0.1, 0], [-0.2, 0.3, 0], [0.35, 0.2, 0], [0.85, -0.15, 0]];
  pools.forEach((pool, i) => {
    const breathe = 1 + Math.sin(flow * 5 + i * 1.9) * 0.08;
    glow(context, place(pool), unit * 0.75 * breathe, 0.09 * gathered, HUES[i]);
  });

  // dots fly in and settle on the surface
  const haze = HUES.map(batches);
  // whole screen pixels: a dot that straddles two looks blurred
  const snap = (value: number) => Math.round(value * ratio) / ratio;
  const size = snap(1.6);
  const { at, normals, grooves, hues } = dots;
  const away = (1 - gathered) ** 2;
  for (let i = 0; i < grooves.length; i += sparse ? 3 : 2) {
    const k = i * 3;
    if (away) {
      camera.project(
        at[k] + Math.sin(i * 12.9) * 0.9 * away,
        at[k + 1] + Math.sin(i * 78.2) * 0.6 * away,
        at[k + 2] + Math.sin(i * 37.7) * 0.9 * away,
      );
    } else camera.project(at[k], at[k + 1], at[k + 2]);
    const front = camera.facing(normals[k], normals[k + 1], normals[k + 2]);
    // stronger towards the outline, which keeps the shape clear
    // and in the folds, so the dots show them too
    const strength = front < 0 ? 0 : 0.06 + 0.5 * grooves[i] + 0.6 * (1 - front) ** 3;
    batch(haze[hues[i]], strength).rect(snap(camera.x - size / 2), snap(camera.y - size / 2), size, size);
  }
  haze.forEach((shades, hue) => {
    shades.forEach((path, i) => {
      context.fillStyle = `rgb(${HUES[hue]} / ${0.38 + (i / SHADES) * 0.62})`;
      context.fill(path);
    });
  });

  // thin fold lines, fainter on the far side
  const front = place([-1.3, 0, 0]);
  const back = place([1.3, 0, 0]);
  const blend = (alpha: number) => {
    const paint = context.createLinearGradient(front[0], front[1], back[0], back[1]);
    HUES.forEach((hue, i) => paint.addColorStop((i + 0.5) / HUES.length, `rgb(${hue} / ${alpha})`));
    return paint;
  };
  const folds = ({ points, normals, ends }: PackedFolds, weight: number) => {
    const shades = batches();
    // they draw themselves from front to back
    const count = Math.floor(ends.length * drawn);
    for (let i = 0, point = 0; i < count; i++) {
      const front = camera.facing(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]);
      const path = batch(shades, front < 0 ? 0 : 0.25 + 0.75 * (1 - front * 0.6));
      for (let first = true; point < ends[i]; point++, first = false) {
        camera.project(points[point * 3], points[point * 3 + 1], points[point * 3 + 2]);
        if (first) path.moveTo(camera.x, camera.y);
        else path.lineTo(camera.x, camera.y);
      }
    }
    shades.forEach((path, i) => {
      context.strokeStyle = blend((0.1 + (i / SHADES) * 0.9) * weight);
      context.stroke(path);
    });
  };
  context.lineCap = "round";
  context.lineWidth = Math.max(unit / 230, 0.75);
  folds(lines, 1);
  // barely visible on a small screen, and a third of the work
  if (!sparse) {
    context.lineWidth = 0.5;
    folds(soft, 0.12);
  }

  // the neurons inside
  context.beginPath();
  for (const [from, to] of web) {
    context.moveTo(...place(from));
    context.lineTo(...place(to));
  }
  context.lineWidth = 0.6;
  context.strokeStyle = blend(0.09 * drawn);
  context.stroke();
  inner.forEach((neuron, i) => {
    const at = place(neuron);
    const beat = Math.max(Math.sin(flow * 16 + i * 2.4), 0) ** 6 * fire;
    const hue = HUES[hueAt(neuron)];
    if (beat > 0.05) glow(context, at, unit * 0.07, beat * 0.5, hue);
    context.fillStyle = `rgb(${hue} / ${(0.45 + beat * 0.55) * drawn})`;
    context.beginPath();
    context.arc(at[0], at[1], 1.3 + beat, 0, Math.PI * 2);
    context.fill();
  });

  // sparks jumping from neuron to neuron
  if (!fire) return;
  for (let i = 0; i < web.length; i += 23) {
    const from = place(web[i][0]);
    const to = place(web[i][1]);
    const bow = Math.sin(i * 3.1) * unit * 0.08;
    const middle: Point = [(from[0] + to[0]) / 2 + bow, (from[1] + to[1]) / 2 - bow];
    spark(context, bezier(from, middle, middle, to), (flow * 5 + i * 0.137) % 1.4, fire);
  }
}
