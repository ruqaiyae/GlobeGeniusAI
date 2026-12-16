"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import { divIcon, type LatLngTuple } from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { hasLocation } from "@/lib/trip-helpers";
import type { Highlight, Stop, Trip } from "@/lib/trip-types";

// The big map on the Interactive Map page. Unlike the small Overview map,
// its stops are numbered buttons: click one, or Tab to it and press Enter,
// to see what's planned there.

type MapStop = Stop & { lat: number; lng: number; day: number; number: number };

export type PickedHighlight = {
  highlight: Highlight;
  pick: number; // goes up on every click, so picking the same one again works
};

export default function InteractiveLeafletMap({
  trip,
  day,
  picked,
}: {
  trip: Trip;
  day: number | null; // null shows every day
  picked: PickedHighlight | null;
}) {
  const stops = useMemo<MapStop[]>(
    () =>
      trip.days
        .filter((d) => day === null || d.dayNumber === day)
        .flatMap((d) => d.stops.filter(hasLocation).map((stop) => ({ ...stop, day: d.dayNumber })))
        .map((stop, i) => ({ ...stop, number: i + 1 })),
    [trip, day],
  );
  const points = useMemo(() => stops.map((s) => [s.lat, s.lng] as LatLngTuple), [stops]);

  return (
    <MapContainer center={points[0] ?? [20, 0]} zoom={12} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={points} pathOptions={{ color: "#000746", weight: 3, opacity: 0.5, dashArray: "6 8" }} />
      {stops.map((stop) => (
        <StopMarker key={`${day ?? "all"}-${stop.number}`} stop={stop} />
      ))}
      {picked && <HighlightPopup key={picked.pick} highlight={picked.highlight} />}
      <MoveMap points={points} picked={picked} />
    </MapContainer>
  );
}

function StopMarker({ stop }: { stop: MapStop }) {
  const icon = useMemo(() => {
    // Built as elements with textContent, never as an HTML string, because
    // the place name comes from the AI.
    const pin = document.createElement("span");
    pin.className =
      "flex h-full w-full items-center justify-center rounded-full border-2 border-white bg-navy font-montserrat text-xs font-semibold text-white shadow-md";
    const number = document.createElement("span");
    number.setAttribute("aria-hidden", "true");
    number.textContent = String(stop.number);
    const label = document.createElement("span");
    label.className = "sr-only";
    label.textContent = `Day ${stop.day}: ${stop.place}`;
    pin.append(number, label);
    return divIcon({ html: pin, className: "", iconSize: [30, 30], popupAnchor: [0, -14] });
  }, [stop]);

  return (
    <Marker position={[stop.lat, stop.lng]} icon={icon}>
      <Popup maxWidth={240}>
        <div className="font-lato text-sm text-gray-800">
          <strong className="block font-montserrat text-base text-navy">{stop.place}</strong>
          <span className="text-gray-600">Day {stop.day}</span>
          <ul className="mt-2 space-y-1">
            {stop.activities.map((a, i) => (
              <li key={i}>
                <span className="font-semibold">{a.time}</span> {a.description}
              </li>
            ))}
          </ul>
        </div>
      </Popup>
    </Marker>
  );
}

function HighlightPopup({ highlight }: { highlight: Highlight }) {
  return (
    <Popup position={[highlight.lat, highlight.lng]} autoPan={false} maxWidth={240}>
      <div className="font-lato text-sm text-gray-800">
        <strong className="block font-montserrat text-base text-coral-text">{highlight.name}</strong>
        <span className="mt-1 block">{highlight.description}</span>
      </div>
    </Popup>
  );
}

/** Shows every visible stop, or moves to the highlight that was just picked. */
function MoveMap({ points, picked }: { points: LatLngTuple[]; picked: PickedHighlight | null }) {
  const map = useMap();

  useEffect(() => {
    map.closePopup();
    if (points.length > 0) map.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
  }, [map, points]);

  useEffect(() => {
    if (!picked) return;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.setView([picked.highlight.lat, picked.highlight.lng], 15, { animate });
  }, [map, picked]);

  return null;
}
