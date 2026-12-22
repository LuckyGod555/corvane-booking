"use client";

import { type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

interface Props {
  trigger: ReactNode;
  label: string;
  align?: "start" | "end";
  children: ReactNode;
}

export const menuItemStyles =
  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-fg transition-colors outline-none hover:bg-surface-muted focus-visible:bg-surface-muted";

export default function Menu({ trigger, label, align = "end", children }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleToggle = () => setOpen((current) => !current);

  const handlePanelClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("a")) {
      setOpen(false);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        className="inline-flex items-center gap-2 rounded-full p-0.5 outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        {trigger}
      </button>
      {open && (
        <div
          id={id}
          onClickCapture={handlePanelClick}
          className={cn(
            "absolute top-full z-50 mt-2 w-56 rounded-xl border border-border bg-surface p-1 shadow-pop",
            align === "end" ? "right-0" : "left-0"
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}
