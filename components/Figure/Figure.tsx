import styles from "./Figure.module.css";
import day from "./Figure.day.webp";
import night from "./Figure.night.webp";
import type { FigureProps } from "./Figure.types";
import { FigureLayer } from "./FigureLayer";

/**
 * A man holding out an open hand, with dots of light flowing over him. The pictures are
 * see-through around him, one lit for the light theme and one for the dark.
 */
export function Figure({ className }: FigureProps) {
  return (
    <div className={[styles.figure, className].filter(Boolean).join(" ")} aria-hidden>
      <div className={styles.body}>
        <FigureLayer picture={day} className={styles.day} />
        <FigureLayer picture={night} className={styles.night} />
      </div>
    </div>
  );
}
