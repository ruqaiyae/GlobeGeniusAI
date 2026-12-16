import FavoriteCard from "@/components/FavoriteCard";

export default function SaveFavorites() {
  return (
    <div>
      <div>
        <div className="rounded-[20px] border border-line bg-white p-6 md:p-10 flex flex-col lg:flex-row items-center gap-10">
          {/* Left Text Content */}
          <div className="flex-1">
            <h2 className="text-3xl md:text-4xl font-semibold font-montserrat text-navy mb-4">
              Save to Favorites
            </h2>
            <p className="text-lg text-muted">
              Found a place you love? Save it to your Favorites so you can
              easily build your bucket list and come back when you&apos;re ready
              to plan.
            </p>
          </div>

          {/* Example cards, drawn smaller on phones. inert: for show only */}
          <div inert aria-hidden="true" className="mt-4 mb-14 flex w-[540px] justify-start [zoom:0.52] sm:[zoom:0.9] lg:w-auto lg:flex-1 lg:justify-center lg:[zoom:1]">
            {/* Favorites Card */}
            <div
              className="
                relative ml-6 lg:mx-auto
                w-[360px] lg:w-[420px]
                group
              "
            >
              {/* Back card */}
              <div
                className="
                  absolute pointer-events-none
                  -rotate-[-14deg] translate-x-38 translate-y-4  
                  shadow-[0_30px_70px_rgba(0,0,0,0.18)] ring-1 ring-line rounded-[28px]
                "
              >
                <FavoriteCard
                  title="Tokyo, Japan"
                  savedOn="2025-02-08"
                  imageUrl="/trending-cards/tokyo.jpg"
                  tags={[
                    { icon: "❤️", label: "Romantic" },
                    { icon: "🍽️", label: "Foodie" },
                    { icon: "🛍️", label: "Shopping" },
                  ]}
                  className="w-full"
                  onPreview={() => {}}
                  onRemove={() => {}}
                />
              </div>

              {/* Front card */}
              <div className="rotate-[-6deg] -translate-x-4 translate-y-2 rounded-[28px]">
                <FavoriteCard
                  title="Paris, France"
                  savedOn="2025-05-24"
                  imageUrl="/trending-cards/paris.jpg"
                  tags={[
                    { icon: "❤️", label: "Romantic" },
                    { icon: "🖼️", label: "Art & Museums" },
                    { icon: "🛍️", label: "Shopping" },
                  ]}
                  className="overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.18)] ring-1 ring-line"
                  onPreview={() => console.log("preview")}
                  onRemove={() => console.log("remove")}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
