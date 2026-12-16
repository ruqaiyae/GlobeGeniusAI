import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import DestinationCard from "../../components/DestinationCard";

export default function SearchDestinations() {
  return (
    <div>
      <div>
        <div className="rounded-[20px] border border-line bg-white p-6 md:p-10 flex flex-col lg:flex-row items-center gap-10">
          {/* Left Text Content */}
          <div className="flex-1">
            <h2 className="text-3xl md:text-4xl font-semibold font-montserrat text-navy mb-4">
              Search Destinations
            </h2>
            <p className="text-lg text-muted">
              Start your journey by searching for any destination around the
              world. Whether you have a dream spot in mind or you&apos;re
              exploring new ideas, we&apos;ll help you discover the perfect
              places to visit.
            </p>
          </div>

          {/* Picture made of real cards, drawn smaller on phones. inert: for show only */}
          <div inert aria-hidden="true" className="flex flex-1 justify-center font-montserrat [zoom:0.58] sm:[zoom:0.9] lg:[zoom:1]">
            <div className="relative flex items-center justify-center w-[480px] lg:w-full min-h-[600px]">
              {/* Center magnifying glass icon */}
              <MagnifyingGlassIcon className="w-40 text-line" />

              {/* Top Left Tag - Romantic*/}
              <div className="absolute top-34 left-18">
                <span className="px-6 py-2 bg-sky text-ocean rounded-full text-md font-semibold">
                  Romantic
                </span>
              </div>

              {/* Top Right Image - Lisbon */}
              <div className="absolute top-0 right-10">
                <DestinationCard
                  src="/trending-cards/lisbon.jpg"
                  alt="Lisbon"
                  className="w-38 h-58 rounded-3xl border border-line"
                />
              </div>

              {/* Middle Right Tag - Adventure */}
              <div className="absolute top-76 -right-4">
                <span className="px-6 py-2 bg-sky text-ocean rounded-full text-md font-semibold">
                  Adventure
                </span>
              </div>

              {/* Bottom Left Image - Rome */}
              <div className="absolute bottom-30 -left-2 ">
                <DestinationCard
                  src="/trending-cards/rome.jpg"
                  alt="Rome"
                  className="w-38 h-58 rounded-3xl border border-line"
                />
              </div>

              {/* Bottom Center Tag - Beaches */}
              <div className="absolute bottom-22 flex justify-center">
                <span className="px-6 py-2 bg-sky text-ocean rounded-full text-md font-semibold">
                  Beaches
                </span>
              </div>

              {/* Bottom Right Image - Bali*/}
              <div className="absolute -bottom-4 right-4 ">
                <DestinationCard
                  src="/trending-cards/bali.jpg"
                  alt="Bali"
                  className="w-38 h-58 rounded-3xl border border-line"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
