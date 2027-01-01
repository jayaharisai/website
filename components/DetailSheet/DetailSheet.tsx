"use client";

import { useCallback, useEffect, useRef } from "react";
import { FaXmark } from "react-icons/fa6";
import { Button } from "@/components/Button";
import styles from "./DetailSheet.module.css";
import type { DetailSheetProps } from "./DetailSheet.types";
import { morph, swipeToClose } from "./DetailSheet.utils";

export function DetailSheet({
  open,
  onClose,
  variant = "card",
  originRef,
  animate,
  label,
  children,
}: DetailSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  // closing goes through history, so the phone's back button and ✕ do the same thing.
  // Only once per opening: going back twice would leave the site.
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    window.history.back();
  }, []);

  useEffect(() => {
    const sheet = ref.current!;
    const content = scrollRef.current!;
    const origin = originRef?.current;
    const change = (opening: boolean, update: () => void) => {
      if (animate) animate({ sheet, content, opening, update });
      else if (origin) morph(opening ? origin : sheet, opening ? sheet : origin, update);
      else update();
    };

    if (open) {
      closing.current = false;
      window.history.pushState({ sheet: true }, "");
      window.addEventListener("popstate", onClose);
      if (!sheet.open) {
        change(true, () => {
          sheet.showModal();
          if (origin) origin.style.visibility = "hidden";
          // focus the content, not ✕: no ring appears on touch, and arrow keys scroll
          content.focus({ preventScroll: true });
          content.scrollTop = 0;
        });
      }
      return () => window.removeEventListener("popstate", onClose);
    }

    if (sheet.open) {
      change(false, () => {
        sheet.close();
        if (origin) origin.style.visibility = "";
        // left over from a swipe
        sheet.removeAttribute("style");
      });
    } else if (origin) {
      origin.style.visibility = "";
    }
  }, [open, onClose, originRef, animate]);

  // on touch screens, pulling the sheet down puts the card back
  useEffect(() => swipeToClose(ref.current!, scrollRef.current!, close), [close]);

  return (
    <dialog
      ref={ref}
      className={`${styles.sheet} ${styles[variant]}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      // browsers may close it themselves when Esc is pressed again
      onClose={() => open && close()}
    >
      <Button variant="outline" className={styles.close} onClick={close} aria-label="Close">
        <FaXmark aria-hidden />
      </Button>
      <div ref={scrollRef} className={styles.scroll} tabIndex={-1}>{children}</div>
    </dialog>
  );
}
