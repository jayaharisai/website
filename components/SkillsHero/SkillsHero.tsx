import { FaArrowRight } from "react-icons/fa6";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Figure } from "@/components/Figure";
import { SilkBackdrop } from "@/components/SilkBackdrop";
import { SkillStrip } from "@/components/SkillStrip";
import styles from "./SkillsHero.module.css";
import type { SkillsHeroProps } from "./SkillsHero.types";

/** A figure offering his hand, the headline beside him and the skills along the foot. */
export function SkillsHero({ label, title, text, action, skills }: SkillsHeroProps) {
  return (
    <section className={styles.section} aria-label={label}>
      <SilkBackdrop />
      <Figure className={styles.figure} />
      <div className={styles.copy}>
        <Badge variant="label">{label}</Badge>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.text}>{text}</p>
        <Button href={action.href} target="_blank" rel="noreferrer" className={styles.action}>
          {action.label} <FaArrowRight aria-hidden />
        </Button>
      </div>
      <SkillStrip skills={skills} className={styles.strip} />
    </section>
  );
}
