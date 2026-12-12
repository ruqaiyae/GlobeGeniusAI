/**
 * Where to go after signing in: the page in "?next=" if there is one.
 * Only paths inside this app are allowed ("/trip/..."), never another
 * website ("https://..." or "//evil.com"), so a link can't send someone
 * to a fake site after they sign in.
 */
export function safeNextPath(fallback = "/"): string {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
