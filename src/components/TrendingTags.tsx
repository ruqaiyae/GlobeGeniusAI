import Link from "next/link";

// Each tag opens the Explore page with destinations that match it.
export default function TrendingTags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-4 md:gap-6 pb-18 pt-18 w-full mx-auto" aria-label="Explore by theme">
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={`/explore?tag=${encodeURIComponent(tag)}`}
            className="block rounded-full border border-gray-400 px-6 md:px-10 py-2 text-coral-text text-lg font-montserrat font-medium hover:bg-gray-200 shadow-md transition transform hover:-translate-y-1 active:translate-y-0 hover:cursor-pointer"
          >
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
