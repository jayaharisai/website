"use client";

import styles from "./TiltCard.module.css";
import type { TiltCardProps } from "./TiltCard.types";

const MAX_TILT_DEG = 5;

export function TiltCard({ children }: TiltCardProps) {
  function follow(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") return;
    // keep the card still while a button or link is being tapped
    if ((event.target as Element).closest("a, button")) return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    el.style.setProperty("--x", `${x * 100}%`);
    el.style.setProperty("--y", `${y * 100}%`);
    el.style.setProperty("--rx", `${(0.5 - y) * MAX_TILT_DEG}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * MAX_TILT_DEG}deg`);
    el.dataset.active = "true";
  }

  function reset(event: React.PointerEvent<HTMLDivElement>) {
    const el = event.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    delete el.dataset.active;
  }

  return (
    <div
      className={styles.tilt}
      onPointerDown={follow}
      onPointerMove={follow}
      onPointerUp={reset}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
    </div>
  );
}
