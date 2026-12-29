/**
 * App-like press feedback. A quick tap is too short for CSS `:active` to be seen,
 * so `data-pressed` is held for a minimum time.
 */
const MIN_PRESS_MS = 140;

function press(event: React.PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--press-x", `${event.clientX - box.left}px`);
  el.style.setProperty("--press-y", `${event.clientY - box.top}px`);
  el.dataset.pressed = "true";
  el.dataset.pressedAt = String(Date.now());
}

function release(event: React.PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const held = Date.now() - Number(el.dataset.pressedAt);
  window.setTimeout(() => delete el.dataset.pressed, Math.max(0, MIN_PRESS_MS - held));
}

export const pressHandlers = {
  onPointerDown: press,
  onPointerUp: release,
  onPointerLeave: release,
  onPointerCancel: release,
};
