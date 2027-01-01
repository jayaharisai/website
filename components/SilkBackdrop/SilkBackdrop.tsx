"use client";

import { useEffect, useRef } from "react";
import { runShader } from "@/lib/shader";
import styles from "./SilkBackdrop.module.css";
import type { SilkBackdropProps } from "./SilkBackdrop.types";
import { silk } from "./SilkBackdrop.utils";

/** Folds of cloth that drift very slowly. Fills its parent, over the parent's colour. */
export function SilkBackdrop({ finish = "matte", fixed }: SilkBackdropProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    return runShader(canvas, {
      ...silk(finish),
      // a fixed backdrop never leaves the screen, so it rests once the element in front of it
      // has nothing left below the screen: by then the next section covers everything
      ...(fixed && { watch: canvas.nextElementSibling ?? canvas, margin: "-101% 0px 100% 0px" }),
    });
  }, [finish, fixed]);

  const classes = [styles.silk, styles[finish], fixed && styles.fixed].filter(Boolean).join(" ");
  return <canvas ref={ref} className={classes} aria-hidden />;
}
