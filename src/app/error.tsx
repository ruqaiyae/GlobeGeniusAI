"use client";

import { useEffect } from "react";
import Link from "next/link";
import { buttonOutline, ErrorMessage } from "@/components/ui/ui";

// Shown if a page stops working unexpectedly, instead of a blank screen.
export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error("[page]", error), [error]);
  return (
    <main className="min-h-[60vh] px-4 py-16">
      <ErrorMessage page message="This page ran into a problem. Please try again." onRetry={reset}>
        <Link href="/" className={buttonOutline}>
          Back to home
        </Link>
      </ErrorMessage>
    </main>
  );
}
