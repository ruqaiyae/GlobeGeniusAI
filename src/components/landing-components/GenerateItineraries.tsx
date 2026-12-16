import Image from "next/image";

export default function GenerateItineraries() {
  return (
    <div>
      <div>
        <div className="rounded-[20px] border border-line bg-white p-6 md:p-10 flex flex-col lg:flex-row-reverse items-center gap-10">
          {/* Right Text Content */}
          <div className="flex-1">
            <h2 className="font-montserrat text-navy font-semibold text-3xl md:text-4xl mb-4">
              AI Generated Itineraries
            </h2>
            <p className="text-lg text-muted">
              Tell us where and when, and our AI will build the perfect trip
              plan for you, instantly.
            </p>
          </div>

          {/* Left Image Content */}
          <div className="flex-1 flex justify-center">
            <div className="w-full max-w-md">
              <Image
                src="/temp-itinerary.png"
                alt="An example trip: 3 days in Paris, with a plan and photo for each day"
                width={1046}
                height={1404}
                sizes="(max-width: 640px) 90vw, 448px"
                className="h-auto w-full rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
