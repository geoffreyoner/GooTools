import Link from "next/link";
import { Infinity as InfinityIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="GooTools home"
      className={cn(
        "group inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        className,
      )}
    >
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-6">
        <InfinityIcon className="size-5" aria-hidden="true" />
      </span>
      <span className="text-base font-bold tracking-tight text-foreground">
        GooTools
      </span>
    </Link>
  );
}
