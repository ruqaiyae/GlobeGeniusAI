import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AdjustmentsHorizontalIcon,
  HeartIcon,
  MapIcon,
  ShareIcon,
  SparklesIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { buttonPrimary, SectionTitle } from "@/components/ui/ui";

export const metadata: Metadata = {
  title: "About Us | Globe Genius",
  description: "Why we built Globe Genius, who made it, and what it can do for your next trip.",
};

const TEAM = [
  { name: "Ruqaiya Electricwala", initials: "RE", href: "https://github.com/ruqaiyae" },
  { name: "GCarolyne", initials: "GC", href: "https://github.com/GCarolyne" },
  { name: "allygreven", initials: "AG", href: "https://github.com/allygreven" },
];

const OFFERS = [
  { icon: SparklesIcon, title: "Itineraries made for you", text: "Pick a place and dates, and AI plans each day with real stops and times." },
  { icon: MapIcon, title: "Every stop on a map", text: "See your whole trip at once, or follow it one day at a time." },
  { icon: SunIcon, title: "Know before you go", text: "Typical weather, the best time to visit and a budget estimate for each trip." },
  { icon: AdjustmentsHorizontalIcon, title: "Easy to change", text: "Edit the plan yourself, or tell AI what you'd like to be different." },
  { icon: HeartIcon, title: "Saved for later", text: "Keep the trips you love in your free account and come back any time." },
  { icon: ShareIcon, title: "Simple to share", text: "Send one trip by link, or download it as a PDF." },
];

// Figma AboutUsPage
export default function AboutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-8">
      <section className="grid items-center gap-10 md:grid-cols-[1fr_minmax(0,24rem)] md:gap-14">
        <div>
          <h1 className="font-montserrat text-4xl font-semibold tracking-tight text-coral-text md:text-5xl">Our Genius</h1>
          <p className="mt-6 font-lato text-xl leading-relaxed text-navy md:text-2xl md:leading-relaxed">
            To make travel planning simple, inspiring, and accessible for everyone. We&apos;re dedicated to giving
            travelers the tools, insights, and inspiration they need to confidently explore the world and create
            unforgettable experiences.
          </p>
        </div>
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl shadow-lg">
          <Image
            src="/trending-cards/lisbon.jpg"
            alt="Lisbon, Portugal"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 384px"
            className="object-cover"
          />
        </div>
      </section>

      <section className="mt-20">
        <SectionTitle className="text-center">Our Team</SectionTitle>
        <ul className="mt-8 grid gap-6 sm:grid-cols-3">
          {TEAM.map((person) => (
            <li key={person.name} className="flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-black/5">
              <span
                aria-hidden="true"
                className="flex h-24 w-24 items-center justify-center rounded-full bg-navy font-montserrat text-3xl font-semibold text-white"
              >
                {person.initials}
              </span>
              <h3 className="mt-5 font-montserrat text-lg font-semibold text-navy">{person.name}</h3>
              <a
                href={person.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${person.name} on GitHub (opens in a new tab)`}
                className="mt-2 font-lato text-navy underline"
              >
                GitHub
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center font-lato text-lg text-gray-800">
          Started as a team project with GCarolyne and allygreven; completed solo by Ruqaiya Electricwala.
        </p>
      </section>

      <section className="mt-20">
        <SectionTitle className="text-center">Discover What Globe Genius Offers</SectionTitle>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {OFFERS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <Icon className="h-8 w-8 text-coral-text" aria-hidden="true" />
              <h3 className="mt-3 font-montserrat text-lg font-semibold text-navy">{title}</h3>
              <p className="mt-2 font-lato text-gray-800">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-center">
          <Link href="/" className={buttonPrimary}>
            Plan a trip
          </Link>
        </p>
      </section>
    </main>
  );
}
