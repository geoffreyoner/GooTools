import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Command, LockKeyhole, Sparkles } from "lucide-react";
import { HomeCatalog } from "@/components/home/HomeCatalog";
import { siteConfig, tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "GooTools — Fast, Private Client-Side Developer Tools",
  description:
    "12 free browser tools for developers and designers: JSON formatter, JWT decoder, Base64, hashing, image compression, Markdown preview and more. 100% client-side.",
  alternates: { canonical: "/" },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "GooTools",
  url: siteConfig.url,
  description: siteConfig.tagline,
  author: {
    "@type": "Person",
    name: "Goomys",
    url: siteConfig.authorUrl,
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />

      <section className="hero-glow border-b border-border">
        <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pb-14 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              by Goomys · {tools.length} tools · zero uploads
            </p>
            <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Small tools.{" "}
              <span className="text-primary">Zero uploads.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              A fast, private collection of everyday web and developer utilities.
              Everything runs inside your browser — your data never touches a
              server.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <LockKeyhole className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                100% client-side
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Command className="size-3.5" aria-hidden="true" />
                <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-sans text-[10px]">
                  Ctrl K
                </kbd>
                command palette
              </span>
              <Link
                href="#all-tools"
                className="inline-flex items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-primary"
              >
                Browse all tools
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        id="all-tools"
        className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
        aria-label="All GooTools tools"
      >
        <HomeCatalog />
      </section>
    </>
  );
}
