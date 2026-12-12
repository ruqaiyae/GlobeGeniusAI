"use client";
import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";
import { planUrl } from "@/lib/trip-helpers";
type Destination = {
  name: string;
  image: string;
};
export default function TrendingCards({
  destinations,
}: {
  destinations: Destination[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  // Paused while a card has keyboard focus, so it doesn't slide away.
  const [hasFocus, setHasFocus] = useState(false);
  // People who turn on "Reduce motion" in their system settings get no auto-scroll.
  const [reduceMotion, setReduceMotion] = useState(false);
  const [step, setStep] = useState(250);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(query.matches);
    const onChange = () => setReduceMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => {
      const firstCard = el.querySelector<HTMLElement>(":scope > *");
      if (!firstCard) return;
      const cardWidth = firstCard.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(el).columnGap || "0");
      setStep(cardWidth + gap);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };
  // Auto-scroll (paused on hover or keyboard focus, off for reduced motion)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || reduceMotion) return;
    const interval = setInterval(() => {
      if (!isHovering && !hasFocus) {
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
        if (atEnd) {
          el.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          el.scrollBy({ left: step, behavior: "smooth" });
        }
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [isHovering, hasFocus, step, reduceMotion]);
  return (
    <div className="flex items-center gap-1 md:gap-4">
      <button
        type="button"
        onClick={() => scroll("left")}
        aria-label="Scroll trending destinations left"
        className=" rounded-full p-2 hover:bg-white transition cursor-pointer"
      >
        <ChevronLeftIcon className="h-6 w-6 text-gray-700" aria-hidden="true" />
      </button>
      <div className="relative mt-6 w-[90%] mx-auto overflow-hidden">
        {/* Carousel Track */}
        <div
          ref={scrollRef}
          role="list"
          aria-label="Trending destinations"
          className="flex gap-2 px-4 py-1 scroll-smooth snap-x snap-mandatory md:gap-4 overflow-x-auto no-scrollbar"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onFocus={() => setHasFocus(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setHasFocus(false);
          }}
        >
          {destinations.map((destination) => (
            <Link
              key={destination.name}
              role="listitem"
              href={planUrl({ destinations: [destination.name] })}
              aria-label={`Plan a trip to ${destination.name}`}
              className="
              relative h-[200px] md:h-[350px] rounded-[10px] md:rounded-[30px] overflow-hidden flex-shrink-0 group
              snap-start
              w-[calc((110%)/3)]
              md:w-[calc((100%-2.9rem)/5)]
            "
            >
              {/* Image */}
              <Image
                src={destination.image}
                alt=""
                fill
                sizes="(max-width: 768px) 37vw, 18vw"
                className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
              />
              {/* Text Overlay */}
              <div className="absolute bottom-4 w-full text-center bg-[#0000005c] text-white font-montserrat text-sm md:text-2xl font-semibold drop-shadow-md">
                {destination.name}
              </div>
            </Link>
          ))}
        </div>
      </div>
      {/* Arrows */}
      <button
        type="button"
        onClick={() => scroll("right")}
        aria-label="Scroll trending destinations right"
        className="rounded-full p-2 hover:bg-white transition cursor-pointer"
      >
        <ChevronRightIcon className="h-6 w-6 text-gray-700" aria-hidden="true" />
      </button>
    </div>
  );
}
