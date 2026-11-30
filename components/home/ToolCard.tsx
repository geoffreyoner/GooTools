import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categoryStyles, getCategory, type Tool } from "@/lib/tools";
import { cn } from "@/lib/utils";

export function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  const category = getCategory(tool.category);
  const style = categoryStyles[tool.category];

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-lg",
            style.tint,
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <ArrowUpRight
          className="size-4 text-muted-foreground/50 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-foreground">{tool.name}</h3>
      <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
        {tool.description}
      </p>
      <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        <span className={cn("size-1.5 rounded-full", style.dot)} aria-hidden="true" />
        {category.name}
      </p>
    </Link>
  );
}
