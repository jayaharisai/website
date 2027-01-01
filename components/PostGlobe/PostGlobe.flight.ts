import type { SheetAnimation } from "@/components/DetailSheet";
import styles from "./PostGlobe.module.css";
import type { Pose } from "./PostGlobe.types";

const OPEN_MS = 1150;
const CLOSE_MS = 850;

type Flight = { animations: Animation[]; land: () => void };
const flights = new WeakMap<HTMLElement, Flight>();

/** A picture lying flat where an element is, for posts that have no tiles in view. */
export function poseOf(element: Element): Pose {
  const box = element.getBoundingClientRect();
  return {
    x: box.left + box.width / 2 - window.innerWidth / 2,
    y: box.top + box.height / 2 - window.innerHeight / 2,
    z: 0,
    tilt: 0,
    width: box.width,
    camera: window.innerHeight * 2,
    eye: 0,
  };
}

/**
 * Flies a box from a pose to the whole screen: the cover is its front, the page its underside.
 * It lifts off, turns a quarter and has become the page. Closing plays the same backwards, and
 * may begin before opening is over.
 */
export function fly(
  { sheet, content, opening, update }: Parameters<SheetAnimation>[0],
  from: Pose,
  paint: (canvas: HTMLCanvasElement) => void,
  /** The box has reached the other end. */
  landed: () => void,
) {
  const land = () => {
    if (!opening) update();
    landed();
  };
  const current = flights.get(sheet);
  if (current) {
    current.land = land;
    for (const animation of current.animations) animation.reverse();
    return;
  }
  if (opening) update();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (opening) content.animate({ opacity: [0, 1] }, 200);
    return land();
  }

  const width = sheet.clientWidth;
  const depth = sheet.clientHeight; // the page lies along it
  const height = width / 2; // the cover is twice as wide as high
  const lifted = Math.min(0.62, (depth * 0.9) / width);

  const face = (tag: "canvas" | "div", w: number, h: number, name: string) => {
    const element = document.createElement(tag);
    element.className = `${styles.face} ${name}`;
    element.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px`;
    sheet.append(element);
    return element;
  };
  const cover = face("canvas", width, height, "") as HTMLCanvasElement;
  cover.height = Math.min(1024, Math.round((width * lifted * devicePixelRatio) / 2));
  cover.width = cover.height * 2;
  paint(cover);
  const left = face("div", depth, height, styles.side);
  const right = face("div", depth, height, styles.side);

  // where the middle of the box is, how it is turned and how large it is
  const place = (
    camera: number, eye: number, x: number, y: number, z: number,
    tilt: number, turn: number, roll: number, scale: number,
  ) =>
    `translate(0px, ${eye}px) perspective(${camera}px) translate(0px, ${-eye}px) ` +
    `translate3d(${x}px, ${y}px, ${z}px) rotateX(${tilt}deg) rotateY(${turn}deg) ` +
    `rotateZ(${roll}deg) scale3d(${scale}, ${scale}, ${scale})`;

  const far = depth * 2;
  const small = from.width / width;
  const behind = (depth / 2) * small; // from the front of the box to its middle
  const tilt = (from.tilt * Math.PI) / 180;
  const side = from.x > 0 ? 1 : -1;
  // halfway it shows its front in the middle of the screen, leaning a little
  const [lean, turned] = [16, side * -22].map((degrees) => (degrees * Math.PI) / 180);
  const back = (depth / 2) * lifted;
  const path = [
    place(
      from.camera, from.eye, from.x, from.y + Math.sin(tilt) * behind, from.z - Math.cos(tilt) * behind,
      from.tilt, 0, 0, small,
    ),
    place(
      far, 0,
      -Math.sin(turned) * back,
      Math.cos(turned) * Math.sin(lean) * back - depth * 0.06,
      -Math.cos(turned) * Math.cos(lean) * back,
      16, side * -22, side * 3, lifted,
    ),
    place(far, 0, 0, 0, -height / 2, 90, 0, 0, 1),
  ];
  const timing: KeyframeAnimationOptions = {
    duration: opening ? OPEN_MS : CLOSE_MS,
    direction: opening ? "normal" : "reverse",
    fill: "both",
  };
  const move = (element: Element, onBox: string) =>
    element.animate(
      [
        { transform: `${path[0]} ${onBox}`, easing: "cubic-bezier(0.4, 0, 0.35, 1)" },
        { transform: `${path[1]} ${onBox}`, offset: 0.44, easing: "cubic-bezier(0.5, 0, 0.1, 1)" },
        { transform: `${path[2]} ${onBox}` },
      ],
      timing,
    );

  sheet.dataset.flying = "";
  const animations = [
    move(cover, `translateZ(${depth / 2}px)`),
    move(content, `rotateX(-90deg) translateZ(${height / 2}px)`),
    move(left, `rotateY(-90deg) translateZ(${width / 2}px)`),
    move(right, `rotateY(90deg) translateZ(${width / 2}px)`),
    sheet.animate({ opacity: [0, 1, 1] }, { ...timing, pseudoElement: "::backdrop" }),
  ];
  const close = sheet.querySelector("button");
  if (close) animations.push(close.animate({ opacity: [0, 0, 0, 1] }, timing));
  // a finger may have pulled the page away from its place before letting go
  if (sheet.style.transform) {
    sheet.animate({ transform: [sheet.style.transform, "none"] }, { duration: 300, easing: "ease-out" });
    sheet.removeAttribute("style");
  }

  const flight: Flight = { animations, land };
  flights.set(sheet, flight);
  Promise.all(animations.map((animation) => animation.finished)).then(
    () => {
      flights.delete(sheet);
      flight.land();
      for (const animation of animations) animation.cancel();
      for (const element of [cover, left, right]) element.remove();
      delete sheet.dataset.flying;
    },
    () => {}, // taken off the page
  );
}
