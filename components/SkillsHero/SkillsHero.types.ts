export type SkillsHeroProps = {
  label: string;
  /** Words wrapped in <em> are set in the italic display face. */
  title: React.ReactNode;
  text: string;
  action: { label: string; href: string };
  skills: string[];
};
