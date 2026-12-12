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

export default function Landing() {
  return (
    <div className="max-w-full min-h-screen ">
      {/* Landing page Body */}
      <div className="mx-auto w-full max-w-[90%] px-4 sm:px-6 lg:px-8 pt-6 ">
        <Hero />
        <DestinationDates />

        <h1
          className="
            flex justify-center mt-40 font-semibold font-montserrat tracking-tight text-coral-text
            text-xl sm:text-3xl md:text-5xl text-center
          "
        >
          Here&apos;s what we offer
        </h1>

        <SearchDestinations />
        <GenerateItineraries />
        <SaveFavorites />
        <TripInsights />

        <h2 className="mt-30 text-center md:text-left md:ml-20 text-3xl font-semibold text-coral-text font-montserrat tracking-tight">
          Trending Destinations
        </h2>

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

        <TrendingTags
          tags={[
            "Beaches",
            "Mountains",
            "Adventure",
            "Solo Travel",
            "Fall Escapes",
            "Luxury",
          ]}
        />

        {/* Surprise Me button: plans a trip somewhere random */}
        <SurpriseMe />
      </div>
    </div>
  );
}
