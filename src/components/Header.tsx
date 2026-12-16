"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { isDemoUser } from "@/lib/demo";
import {
  faHeart,
  faUser,
  faBars,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";
import Link from "next/link";
import { Logo } from "@/components/UI components/Logo";
import { useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/firebase/config";
import { usePathname } from "next/navigation";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user] = useAuthState(auth);

  const pathname = usePathname();

  const isFavoritesPage = pathname === "/favorites";
  const heartIcon = isFavoritesPage ? faHeart : faHeartRegular;

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      setIsMenuOpen(false);
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <>
      <nav className="flex h-20 w-full items-center justify-between border-b border-line bg-white px-3 md:h-24 md:px-10 lg:px-14">
        <Link href="/" className="cursor-pointer">
          <Logo />
        </Link>
        <div className="hidden md:flex items-center ">
          <div className="flex whitespace-nowrap space-x-6 lg:space-x-12 xl:space-x-26 mr-0 lg:mr-6 xl:mr-16">
            <Link
              href="/"
              className="font-montserrat text-navy text-lg hover:underline font-semibold"
            >
              Home
            </Link>
            <Link
              href="/explore"
              className="font-montserrat text-navy text-lg hover:underline font-semibold"
            >
              Explore
            </Link>
            <Link
              href="/about-us"
              className="font-montserrat text-navy text-lg hover:underline font-semibold"
            >
              About us
            </Link>
          </div>
          {user && (
            <Link
              href="/favorites"
              className="p-2 rounded-full transition-colors"
              title="Favorites"
              aria-label="Favorites"
            >
              <FontAwesomeIcon
                icon={heartIcon}
                className="text-navy ml-4 lg:ml-8 xl:ml-12"
                size="lg"
              />
            </Link>
          )}
          <button
            aria-label="Account menu"
            aria-expanded={isMenuOpen}
            className="p-2 rounded-full ml-2 flex items-center space-x-2"
            onClick={() => setIsMenuOpen(true)}
          >
            <FontAwesomeIcon
              icon={faUser}
              className="text-navy ml-2 md:ml-4 lg:ml-6 cursor-pointer"
              size="lg"
            />
          </button>
        </div>

        <div className="md:hidden flex items-center space-x-2">
          {user && (
            <Link
              href="/favorites"
              className="p-2 rounded-full transition-colors"
              title="Favorites"
              aria-label="Favorites"
            >
              <FontAwesomeIcon
                icon={heartIcon}
                className="text-navy h-8 w-8"
              />
            </Link>
          )}
          <button
            aria-label="Account menu"
            aria-expanded={isMenuOpen}
            className="p-2 rounded-full"
            onClick={() => setIsMenuOpen(true)}
          >
            <FontAwesomeIcon
              icon={faUser}
              className="cursor-pointer text-navy h-6 w-6"
            />
          </button>
          <button
            aria-label="Main menu"
            aria-expanded={isMobileMenuOpen}
            className="p-2 rounded-full"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <FontAwesomeIcon
              icon={isMobileMenuOpen ? faTimes : faBars}
              className="h-6 w-6 text-navy"
            />
          </button>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-navy/20 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Navigation Dropdown */}
      {isMobileMenuOpen && (
        <div className="absolute top-20 right-2 rounded-xl border border-line bg-white shadow-lg p-4 z-50 w-32 md:hidden">
          <div className="flex flex-col space-y-2">
            <Link
              href="/"
              className="font-montserrat text-sm text-navy font-bold hover:bg-sky p-3 rounded transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/explore"
              className="font-montserrat text-sm text-navy font-bold hover:bg-sky p-3 rounded transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Explore
            </Link>
            <Link
              href="/about-us"
              className="font-montserrat text-sm text-navy font-bold hover:bg-sky p-3 rounded transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              About us
            </Link>
          </div>
        </div>
      )}

      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-navy/20 z-40"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {isMenuOpen && (
        <div className="absolute top-20 right-4 md:top-24 rounded-xl border border-line bg-white shadow-lg p-4 z-50 w-32">
          <div className="flex flex-col space-y-2">
            {user ? (
              <div className="flex flex-col">
                <span className="text-left font-montserrat text-sm font-bold text-muted mb-1 p-2">
                  {isDemoUser(user) ? "Guest" : user.displayName || "User"}
                </span>
                <button
                  onClick={handleSignOut}
                  className="text-left text-navy p-2 hover:bg-sky rounded font-medium transition-colors"
                >
                  <span className="font-montserrat text-sm">Sign Out</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="text-left text-navy p-2 hover:bg-sky rounded font-medium block transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="font-montserrat text-sm">Sign In</span>
                </Link>
                <Link
                  href="/sign-up"
                  className="text-left text-navy p-2 hover:bg-sky rounded font-medium block transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="font-montserrat text-sm">Sign Up</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
