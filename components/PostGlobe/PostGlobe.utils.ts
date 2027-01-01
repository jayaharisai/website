import { runShader } from "@/lib/shader";
import { drawCover } from "@/lib/postArt";
import type { Post } from "@/lib/posts";
import type { Pose, Spot } from "./PostGlobe.types";

const DRIFT = 0.32; // squares a second, without anyone touching it
const TRAVEL = 7; // squares for one screen of scrolling
/** Far more than one burst of swipes; see `rewind` for what makes it endless. */
export const SCREENS = 24;
const RESTED_MS = 180; // without scrolling, before the page may be moved
const ROOM = 2; // screens of the way back that are kept, before the section is left
const FOLLOW = 0.16; // seconds it takes to catch up with scrolling
const HELD = 0.04; // the same while it is held, so a tile stays under the pointer
const GLIDE = 0.3; // seconds of its own speed it keeps when let go
const FASTEST = 40; // squares a second it can be thrown
const DEGREES = 7.5; // one square, in the numbers shown in the corners

const TAP_PX = 6; // a press that moves further is a drag

// each post is a group of tiles; the groups repeat
const PERIOD = { x: 6, y: 5 };
const GROUP = { x: 4, y: 2 };

// the camera, shared by the shader and by `locate`
const EYE = 1.3;
const SQUARES = 15;
const ZOOM = 0.94;
const LIFT = 0.69;

// a horizontal cylinder seen from just outside: level lines stay straight, upright ones curve
// away to the horizon
const fragment = (count: number) => `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray covers;
uniform float shown[${count}];
uniform float ratio;
uniform vec2 offset;
uniform vec2 lifted;
uniform float time;
in vec2 uv;
out vec4 color;

const float EYE = ${EYE.toFixed(2)};
const float SQUARES = ${SQUARES.toFixed(2)};
const vec2 PERIOD = vec2(${PERIOD.x}, ${PERIOD.y});
const vec2 GROUP = vec2(${GROUP.x}, ${GROUP.y});

void main() {
  vec2 s = vec2(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  vec2 ray = vec2(s.x * ratio, s.y) * ${ZOOM.toFixed(2)} + vec2(0.0, ${LIFT.toFixed(2)});

  float a = 1.0 + ray.y * ray.y;
  float depth = EYE * EYE - a * (EYE * EYE - 1.0);
  float reach = (EYE - sqrt(max(depth, 0.0))) / a;
  float turn = atan(ray.y * reach, EYE - reach);
  vec2 place = vec2(ray.x * reach, turn) * SQUARES;
  vec2 across = dFdx(place), along = dFdy(place);
  vec2 blur = abs(across) + abs(along);
  if (depth <= 0.0) { color = vec4(0.0); return; }

  // into the haze at the horizon and a little to the sides
  float haze = (1.0 - smoothstep(0.34, 0.68, turn)) * (1.0 - 0.55 * smoothstep(0.55, 1.1, abs(s.x)));
  place += offset;

  vec2 gap = abs(fract(place - 0.5) - 0.5) / max(blur, 0.0001);
  vec2 thin = (1.0 - clamp(gap, 0.0, 1.0)) * (1.0 - smoothstep(0.15, 0.6, blur));
  float line = max(thin.x, thin.y) * 0.34 * (0.25 + 0.75 * haze);
  color = vec4(vec3(0.52, 0.51, 0.6) * line, line);

  vec2 group = floor(place / PERIOD);
  vec2 inside = (place - group * PERIOD) / GROUP;
  if (inside.x < 1.0 && inside.y < 1.0 && group != lifted) {
    int post = int(mod(group.x + group.y * 2.0, ${count}.0));
    vec2 flip = vec2(1.0, -1.0) / GROUP;
    vec4 cover = textureGrad(covers, vec3(inside.x, 1.0 - inside.y, float(post)), across * flip, along * flip);
    color = mix(color, vec4(cover.rgb, 1.0) * haze, cover.a * shown[post]);
  }
}`;

