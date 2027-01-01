export type Finish = "matte" | "satin";

export type SilkBackdropProps = {
  finish?: Finish;
  /** Stays behind the whole screen, for the element that comes right after it. */
  fixed?: boolean;
};
