"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaArrowUp } from "react-icons/fa6";
import { Badge } from "@/components/Badge";
import { CornerButton } from "@/components/CornerButton";
import { DetailSheet, type SheetAnimation } from "@/components/DetailSheet";
import { Marquee } from "@/components/Marquee";
import { PostArticle } from "@/components/PostArticle";
import { SpringSection } from "@/components/SpringSection";
import { drawCover } from "@/lib/postArt";
import { fly, poseOf } from "./PostGlobe.flight";
import styles from "./PostGlobe.module.css";
import type { PostGlobeProps, Spot } from "./PostGlobe.types";
import { leave, runGlobe, SCREENS } from "./PostGlobe.utils";

/**
 * Blog posts as tiles on a turning world. It drifts by itself, scrolling moves it on without
 * end, and it can be dragged or swiped in any direction like a canvas. A click takes the tiles
 * off the world and turns them into the whole post. Meant as the last section of a page.
 */
export function PostGlobe({ label, title, status, author, posts }: PostGlobeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const acrossRef = useRef<HTMLSpanElement>(null);
  const alongRef = useRef<HTMLSpanElement>(null);
  const globeRef = useRef<ReturnType<typeof runGlobe>>(null);
  // what the open post came from: its tiles, or its title in the ticker
  const originRef = useRef<{ post: number; spot: Spot | null; element: Element }>(null);
  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState<number>(); // stays while the post closes

  useEffect(() => {
    const globe = runGlobe(canvasRef.current!, trackRef.current!, posts, (across, along) => {
      acrossRef.current!.textContent = across.toFixed(6);
      alongRef.current!.textContent = along.toFixed(6);
    });
    globeRef.current = globe;
    return globe.stop;
  }, [posts]);

  const read = (post: number, spot: Spot | null, element: Element) => {
    originRef.current = { post, spot, element };
    setReading(post);
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);

  const animate = useCallback<SheetAnimation>(
    (change) => {
      const globe = globeRef.current!;
      const canvas = canvasRef.current!;
      const { post, spot, element } = originRef.current!;
      canvas.hidden = false;
      if (spot) globe.lift(spot);
      fly(
        change,
        spot ? globe.pose(spot) : poseOf(element),
        (cover) => drawCover(cover, posts[post], post, getComputedStyle(document.body).fontFamily),
        () => {
          // nobody sees the world behind a whole page, so it need not be drawn
          canvas.hidden = change.opening;
          if (!change.opening) globe.lift(null);
        },
      );
    },
    [posts],
  );

  return (
    <SpringSection ref={trackRef} screens={SCREENS}>
      <section className={styles.stage} aria-label={label}>
        <canvas
          ref={canvasRef}
          className={styles.world}
          aria-hidden
          onClick={(event) => {
            const spot = globeRef.current!.clicked(event);
            if (spot) read(spot.post, spot, event.currentTarget);
          }}
        />
        <span ref={alongRef} className={styles.position} aria-hidden />
        <span ref={acrossRef} className={styles.position} aria-hidden />
        <header className={styles.heading}>
          <Badge variant="label">{label}</Badge>
          <h2 className={styles.title}>{title}</h2>
        </header>
        <Marquee className={styles.ticker} seconds={40}>
          {(copy) =>
            posts.map((post, index) => (
              <li key={post.title}>
                <button
                  type="button"
                  className={styles.item}
                  aria-haspopup="dialog"
                  tabIndex={copy ? -1 : undefined}
                  onClick={(event) =>
                    read(index, globeRef.current!.nearest(index), event.currentTarget)
                  }
                >
                  <span className={styles.status}>{status}</span> {post.title}
                </button>
              </li>
            ))
          }
        </Marquee>
        <CornerButton
          side="left"
          aria-label="Back to the previous section"
          onClick={() => leave(trackRef.current!)}
        >
          <FaArrowUp aria-hidden />
        </CornerButton>
      </section>
      <DetailSheet
        variant="page"
        open={open}
        onClose={close}
        animate={animate}
        label={reading === undefined ? label : posts[reading].title}
      >
        {reading !== undefined && (
          <PostArticle post={posts[reading]} index={reading} author={author} />
        )}
      </DetailSheet>
    </SpringSection>
  );
}
