"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import styles from "./SpringSection.module.css";
import type { SpringSectionProps } from "./SpringSection.types";

/**
 * A section that springs open as it arrives, and is squeezed as the next one pushes it away.
 * It starts when the section comes into view and then runs by itself on the GPU, so it cannot
 * fall behind a finger. The outer box never moves, which keeps scroll snapping exact.
 */
export function SpringSection({ children, screens = 1, ref }: SpringSectionProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => boxRef.current!);

  useEffect(() => {
    const box = boxRef.current!;
    let before = 0;
    const watch = new IntersectionObserver(
      ([{ intersectionRatio, boundingClientRect, rootBounds }]) => {
        const seen = intersectionRatio * screens; // of one screen
        const coming = seen >= before;
        before = seen;
        // the same in both directions: it opens as soon as its edge shows, and folds once it leaves
        if (coming ? seen >= 0.1 : seen >= 0.88) box.dataset.state = "open";
        else if (!coming || !seen) {
          const below = boundingClientRect.top > (rootBounds?.top ?? 0);
          box.dataset.state = below ? "waiting" : "squeezed";
        }
      },
      // close enough together to notice when a finger turns back halfway
      { threshold: [0, 0.1, 0.3, 0.5, 0.7, 0.88, 1].map((part) => part / screens) },
    );
    watch.observe(box);
    return () => watch.disconnect();
  }, [screens]);

  return (
    <div
      ref={boxRef}
      className={styles.spring}
      style={screens > 1 ? { height: `${screens * 100}lvh` } : undefined}
    >
      <div className={styles.sheet}>{children}</div>
    </div>
  );
}
