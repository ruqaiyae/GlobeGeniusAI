// Small building blocks shared by the new pages, styled after the Figma file.
import type { ReactNode } from "react";

/** Navy pill button (Figma: "Let's go!", "Tweak This Trip", ...) */
export const buttonPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-2.5 font-montserrat font-medium text-white shadow-md transition hover:bg-[#000759] hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 cursor-pointer";

/** Outlined pill button (Figma: "Surprise Me!", "Sign In") */
export const buttonOutline =
  "inline-flex items-center justify-center gap-2 rounded-full border border-navy bg-white px-6 py-2.5 font-montserrat font-medium text-navy transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer";

/** Big coral page heading, centred (Figma: "Your Journey At A Glance") */
export function PageTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h1
      className={`text-center font-montserrat text-3xl font-semibold tracking-tight text-coral-text sm:text-4xl md:text-5xl ${className}`}
    >
      {children}
    </h1>
  );
}

/** Coral section heading (Figma: "Map Your Journey", "Daily Highlights") */
export function SectionTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`font-montserrat text-2xl font-semibold text-coral-text md:text-3xl ${className}`}>{children}</h2>
  );
}

/** Error box with an optional "Try again" button. Announced to screen readers. */
export function ErrorMessage({
  message,
  onRetry,
  children,
}: {
  message: string;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  return (
    <div role="alert" className="mx-auto max-w-xl rounded-2xl bg-white p-6 text-center shadow-md ring-1 ring-black/5">
      <p className="font-montserrat text-lg font-semibold text-navy">Something went wrong</p>
      <p className="mt-2 text-gray-700">{message}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {onRetry && (
          <button type="button" onClick={onRetry} className={buttonPrimary}>
            Try again
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

/** A spinning circle with a text label for screen readers. */
export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-10">
      <span
        aria-hidden="true"
        className="h-10 w-10 rounded-full border-4 border-navy/20 border-t-navy motion-safe:animate-spin"
      />
      <span className="font-montserrat text-navy">{label}</span>
    </div>
  );
}
