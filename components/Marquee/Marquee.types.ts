import type { ReactNode } from "react";

export type MarqueeProps = {
  /** List items. */
  /** A function is told which of the two copies it fills; the second is only for the eye. */
  children: ReactNode | ((copy: boolean) => ReactNode);
  /** How long one round takes. */
  seconds?: number;
  className?: string;
};
