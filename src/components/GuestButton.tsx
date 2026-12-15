"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { describeDemoError, signInDemo } from "@/lib/demo";
import { safeNextPath } from "@/lib/safe-next";

// "Continue as Guest" on the sign-in and sign-up pages: opens the shared
// demo account (see src/lib/demo.ts), with every feature available.
export default function GuestButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function continueAsGuest() {
    setBusy(true);
    setError("");
    try {
      await signInDemo();
      router.push(safeNextPath());
    } catch (err) {
      console.error("Demo sign-in failed", err);
      setError(describeDemoError(err));
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={continueAsGuest}
        disabled={busy}
        className="w-35 md:w-50 text-sm md:text-base bg-[#000746] text-white p-3 rounded-full my-5 cursor-pointer disabled:opacity-60"
      >
        {busy ? "Opening demo..." : "Continue as Guest"}
      </button>
      <p role="alert" className="mx-auto mb-4 w-[80%] text-red-700 empty:hidden">
        {error}
      </p>
    </div>
  );
}
