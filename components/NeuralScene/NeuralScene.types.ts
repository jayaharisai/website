export type NeuralSceneProps = {
  label: string;
  title: string;
  /** The network ends in one branch per group, which splits into its skills. */
  groups: SkillGroup[];
};

export type SkillGroup = { name: string; skills: string[] };

export type Vec = [number, number, number];

/** `groove` is 1 in a fold and 0 between folds. */
export type Dot = { at: Vec; normal: Vec; groove: number };

/** A fold line on the surface of the brain. */
export type Fold = { points: Vec[]; normals: Vec[] };

/** Where things are on screen for one frame. */
export type View = {
  width: number;
  height: number;
  /** Screen position of the brain's middle, and px per brain unit. */
  center: [number, number];
  unit: number;
  yaw: number;
};
