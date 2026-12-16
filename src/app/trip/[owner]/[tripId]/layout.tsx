import type { ReactNode } from "react";
import type { Metadata } from "next";
import TripShell from "@/components/trip/TripShell";

// Trips are personal, so ask search engines not to list them. A shared trip
// is meant for the people who were sent its link.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Every page under /trip/[owner]/[tripId]/ (Overview, Detailed Itinerary, ...)
// shares this layout: TripShell loads the trip once and adds the sidebar.
export default function TripLayout({ children }: { children: ReactNode }) {
  return <TripShell>{children}</TripShell>;
}
