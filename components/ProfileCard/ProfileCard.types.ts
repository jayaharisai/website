import type { AvatarProps } from "@/components/Avatar";
import type { SocialLink } from "@/components/SocialLinks";
import type { StoryProps } from "@/components/Story";

export type ProfileCardProps = {
  avatarSrc: AvatarProps["src"];
  name: string;
  role: string;
  story: StoryProps;
  badge?: string;
  connectHref: string;
  messageHref: string;
  links: SocialLink[];
};
