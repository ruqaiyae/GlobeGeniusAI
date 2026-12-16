"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PhotoIcon } from "@heroicons/react/24/outline";
import type { Photo } from "@/app/actions/photos";
import PhotoCredit from "@/components/PhotoCredit";

// A photo from Unsplash, or a placeholder while it loads. When there is no
// photo, or it fails to load, nothing is shown. The className sets size and shape.
// With `link`, the image itself is clickable; the photographer credit stays
// outside the link (a link can't contain other links).
export default function TripPhoto({
  photo,
  loading = false,
  className = "",
  overlayText,
  sizes = "(max-width: 768px) 100vw, 400px",
  link,
  onBroken,
}: {
  photo: Photo | null | undefined;
  loading?: boolean;
  className?: string;
  overlayText?: string;
  sizes?: string;
  link?: { href: string; label: string };
  /** told the photo's address when it fails to load */
  onBroken?: (url: string) => void;
}) {
  const [brokenUrl, setBrokenUrl] = useState("");
  if (photo ? photo.url === brokenUrl : !loading) return null;

  const box = (
    <div className={`relative overflow-hidden bg-sky ${className}`}>
      {photo ? (
        // unoptimized: Unsplash already serves a resized image, and this
        // avoids using up Vercel's free image optimisation allowance.
        <Image
          src={photo.url}
          alt={link ? "" : photo.alt}
          fill
          unoptimized
          sizes={sizes}
          className="object-cover"
          onError={() => {
            setBrokenUrl(photo.url);
            onBroken?.(photo.url);
          }}
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center motion-safe:animate-pulse"
          role={link ? undefined : "img"}
          aria-label={link ? undefined : "Photo loading"}
        >
          <PhotoIcon className="h-12 w-12 text-field" aria-hidden="true" />
        </div>
      )}
      {overlayText && (
        <div
          aria-hidden={link ? true : undefined}
          className="absolute inset-x-0 bottom-4 bg-black/55 py-1 text-center font-montserrat text-lg font-semibold text-white md:text-2xl"
        >
          {overlayText}
        </div>
      )}
    </div>
  );

  return (
    <figure className="m-0">
      {link ? (
        <Link href={link.href} aria-label={link.label} className="group block rounded-3xl">
          {box}
        </Link>
      ) : (
        box
      )}
      {photo && <PhotoCredit photo={photo} className="mt-1" />}
    </figure>
  );
}
