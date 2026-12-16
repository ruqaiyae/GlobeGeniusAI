import Link from "next/link";
import { buttonOutline, buttonPrimary, PageTitle } from "@/components/ui/ui";

/** Shown instead of a page that needs an account. `next` is where to return after signing in. */
export default function SignedOutPrompt({ title, text, next }: { title: string; text: string; next: string }) {
  const back = encodeURIComponent(next);
  return (
    <main className="mx-auto min-h-[60vh] max-w-xl px-4 py-16 text-center">
      <PageTitle>{title}</PageTitle>
      <p className="mt-6 font-lato text-lg text-gray-800">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href={`/sign-in?next=${back}`} className={buttonPrimary}>
          Sign In
        </Link>
        <Link href={`/sign-up?next=${back}`} className={buttonOutline}>
          Create Free Account
        </Link>
      </div>
    </main>
  );
}
