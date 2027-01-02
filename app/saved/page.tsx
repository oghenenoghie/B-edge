import type { Metadata } from "next";
import { SavedWorks } from "@/components/art/SavedWorks";
import { PageIntro } from "@/components/common/PageIntro";

export const metadata: Metadata = {
  title: "Saved works",
  description: "The works you have saved while browsing the gallery.",
  robots: { index: false },
};

export default function SavedPage() {
  return (
    <main className="min-h-screen bg-gesso text-ink">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:py-20 md:px-10">
        <PageIntro
          eyebrow="Your selection"
          title="Saved works."
          description="The works you have marked while browsing. The list is kept in this browser, with no account needed."
        />
        <SavedWorks />
      </div>
    </main>
  );
}
