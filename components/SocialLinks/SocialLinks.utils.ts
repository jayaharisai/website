import { FaGithub, FaLinkedinIn, FaWhatsapp } from "react-icons/fa6";
import type { IconType } from "react-icons";
import type { SocialNetwork } from "./SocialLinks.types";

export const socialNetworks: Record<SocialNetwork, { label: string; Icon: IconType }> = {
  linkedin: { label: "LinkedIn", Icon: FaLinkedinIn },
  github: { label: "GitHub", Icon: FaGithub },
  whatsapp: { label: "WhatsApp", Icon: FaWhatsapp },
};
