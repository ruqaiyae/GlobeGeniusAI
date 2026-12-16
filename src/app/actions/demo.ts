"use server";
// Server Action behind "Continue as Guest". The signing key stays on the
// server; the browser only receives a pass to the demo account. The user id
// is fixed here and never taken from the browser, so this can't be used to
// get into anyone else's account.

import { signCustomToken } from "@/lib/demo-token";
import { DEMO_UID } from "@/lib/demo-uid";
import type { ActionResult } from "@/lib/trip-types";

export async function getDemoPass(): Promise<ActionResult<string>> {
  const email = process.env.DEMO_SIGNER_EMAIL;
  // Keys are stored on one line with "\n" written out, so turn those back into line breaks.
  const key = process.env.DEMO_SIGNER_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!email || !key) return { ok: false, error: "The demo account isn't set up yet." };
  try {
    return { ok: true, data: signCustomToken(DEMO_UID, email, key) };
  } catch (err) {
    // Log only the error code, so no part of the key can end up in the logs.
    console.error("[getDemoPass] could not sign:", (err as { code?: string })?.code ?? "unknown");
    return { ok: false, error: "The demo account isn't set up correctly yet." };
  }
}
