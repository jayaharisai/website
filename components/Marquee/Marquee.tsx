import styles from "./Marquee.module.css";
import type { MarqueeProps } from "./Marquee.types";

/** A row that drifts past without end. It rests under the pointer. */
export function Marquee({ children, seconds = 45, className }: MarqueeProps) {
  const row = (copy: boolean) => (typeof children === "function" ? children(copy) : children);
  return (
    <div className={[styles.marquee, className].filter(Boolean).join(" ")}>
      {/* a second copy follows the first, so the loop has no seam */}
      <div className={styles.track} style={{ animationDuration: `${seconds}s` }}>
        <ul className={styles.row}>{row(false)}</ul>
        <ul className={styles.row} aria-hidden>
          {row(true)}
        </ul>
      </div>
    </div>
  );
}
