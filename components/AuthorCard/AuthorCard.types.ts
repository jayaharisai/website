import type { AvatarProps } from "@/components/Avatar";

export type AuthorCardProps = {
  avatarSrc: AvatarProps["src"];
  name: string;
  role: string;
  website: string;
  source: string;
};
