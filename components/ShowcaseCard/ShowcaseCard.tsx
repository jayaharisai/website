"use client";

import { useCallback, useRef, useState } from "react";
import { FaArrowRight } from "react-icons/fa6";
import { AuthorCard } from "@/components/AuthorCard";
import { Button } from "@/components/Button";
import { CardCover } from "@/components/CardCover";
import { DesignPanel } from "@/components/DesignPanel";
import { DetailSheet } from "@/components/DetailSheet";
import { LivePreview } from "@/components/LivePreview";
import styles from "./ShowcaseCard.module.css";
import type { ShowcaseCardProps } from "./ShowcaseCard.types";

export function ShowcaseCard({
  number,
  tag,
  title,
  text,
  details,
  site,
  design,
  author,
}: ShowcaseCardProps) {
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const close = useCallback(() => setOpen(false), []);

  const cover = (className: string) =>
    site ? (
      <LivePreview {...site} title={title} tag={tag} className={className} />
    ) : (
      <CardCover number={number} tag={tag} className={className} />
    );

  return (
    <article ref={cardRef} className={styles.card}>
      {cover(styles.cover)}
      <div className={styles.body}>
        <h2 className={styles.title} data-morph="title">
          {title}
        </h2>
        <p className={styles.text}>{text}</p>
        <Button onClick={() => setOpen(true)} aria-haspopup="dialog">
          View <FaArrowRight aria-hidden />
        </Button>
      </div>

      <DetailSheet open={open} onClose={close} originRef={cardRef} label={title}>
        {cover(styles.banner)}
        <div className={styles.details}>
          <h2 className={styles.title} data-morph="title">
          {title}
        </h2>
          <p className={styles.text}>{text}</p>
          {details.map((section) => (
            <section key={section.heading}>
              <h3 className={styles.heading}>{section.heading}</h3>
              <p className={styles.text}>{section.text}</p>
            </section>
          ))}
          {design && (
            <section>
              <h3 className={styles.heading}>Design</h3>
              <DesignPanel {...design} />
            </section>
          )}
          {author && (
            <section>
              <h3 className={styles.heading}>Author and website</h3>
              <AuthorCard {...author} />
            </section>
          )}
        </div>
      </DetailSheet>
    </article>
  );
}
