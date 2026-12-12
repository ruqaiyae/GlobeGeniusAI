"use client";

import { useRouter } from "next/navigation";
import { planUrl } from "@/lib/trip-helpers";

// Places Surprise Me can pick from: a mix of regions, styles and budgets.
const SURPRISES = [
  "Kyoto, Japan", "Cape Town, South Africa", "Reykjavik, Iceland", "Hoi An, Vietnam",
  "Oaxaca, Mexico", "Ljubljana, Slovenia", "Queenstown, New Zealand", "Cartagena, Colombia",
  "Porto, Portugal", "Seville, Spain", "Dubrovnik, Croatia", "Chiang Mai, Thailand",
  "Banff, Canada", "Edinburgh, Scotland", "Istanbul, Turkey", "Cusco, Peru",
  "Santorini, Greece", "Hanoi, Vietnam", "Copenhagen, Denmark", "Zanzibar, Tanzania",
  "Buenos Aires, Argentina", "Seoul, South Korea", "Amalfi Coast, Italy", "Tbilisi, Georgia",
  "Petra, Jordan", "Prague, Czech Republic", "Hobart, Australia", "Luang Prabang, Laos",
];

// Figma: an outlined "Surprise Me!" button that plans a trip somewhere random.
export default function SurpriseMe() {
  const router = useRouter();

  function surprise() {
    const place = SURPRISES[Math.floor(Math.random() * SURPRISES.length)];
    router.push(planUrl({ destinations: [place] }));
  }

  return (
    <div className="flex flex-wrap justify-center pb-24 pt-4">
      <button
        type="button"
        onClick={surprise}
        className="
          rounded-2xl border-2 border-navy bg-white text-navy
          px-16 sm:px-20 md:px-40 lg:px-50
          py-2 sm:py-3
          text-2xl font-montserrat font-medium
          hover:bg-gray-100
          shadow-md transition transform
          hover:-translate-y-1 active:translate-y-0 hover:cursor-pointer
        "
      >
        Surprise Me!
      </button>
    </div>
  );
}
