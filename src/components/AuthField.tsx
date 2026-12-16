import type { InputHTMLAttributes, ReactNode } from "react";

// Used by the sign-in and sign-up forms.
/** A label, its box, and any hint or problem, linked together for screen readers. */
export default function AuthField({
  id,
  label,
  optional = false,
  hint,
  problem,
  onChange,
  children,
  ...box
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  problem?: string;
  onChange: (value: string) => void;
  children?: ReactNode; // sits inside the right edge of the box
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "id">) {
  const note = problem ?? hint;
  return (
    <div className="mb-5 grid gap-1 text-left sm:grid-cols-[11rem_1fr] sm:gap-x-5">
      <label htmlFor={id} className="sm:pt-2 sm:text-right">
        {label}
        {optional && <span className="text-sm text-muted"> (optional)</span>}:
      </label>
      <div>
        <div className="relative">
          <input
            id={id}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!!problem}
            aria-describedby={note ? `${id}-note` : undefined}
            className={`h-11 w-full rounded border bg-white px-3 ${children ? "pr-12" : ""} ${
              problem ? "border-red-700" : "border-navy"
            }`}
            {...box}
          />
          {children}
        </div>
        {note && (
          <p id={`${id}-note`} className={`mt-1 text-sm ${problem ? "text-red-700" : "text-muted"}`}>
            {note}
          </p>
        )}
      </div>
    </div>
  );
}
