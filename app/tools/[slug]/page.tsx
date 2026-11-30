import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { ToolCard } from "@/components/home/ToolCard";
import { ToolRenderer } from "@/components/tools/ToolRenderer";
import {
  categoryStyles,
  getCategory,
  getTool,
  siteConfig,
  tools,
} from "@/lib/tools";
import { cn } from "@/lib/utils";

type ToolPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};

  const path = `/tools/${tool.slug}`;
  return {
    title: tool.name,
    description: tool.description,
    keywords: tool.tags,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: `${tool.name} | GooTools by Goomys`,
      description: tool.description,
      url: path,
      siteName: "GooTools",
    },
    twitter: {
      card: "summary",
      title: `${tool.name} | GooTools`,
      description: tool.description,
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const category = getCategory(tool.category);
  const style = categoryStyles[tool.category];
  const Icon = tool.icon;

  const related = tools
    .filter((item) => item.slug !== tool.slug && item.category === tool.category)
    .concat(tools.filter((item) => item.slug !== tool.slug && item.category !== tool.category))
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.description,
    url: `${siteConfig.url}/tools/${tool.slug}`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Person",
      name: siteConfig.author,
      url: siteConfig.authorUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          All tools
        </Link>

        <header className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start">
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-xl",
              style.tint,
            )}
          >
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
                  style.tint,
                )}
              >
                <span className={cn("size-1.5 rounded-full", style.dot)} aria-hidden="true" />
                {category.name}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                <LockKeyhole className="size-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                100% client-side
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                <ShieldCheck className="size-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                No upload
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {tool.name}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {tool.description}
            </p>
          </div>
        </header>

        <div className="mt-8">
          <ToolRenderer slug={tool.slug} />
        </div>

        <section className="mt-12" aria-labelledby="related-tools">
          <h2 id="related-tools" className="text-sm font-semibold text-foreground">
            Related tools
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ToolCard key={item.slug} tool={item} />
            ))}
          </div>
        </section>

        <p className="mt-10 text-xs text-muted-foreground">
          Part of{" "}
          <Link href="/" className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-primary">
            GooTools
          </Link>{" "}
          by Goomys. Processing happens entirely in your browser — nothing is sent
          to a server.
        </p>
      </div>
    </>
  );
}
