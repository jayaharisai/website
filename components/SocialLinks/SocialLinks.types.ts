export type SocialNetwork = "linkedin" | "github" | "whatsapp";

export type SocialLink = {
  network: SocialNetwork;
  href: string;
};

export type SocialLinksProps = {
  links: SocialLink[];
};
