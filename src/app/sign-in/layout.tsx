import type { Metadata } from "next";
import type { ReactNode } from "react";

// The page itself runs in the browser, so its title is set here.
export const metadata: Metadata = { title: "Sign in | Globe Genius", description: "Sign in to Globe Genius to save, share and edit your trips." };

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
