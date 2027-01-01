import type { SocialLink } from "@/components/SocialLinks";

export type AboutSectionProps = {
  label: string;
  text: string;
  /** Short facts shown under the introduction. */
  highlights?: { value: string; label: string }[];
  linksLabel: string;
  links: SocialLink[];
};
