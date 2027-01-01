import { Badge } from "@/components/Badge";
import { SocialLinks } from "@/components/SocialLinks";
import styles from "./AboutSection.module.css";
import type { AboutSectionProps } from "./AboutSection.types";

/** A calm, full screen introduction, framed by ruled margins. */
export function AboutSection({ label, text, highlights, linksLabel, links }: AboutSectionProps) {
  return (
    <section className={styles.about} aria-label={label}>
      <div className={styles.panel}>
        <Badge variant="label">{label}</Badge>
        <h2 className={styles.text}>{text}</h2>
        {highlights && (
          <ul className={styles.highlights}>
            {highlights.map((item) => (
              <li key={item.label}>
                <span className={styles.value}>{item.value}</span>
                <span className={styles.caption}>{item.label}</span>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.social}>
          <span className={styles.linksLabel}>{linksLabel}</span>
          <SocialLinks links={links} variant="plain" />
        </div>
      </div>
    </section>
  );
}
