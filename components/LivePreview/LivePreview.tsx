"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/Badge";
import styles from "./LivePreview.module.css";
import type { LivePreviewProps } from "./LivePreview.types";

// room below the visible part, so anything the site pins to its bottom edge stays out of view
const HIDDEN_FOOT = 450;
// inside a sheet, wait for the card to finish opening so the animation stays smooth
const AFTER_OPENING_MS = 550;

/**
 * A window onto a live website: the real page, scaled down and cropped. Not interactive.
 * On touch screens a card shows only the picture of it, because drawing a whole second website
 * in the middle of a swipe makes a phone stutter; the opened sheet has the live one.
 */
export function LivePreview({ url, title, tag, pageWidth, fromTop, poster, className }: LivePreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [box, setBox] = useState({ scale: 0, height: 0 });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const host = ref.current!;
    const resized = new ResizeObserver(() => {
      const scale = host.clientWidth / pageWidth;
      setBox({ scale, height: scale ? fromTop + host.clientHeight / scale + HIDDEN_FOOT : 0 });
      // no size means it sits in a closed sheet: drop the site until it is opened again
      if (!scale) {
        setReady(false);
        setLoaded(false);
      }
    });
    resized.observe(host);
    return () => resized.disconnect();
  }, [pageWidth, fromTop]);

  // starts as soon as this page has loaded, scrolling or not, so it is there before its card
  const hasSize = box.scale > 0;
  useEffect(() => {
    if (!hasSize || ready) return;
    const inSheet = ref.current!.closest("dialog");
    if (!inSheet && window.matchMedia("(pointer: coarse)").matches) return;

    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setReady(true), inSheet ? AFTER_OPENING_MS : 0);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, [hasSize, ready]);

  return (
    <div ref={ref} className={[styles.preview, className].filter(Boolean).join(" ")} data-morph="cover">
      <Image
        src={poster}
        alt={`Preview of ${title}`}
        className={styles.poster}
        loading="eager"
        draggable={false}
      />
      {ready && hasSize && (
        <iframe
          className={styles.frame}
          src={url}
          title={`Live view of ${title}`}
          tabIndex={-1}
          sandbox="allow-scripts allow-same-origin"
          scrolling="no"
          data-loaded={loaded}
          onLoad={() => setLoaded(true)}
          style={{
            width: pageWidth,
            height: box.height,
            transform: `scale(${box.scale}) translateY(${-fromTop}px)`,
          }}
        />
      )}
      <div className={styles.tag}>
        <Badge>{tag}</Badge>
      </div>
    </div>
  );
}
