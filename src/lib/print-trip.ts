"use client";

// "Download as PDF" uses the browser's own print window, where people choose
// "Save as PDF". It needs no extra package, and the text stays selectable.
// The print: classes on the trip pages hide menus and buttons on paper.
export async function printTrip(title: string) {
  // Photos further down normally wait until you scroll to them. Load them
  // now, but never keep anyone waiting more than a few seconds.
  const photos = [...document.querySelectorAll<HTMLImageElement>("main img")];
  photos.forEach((img) => (img.loading = "eager"));
  await Promise.race([
    Promise.all(photos.map((img) => img.decode().catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, 6000)),
  ]);

  // The page title becomes the suggested file name.
  const before = document.title;
  document.title = title.replace(/[\\/:*?"<>|]+/g, " ").trim() || before;
  window.addEventListener("afterprint", () => (document.title = before), { once: true });
  window.print();
}
