import type { Metadata } from "next";
import Link from "next/link";
import { buttonOutline, buttonPrimary, PageTitle } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Page not found | Globe Genius" };

// Shown for any address that doesn't exist.
export default function NotFound() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-xl px-4 py-20 text-center">
      <PageTitle>This page took a wrong turn</PageTitle>
      <p className="mt-4 font-lato text-lg text-muted">
        We can&apos;t find the page you&apos;re looking for. It may have moved, or the link may be incomplete.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className={buttonPrimary}>
          Back to home
        </Link>
        <Link href="/explore" className={buttonOutline}>
          Explore destinations
        </Link>
      </div>
    </main>
  );
}
