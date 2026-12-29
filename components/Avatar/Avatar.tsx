import Image from "next/image";
import styles from "./Avatar.module.css";
import type { AvatarProps } from "./Avatar.types";

export function Avatar({ src, alt, size = 96, className }: AvatarProps) {
  return (
    <Image
      className={[styles.avatar, className].filter(Boolean).join(" ")}
      src={src}
      alt={alt}
      width={size}
      height={size}
      preload
      draggable={false}
    />
  );
}
