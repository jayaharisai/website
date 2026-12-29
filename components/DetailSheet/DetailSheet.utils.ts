/**
 * Morphs a card into the sheet (or back) with a view transition: the browser animates the box,
 * the cover and the title from their old place to their new one on the GPU.
 */
export function morph(from: HTMLElement, to: HTMLElement, update: () => void) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // older browsers simply switch views, with the CSS fade on the sheet
  if (still || !document.startViewTransition) return update();

  // the same names before and after tell the browser which elements belong together
  const name = (root: HTMLElement, on: boolean) => {
    const parts = [
      [root, "sheet"],
      [root.querySelector<HTMLElement>("[data-morph=cover]"), "sheet-cover"],
      [root.querySelector<HTMLElement>("[data-morph=title]"), "sheet-title"],
    ] as const;
    for (const [element, id] of parts) {
      if (element) element.style.viewTransitionName = on ? id : "";
    }
  };

  name(from, true);
  const transition = document.startViewTransition(() => {
    name(from, false);
    update();
    name(to, true);
  });
  transition.finished.finally(() => name(to, false));
}

const SLOP_PX = 8; // movement before deciding what the finger is doing
const CLOSE_AFTER_PX = 120;
const CLOSE_SPEED = 0.5; // px per ms: a quick flick closes even if it is short

/**
 * Photo-viewer gesture: pull down from the top and the sheet follows the finger, shrinking.
 * Let go far or fast enough and it closes; otherwise it springs back.
 */
export function swipeToClose(sheet: HTMLElement, scroller: HTMLElement, close: () => void) {
  let start: { x: number; y: number } | null = null;
  let pulling = false;
  let pulled = 0;
  let last = { y: 0, time: 0 };
  let speed = 0;

  function begin(event: TouchEvent) {
    const [touch] = event.touches;
    // only a single finger, and only when the content is already at its top
    start =
      event.touches.length === 1 && scroller.scrollTop <= 0
        ? { x: touch.clientX, y: touch.clientY }
        : null;
    pulling = false;
    pulled = speed = 0;
    last = { y: touch.clientY, time: event.timeStamp };
    sheet.style.transition = "";
  }

  function move(event: TouchEvent) {
    if (!start || event.touches.length !== 1) return;
    const [touch] = event.touches;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (!pulling) {
      // a finger wobbles when it lands, so wait for a clear direction. Meanwhile, keep the
      // browser from starting its own bounce, which would fight the drag.
      if (Math.hypot(dx, dy) < SLOP_PX) {
        if (dy >= 0) event.preventDefault();
        return;
      }
      // sideways or upwards is ordinary scrolling
      if (dy <= 0 || dy < Math.abs(dx)) {
        start = null;
        return;
      }
      pulling = true;
      // keeps the sheet and its live preview on their own layer, so they do not shimmer
      sheet.style.willChange = "transform";
    }
    // stops the browser from scrolling or bouncing instead
    event.preventDefault();

    speed = (touch.clientY - last.y) / Math.max(event.timeStamp - last.time, 1);
    last = { y: touch.clientY, time: event.timeStamp };
    pulled = Math.max(dy - SLOP_PX, 0);
    const scale = 1 - Math.min(pulled / 1400, 0.2);
    sheet.style.transform = `translate3d(${dx * 0.6}px, ${pulled * 0.7}px, 0) scale(${scale})`;
    sheet.style.borderRadius = "32px";
    // the backdrop clears as the sheet is pulled away
    sheet.style.setProperty("--pull", String(Math.min(pulled / 450, 0.8)));
  }

  function end() {
    if (!pulling) return;
    pulling = false;
    start = null;
    if (pulled > CLOSE_AFTER_PX || speed > CLOSE_SPEED) return close();
    sheet.style.transition = "transform 0.35s cubic-bezier(0.32, 0.72, 0, 1), border-radius 0.35s";
    sheet.style.transform = sheet.style.borderRadius = "";
    sheet.style.removeProperty("--pull");
  }

  sheet.addEventListener("touchstart", begin, { passive: true });
  sheet.addEventListener("touchmove", move, { passive: false });
  sheet.addEventListener("touchend", end);
  sheet.addEventListener("touchcancel", end);
  return () => {
    sheet.removeEventListener("touchstart", begin);
    sheet.removeEventListener("touchmove", move);
    sheet.removeEventListener("touchend", end);
    sheet.removeEventListener("touchcancel", end);
  };
}
