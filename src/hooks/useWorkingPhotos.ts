"use client";

import { useState } from "react";
import type { PhotoMap } from "@/lib/trip-store";

/**
 * Decides which place cards to show: a card without a working photo is left
 * out. While photos are still on their way the card shows a placeholder.
 */
export function useWorkingPhotos(photos: PhotoMap, loading: boolean) {
  const [broken, setBroken] = useState<string[]>([]); // photo links that failed to load
  return {
    hasPhoto: (query: string) => {
      const photo = photos[query];
      return photo ? !broken.includes(photo.url) : loading;
    },
    markBroken: (url: string) => setBroken((list) => (list.includes(url) ? list : [...list, url])),
  };
}
