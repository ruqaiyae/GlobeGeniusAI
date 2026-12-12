import type { Photo } from "@/app/actions/photos";

/** "Photo by Name on Unsplash", required by Unsplash wherever a photo is shown. */
export default function PhotoCredit({ photo, className = "" }: { photo: Photo; className?: string }) {
  return (
    <p className={`font-lato text-xs text-gray-600 ${className}`}>
      Photo by{" "}
      <a href={photo.photographerUrl} target="_blank" rel="noopener noreferrer" className="underline">
        {photo.photographer}
      </a>{" "}
      on{" "}
      <a href={photo.unsplashUrl} target="_blank" rel="noopener noreferrer" className="underline">
        Unsplash
      </a>
    </p>
  );
}
