import type { Metadata } from "next";
import { BugAntIcon, EnvelopeIcon } from "@heroicons/react/24/outline";
import { buttonOutline, buttonPrimary, PageTitle } from "@/components/ui/ui";
import { CONTACT_EMAIL, GITHUB_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us | Globe Genius",
  description: "Ask a question, share an idea or report a bug.",
};

const card = "flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-black/5";

export default function ContactPage() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-4xl px-4 pb-20 pt-12 sm:px-8">
      <PageTitle>Contact Us</PageTitle>
      <p className="mt-4 text-center font-lato text-lg text-gray-800">
        Questions, ideas or a bug to report? We&apos;d love to hear from you.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className={card}>
          <EnvelopeIcon className="h-10 w-10 text-coral-text" aria-hidden="true" />
          <h2 className="mt-4 font-montserrat text-xl font-semibold text-navy">Email us</h2>
          {/* The address is written out too, for anyone without a mail app set up */}
          <p className="mb-6 mt-2 select-all break-all font-lato text-lg text-gray-800">{CONTACT_EMAIL}</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`${buttonPrimary} mt-auto`}>
            Send an email
          </a>
        </section>
        <section className={card}>
          <BugAntIcon className="h-10 w-10 text-coral-text" aria-hidden="true" />
          <h2 className="mt-4 font-montserrat text-xl font-semibold text-navy">Found a bug?</h2>
          <p className="mb-6 mt-2 font-lato text-lg text-gray-800">
            Tell us what happened on GitHub. Reports there are public, so leave out personal details.
          </p>
          <a
            href={`${GITHUB_URL}/issues`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonOutline} mt-auto`}
          >
            View on GitHub
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </section>
      </div>
    </main>
  );
}
