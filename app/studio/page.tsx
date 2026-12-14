import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Studio } from "@/components/Studio";

export const metadata: Metadata = {
  title: "The episode desk",
  description:
    "Paste your own Gemini key, connect your channel, and render a captioned faceless Short in the browser — then upload it to YouTube. Free.",
  alternates: { canonical: "/studio" },
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function StudioPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const raw = params.topic;
  const topic = typeof raw === "string" ? raw.slice(0, 180) : "";

  return (
    <>
      <SiteHeader />
      <main className="studio-page">
        <Studio initialTopic={topic} />
      </main>
      <SiteFooter />
    </>
  );
}
