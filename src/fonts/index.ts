// The app's two fonts, loaded from this folder (see README.md).
import localFont from "next/font/local";

// The unicode-range values say which letters an extra file covers. They are
// written out each time because Next.js needs plain values here.

// One Montserrat file covers every weight from 400 to 700.
const montserrat = localFont({
  src: "./montserrat-latin.woff2",
  weight: "400 700",
  variable: "--font-montserrat",
});
const montserratExt = localFont({
  src: "./montserrat-latin-ext.woff2",
  weight: "400 700",
  variable: "--font-montserrat-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});
const montserratVietnamese = localFont({
  src: "./montserrat-vietnamese.woff2",
  weight: "400 700",
  variable: "--font-montserrat-vi",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB",
    },
  ],
});

const lato = localFont({
  src: [
    { path: "./lato-latin-400.woff2", weight: "400" },
    { path: "./lato-latin-700.woff2", weight: "700" },
  ],
  variable: "--font-lato",
});
const latoExt = localFont({
  src: [
    { path: "./lato-latin-ext-400.woff2", weight: "400" },
    { path: "./lato-latin-ext-700.woff2", weight: "700" },
  ],
  variable: "--font-lato-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

/** Put on <body>: makes the fonts available to globals.css. */
export const fontVariables = [montserrat, montserratExt, montserratVietnamese, lato, latoExt]
  .map((font) => font.variable)
  .join(" ");
