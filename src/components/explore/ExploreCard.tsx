"use client";

import Image from "next/image";
import { PhotoIcon } from "@heroicons/react/24/outline";
import type { Photo } from "@/app/actions/photos";
import type { ExploreDestination } from "@/lib/trip-types";
import PhotoCredit from "@/components/PhotoCredit";

// Figma Explore card: a photo with the place name, and a checkbox in the
// top-right corner to compare it with others. Clicking the photo opens the
// insights pop-up.
export default function ExploreCard({
  destination,
  photo,
  photoLoading,
  onPhotoError,
  selected,
  selectDisabled,
  onToggle,
  onOpen,
}: {
  destination: ExploreDestination;
  photo: Photo | null | undefined;
  photoLoading: boolean;
  onPhotoError: (url: string) => void;
  selected: boolean;
  selectDisabled: boolean;
  onToggle: () => void;
  onOpen: () => void;
}) {
  const place = `${destination.name}, ${destination.country}`;
  const checkboxId = `pick-${destination.name}-${destination.country}`.replace(/[^\w-]/g, "-");

  return (
    <li className="flex flex-col">
      <div
        className={`relative aspect-[4/3] overflow-hidden rounded-3xl bg-sky ring-1 transition ${
          selected ? "ring-4 ring-navy" : "ring-line"
        }`}
      >
        <button
          type="button"
          onClick={onOpen}
          className="group absolute inset-0 h-full w-full cursor-pointer rounded-3xl"
          aria-label={`${place}: see best time to visit and budget`}
        >
          {photo ? (
            <Image
              src={photo.url}
              onError={() => onPhotoError(photo.url)}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span
              className={`flex h-full w-full items-center justify-center ${photoLoading ? "motion-safe:animate-pulse" : ""}`}
            >
              <PhotoIcon className="h-12 w-12 text-field" aria-hidden="true" />
            </span>
          )}
          <span className="absolute inset-x-0 bottom-4 bg-black/55 py-1 text-center font-montserrat text-xl font-semibold text-white">
            {destination.name}
          </span>
        </button>

        {/* Checkbox: a big tap target in the corner */}
        <label
          htmlFor={checkboxId}
          className={`absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 shadow ${
            selectDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
          }`}
        >
          <input
            id={checkboxId}
            type="checkbox"
            checked={selected}
            disabled={selectDisabled}
            onChange={onToggle}
            className="h-6 w-6 cursor-pointer accent-navy disabled:cursor-not-allowed"
          />
          <span className="sr-only">Compare {place}</span>
        </label>
      </div>

      <p className="mt-2 px-1 font-lato text-muted">
        <span className="font-semibold">{destination.country}.</span> {destination.summary}
      </p>
      {photo && <PhotoCredit photo={photo} className="mt-1 px-1" />}
    </li>
  );
}