/** The square under a point of the screen, before the world is turned; the same sum as above. */
function locate(canvas: HTMLCanvasElement, clientX: number, clientY: number) {
  const box = canvas.getBoundingClientRect();
  const x = (((clientX - box.left) * 2 - box.width) / box.height) * ZOOM;
  const height = 1 - ((clientY - box.top) * 2) / box.height;
  // above the horizon there is nothing to hold, so it counts as just below it
  const y = Math.min(height * ZOOM + LIFT, 0.94 / Math.sqrt(EYE * EYE - 1));
  const a = 1 + y * y;
  const reach = (EYE - Math.sqrt(EYE * EYE - a * (EYE * EYE - 1))) / a;
  return { x: x * reach * SQUARES, y: Math.atan2(y * reach, EYE - reach) * SQUARES };
}

const limit = (speed: number) => Math.min(Math.max(speed, -FASTEST), FASTEST);

/** Goes to the section before, however far someone went. */
export function leave(track: HTMLElement) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.previousElementSibling?.scrollIntoView({ behavior: still ? "instant" : "smooth" });
}

/** Turns the world. `report` gets its position every frame. */
export function runGlobe(
  canvas: HTMLCanvasElement,
  track: HTMLElement,
  posts: Post[],
  report: (across: number, along: number) => void,
) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let before = 0;
  let swing = 0;
  let drift = 0;
  let rewound = 0; // px of scrolling that were taken back
  let furthest = 0; // how far the way back goes, in squares
  let ahead = 0; // squares from there to here
  const pan = { x: 2, y: 0 }; // moved there by hand; scrolling comes on top
  const eased = { x: 2, y: 2 };
  const shown = new Float32Array(posts.length);
  let drawn = 0; // how many covers are ready
  let drawing = 0;
  const offset = { x: 0, y: 0 };
  let ratio = 1;
  let lifted: Spot | null = null; // the world stands still while one is away

  const postAt = (x: number, y: number) => {
    const post = (x + y * 2) % posts.length;
    return post < 0 ? post + posts.length : post;
  };
  /** The tiles under a point of the screen. */
  const find = (clientX: number, clientY: number): Spot | null => {
    const box = canvas.getBoundingClientRect();
    const height = 1 - ((clientY - box.top) * 2) / box.height;
    if (height * ZOOM + LIFT > 1 / Math.sqrt(EYE * EYE - 1)) return null; // the sky
    const at = locate(canvas, clientX, clientY);
    const place = { x: at.x + offset.x, y: at.y + offset.y };
    const x = Math.floor(place.x / PERIOD.x);
    const y = Math.floor(place.y / PERIOD.y);
    if (place.x - x * PERIOD.x > GROUP.x || place.y - y * PERIOD.y > GROUP.y) return null;
    const post = postAt(x, y);
    return post < drawn ? { post, group: { x, y } } : null;
  };
  /** The middle of a group, in squares from the middle of the world. */
  const middle = ({ x, y }: Spot["group"]) => ({
    x: x * PERIOD.x + GROUP.x / 2 - offset.x,
    y: y * PERIOD.y + GROUP.y / 2 - offset.y,
  });

  const listening = new AbortController();
  const { signal } = listening;

  // Like a canvas: dragged, or swiped with two fingers, in any direction. The part of a swipe
  // that goes up or down is ordinary scrolling, because that also leaves the section.
  let held: { x: number; y: number; time: number } | null = null;
  const speed = { x: 0, y: 0 };
  let pressed = { x: 0, y: 0 };
  let dragged = false;
  const grab = (event: PointerEvent) => {
    if (event.button || !event.isPrimary) return;
    held = { ...locate(canvas, event.clientX, event.clientY), time: event.timeStamp };
    speed.x = speed.y = 0;
    pressed = { x: event.clientX, y: event.clientY };
    dragged = false;
    canvas.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    if (!held) {
      canvas.toggleAttribute("data-over", !!find(event.clientX, event.clientY));
      return;
    }
    dragged ||= Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > TAP_PX;
    if (!dragged) return;
    const now = locate(canvas, event.clientX, event.clientY);
    const elapsed = Math.max(event.timeStamp - held.time, 1) / 1000;
    for (const axis of ["x", "y"] as const) {
      const moved = held[axis] - now[axis];
      pan[axis] += moved;
      speed[axis] += (moved / elapsed - speed[axis]) * 0.3; // averaged, single events are uneven
    }
    held = { ...now, time: event.timeStamp };
  };
  const release = (event: PointerEvent) => {
    // no glide after holding it still
    if (held && event.type === "pointerup" && event.timeStamp - held.time < 80) {
      pan.x += limit(speed.x) * GLIDE;
      pan.y += limit(speed.y) * GLIDE;
    }
    held = null;
  };

  // Endless: while the page rests it is moved to near the start of the section and the world
  // stays where it is, so nothing is seen of it. There is always more to scroll down to. Above
  // it is exactly the way back over what went by, by scrolling, dragging or drifting, but never
  // more than `ROOM`: then the section before comes, however far someone went.
  let resting = 0;
  let rested = false;
  let touching = false;
  const rewind = () => {
    if (lifted) return;
    const screen = canvas.clientHeight;
    const passed = -track.getBoundingClientRect().top;
    const extra = passed - (ahead / TRAVEL) * screen;
    // not while it is still coming in, and not for every little bit
    if (passed < -1 || Math.abs(extra) < screen / 4) return;
    rewound += extra;
    window.scrollBy({ top: -extra, behavior: "instant" });
  };
  const wait = () => {
    rested = false;
    window.clearTimeout(resting);
    resting = window.setTimeout(() => (rested = !touching), RESTED_MS);
  };
  const touch = (event: TouchEvent) => {
    // a new swipe may come before the last one came to rest, and may go up
    if (!touching && event.type === "touchstart") rewind();
    touching = event.touches.length > 0;
    wait();
  };
  const wheel = (event: WheelEvent) => {
    if (event.ctrlKey) return; // a pinch
    if (event.deltaY < 0) rewind();
    if (!event.deltaX) return;
    const unit = event.deltaMode ? 16 : 1; // some browsers count in lines
    const { clientX, clientY } = event;
    pan.x +=
      locate(canvas, clientX + event.deltaX * unit, clientY).x - locate(canvas, clientX, clientY).x;
  };
  if (!still) {
    const passive = { signal, passive: true };
    window.addEventListener("scroll", wait, passive);
    window.addEventListener("touchstart", touch, passive);
    window.addEventListener("touchend", touch, passive);
    window.addEventListener("touchcancel", touch, passive);
    canvas.addEventListener("pointerdown", grab, passive);
    canvas.addEventListener("pointermove", drag, passive);
    canvas.addEventListener("pointerup", release, passive);
    canvas.addEventListener("pointercancel", release, passive);
    track.addEventListener("wheel", wheel, passive);
  }

  const stop = runShader(canvas, {
    fragment: fragment(posts.length),
    maxPixels: 2_600_000,
    setup({ gl }, redraw) {
      // phones show them smaller
      const height = canvas.clientWidth < 700 ? 256 : 512;
      const levels = Math.log2(height) + 2;
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, height * 2, height, posts.length);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
      if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);

      const sheet = document.createElement("canvas");
      sheet.width = height * 2;
      sheet.height = height;
      const font = getComputedStyle(document.body).fontFamily;
      drawn = 0;
      shown.fill(0);
      // one at a time with a pause in between, so drawing them never holds up a swipe
      const next = () => {
        drawCover(sheet, posts[drawn], drawn, font);
        gl.texSubImage3D(
          gl.TEXTURE_2D_ARRAY, 0, 0, 0, drawn, sheet.width, height, 1, gl.RGBA, gl.UNSIGNED_BYTE, sheet,
        );
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        drawn++;
        redraw();
        if (drawn < posts.length) drawing = window.setTimeout(next, 60);
      };
      window.clearTimeout(drawing);
      document.fonts.ready.then(() => {
        if (!signal.aborted) next();
      });
    },
    resize({ gl, uniform }, { width, height }) {
      ratio = width / height;
      gl.uniform1f(uniform("ratio"), ratio);
    },
    frame({ gl, uniform }, seconds) {
      const elapsed = Math.min(Math.max(seconds - before, 0), 0.1);
      before = seconds;
      gl.uniform2f(uniform("lifted"), lifted?.group.x ?? 1e6, lifted?.group.y ?? 1e6);
      if (lifted) return;
      swing += elapsed;
      const passed = -track.getBoundingClientRect().top;
      const scrolled =
        ((rewound + Math.max(passed, -canvas.clientHeight / 3)) / canvas.clientHeight) * TRAVEL;
      if (!held) drift += elapsed * DRIFT;
      // the edge giving way while the section is left is not part of the way
      const heading = pan.y - Math.max(scrolled, (rewound / canvas.clientHeight) * TRAVEL) - drift;
      // what is further away than `ROOM` is forgotten, so going back always comes to an end
      const outside = passed < -canvas.clientHeight / 2;
      const room = outside ? 0 : ROOM * TRAVEL;
      furthest = Math.min(Math.max(furthest, heading), heading + room);
      ahead = furthest - heading;
      if (rested && !held) rewind();

      const pull = still ? 1 : 1 - Math.exp(-elapsed / (held ? HELD : FOLLOW));
      eased.x += (pan.x - eased.x) * pull;
      // the tiles go the way the page goes: scrolling down sends them up, to the horizon
      eased.y += (pan.y - scrolled - eased.y) * pull;
      for (let i = 0; i < drawn; i++) shown[i] = still ? 1 : Math.min(shown[i] + elapsed * 2, 1);

      const x = eased.x + Math.sin(swing * 0.12) * 0.35;
      const y = eased.y - drift;
      // the pattern repeats, so the numbers can stay small and exact however far it goes
      offset.x = x % (PERIOD.x * posts.length);
      offset.y = y % (PERIOD.y * posts.length);
      gl.uniform2f(uniform("offset"), offset.x, offset.y);
      gl.uniform1fv(uniform("shown"), shown);
      report(x * DEGREES, y * DEGREES);
    },
  });

  return {
    /** The tiles that were clicked, unless it was the end of a drag. */
    clicked: (event: { clientX: number; clientY: number }) =>
      dragged ? null : find(event.clientX, event.clientY),

    /** The tiles of a post that are best in view, if there are any. */
    nearest(post: number): Spot | null {
      let best: Spot | null = null;
      let distance = ratio * 5;
      const column = Math.floor(offset.x / PERIOD.x);
      const row = Math.floor(offset.y / PERIOD.y);
      for (let y = row; y <= row + 1; y++)
        for (let x = column - 2; x <= column + 2; x++) {
          const at = middle({ x, y });
          if (post !== postAt(x, y) || post >= drawn || at.y < 0 || at.y > 5.5) continue;
          if (Math.abs(at.x) >= distance) continue;
          distance = Math.abs(at.x);
          best = { post, group: { x, y } };
        }
      return best;
    },

    /** Takes tiles off the world, which stands still until they are put back with `null`. */
    lift(spot: Spot | null) {
      lifted = spot;
      if (!spot) wait();
    },

    /** Where tiles are in space: the camera of the shader, in the terms of CSS. */
    pose({ group }: Spot): Pose {
      const box = canvas.getBoundingClientRect();
      const camera = box.height / 2 / ZOOM;
      const eye = box.top + (box.height / 2) * (1 + LIFT / ZOOM) - window.innerHeight / 2;
      const at = middle(group);
      const turn = at.y / SQUARES;
      return {
        x: (at.x / SQUARES) * camera,
        y: eye - Math.sin(turn) * camera,
        z: (1 - EYE + Math.cos(turn)) * camera,
        tilt: (turn * 180) / Math.PI,
        width: (GROUP.x / SQUARES) * camera,
        camera,
        eye,
      };
    },

    stop() {
      window.clearTimeout(drawing);
      window.clearTimeout(resting);
      listening.abort();
      stop();
    },
  };
}
