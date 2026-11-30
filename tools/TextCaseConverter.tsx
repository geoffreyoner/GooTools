"use client";

import { useMemo, useState } from "react";
import { Download, Eraser, FlaskConical } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { Button } from "@/components/ui/Button";
import { Label, textareaClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { buildCaseVariants } from "@/lib/text-case";
import { downloadText } from "@/lib/utils";

const SAMPLE = "GooTools makes developer utilities fast, private and simple.";

export default function TextCaseConverter() {
  const [input, setInput] = useState(SAMPLE);
  const variants = useMemo(() => buildCaseVariants(input), [input]);
  const hasInput = input.trim().length > 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <Panel
        title="Input text"
        actions={
          <>
            <Button size="sm" variant="ghost" onClick={() => setInput(SAMPLE)}>
              <FlaskConical className="size-3.5" aria-hidden="true" />
              Sample
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                downloadText(
                  variants
                    .map((variant) => `${variant.label}: ${variant.value}`)
                    .join("\n"),
                  "gootools-text-cases.txt",
                )
              }
              disabled={!hasInput}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Download
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setInput("")}
              disabled={!input}
            >
              <Eraser className="size-3.5" aria-hidden="true" />
              Clear
            </Button>
          </>
        }
      >
        <Label htmlFor="case-input" hint={`${input.length} characters`}>
          Text
        </Label>
        <textarea
          id="case-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type or paste text here…"
          spellCheck={false}
          className={`${textareaClassName} min-h-56`}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Word boundaries are detected from spaces, punctuation and camelCase
          transitions.
        </p>
      </Panel>

      <div className="grid gap-3 sm:grid-cols-2">
        {variants.map((variant) => (
          <div
            key={variant.id}
            className="flex min-w-0 flex-col rounded-xl border border-border bg-card p-3 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {variant.label}
              </span>
              <CopyButton value={variant.value} label="Copy" />
            </div>
            <p className="mt-2 min-h-10 break-all font-mono text-sm leading-relaxed text-foreground">
              {hasInput ? (
                variant.value || <span className="text-muted-foreground">—</span>
              ) : (
                <span className="font-sans text-xs text-muted-foreground">
                  Output appears here
                </span>
              )}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
