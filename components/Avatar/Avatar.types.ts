import type { StaticImageData } from "next/image";

export type AvatarProps = {
  src: string | StaticImageData;
  alt: string;
  size?: number;
  className?: string;
};
