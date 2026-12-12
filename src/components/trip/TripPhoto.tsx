"use client";

import Image from "next/image";
import { PhotoIcon } from "@heroicons/react/24/outline";
import type { Photo } from "@/app/actions/photos";
import PhotoCredit from "@/components/PhotoCredit";

// A photo from Unsplash, or the grey placeholder from the Figma Explore page
// while it loads or when none was found. The wrapper sets the size and shape.
export default function TripPhoto({
  photo,
  loading = false,
  className = "",
  showCredit = true,
  overlayText,
  sizes = "(max-width: 768px) 100vw, 400px",
}: {
  photo: Photo | null | undefined;
  loading?: boolean;
  className?: string;
  showCredit?: boolean;
  overlayText?: string;
  sizes?: string;
}) {
  return (
    <figure className="m-0">
      <div className={`relative overflow-hidden bg-gray-200 ${className}`}>
        {photo ? (
          // unoptimized: Unsplash already serves a resized image, and this
          // avoids using up Vercel's free image optimisation allowance.
          <Image src={photo.url} alt={photo.alt} fill unoptimized sizes={sizes} className="object-cover" />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center ${loading ? "motion-safe:animate-pulse" : ""}`}
            role="img"
            aria-label={loading ? "Photo loading" : "No photo available"}
          >
            <PhotoIcon className="h-12 w-12 text-gray-400" aria-hidden="true" />
          </div>
        )}
        {overlayText && (
          <div className="absolute inset-x-0 bottom-4 bg-black/45 py-1 text-center font-montserrat text-lg font-semibold text-white md:text-2xl">
            {overlayText}
          </div>
        )}
      </div>
      {photo && showCredit && <PhotoCredit photo={photo} className="mt-1" />}
    </figure>
  );
}
