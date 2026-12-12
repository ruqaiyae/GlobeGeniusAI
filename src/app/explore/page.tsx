import { Suspense } from "react";
import type { Metadata } from "next";
import ExploreDestinations from "./ExploreDestinations";
import { Spinner } from "@/components/ui/ui";

export const metadata: Metadata = {
  title: "Explore destinations | Globe Genius",
  description: "Discover destinations by theme, compare the best time to visit and budget, and plan a trip.",
};

// /explore shows popular places; /explore?tag=Beaches shows places for a theme.
// The Suspense wrapper is needed because the page reads the address bar.
export default function ExplorePage() {
  return (
    <Suspense fallback={<Spinner label="Loading destinations" />}>
      <ExploreDestinations />
    </Suspense>
  );
}
