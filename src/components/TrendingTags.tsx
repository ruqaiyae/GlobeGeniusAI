import Link from "next/link";

// Each tag opens the Explore page with destinations that match it.
export default function TrendingTags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-3 md:gap-4 py-10 w-full mx-auto" aria-label="Explore by theme">
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={`/explore?tag=${encodeURIComponent(tag)}`}
            className="block rounded-full bg-sky px-5 py-2.5 font-montserrat font-semibold text-ocean transition hover:-translate-y-0.5 hover:bg-line active:translate-y-0 md:px-7 md:text-lg"
          >
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
