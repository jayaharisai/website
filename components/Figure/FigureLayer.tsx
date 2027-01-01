"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./Figure.module.css";
import type { FigureLayerProps } from "./Figure.types";
import { runDots } from "./Figure.utils";

/** One picture of the man with its own dots. They rest while the other theme is shown. */
export function FigureLayer({ picture, className }: FigureLayerProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = imageRef.current!;
    let stop: (() => void) | undefined;
    const start = () => (stop = runDots(canvasRef.current!, image));

    // if the picture fails to load there is nothing to draw on
    if (image.complete && image.naturalWidth) start();
    else image.addEventListener("load", start, { once: true });

    return () => {
      image.removeEventListener("load", start);
      stop?.();
    };
  }, []);

  return (
    <div className={`${styles.layer} ${className}`}>
      {/* eager: a hidden picture would otherwise load only once the theme changes */}
      <Image
        ref={imageRef}
        src={picture}
        alt=""
        className={styles.layer}
        draggable={false}
        loading="eager"
      />
      <canvas ref={canvasRef} className={styles.layer} />
    </div>
  );
}
