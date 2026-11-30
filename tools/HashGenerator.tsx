"use client";

import { useEffect, useState } from "react";
import {
  Download,
  Eraser,
  FileUp,
  FlaskConical,
  Hash,
  Loader2,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Label, textareaClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import {
  HASH_ALGORITHMS,
  HASH_BITS,
  formatHashResults,
  hashBytes,
  type HashResults,
} from "@/lib/hash";
import { downloadText, formatBytes, readFileAsArrayBuffer } from "@/lib/utils";

const SAMPLE = "GooTools by Goomys — private by default.";

function HashRows({
  results,
  loading,
}: {
  results: HashResults | null;
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Computing hashes…
      </div>
    );
  }
  if (!results) {
    return (
      <div className="flex min-h-56 flex-col items-center justify-center text-center">
        <Hash className="size-7 text-muted-foreground" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-foreground">
          Hashes will appear here
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Enter text or choose a file to begin.
        </p>
      </div>
    );
  }
  return (
    <dl className="divide-y divide-border">
      {HASH_ALGORITHMS.map((algorithm) => (
        <div key={algorithm} className="py-2.5 first:pt-0 last:pb-0">
          <dt className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">
              {algorithm}{" "}
              <span className="font-normal text-muted-foreground">
                · {HASH_BITS[algorithm]} bit
              </span>
            </span>
            <CopyButton value={results[algorithm]} label="Copy" />
          </dt>
          <dd className="mt-1 break-all font-mono text-xs leading-relaxed text-foreground">
            {results[algorithm]}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function HashGenerator() {
  const [mode, setMode] = useState<"text" | "file">("text");
  const [text, setText] = useState(SAMPLE);
  const [textResults, setTextResults] = useState<HashResults | null>(null);
  const [textLoading, setTextLoading] = useState(true);
  const [textError, setTextError] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [fileResults, setFileResults] = useState<HashResults | null>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setTextLoading(true);
      try {
        const results = await hashBytes(new TextEncoder().encode(text));
        if (active) {
          setTextResults(results);
          setTextError(null);
        }
      } catch {
        if (active) {
          setTextResults(null);
          setTextError(
            "Web Crypto is unavailable. Open this page over HTTPS or localhost in a modern browser.",
          );
        }
      } finally {
        if (active) setTextLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [text]);

  async function handleFile(selected: File | undefined) {
    if (!selected) return;
    setFile(selected);
    setFileLoading(true);
    setFileError(null);
    setFileResults(null);
    try {
      const buffer = await readFileAsArrayBuffer(selected);
      const results = await hashBytes(new Uint8Array(buffer));
      setFileResults(results);
    } catch {
      setFileError(
        "Could not hash this file. Web Crypto requires HTTPS or localhost, and very large files may exceed browser memory.",
      );
    } finally {
      setFileLoading(false);
    }
  }

  const activeResults = mode === "text" ? textResults : fileResults;
  const activeError = mode === "text" ? textError : fileError;
  const activeLoading = mode === "text" ? textLoading : fileLoading;
  const activeLabel = mode === "text" ? "text" : file?.name ?? "file";

  return (
    <div className="space-y-4">
      <Tabs
        label="Hash input mode"
        value={mode}
        onChange={setMode}
        tabs={[
          { value: "text", label: "Text" },
          { value: "file", label: "File" },
        ]}
      />

      {activeError && <Alert tone="error">{activeError}</Alert>}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        {mode === "text" ? (
          <Panel
            title="Text input"
            actions={
              <>
                <Button size="sm" variant="ghost" onClick={() => setText(SAMPLE)}>
                  <FlaskConical className="size-3.5" aria-hidden="true" />
                  Sample
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setText("")}
                  disabled={!text}
                >
                  <Eraser className="size-3.5" aria-hidden="true" />
                  Clear
                </Button>
              </>
            }
          >
            <Label htmlFor="hash-text" hint={`${text.length} characters`}>
              UTF-8 text
            </Label>
            <textarea
              id="hash-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type or paste text…"
              spellCheck={false}
              className={`${textareaClassName} min-h-64`}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Hashes update automatically. UTF-8 encoding is used for all text.
            </p>
          </Panel>
        ) : (
          <Panel
            title="File input"
            subtitle="Hashed locally — never uploaded"
            actions={
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setFile(null);
                  setFileResults(null);
                  setFileError(null);
                }}
                disabled={!file && !fileResults && !fileError}
              >
                <Eraser className="size-3.5" aria-hidden="true" />
                Clear
              </Button>
            }
          >
            <Label htmlFor="hash-file">Choose a file</Label>
            <input
              id="hash-file"
              type="file"
              onChange={(event) => {
                void handleFile(event.target.files?.[0]);
                event.target.value = "";
              }}
              className="block w-full cursor-pointer rounded-lg border border-border bg-background p-2 text-xs text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground"
            />
            {file ? (
              <div className="mt-3 rounded-lg border border-border bg-background p-3">
                <p className="break-all text-xs font-medium text-foreground">
                  {file.name}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatBytes(file.size)} · {file.type || "unknown type"}
                </p>
              </div>
            ) : (
              <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/50 px-4 py-12 text-center">
                <FileUp className="size-6 text-muted-foreground" aria-hidden="true" />
                <p className="mt-2 text-xs text-muted-foreground">
                  Pick any file to compute six checksums.
                </p>
              </div>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Large files are read into memory once. MD5 and CRC32 are included for
              compatibility, not for security.
            </p>
          </Panel>
        )}

        <Panel
          title="Hashes & checksums"
          subtitle={`Computed from ${activeLabel}`}
          actions={
            <>
              <CopyButton
                value={activeResults ? formatHashResults(activeResults) : ""}
                label="Copy all"
                disabled={!activeResults}
              />
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  activeResults &&
                  downloadText(formatHashResults(activeResults), "gootools-hashes.txt")
                }
                disabled={!activeResults}
              >
                <Download className="size-3.5" aria-hidden="true" />
                Download
              </Button>
            </>
          }
        >
          <HashRows results={activeResults} loading={activeLoading} />
        </Panel>
      </div>
    </div>
  );
}
