"use client";

import { useEffect, useRef } from "react";
import { isDark, THEME_EVENT } from "@/lib/theme";
import styles from "./WaveField.module.css";
import type { Point, Size, WaveMessage } from "./WaveField.types";

// soft shapes: more pixels than this would be wasted work, on 4K screens above all
const MAX_PIXELS = 2_500_000;

/**
 * Full-screen background: soft ribbons that drift and part around the pointer.
 * It rests while the element after it, which it sits behind, is off screen.
 */
export function WaveField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // without OffscreenCanvas (very old browsers) the page simply stays white
    if (!("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return;

    const host = ref.current!;
    // created here because a canvas can only be handed to a worker once
    const canvas = host.appendChild(document.createElement("canvas"));
    const worker = new Worker(new URL("./WaveField.worker.ts", import.meta.url));
    const send = (message: WaveMessage, transfer: Transferable[] = []) =>
      worker.postMessage(message, transfer);
    const size = (): Size => ({
      width: host.clientWidth,
      height: host.clientHeight,
      scale: Math.min(1, Math.sqrt(MAX_PIXELS / (host.clientWidth * host.clientHeight || 1))),
    });

    worker.onmessage = () => (host.dataset.ready = "true");
    const offscreen = canvas.transferControlToOffscreen();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    send({ type: "start", canvas: offscreen, still, ...size() }, [offscreen]);

    const theme = () => send({ type: "theme", dark: isDark() });
    theme();
    const resize = () => send({ type: "resize", ...size() });
    const point = (next: Point | null) => send({ type: "pointer", point: next });
    const move = (event: PointerEvent) => point({ x: event.clientX, y: event.clientY });
    const leave = () => point(null);
    // a lifted finger is gone; a mouse stays where it is
    const up = (event: PointerEvent) => event.pointerType !== "mouse" && leave();

    const covered = new IntersectionObserver(([entry]) =>
      send({ type: "pause", paused: !entry.isIntersecting }),
    );
    if (host.nextElementSibling) covered.observe(host.nextElementSibling);

    const listening = new AbortController();
    const options = { signal: listening.signal, passive: true };
    window.addEventListener("resize", resize, options);
    window.addEventListener(THEME_EVENT, theme, options);
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", move, options);
    window.addEventListener("pointerup", up, options);
    window.addEventListener("pointercancel", leave, options);
    document.documentElement.addEventListener("pointerleave", leave, options);

    return () => {
      listening.abort();
      covered.disconnect();
      worker.terminate();
      canvas.remove();
      delete host.dataset.ready;
    };
  }, []);

  return <div ref={ref} className={styles.field} aria-hidden />;
}
