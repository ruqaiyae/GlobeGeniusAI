"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Links between the trip's four pages, shown as a row of tabs above the trip.
// On phones they wrap onto two rows, so all four stay visible.
const LINKS = [
  { label: "Overview", path: "" },
  { label: "Detailed Itinerary", path: "/itinerary" },
  { label: "Interactive Map", path: "/map" },
  { label: "Explore More", path: "/explore" },
];

export default function TripTabs({ basePath }: { basePath: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Trip pages" className="mx-auto max-w-6xl print:hidden">
      <ul className="flex flex-wrap gap-2 sm:gap-3">
        {LINKS.map((link) => {
          const href = basePath + link.path;
          const current = pathname === href;
          return (
            <li key={link.label}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-full px-4 font-montserrat text-[15px] font-semibold transition sm:px-6 sm:text-base ${
                  current ? "bg-ocean text-white" : "bg-sky text-navy hover:bg-line"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
