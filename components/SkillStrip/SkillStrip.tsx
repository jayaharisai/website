import { Marquee } from "@/components/Marquee";
import styles from "./SkillStrip.module.css";
import type { SkillStripProps } from "./SkillStrip.types";
import { ICONS } from "./SkillStrip.utils";

/** Skills drifting past like a row of logos. */
export function SkillStrip({ skills, className }: SkillStripProps) {
  return (
    <Marquee className={className}>
      {skills.map((skill) => {
        const Icon = ICONS[skill];
        return (
          <li key={skill} className={styles.skill}>
            {Icon && <Icon aria-hidden />}
            {skill}
          </li>
        );
      })}
    </Marquee>
  );
}
