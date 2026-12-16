import type { Photo } from "@/app/actions/photos";

const link = "underline";

/**
 * "Photo by Name on Unsplash", or for Wikipedia photos "Photo by Name on
 * Wikimedia Commons, CC BY-SA 4.0". Both ask for this wherever a photo is shown.
 */
export default function PhotoCredit({ photo, className = "" }: { photo: Photo; className?: string }) {
  const { commons } = photo;
  return (
    <p className={`font-lato text-xs text-muted ${className}`}>
      Photo by{" "}
      {commons ? (
        photo.photographer
      ) : (
        <a href={photo.photographerUrl} target="_blank" rel="noopener noreferrer" className={link}>
          {photo.photographer}
        </a>
      )}{" "}
      on{" "}
      <a href={commons?.pageUrl ?? photo.unsplashUrl} target="_blank" rel="noopener noreferrer" className={link}>
        {commons ? "Wikimedia Commons" : "Unsplash"}
      </a>
      {commons && (
        <>
          ,{" "}
          {commons.licenseUrl ? (
            <a href={commons.licenseUrl} target="_blank" rel="noopener noreferrer" className={link}>
              {commons.license}
            </a>
          ) : (
            commons.license
          )}
        </>
      )}
    </p>
  );
}
