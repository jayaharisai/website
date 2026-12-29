import { Badge } from "@/components/Badge";
import styles from "./CardCover.module.css";
import type { CardCoverProps } from "./CardCover.types";

export function CardCover({ number, tag, className }: CardCoverProps) {
  return (
    <div className={[styles.cover, className].filter(Boolean).join(" ")} data-morph="cover">
      <div className={styles.tag}>
        <Badge>{tag}</Badge>
      </div>
      <span className={styles.number} aria-hidden>
        {number}
      </span>
    </div>
  );
}
