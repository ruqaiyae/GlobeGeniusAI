"use client";

import { useRouter } from "next/navigation";
import { buttonOutline } from "@/components/ui/ui";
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
    <div className="flex justify-center">
      <button
        type="button"
        onClick={surprise}
        className={`${buttonOutline} px-10 text-lg`}
      >
        Surprise Me!
      </button>
    </div>
  );
}
