"use client";

import { pressHandlers } from "@/lib/press";
import styles from "./Button.module.css";
import type { ButtonProps } from "./Button.types";

export function Button(props: ButtonProps) {
  const { variant = "solid", className, ...rest } = props;
  const classes = [styles.button, styles[variant], className].filter(Boolean).join(" ");

  if (rest.href !== undefined) return <a className={classes} {...rest} {...pressHandlers} />;
  return <button type="button" className={classes} {...rest} {...pressHandlers} />;
}
