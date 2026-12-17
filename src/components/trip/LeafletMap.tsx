"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef } from "react";
import { divIcon, type LatLngTuple, type LeafletKeyboardEvent, type Marker as LeafletMarker } from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { hasLocation } from "@/lib/trip-helpers";
import type { Trip } from "@/lib/trip-types";

/** A stop picked on the map: which day, and its place in that day's list. */
export type PickedStop = { day: number; stop: number };

type MapStop = PickedStop & { place: string; position: LatLngTuple };

// The free OpenStreetMap map on the Overview page. Each stop shows its day
// number; choosing one shows that day's plan beside the map.
export default function LeafletMap({
  trip,
  picked,
  onPick,
}: {
  trip: Trip;
  picked: PickedStop | null;
  onPick: (stop: PickedStop | null) => void;
}) {
  // useMemo: work these out once per trip, so the map doesn't re-zoom on every render
  const stops = useMemo(
    () =>
      trip.days.flatMap((day) =>
        day.stops.flatMap((stop, i): MapStop[] =>
          hasLocation(stop) ? [{ day: day.dayNumber, stop: i, place: stop.place, position: [stop.lat, stop.lng] }] : [],
        ),
      ),
    [trip],
  );
  const points = useMemo(() => stops.map((s) => s.position), [stops]);

  return (
    <MapContainer center={points[0] ?? [20, 0]} zoom={12} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline
        positions={points}
        interactive={false}
        pathOptions={{ color: "#06245C", weight: 3, opacity: 0.5, dashArray: "6 8" }}
      />
      {stops.map((stop) => (
        <StopMarker
          key={`${stop.day}-${stop.stop}`}
          stop={stop}
          sameDay={picked?.day === stop.day}
          isPicked={picked?.day === stop.day && picked.stop === stop.stop}
          onPick={onPick}
        />
      ))}
      <ClearOnMapClick onClear={() => onPick(null)} />
      <FitToStops points={points} />
    </MapContainer>
  );
}

function StopMarker({
  stop,
  sameDay,
  isPicked,
  onPick,
}: {
  stop: MapStop;
  sameDay: boolean;
  isPicked: boolean;
  onPick: (stop: PickedStop) => void;
}) {
  const marker = useRef<LeafletMarker>(null);
  const icon = useMemo(() => {
    // Built as elements with textContent, never as an HTML string, because
    // the place name comes from the AI.
    const pin = document.createElement("span");
    pin.className = `flex h-full w-full items-center justify-center rounded-full border-2 border-white font-montserrat text-xs font-semibold text-white shadow-md ${
      sameDay ? "bg-coral" : "bg-navy"
    } ${isPicked ? "scale-125" : ""}`;
    const number = document.createElement("span");
    number.setAttribute("aria-hidden", "true");
    number.textContent = String(stop.day);
    const label = document.createElement("span");
    label.className = "sr-only";
    label.textContent = `Day ${stop.day}: ${stop.place}`;
    pin.append(number, label);
    return divIcon({ html: pin, className: "rounded-full", iconSize: [26, 26], tooltipAnchor: [12, 0] });
  }, [stop, sameDay, isPicked]);

  useEffect(() => {
    marker.current?.getElement()?.setAttribute("aria-pressed", String(isPicked));
  }, [icon, isPicked]);

  const pick = () => onPick({ day: stop.day, stop: stop.stop });
  return (
    <Marker
      ref={marker}
      position={stop.position}
      icon={icon}
      riseOnHover
      zIndexOffset={sameDay ? 1000 : 0}
      eventHandlers={{
        click: pick,
        // Leaflet doesn't treat Enter or Space as a click by itself.
        keydown: (e: LeafletKeyboardEvent) => {
          if (e.originalEvent.key !== "Enter" && e.originalEvent.key !== " ") return;
          e.originalEvent.preventDefault();
          pick();
        },
      }}
    >
      <Tooltip>
        Day {stop.day}: {stop.place}
      </Tooltip>
    </Marker>
  );
}

/** Clicking an empty part of the map goes back to every day. */
function ClearOnMapClick({ onClear }: { onClear: () => void }) {
  useMapEvents({ click: onClear });
  return null;
}

/** Zooms the map so every stop is visible. */
function FitToStops({ points }: { points: LatLngTuple[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [30, 30] });
  }, [map, points]);
  return null;
}
