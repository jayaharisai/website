import styles from "./CornerButton.module.css";
import type { CornerButtonProps } from "./CornerButton.types";

/** A round icon button in a bottom corner. */
export function CornerButton({ side = "right", fixed = false, ...rest }: CornerButtonProps) {
  const classes = [styles.corner, styles[side], fixed && styles.fixed].filter(Boolean).join(" ");
  return <button type="button" className={classes} {...rest} />;
}
