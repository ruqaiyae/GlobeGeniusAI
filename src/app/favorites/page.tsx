import type { Metadata } from "next";
import FavoritesList from "./FavoritesList";

export const metadata: Metadata = {
  title: "Your Travel Wishlist | Globe Genius",
  description: "The trips you saved, in one place.",
};

export default function FavoritesPage() {
  return <FavoritesList />;
}
