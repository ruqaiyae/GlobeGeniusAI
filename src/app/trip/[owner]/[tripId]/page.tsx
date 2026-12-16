"use client";

import Link from "next/link";
import { useTrip } from "@/components/trip/TripContext";
import TripPhoto from "@/components/trip/TripPhoto";
import TripMap from "@/components/trip/TripMap";
import SaveTripButton from "@/components/trip/SaveTripButton";
import ShareTripButton from "@/components/trip/ShareTripButton";
import TripInsightsPanel from "@/components/trip/TripInsightsPanel";
import Tags from "@/components/Tags";
import { PageTitle, SectionTitle } from "@/components/ui/ui";
import { useWorkingPhotos } from "@/hooks/useWorkingPhotos";
import { formatRange, heroQuery, planUrl } from "@/lib/trip-helpers";

// Figma OverviewPage-1: "Your Journey At A Glance"
export default function TripOverviewPage() {
  const { stored, basePath, photosLoading } = useTrip();
  const { trip, photos, request } = stored;
  const { hasPhoto, markBroken } = useWorkingPhotos(photos, photosLoading);
  const nearby = trip.nearby.filter((place) => hasPhoto(`${place.name} ${place.country}`));
  const hero = heroQuery(trip, photos);
  const dates = formatRange(trip.days[0]?.date, trip.days[trip.days.length - 1]?.date);

  return (
    <article className="mx-auto max-w-6xl">
      <PageTitle>Your Journey At A Glance</PageTitle>
      <h2 className="mt-4 text-center font-montserrat text-2xl font-semibold text-navy md:text-3xl">{trip.title}</h2>
      {dates && <p className="mt-1 text-center text-muted">{dates}</p>}

      {/* Summary and hero photo */}
      <section className={`mt-8 grid items-center gap-8 ${hasPhoto(hero) ? "md:grid-cols-[1fr_280px]" : ""}`}>
        <div>
          <Tags tags={trip.tags} />
          <p className="mt-4 font-montserrat text-lg leading-relaxed text-navy">{trip.summary}</p>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href={`${basePath}/itinerary`}
              className="inline-flex items-center justify-center rounded-full border border-navy px-6 py-2.5 font-montserrat font-medium text-navy hover:bg-sky"
            >
              See the full itinerary
            </Link>
            <ShareTripButton />
            <SaveTripButton />
          </div>
        </div>
        <TripPhoto
          photo={photos[hero]}
          onBroken={markBroken}
          loading={photosLoading}
          className="aspect-[4/5] w-full rounded-2xl ring-1 ring-line"
          sizes="280px"
        />
      </section>

      {/* Map and daily highlights */}
      <section className="mt-14 grid gap-10 lg:grid-cols-[3fr_2fr]">
        <div>
          <SectionTitle>Map Your Journey</SectionTitle>
          <TripMap trip={trip} className="mt-4 h-80 md:h-96" />
        </div>
        <div>
          <SectionTitle>Daily Highlights</SectionTitle>
          <ol className="mt-4 space-y-4">
            {trip.days.map((day) => (
              <li key={day.dayNumber}>
                <h3 className="font-montserrat text-xl font-semibold text-navy">
                  Day {day.dayNumber}: {day.title}
                </h3>
                <p className="mt-1 font-montserrat leading-relaxed text-navy">{day.summary}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Best time, currency and budget */}
      <section className="mt-14" aria-labelledby="insights-title">
        <SectionTitle>
          <span id="insights-title">Trip Insights</span>
        </SectionTitle>
        <TripInsightsPanel insights={trip} place={trip.destinations.join(", ")} currency={request.currency} budgetNote="for this trip" />
      </section>

      {/* Nearby places to plan next */}
      {nearby.length > 0 && (
        <section className="mt-14">
          <SectionTitle>Destinations to Explore</SectionTitle>
          <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {nearby.map((place) => (
              <li key={place.name}>
                <TripPhoto
                  photo={photos[`${place.name} ${place.country}`]}
                  loading={photosLoading}
                  onBroken={markBroken}
                  overlayText={place.name}
                  link={{
                    href: planUrl({ destinations: [`${place.name}, ${place.country}`] }),
                    label: `Plan a trip to ${place.name}, ${place.country}. ${place.reason}`,
                  }}
                  className="aspect-[4/5] w-full rounded-3xl ring-1 ring-line transition group-hover:scale-[1.02]"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
