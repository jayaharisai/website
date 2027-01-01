import type { AuthorCardProps } from "@/components/AuthorCard";
import type { DesignPanelProps } from "@/components/DesignPanel";
import type { LivePreviewProps } from "@/components/LivePreview";

export type ShowcaseSection = {
  heading: string;
  text: string;
};

export type ShowcaseCardProps = {
  number: string;
  tag: string;
  title: string;
  text: string;
  /** Shown when the card is opened. */
  details: ShowcaseSection[];
  /** Shows the real website as the cover instead of the numbered placeholder. */
  site?: Pick<LivePreviewProps, "url" | "pageWidth" | "fromTop" | "poster">;
  design?: DesignPanelProps;
  author?: AuthorCardProps;
};
