import type { ReactNode } from "react";
import TripShell from "@/components/trip/TripShell";

// Every page under /trip/[owner]/[tripId]/ (Overview, Detailed Itinerary, ...)
// shares this layout: TripShell loads the trip once and adds the sidebar.
export default function TripLayout({ children }: { children: ReactNode }) {
  return <TripShell>{children}</TripShell>;
}
