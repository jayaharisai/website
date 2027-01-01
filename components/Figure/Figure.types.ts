import type { StaticImageData } from "next/image";

export type FigureProps = {
  className?: string;
};

export type FigureLayerProps = { picture: StaticImageData; className: string };
