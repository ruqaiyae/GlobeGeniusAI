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
              <img
                src="/temp-itinerary.png"
                alt="temp itinerary of Paris"
                className="rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
