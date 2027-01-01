import type { StaticImageData } from "next/image";

export type LivePreviewProps = {
  url: string;
  title: string;
  tag: string;
  /** Width in px the site is laid out at before being scaled into the box. */
  pageWidth: number;
  /** Where the visible part starts, in the site's own px. */
  fromTop: number;
  /** Picture of the visible part, `pageWidth` wide. Shown until the site has loaded. */
  poster: StaticImageData;
  className?: string;
};
