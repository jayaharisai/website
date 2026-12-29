import styles from "./Badge.module.css";
import type { BadgeProps } from "./Badge.types";

export function Badge({ children }: BadgeProps) {
  return <span className={styles.badge}>{children}</span>;
}
