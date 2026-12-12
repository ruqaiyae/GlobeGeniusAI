"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import Tags, { type Tag } from "./Tags";

type FavoriteCardProps = {
  title: string; // e.g. "Paris, France"
  tags: Tag[]; // in display order
  savedOn: Date | string; // date saved
  imageUrl?: string | null; // if missing, we show a color block
  imageAlt?: string; // describes the photo; defaults to the title
  previewHref?: string; // when given, Preview is a link to this page
  onPreview?: () => void;
  onRemove?: () => void;
  removing?: boolean; // shows "Removing..." and disables the button
  className?: string; // optional wrapper overrides
};

export default function FavoriteCard({
  title,
  tags,
  savedOn,
  imageUrl,
  imageAlt,
  previewHref,
  onPreview,
  onRemove,
  removing = false,
  className = "",
}: FavoriteCardProps) {
  const savedText = useMemo(() => {
    const d = typeof savedOn === "string" ? new Date(savedOn) : savedOn;
    return `Saved on ${d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    })}`;
  }, [savedOn]);

  const buttonClass =
    "text-[15px] text-black font-medium rounded-md border border-gray-400 px-4 py-1 hover:bg-gray-200 transition hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <article
      className={`flex w-full max-w-[236px] flex-col overflow-hidden font-montserrat rounded-[16px] bg-white shadow-md ring-1 ring-black/5 ${className}`}
    >
      {/* Image */}
      <div className="relative h-[292px] w-full">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={imageAlt ?? title}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 236px"
            priority={false}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#c8e2ff] via-[#9fd0ff] to-[#8bbcff]" />
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <h2 className="text-[20px] font-semibold leading-tight text-black">{title}</h2>

        {/* Tags */}
        <Tags tags={tags} />

        {/* Saved on */}
        <p className="mt-auto pt-4 text-[14px] font-medium text-black">{savedText}</p>

        {/* Buttons */}
        <div className="mt-3 flex items-center justify-between gap-1.5">
          {previewHref ? (
            <Link href={previewHref} className={buttonClass} aria-label={`Preview ${title}`}>
              Preview
            </Link>
          ) : (
            <button type="button" onClick={onPreview} className={buttonClass} aria-label={`Preview ${title}`}>
              Preview
            </button>
          )}
          <button
            type="button"
            onClick={onRemove}
            disabled={removing}
            className={buttonClass}
            aria-label={`Remove ${title} from favorites`}
          >
            {removing ? "Removing..." : "Remove"}
          </button>
        </div>
      </div>
    </article>
  );
}
