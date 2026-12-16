"use client";

import Link from "next/link";
import { useTrip } from "@/components/trip/TripContext";
import TripPhoto from "@/components/trip/TripPhoto";
import { buttonOutline, buttonPrimary, PageTitle, SectionTitle } from "@/components/ui/ui";
import { THEMES } from "@/lib/themes";
import { useWorkingPhotos } from "@/hooks/useWorkingPhotos";
import { planUrl } from "@/lib/trip-helpers";

// "Explore More" in the trip menu. Figma has the link but no screen, so this
// follows the other trip pages. The nearby places came with the trip when it
// was planned, so opening this page doesn't use the AI.
export default function TripExplorePage() {
  const { stored, photosLoading } = useTrip();
  const { trip, photos } = stored;
  const { hasPhoto, markBroken } = useWorkingPhotos(photos, photosLoading);
  const nearby = trip.nearby.filter((place) => hasPhoto(`${place.name} ${place.country}`));

  return (
    <article className="mx-auto max-w-6xl">
      <PageTitle>Explore More</PageTitle>
      <h2 className="mt-4 text-center font-montserrat text-2xl font-semibold text-navy md:text-3xl">{trip.title}</h2>

      {nearby.length > 0 && (
        <section className="mt-10">
          <SectionTitle>Nearby Destinations</SectionTitle>
          <p className="mt-1 font-lato text-muted">Places near {trip.destinations.join(", ")} to visit next.</p>
          <ul className="mt-6 grid gap-6 xl:grid-cols-2">
            {nearby.map((place) => {
              const name = `${place.name}, ${place.country}`;
              return (
                <li
                  key={name}
                  className="grid gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-line sm:grid-cols-[180px_1fr] sm:gap-6"
                >
                  <TripPhoto
                    photo={photos[`${place.name} ${place.country}`]}
                    loading={photosLoading}
                    onBroken={markBroken}
                    className="aspect-[4/3] w-full rounded-2xl ring-1 ring-line sm:aspect-square"
                    sizes="(max-width: 640px) 100vw, 180px"
                  />
                  <div className="flex flex-col items-start">
                    <h3 className="font-montserrat text-xl font-semibold text-navy">{place.name}</h3>
                    <p className="font-lato text-muted">{place.country}</p>
                    <p className="mb-4 mt-2 font-lato text-lg text-navy">{place.reason}</p>
                    <Link
                      href={planUrl({ destinations: [name] })}
                      aria-label={`Plan a trip to ${name}`}
                      className={`${buttonPrimary} mt-auto`}
                    >
                      Plan a trip
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="mt-14">
        <SectionTitle>Somewhere Completely Different</SectionTitle>
        <p className="mt-1 font-lato text-muted">Pick a theme to see places around the world that match it.</p>
        <ul className="mt-5 flex flex-wrap gap-3">
          {THEMES.map((theme) => (
            <li key={theme}>
              <Link href={`/explore?tag=${encodeURIComponent(theme)}`} className={buttonOutline}>
                {theme}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/explore"
          className="mt-6 inline-block font-montserrat font-medium text-navy underline underline-offset-4"
        >
          See all destinations
        </Link>
      </section>
    </article>
  );
}
