import { getExchangeRate } from "@/app/actions/rates";
import Insights from "@/components/Insights";
import { CURRENCIES } from "@/lib/currencies";

export default function TripInsights() {
  return (
    <div>
      <div>
        <div className="rounded-[20px] border border-line bg-white p-6 md:p-10 flex flex-col lg:flex-row-reverse items-center gap-10">
          {/* Right Text Content */}
          <div className="flex-1">
            <h2 className="font-montserrat text-navy font-semibold text-3xl md:text-4xl mb-4">
              Essential Trip Insights
            </h2>
            <p className="text-lg text-muted">
              We take the guesswork out of trip planning with typical budgets,
              today&apos;s currency rates and the best time to explore your
              destination.
            </p>

          </div>

          {/* Example card */}
          <div className="flex w-full flex-1 justify-center">
            <div className="w-full max-w-full">
              <div className="max-w-5xl mx-auto lg:py-10">
                <Insights
                  title="Paris, France"
                  bestTime={{
                    range: "March to May",
                    summary:
                      "Pleasant weather and cherry blossoms in spring",
                  }}
                  budget={{
                    summary:
                      "Each trip comes with a typical low and high estimate per person, so you know what to expect.",
                  }}
                  currency={{ base: "USD", target: "EUR", options: CURRENCIES, getRate: getExchangeRate }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
