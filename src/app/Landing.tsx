"use client";

import Hero from "../components/landing-components/Hero";
import DestinationDates from "../components/landing-components/DestinationDates";
import SearchDestinations from "../components/landing-components/SearchDestinations";
import GenerateItineraries from "../components/landing-components/GenerateItineraries";
import SaveFavorites from "../components/landing-components/SaveFavorites";
import TripInsights from "../components/landing-components/TripInsights";
import TrendingCards from "@/components/landing-components/TrendingCards";
import TrendingTags from "@/components/TrendingTags";
import SurpriseMe from "@/components/landing-components/SurpriseMe";
import { THEMES } from "@/lib/themes";

export default function Landing() {
  return (
    <main>
      {/* Pale blue opening: headline and search */}
      <section className="bg-sky pb-9">
        <div className="mx-auto max-w-7xl px-5 md:px-14">
          <Hero />
          <DestinationDates />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 md:px-14">
        <h2 className="mt-12 font-montserrat text-3xl font-bold tracking-tight text-navy">Trending Destinations</h2>
        <TrendingCards
          destinations={[
            { name: "Paris", image: "/trending-cards/paris.jpg" },
            { name: "Tokyo", image: "/trending-cards/tokyo.jpg" },
            { name: "Bali", image: "/trending-cards/bali.jpg" },
            { name: "London", image: "/trending-cards/london.jpg" },
            { name: "New York", image: "/trending-cards/new-york2.jpg" },
            { name: "Rome", image: "/trending-cards/rome.jpg" },
            { name: "Lisbon", image: "/trending-cards/lisbon.jpg" },
            { name: "Barcelona", image: "/trending-cards/barcelona.jpg" },
            { name: "Marrakesh", image: "/trending-cards/marrakesh.jpg" },
            { name: "Crete", image: "/trending-cards/crete.jpg" },
          ]}
        />

        <TrendingTags tags={THEMES} />

        {/* Surprise Me button: plans a trip somewhere random */}
        <SurpriseMe />

        <h2 className="mt-16 text-center font-montserrat text-3xl font-bold tracking-tight text-navy md:text-4xl">
          Here&apos;s what we offer
        </h2>
        <div className="mb-20 mt-8 space-y-8">
          <SearchDestinations />
          <GenerateItineraries />
          <SaveFavorites />
          <TripInsights />
        </div>
      </div>
    </main>
  );
}
