"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronUpIcon, PencilSquareIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { buttonPrimary } from "@/components/ui/ui";

// Figma ItineraryPage-2: "Tweak This Trip" opens two choices above the button.
export default function TweakMenu({
  onEdit,
  onAskAi,
  className = "",
}: {
  onEdit: () => void;
  onAskAi: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Close on Escape, or on a click anywhere else
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onClick = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  const choice =
    "flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-left font-montserrat font-medium text-navy hover:bg-gray-100";

  return (
    <div ref={box} className={`relative ${className}`}>
      {/* Comes before the choices in the code too, so Tab moves from it into them */}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="tweak-choices"
        onClick={() => setOpen((o) => !o)}
        className={`${buttonPrimary} w-full`}
      >
        Tweak This Trip
        <ChevronUpIcon className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div
        id="tweak-choices"
        hidden={!open}
        className="absolute inset-x-0 bottom-full z-10 mb-2 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/10"
      >
        <button type="button" onClick={onEdit} className={choice}>
          <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
          Edit yourself
        </button>
        <button type="button" onClick={onAskAi} className={choice}>
          <SparklesIcon className="h-5 w-5" aria-hidden="true" />
          Ask AI to edit
        </button>
      </div>
    </div>
  );
}
