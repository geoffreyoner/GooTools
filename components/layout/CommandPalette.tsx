"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { categories, categoryStyles, tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return tools;
    return tools.filter((tool) =>
      [
        tool.name,
        tool.description,
        tool.tags.join(" "),
        categoryNames.get(tool.category) ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);
  const openPalette = useCallback(() => {
    setQuery("");
    setActive(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) close();
        else openPalette();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("gootools:command", openPalette);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("gootools:command", openPalette);
    };
  }, [open, close, openPalette]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const current = results[active];
    if (!current) return;
    document
      .getElementById(`command-item-${current.slug}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open, results]);

  function select(slug: string) {
    close();
    router.push(`/tools/${slug}`);
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const current = results[active];
      if (current) select(current.slug);
    }
  }

  function onDialogClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) close();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onClick={onDialogClick}
      aria-label="Search GooTools"
      className="m-auto w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-2 border-b border-border px-3">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onInputKeyDown}
          placeholder="Search tools, tags or categories…"
          aria-label="Search tools"
          aria-controls="command-results"
          aria-activedescendant={
            results[active] ? `command-item-${results[active].slug}` : undefined
          }
          autoComplete="off"
          spellCheck={false}
          className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground">
          Esc
        </kbd>
      </div>

      <div
        id="command-results"
        role="listbox"
        aria-label="Matching tools"
        className="max-h-[min(60vh,26rem)] overflow-y-auto p-2"
      >
        {results.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            No tool matches “{query.trim()}”.
          </p>
        ) : (
          results.map((tool, index) => {
            const Icon = tool.icon;
            const style = categoryStyles[tool.category];
            return (
              <button
                key={tool.slug}
                id={`command-item-${tool.slug}`}
                type="button"
                role="option"
                aria-selected={index === active}
                onMouseMove={() => setActive(index)}
                onClick={() => select(tool.slug)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                  index === active ? "bg-muted" : "hover:bg-muted/60",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-md",
                    style.tint,
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {tool.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {categoryNames.get(tool.category)}
                  </span>
                </span>
                {index === active && (
                  <CornerDownLeft
                    className="size-3.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
        <span>↑↓ to navigate · ↵ to open</span>
        <span className="inline-flex items-center gap-1">
          <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-sans">
            Ctrl
          </kbd>
          <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-sans">
            K
          </kbd>
        </span>
      </div>
    </dialog>
  );
}
