export type Point = { x: number; y: number };

export type Size = { width: number; height: number; scale: number };

/** Messages from the page to the drawing worker. */
export type WaveMessage =
  | ({ type: "start"; canvas: OffscreenCanvas; still: boolean } & Size)
  | ({ type: "resize" } & Size)
  | { type: "pointer"; point: Point | null }
  | { type: "theme"; dark: boolean }
  | { type: "pause"; paused: boolean };
