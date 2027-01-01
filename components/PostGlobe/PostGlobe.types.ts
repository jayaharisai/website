import type { ReactNode } from "react";
import type { Post } from "@/lib/posts";

/** One group of tiles on the world. */
export type Spot = { post: number; group: { x: number; y: number } };

/** Where a flat picture is in space, seen from a camera. Everything in px and degrees. */
export type Pose = {
  /** Its middle, from the middle of the screen. */
  x: number;
  y: number;
  z: number;
  tilt: number;
  width: number;
  /** How far away the camera is, and how far below the middle of the screen. */
  camera: number;
  eye: number;
};

export type PostGlobeProps = {
  label: string;
  title: ReactNode;
  /** Small word in front of each title in the ticker, such as "Read". */
  status: string;
  author: string;
  posts: Post[];
};
