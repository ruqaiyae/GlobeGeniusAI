// The From and To date pickers. All props are optional so they still work on
// their own; the landing search form passes them to read and check the dates.
type DateProps = {
  from?: string;
  to?: string;
  onFromChange?: (value: string) => void;
  onToChange?: (value: string) => void;
  /** earliest date that can be picked, "YYYY-MM-DD" */
  min?: string;
  invalid?: boolean;
  errorId?: string;
};

const inputClass =
  "w-full sm:w-48 rounded-xl border bg-white py-3 px-4 font-montserrat text-lg text-gray-700 focus:border-blue-900 focus:outline-none hover:cursor-pointer";

export function Date({ from, to, onFromChange, onToChange, min, invalid = false, errorId }: DateProps) {
  const border = invalid ? "border-red-700" : "border-gray-300";
  return (
    <>
      {/* from date input */}

      <div className="flex min-w-0 flex-1 flex-col sm:flex-none">
        <label htmlFor="trip-from" className="mb-1 ml-2 text-gray-700 font-montserrat text-xl font-medium">
          From:
        </label>
        <input
          id="trip-from"
          name="from"
          type="date"
          min={min}
          value={from}
          onChange={onFromChange ? (e) => onFromChange(e.target.value) : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          className={`${inputClass} ${border}`}
        />
      </div>

      {/* to date input*/}

      <div className="flex min-w-0 flex-1 flex-col sm:flex-none">
        <label htmlFor="trip-to" className="mb-1 ml-2 text-gray-700 font-montserrat text-xl font-medium ">
          To:
        </label>
        <input
          id="trip-to"
          name="to"
          type="date"
          min={from || min}
          value={to}
          onChange={onToChange ? (e) => onToChange(e.target.value) : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          className={`${inputClass} ${border}`}
        />
      </div>
    </>
  );
}
