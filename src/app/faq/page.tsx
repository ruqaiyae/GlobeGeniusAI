import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { PageTitle } from "@/components/ui/ui";

export const metadata: Metadata = {
  title: "FAQ | Globe Genius",
  description: "Short answers to common questions about planning, editing and sharing trips.",
};

const QUESTIONS = [
  {
    q: "Is GlobeGenius free?",
    a: "Yes. Planning, saving and sharing trips costs nothing, and there are no ads.",
  },
  {
    q: "How does the AI build my itinerary?",
    a: "We send your destination, dates and travel style to Google Gemini, which suggests stops for each day. AI can make mistakes, so check opening hours, prices and travel rules before you book anything.",
  },
  {
    q: "Do I need an account?",
    a: "Not to plan a trip. You need a free account to save a trip, share it or download it as a PDF. You can also choose Continue as Guest to try everything in a demo account, which all guests share.",
  },
  {
    q: "Can I edit a trip after it's made?",
    a: "Yes. Open the trip and choose Tweak This Trip. You can change the stops yourself or tell AI what you'd like to be different.",
  },
  {
    q: "Who can see a trip I share?",
    a: "Anyone who has the link can see that one trip, until you stop sharing it. They can't change it or see your other trips.",
  },
  {
    q: "Where do the photos come from?",
    a: "They come from Unsplash and Wikipedia, and we credit every photographer. Photos show the place or the mood, so a photo may not be of the exact stop.",
  },
];

export default function FaqPage() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-3xl px-4 pb-20 pt-12 sm:px-8">
      <PageTitle>Frequently Asked Questions</PageTitle>
      <div className="mt-10 space-y-4">
        {QUESTIONS.map(({ q, a }) => (
          // <details> opens and closes by itself, with the keyboard too
          <details key={q} className="group rounded-2xl bg-white shadow-sm ring-1 ring-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-5 font-montserrat text-lg font-semibold text-navy [&::-webkit-details-marker]:hidden">
              {q}
              <ChevronDownIcon className="h-5 w-5 shrink-0 transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="px-5 pb-5 pt-2 font-lato text-lg text-muted">{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-10 text-center font-lato text-lg text-muted">
        Still have a question?{" "}
        <Link href="/contact-us" className="font-semibold text-navy underline">
          Contact us
        </Link>
      </p>
    </main>
  );
}
