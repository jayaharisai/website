import { drawBrain, type Camera } from "./NeuralScene.cortex";
import { drawDendrites, drawPlanets, drawSpace, drawThreads, placePlanets, sizePlanets, type System } from "./NeuralScene.orbit";
import type { Brain } from "./NeuralScene.pack";
import type { SkillGroup, View } from "./NeuralScene.types";

/** 0 before `from`, 1 after `to`, smooth in between. */
const ramp = (at: number, from: number, to: number) => {
  const t = Math.min(Math.max((at - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

// how long the story takes to play once the section is on screen
const PLAY_MS = 2800;
// the planets rush round as the section arrives, then settle into a slow orbit
const RUSH_TURNS = 0.8;
const RUSH_MS = 900;
const ORBIT_MS = 110000; // one slow turn

/** Builds the brain in the background. Returns a way to stop waiting for it. */
export function loadBrain(onReady: (brain: Brain) => void) {
  const worker = new Worker(new URL("./NeuralScene.worker.ts", import.meta.url));
  worker.onmessage = ({ data }: MessageEvent<Brain>) => {
    worker.terminate();
    onReady(data);
  };
  return () => worker.terminate();
}

/**
 * Draws the scene. The story plays by itself when the section arrives, so one swipe is enough.
 * The brain sits in the middle and the skills orbit it.
 */
export function createScene(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  groups: SkillGroup[],
  brain: Brain,
) {
  const context = canvas.getContext("2d")!;
  const header = section.querySelector("header")!;
  let view: View = { width: 1, height: 1, center: [0, 0], unit: 1, yaw: 0 };
  let system: System = { center: [0, 0], radius: [1, 1] };
  let area = { top: 0, bottom: 0 };
  let wide = true;
  let startedAt = 0;
  let ratio = 1;
  let screen = 1;
  let scale = 1; // larger on very large monitors, like the rest of the site
  let family = "";

  function measure() {
    // the screen's own resolution, so dots and lines stay sharp
    ratio = Math.min(window.devicePixelRatio || 1, 3);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const [across, down] = [Math.round(width * ratio), Math.round(height * ratio)];
    // setting the size clears the canvas, even to the same size
    if (canvas.width !== across || canvas.height !== down) {
      canvas.width = across;
      canvas.height = down;
    }
    const style = getComputedStyle(section);
    family = style.fontFamily;
    scale = parseFloat(style.getPropertyValue("--ui-scale")) || 1;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    screen = canvas.parentElement!.offsetHeight;

    // fit everything below the title, whatever the screen
    const top = header.getBoundingClientRect().bottom - section.getBoundingClientRect().top + 12;
    wide = width >= 900 && width > height;
    // the stylesheet keeps room for the phone's address bar
    const bottom = height - parseFloat(getComputedStyle(canvas.parentElement!).paddingBottom);
    const room = bottom - top;
    area = { top, bottom };
    const center: [number, number] = [width * 0.5, top + room * 0.48];
    system = {
      center,
      // close around the brain on wide screens; phones use all the width they have
      radius: wide
        ? [Math.min(width * 0.31, 440 * scale), Math.min(room * 0.43, 290 * scale)]
        : [width * 0.5 - 30, room * 0.48 - 12],
    };
    view = {
      width,
      height,
      center,
      // small enough to sit inside the first orbit
      unit: Math.min((system.radius[0] * 0.68) / 1.65, (system.radius[1] * 0.6) / 1.15) * (wide ? 0.8 : 0.95),
      yaw: 0,
    };
  }

  // starts as the section comes in, and again after it has been left
  const progress = () => {
    const box = section.getBoundingClientRect();
    if (box.top >= screen || box.bottom <= 0) startedAt = 0;
    else if (!startedAt && box.top < screen * 0.85) startedAt = performance.now();
    return startedAt ? Math.min((performance.now() - startedAt) / PLAY_MS, 1) : 0;
  };

  const alive = () => {
    const box = section.getBoundingClientRect();
    return box.top < screen && box.bottom > 0;
  };

  function render(at: number, time: number) {
    context.clearRect(0, 0, view.width, view.height);
    // signals keep flowing when the scroll rests
    const flow = time * 0.00016;
    // the brain turns as you scroll and sways a little, which shows its depth
    const yaw = -0.6 + at * 0.85 + Math.sin(time * 0.0005) * 0.08;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const tilt = 0.17;
    const level = Math.sqrt(1 - tilt * tilt);
    const camera: Camera = {
      x: 0,
      y: 0,
      facing: (x, y, z) => (z * cos - x * sin) * level + y * tilt,
      project(x, y, z) {
        const deep = z * cos - x * sin;
        const near = (5 / (5 - (deep * level + y * tilt))) * view.unit;
        this.x = view.center[0] + (x * cos + z * sin) * near;
        this.y = view.center[1] - (y * level - deep * tilt) * near;
      },
    };

    const since = startedAt ? time - startedAt : 0;
    const turn =
      (since / ORBIT_MS + RUSH_TURNS * (1 - Math.exp(-since / RUSH_MS))) * Math.PI * 2;
    const planets = placePlanets(system, groups, turn);
    const state = {
      shown: ramp(at, 0.08, 0.9),
      flow,
      unit: view.unit,
      family,
    };
    sizePlanets(context, planets, { family: state.family, size: (view.width < 700 ? 10.5 : 13) * scale, width: view.width });

    drawSpace(context, system, { shown: ramp(at, 0.1, 0.7), time });
    drawDendrites(context, system, { shown: ramp(at, 0.35, 1), flow, unit: view.unit, area });
    drawThreads(context, system, planets, state);
    drawPlanets(context, planets, false, state);
    drawBrain(context, brain, {
      camera,
      unit: view.unit,
      build: ramp(at, 0.02, 0.55),
      fire: ramp(at, 0.4, 0.6),
      flow: at * 3 + flow,
      sparse: view.width < 700,
      ratio,
    });
    drawPlanets(context, planets, true, state);
  }

  return { measure, progress, render, alive, ease: 130 };
}
