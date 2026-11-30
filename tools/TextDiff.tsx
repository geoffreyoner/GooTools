"use client";

import { useMemo, useState } from "react";
import { diffLines } from "diff";
import {
  ArrowLeftRight,
  Download,
  Eraser,
  FlaskConical,
  GitCompare,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Checkbox, Label, textareaClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { downloadText } from "@/lib/utils";

const SAMPLE_A = `GooTools roadmap

- JSON Formatter
- Base64 Encoder
- Hash Generator
- Timestamp Converter
- Image Compressor`;

const SAMPLE_B = `GooTools roadmap (Fase 1)

- JSON Formatter
- Base64 Encoder
- Text Case Converter
- Hash Generator
- Timestamp Converter
- Image Compressor
- JWT Decoder`;

export default function TextDiff() {
  const [original, setOriginal] = useState(SAMPLE_A);
  const [changed, setChanged] = useState(SAMPLE_B);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);

  const changes = useMemo(
    () => diffLines(original, changed, { ignoreWhitespace }),
    [original, changed, ignoreWhitespace],
  );

  const added = changes
    .filter((part) => part.added)
    .reduce((total, part) => total + part.count, 0);
  const removed = changes
    .filter((part) => part.removed)
    .reduce((total, part) => total + part.count, 0);
  const unchanged = changes
    .filter((part) => !part.added && !part.removed)
    .reduce((total, part) => total + part.count, 0);

  const diffText = useMemo(
    () =>
      changes
        .flatMap((part) => {
          const prefix = part.added ? "+" : part.removed ? "-" : " ";
          const content = part.value.endsWith("\n")
            ? part.value.slice(0, -1)
            : part.value;
          return content.split("\n").map((line) => `${prefix}${line}`);
        })
        .join("\n"),
    [changes],
  );

  const bothEmpty = !original && !changed;
  const identical = !bothEmpty && added === 0 && removed === 0;

  function swap() {
    setOriginal(changed);
    setChanged(original);
  }

  function clear() {
    setOriginal("");
    setChanged("");
  }

  function loadSample() {
    setOriginal(SAMPLE_A);
    setChanged(SAMPLE_B);
  }

  return (
    <div className="space-y-4">
      <Panel bodyClassName="flex flex-wrap items-center gap-3">
        <Checkbox
          id="ignore-whitespace"
          checked={ignoreWhitespace}
          onChange={setIgnoreWhitespace}
          label="Ignore leading/trailing whitespace"
        />
        <div className="ml-auto flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" onClick={loadSample}>
            <FlaskConical className="size-3.5" aria-hidden="true" />
            Sample
          </Button>
          <Button size="sm" variant="ghost" onClick={swap}>
            <ArrowLeftRight className="size-3.5" aria-hidden="true" />
            Swap sides
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={clear}
            disabled={!original && !changed}
          >
            <Eraser className="size-3.5" aria-hidden="true" />
            Clear
          </Button>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Original" subtitle="Before">
          <Label htmlFor="diff-original" hint={`${original.split("\n").length} lines`}>
            Text A
          </Label>
          <textarea
            id="diff-original"
            value={original}
            onChange={(event) => setOriginal(event.target.value)}
            placeholder="Paste the original text…"
            spellCheck={false}
            className={`${textareaClassName} min-h-52`}
          />
        </Panel>

        <Panel title="Changed" subtitle="After">
          <Label htmlFor="diff-changed" hint={`${changed.split("\n").length} lines`}>
            Text B
          </Label>
          <textarea
            id="diff-changed"
            value={changed}
            onChange={(event) => setChanged(event.target.value)}
            placeholder="Paste the changed text…"
            spellCheck={false}
            className={`${textareaClassName} min-h-52`}
          />
        </Panel>
      </div>

      <Panel
        title="Difference"
        subtitle={
          bothEmpty
            ? "Add text to compare"
            : identical
              ? "No differences"
              : `${added} added · ${removed} removed · ${unchanged} unchanged`
        }
        actions={
          <>
            <CopyButton value={diffText} label="Copy diff" disabled={bothEmpty} />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => downloadText(diffText, "gootools-diff.diff")}
              disabled={bothEmpty}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Download
            </Button>
          </>
        }
      >
        {bothEmpty ? (
          <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/50 p-6 text-center">
            <GitCompare className="size-7 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-foreground">
              Add text to both panes
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Differences are highlighted line by line as you type.
            </p>
          </div>
        ) : identical ? (
          <Alert tone="success">
            The two texts are identical{ignoreWhitespace ? " (ignoring surrounding whitespace)" : ""}.
          </Alert>
        ) : (
          <div className="max-h-[520px] overflow-auto rounded-lg border border-border bg-background font-mono text-[13px] leading-relaxed">
            {changes.map((part, partIndex) => {
              const content = part.value.endsWith("\n")
                ? part.value.slice(0, -1)
                : part.value;
              return content.split("\n").map((line, lineIndex) => (
                <div
                  key={`${partIndex}-${lineIndex}`}
                  className={
                    part.added
                      ? "flex gap-2 bg-emerald-500/10 px-3 py-0.5 text-emerald-900 dark:text-emerald-200"
                      : part.removed
                        ? "flex gap-2 bg-red-500/10 px-3 py-0.5 text-red-900 dark:text-red-200"
                        : "flex gap-2 px-3 py-0.5 text-foreground"
                  }
                >
                  <span
                    className="w-3 shrink-0 select-none text-muted-foreground"
                    aria-hidden="true"
                  >
                    {part.added ? "+" : part.removed ? "−" : " "}
                  </span>
                  <span className="whitespace-pre-wrap break-all">
                    {line || " "}
                  </span>
                </div>
              ));
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
