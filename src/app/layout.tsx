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
          {/* Menus are left out of printed pages and PDFs */}
          <div className="print:hidden">
            <Header />
          </div>
          {children}
          <div className="print:hidden">
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
