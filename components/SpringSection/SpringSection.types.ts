import type { ReactNode, Ref } from "react";

export type SpringSectionProps = {
  children: ReactNode;
  /** How many screens of scrolling it lasts; what is inside stays in view meanwhile. */
  screens?: number;
  /** The outer box, which is as tall as all of its screens. */
  ref?: Ref<HTMLDivElement>;
};
