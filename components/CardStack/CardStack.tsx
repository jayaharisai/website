"use client";

import { Children, useEffect, useRef } from "react";
import { followScroll } from "@/lib/followScroll";
import styles from "./CardStack.module.css";
import type { CardStackProps } from "./CardStack.types";
import { createStack } from "./CardStack.utils";

export function CardStack({ children, next }: CardStackProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLOListElement>(null);
  // flattens lists, so every card gets its own place in the stack
  const cards = Children.toArray(children);

  useEffect(() => {
    // with reduced motion the stylesheet shows a plain list instead
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    return followScroll(createStack(sectionRef.current!, stageRef.current!));
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        className={styles.section}
        // one extra screen of scrolling keeps the last card pinned while it gets covered
        style={{ "--screens": cards.length + (next ? 1 : 0) } as React.CSSProperties}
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
      {next && <div className={styles.next}>{next}</div>}
    </>
  );
}
