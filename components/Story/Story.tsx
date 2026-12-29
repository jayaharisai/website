import styles from "./Story.module.css";
import type { StoryProps } from "./Story.types";

export function Story({ question, answer }: StoryProps) {
  return (
    <section className={styles.story}>
      <h2 className={styles.question}>{question}</h2>
      <p className={styles.answer}>{answer}</p>
    </section>
  );
}
