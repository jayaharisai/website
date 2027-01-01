import { THEME_EVENT } from "./theme";

type ScrollView = {
  /** Reads sizes; called at the start and on resize. */
  measure: () => void;
  /** Where the scroll position says the view should be. */
  progress: () => number;
  render: (at: number, time: number) => void;
  /** How quickly the picture catches up with the scroll position, in ms. */
  ease?: number;
  /** While true, it keeps drawing when the scroll is still, for movement of its own. */
  alive?: () => boolean;
};

/** Draws a view as the page scrolls, easing towards each new position. Returns a cleanup. */
export function followScroll({ measure, progress, render, ease = 70, alive }: ScrollView) {
  let frame = 0;
  let shown = 0;
  let last = 0;
  let width = 0;
  let settling = 0;

  const tick = (time: number) => {
    const target = progress();
    // same speed on 60 and 120 Hz screens
    shown += (target - shown) * (1 - Math.exp(-Math.min(time - last, 50) / ease));
    last = time;
    const settled = Math.abs(target - shown) < 0.001;
    if (settled) shown = target;
    render(shown, time);
    frame = settled && !alive?.() ? 0 : requestAnimationFrame(tick);
  };
  // runs only while something is moving
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const redraw = () => render(shown, performance.now());
  const resize = () => {
    window.clearTimeout(settling);
    measure();
    if (window.innerWidth !== width) shown = progress();
    width = window.innerWidth;
    redraw();
    wake();
  };
  // a phone's address bar changes only the height, in the middle of the first swipe:
  // measuring the page then would make it stutter, so wait until it is over
  const resized = () => {
    if (window.innerWidth !== width) return resize();
    window.clearTimeout(settling);
    settling = window.setTimeout(resize, 250);
  };

  resize();
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", resized);
  window.addEventListener(THEME_EVENT, redraw);
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(settling);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", resized);
    window.removeEventListener(THEME_EVENT, redraw);
  };
}
