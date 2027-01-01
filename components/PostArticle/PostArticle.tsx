import { useEffect, useRef, type CSSProperties } from "react";
import { drawArt, postColors } from "@/lib/postArt";
import { readingMinutes } from "@/lib/posts";
import styles from "./PostArticle.module.css";
import type { PostArticleProps } from "./PostArticle.types";

/** A whole blog post, meant to fill a page that scrolls. */
export function PostArticle({ post, index, author }: PostArticleProps) {
  const artRef = useRef<HTMLCanvasElement>(null);
  const [page, ink, accent] = postColors(index);

  useEffect(() => drawArt(artRef.current!, post.art, ink, accent), [post.art, ink, accent]);

  return (
    <article
      className={styles.article}
      style={{ "--page": page, "--ink": ink, "--highlight": accent } as CSSProperties}
    >
      <div className={styles.progress} aria-hidden />
      <header className={styles.hero}>
        <div className={styles.words}>
          <p className={styles.topic}>{post.topic}</p>
          <h2 className={styles.title}>{post.title}</h2>
          <p className={styles.intro}>{post.intro}</p>
          <p className={styles.meta}>
            {author} · {readingMinutes(post)} min read
          </p>
        </div>
        <canvas ref={artRef} className={styles.art} width={960} height={960} aria-hidden />
      </header>
      <div className={styles.body}>
        {post.sections.map(({ heading, text, points, code }) => (
          <section key={heading} className={styles.section}>
            <h3 className={styles.heading}>{heading}</h3>
            {text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {points && (
              <ul className={styles.points}>
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
            {code && (
              <pre className={styles.code} tabIndex={0}>
                <code>{code}</code>
              </pre>
            )}
          </section>
        ))}
      </div>
    </article>
  );
}
