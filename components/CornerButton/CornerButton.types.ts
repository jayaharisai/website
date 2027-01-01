import type { ComponentProps } from "react";

export type CornerButtonProps = Omit<ComponentProps<"button">, "type" | "className"> & {
  side?: "left" | "right";
  /** Stays on the screen; otherwise it sits in the corner of its parent. */
  fixed?: boolean;
  "aria-label": string;
};
