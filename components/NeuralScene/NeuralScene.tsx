"use client";

import { useEffect, useRef } from "react";
import { Badge } from "@/components/Badge";
import { followScroll } from "@/lib/followScroll";
import styles from "./NeuralScene.module.css";
import type { NeuralSceneProps } from "./NeuralScene.types";
import { createScene, loadBrain } from "./NeuralScene.utils";

/** A brain with skills in orbit around it. The story plays when the section arrives. */
export function NeuralScene({ label, title, groups }: NeuralSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current!;
    const canvas = canvasRef.current!;
    let stop: (() => void) | undefined;

    // the brain takes a moment to build, so it starts a little before the section arrives
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        stop = loadBrain((brain) => {
          const scene = createScene(section, canvas, groups, brain);
          // with reduced motion it is one still picture of the finished story
          const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          stop = followScroll(
            still ? { ...scene, progress: () => 1, alive: undefined, render: (at) => scene.render(at, 0) } : scene,
          );
        });
      },
      { rootMargin: "150% 0px" },
    );
    near.observe(section);
    return () => {
      near.disconnect();
      stop?.();
    };
  }, [groups]);

  return (
    <section ref={sectionRef} className={styles.section} aria-label={label}>
      <div className={styles.stage}>
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden />
        <header className={styles.header}>
          <Badge variant="label">{label}</Badge>
          <h2 className={styles.title}>{title}</h2>
        </header>
        {/* the skills are drawn on the canvas, so they are also listed for screen readers */}
        <ul className={styles.hidden}>
          {groups.map((group) => (
            <li key={group.name}>
              {group.name}: {group.skills.join(", ")}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
