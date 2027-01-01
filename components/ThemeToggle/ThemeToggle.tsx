"use client";

import { useEffect, useSyncExternalStore } from "react";
import { FaMoon, FaSun } from "react-icons/fa6";
import { isDark, setTheme, syncBrowserBar, THEME_EVENT } from "@/lib/theme";
import styles from "./ThemeToggle.module.css";
import { neuralSwitch } from "./ThemeToggle.utils";

const subscribe = (onChange: () => void) => {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
};

/** A round button in the corner that switches between light and dark. */
export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  // a saved dark theme is applied before the browser bar's colour can be
  useEffect(() => void syncBrowserBar(), []);

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        neuralSwitch(box.left + box.width / 2, box.top + box.height / 2, () => setTheme(!dark));
      }}
    >
      {dark ? <FaSun aria-hidden /> : <FaMoon aria-hidden />}
    </button>
  );
}
