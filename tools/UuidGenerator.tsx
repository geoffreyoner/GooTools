"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Download,
  Eraser,
  Fingerprint,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Checkbox, Label, inputClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import { generateUlid, generateUuidV4 } from "@/lib/id";
import { downloadText } from "@/lib/utils";

type IdType = "uuid" | "ulid";

export default function UuidGenerator() {
  const [type, setType] = useState<IdType>("uuid");
  const [count, setCount] = useState("10");
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const regenerate = useCallback(() => {
    const parsed = Number(count);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1000) {
      setResults([]);
      setError("Count must be a whole number between 1 and 1,000.");
      return;
    }
    try {
      const generated = Array.from({ length: parsed }, () => {
        if (type === "ulid") {
          const ulid = generateUlid();
          return uppercase ? ulid : ulid.toLowerCase();
        }
        const uuid = generateUuidV4();
        const formatted = noHyphens ? uuid.replace(/-/g, "") : uuid;
        return uppercase ? formatted.toUpperCase() : formatted;
      });
      setResults(generated);
      setError(null);
    } catch {
      setResults([]);
      setError(
        "Secure random generation is unavailable in this browser. Use a modern browser over HTTPS or localhost.",
      );
    }
  }, [count, type, uppercase, noHyphens]);

  useEffect(() => {
    const timer = setTimeout(regenerate, 0);
    return () => clearTimeout(timer);
  }, [regenerate]);

  const output = results.join("\n");

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <Panel
        title="Options"
        actions={
          <Tabs
            label="Identifier type"
            value={type}
            onChange={setType}
            tabs={[
              { value: "uuid", label: "UUID v4" },
              { value: "ulid", label: "ULID" },
            ]}
          />
        }
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="id-count" hint="1 – 1,000">
              How many?
            </Label>
            <input
              id="id-count"
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              value={count}
              onChange={(event) => setCount(event.target.value)}
              className={inputClassName}
            />
          </div>

          <Checkbox
            id="id-uppercase"
            checked={uppercase}
            onChange={setUppercase}
            label="Uppercase output"
          />

          {type === "uuid" && (
            <Checkbox
              id="id-no-hyphens"
              checked={noHyphens}
              onChange={setNoHyphens}
              label="Remove hyphens"
            />
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={regenerate}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Generate
            </Button>
            <Button
              variant="ghost"
              onClick={() => setResults([])}
              disabled={results.length === 0}
            >
              <Eraser className="size-4" aria-hidden="true" />
              Clear
            </Button>
          </div>

          <div className="rounded-lg border border-border bg-background p-3 text-xs leading-relaxed text-muted-foreground">
            <p className="flex items-start gap-2">
              <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
              {type === "uuid"
                ? "UUID v4 uses 122 random bits, set with crypto.getRandomValues()."
                : "ULIDs embed the current millisecond and are lexicographically sortable."}
            </p>
          </div>
        </div>
      </Panel>

      <Panel
        title="Generated identifiers"
        subtitle={
          results.length > 0
            ? `${results.length} ${type.toUpperCase()}${results.length === 1 ? "" : "s"} · generated locally`
            : "Nothing generated yet"
        }
        actions={
          <>
            <CopyButton value={output} label="Copy all" disabled={!output} />
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                downloadText(output, `gootools-${type}s.txt`, "text/plain;charset=utf-8")
              }
              disabled={!output}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Download
            </Button>
          </>
        }
      >
        {error && <Alert tone="error">{error}</Alert>}

        {!error && results.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/50 p-6 text-center">
            <Fingerprint className="size-7 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-foreground">
              Your identifiers will appear here
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose a type and press Generate.
            </p>
          </div>
        )}

        {results.length > 0 && (
          <pre className="min-h-64 max-h-[560px] overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-relaxed text-foreground">
            {output}
          </pre>
        )}
      </Panel>
    </div>
  );
}
