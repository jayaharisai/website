import styles from "./DesignPanel.module.css";
import type { DesignPanelProps } from "./DesignPanel.types";

/** A project's design at a glance: colours, typeface and the ideas behind it. */
export function DesignPanel({ colors, font, notes }: DesignPanelProps) {
  return (
    <div className={styles.panel}>
      <ul className={styles.colors}>
        {colors.map((color) => (
          <li key={color.value}>
            <span className={styles.swatch} style={{ background: color.value }} />
            <span className={styles.name}>{color.name}</span>
            <span className={styles.value}>{color.value}</span>
          </li>
        ))}
      </ul>
      <div className={styles.type} style={{ fontFamily: font.family }}>
        <span className={styles.sample}>{font.sample}</span>
        <span className={styles.value}>{font.name}</span>
      </div>
      <ul className={styles.notes}>
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  );
}
