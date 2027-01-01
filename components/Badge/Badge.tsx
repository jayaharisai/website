import styles from "./Badge.module.css";
import type { BadgeProps } from "./Badge.types";

export function Badge({ children, variant = "pill" }: BadgeProps) {
  return <span className={styles[variant]}>{children}</span>;
}
