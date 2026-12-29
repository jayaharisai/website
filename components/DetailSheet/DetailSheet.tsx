"use client";

import { useEffect, useRef } from "react";
import { FaXmark } from "react-icons/fa6";
import { Button } from "@/components/Button";
import styles from "./DetailSheet.module.css";
import type { DetailSheetProps } from "./DetailSheet.types";
import { morph, swipeToClose } from "./DetailSheet.utils";

// closing goes through history, so the phone's back button and ✕ do the same thing
const close = () => window.history.back();

export function DetailSheet({ open, onClose, originRef, label, children }: DetailSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sheet = ref.current!;
    const origin = originRef.current!;

    if (open) {
      window.history.pushState({ sheet: true }, "");
      window.addEventListener("popstate", onClose);
      if (!sheet.open) {
        morph(origin, sheet, () => {
          sheet.showModal();
          origin.style.visibility = "hidden";
          // focus the content, not ✕: no ring appears on touch, and arrow keys scroll
          scrollRef.current!.focus({ preventScroll: true });
        });
      }
      return () => window.removeEventListener("popstate", onClose);
    }

    if (sheet.open) {
      morph(sheet, origin, () => {
        sheet.close();
        origin.style.visibility = "";
        // left over from a swipe
        sheet.removeAttribute("style");
      });
    }
  }, [open, onClose, originRef]);

  // on touch screens, pulling the sheet down puts the card back
  useEffect(() => swipeToClose(ref.current!, scrollRef.current!, close), []);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <Button variant="outline" className={styles.close} onClick={close} aria-label="Close">
        <FaXmark aria-hidden />
      </Button>
      <div ref={scrollRef} className={styles.scroll} tabIndex={-1}>{children}</div>
    </dialog>
  );
}
