import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

// The value and onChange props are optional so the input still works on its
// own; the landing search form passes them to read what was typed.
export default function DestinationInput({
  value,
  onChange,
  invalid = false,
  errorId,
}: {
  value?: string;
  onChange?: (value: string) => void;
  invalid?: boolean;
  errorId?: string;
}) {
  return (
    <div className="flex w-full flex-col md:w-auto">
      <label htmlFor="destination" className="mb-1 ml-2 mr-3 text-gray-700 font-montserrat text-xl font-medium">
        Search Destination:
      </label>
      <div className="relative">
        <MagnifyingGlassIcon
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
          aria-hidden="true"
        />
        <input
          id="destination"
          name="destination"
          type="text"
          placeholder="City/Country"
          autoComplete="off"
          maxLength={100}
          value={value}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          className={`w-full md:w-126 rounded-xl border bg-white py-3 pl-10 pr-4 font-montserrat text-black text-lg placeholder-gray-500 focus:border-blue-900 focus:outline-none ${
            invalid ? "border-red-700" : "border-gray-300"
          }`}
        />
      </div>
    </div>
  );
}
