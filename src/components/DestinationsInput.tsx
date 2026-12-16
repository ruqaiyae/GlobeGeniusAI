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
    <div className="flex w-full min-w-0 flex-col lg:flex-1">
      <label htmlFor="destination" className="mb-1 font-montserrat text-sm font-semibold text-navy">
        Where to?
      </label>
      <div className="relative">
        <MagnifyingGlassIcon
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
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
          className={`w-full rounded-xl border bg-white py-3 pl-10 pr-4 font-montserrat text-navy text-lg placeholder-muted focus:border-ocean focus:outline-none ${
            invalid ? "border-red-700" : "border-field"
          }`}
        />
      </div>
    </div>
  );
}
