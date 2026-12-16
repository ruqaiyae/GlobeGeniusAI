import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageTitle } from "@/components/ui/ui";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy | Globe Genius",
  description: "What Globe Genius collects, which services it uses, and how to delete your data.",
};

// Keep this true: update it, and the date, when the app starts using a new
// service or storing something new.
const LAST_UPDATED = "December 15, 2026";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-12 sm:px-8">
      <PageTitle>Privacy Policy</PageTitle>
      <p className="mt-4 text-center font-lato text-muted">Last updated: {LAST_UPDATED}</p>

      <div className="mt-10 space-y-10 rounded-2xl bg-white p-6 font-lato text-lg text-muted shadow-sm ring-1 ring-line sm:p-10">
        <Section title="What we collect">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Your account:</strong> your email address and the name or username you give us. If you use Google,
              we get your name, email address and profile picture from Google. Firebase handles passwords, so we never
              see yours.
            </li>
            <li>
              <strong>Trips you save:</strong> the itinerary, places, dates and photos, and whether you share the trip.
            </li>
            <li>
              <strong>In your browser:</strong> trips you haven&apos;t saved stay in your browser tab until you close
              it. Your browser also remembers that you&apos;re signed in.
            </li>
          </ul>
        </Section>

        <Section title="Services we use">
          <p>These services help run the app. Each one has its own privacy policy.</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>
              <strong>Firebase (Google)</strong> handles sign-in and stores your saved trips.
            </li>
            <li>
              <strong>Google Gemini</strong> writes and edits itineraries. It gets your destination, dates, travel
              style, and any changes you ask for along with the trip. Google may use this to improve its products, so
              please don&apos;t type personal details into trip requests.
            </li>
            <li>
              <strong>Unsplash</strong> provides photos. It gets search words such as a city name.
            </li>
            <li>
              <strong>Wikipedia</strong> (Wikimedia) also provides photos. It gets place names and similar search words.
            </li>
            <li>
              <strong>OpenStreetMap</strong> provides maps and finds places you add to a trip. It gets the place names
              you search for and the map area you view.
            </li>
            <li>
              <strong>Frankfurter</strong> provides currency rates. It gets no information about you.
            </li>
          </ul>
          <p className="mt-3">
            Photos and maps load straight from Unsplash, Wikimedia and OpenStreetMap, so those services can see your IP address, as
            with any website you visit.
          </p>
        </Section>

        <Section title="Sharing and the demo account">
          <p>
            Your trips are private unless you share one. Anyone with its link can then see that trip until you stop
            sharing it.
          </p>
          <p className="mt-3">
            Continue as Guest opens one demo account that all guests use, so other visitors can see, change or remove
            trips saved there. Please don&apos;t save anything private in it.
          </p>
        </Section>

        <Section title="What we never do">
          <p>We never sell your data, and we don&apos;t show ads.</p>
        </Section>

        <Section title="Deleting your data">
          <p>
            You can remove a saved trip at any time from your Favorites. To delete your account and everything in it,
            email us from the address you signed up with:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="break-all font-semibold text-navy underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        </Section>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-montserrat text-xl font-semibold text-navy">{title}</h2>
      {children}
    </section>
  );
}
