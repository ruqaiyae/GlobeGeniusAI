import type { Metadata } from "next";
import ItinerariesList from "./ItinerariesList";

export const metadata: Metadata = {
  title: "Your Itineraries | Globe Genius",
  description: "Your saved trips, sorted by travel date.",
};

export default function ItinerariesPage() {
  return <ItinerariesList />;
}
