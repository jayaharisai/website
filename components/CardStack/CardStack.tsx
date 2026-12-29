"use client";

import { Children, useEffect, useRef } from "react";
import styles from "./CardStack.module.css";
import type { CardStackProps } from "./CardStack.types";
import { createStack } from "./CardStack.utils";

// how quickly the cards catch up with the scroll position, in ms
const EASE_MS = 70;

export function CardStack({ children }: CardStackProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLOListElement>(null);
  // flattens lists, so every card gets its own place in the stack
  const cards = Children.toArray(children);

  useEffect(() => {
    // with reduced motion the stylesheet shows a plain list instead
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stack = createStack(sectionRef.current!, stageRef.current!);
    let frame = 0;
    let shown = 0;
    let last = 0;

    const tick = (time: number) => {
      const target = stack.progress();
      // eases towards the target, at the same speed on 60 and 120 Hz screens
      shown += (target - shown) * (1 - Math.exp(-Math.min(time - last, 50) / EASE_MS));
      last = time;
      const settled = Math.abs(target - shown) < 0.001;
      if (settled) shown = target;
      stack.render(shown);
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    // runs only while something is moving
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      stack.measure();
      shown = stack.progress();
      stack.render(shown);
    };

    resize();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      style={{ "--cards": cards.length } as React.CSSProperties}
    >
      <ol ref={stageRef} className={styles.stage}>
        {cards.map((card, index) => (
          <li key={index} className={styles.slot}>
            {card}
          </li>
        ))}
      </ol>
      {/* invisible resting points, one per card, so a swipe settles on a whole card */}
      {cards.map((_, index) => (
        <span
          key={index}
          className={styles.stop}
          style={{ top: `${index * 100}lvh` }}
          aria-hidden
        />
      ))}
    </section>
  );
}
