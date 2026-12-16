"use client";

import { useEffect } from "react";

/** Warns before unsaved changes are lost by closing the tab or following a link. */
export function useLeaveWarning(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return;
    const onClose = (e: BeforeUnloadEvent) => e.preventDefault();
    const onLink = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!link || link.getAttribute("target") === "_blank") return;
      if (window.confirm("Leave without saving your changes?")) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("beforeunload", onClose);
    window.addEventListener("click", onLink, true);
    return () => {
      window.removeEventListener("beforeunload", onClose);
      window.removeEventListener("click", onLink, true);
    };
  }, [unsaved]);
}
