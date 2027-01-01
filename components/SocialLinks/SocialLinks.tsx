"use client";

import { pressHandlers } from "@/lib/press";
import styles from "./SocialLinks.module.css";
import type { SocialLinksProps } from "./SocialLinks.types";
import { socialNetworks } from "./SocialLinks.utils";

export function SocialLinks({ links, variant = "circle" }: SocialLinksProps) {
  return (
    <ul className={`${styles.list} ${styles[variant]}`}>
      {links.map(({ network, href }) => {
        const { label, Icon } = socialNetworks[network];
        return (
          <li key={network}>
            <a
              className={styles.link}
              href={href}
              aria-label={label}
              target="_blank"
              rel="noreferrer"
              {...pressHandlers}
            >
              <Icon aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
