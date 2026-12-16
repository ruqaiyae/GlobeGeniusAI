import { Suspense } from "react";
import PlanTrip from "./PlanTrip";

export const metadata = { title: "Planning your trip | Globe Genius" };

// The planning screen. Search, trending cards, tags and Explore all send
// people here with the trip details in the URL, e.g. /plan?d=Paris&from=...&to=...
// If the dates are missing it asks for them first.
export default function PlanPage() {
  return (
    <main className="min-h-[70vh] px-4 py-12">
      {/* useSearchParams in PlanTrip needs a Suspense boundary in Next.js */}
      <Suspense>
        <PlanTrip />
      </Suspense>
    </main>
  );
}
