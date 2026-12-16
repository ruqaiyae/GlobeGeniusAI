"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { LatLngTuple } from "leaflet";
import { hasLocation } from "@/lib/trip-helpers";
import type { Trip } from "@/lib/trip-types";

// The free OpenStreetMap map with a navy dot for each stop, joined
// in travel order. Circle markers avoid Leaflet's image icons, which break
// in bundled apps.
export default function LeafletMap({ trip }: { trip: Trip }) {
  // useMemo: work these out once per trip, so the map doesn't re-zoom on every render
  const stops = useMemo(
    () =>
      trip.days.flatMap((day) =>
        day.stops.filter(hasLocation).map((stop) => ({ ...stop, day: day.dayNumber, position: [stop.lat, stop.lng] as LatLngTuple })),
      ),
    [trip],
  );
  const points = useMemo(() => stops.map((s) => s.position), [stops]);
  const center: LatLngTuple = points[0] ?? [20, 0];

  return (
    <MapContainer center={center} zoom={12} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={points} pathOptions={{ color: "#000746", weight: 3, opacity: 0.5, dashArray: "6 8" }} />
      {stops.map((stop, i) => (
        <CircleMarker
          key={`${stop.place}-${i}`}
          center={stop.position}
          radius={9}
          pathOptions={{ color: "#ffffff", weight: 2, fillColor: "#000746", fillOpacity: 1 }}
        >
          <Tooltip>
            Day {stop.day}: {stop.place}
          </Tooltip>
        </CircleMarker>
      ))}
      <FitToStops points={points} />
    </MapContainer>
  );
}

/** Zooms the map so every stop is visible. */
function FitToStops({ points }: { points: LatLngTuple[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [30, 30] });
  }, [map, points]);
  return null;
}
