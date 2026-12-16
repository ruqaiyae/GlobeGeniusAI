import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AuthProvider } from "@/contexts/AuthContext";
import { fontVariables } from "@/fonts";

export const metadata: Metadata = {
  title: "Globe Genius",
  description:
    "Plan your perfect trip with Globe Genius. Discover destinations, get personalized AI itineraries, check budgets and currency, save, share, and download your travel plans.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fontVariables} antialiased`}>
        <AuthProvider>
          {/* Lets keyboard users jump past the menu. Shows only when focused. */}
          <a
            href="#content"
            className="sr-only rounded-full bg-ocean px-5 py-2 font-montserrat text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:px-5 focus:py-2"
          >
            Skip to content
          </a>
          {/* Menus are left out of printed pages and PDFs */}
          <div className="print:hidden">
            <Header />
          </div>
          <div id="content" tabIndex={-1} className="outline-none">
            {children}
          </div>
          <div className="print:hidden">
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
