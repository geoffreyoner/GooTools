"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Download,
  Eraser,
  FlaskConical,
  Link2,
  Plus,
  Trash2,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Label, inputClassName, textareaClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import { downloadText } from "@/lib/utils";

const SAMPLE_TEXT = "https://example.com/search?q=hello world&lang=id";
const SAMPLE_URL =
  "https://goomys:secret@example.com:8443/tools/base64?q=hello%20world&lang=id&tag=privacy#output";
const INITIAL_PARSED = new URL(SAMPLE_URL);
const INITIAL_PARAMS = Array.from(INITIAL_PARSED.searchParams.entries());

type Mode = "codec" | "parse";

export default function UrlCodec() {
  const [mode, setMode] = useState<Mode>("codec");

  const [textInput, setTextInput] = useState(SAMPLE_TEXT);
  const [textOutput, setTextOutput] = useState(encodeURIComponent(SAMPLE_TEXT));
  const [textError, setTextError] = useState<string | null>(null);

  const [urlInput, setUrlInput] = useState(SAMPLE_URL);
  const [params, setParams] = useState<Array<[string, string]>>(INITIAL_PARAMS);

  const parsed = useMemo(() => {
    try {
      return new URL(urlInput.trim());
    } catch {
      return null;
    }
  }, [urlInput]);

  function updateUrl(value: string) {
    setUrlInput(value);
    try {
      const next = new URL(value.trim());
      setParams(Array.from(next.searchParams.entries()));
    } catch {
      setParams([]);
    }
  }

  const previewUrl = useMemo(() => {
    if (!parsed) return "";
    const url = new URL(parsed.toString());
    url.search = "";
    for (const [key, value] of params) {
      if (key) url.searchParams.append(key, value);
    }
    return url.toString();
  }, [parsed, params]);

  function encodeText() {
    if (!textInput) {
      setTextError("Enter some text to encode.");
      return;
    }
    try {
      setTextOutput(encodeURIComponent(textInput));
      setTextError(null);
    } catch {
      setTextError("Could not encode this text.");
    }
  }

  function decodeText() {
    if (!textInput) {
      setTextError("Enter an encoded string to decode.");
      return;
    }
    try {
      setTextOutput(decodeURIComponent(textInput));
      setTextError(null);
    } catch {
      setTextOutput("");
      setTextError(
        "This input contains an invalid percent-escape (for example %ZZ). Check the string and try again.",
      );
    }
  }

  function swapText() {
    setTextInput(textOutput);
    setTextOutput(textInput);
    setTextError(null);
  }

  function updateParam(index: number, position: 0 | 1, value: string) {
    setParams((current) =>
      current.map((entry, entryIndex) => {
        if (entryIndex !== index) return entry;
        return position === 0 ? [value, entry[1]] : [entry[0], value];
      }),
    );
  }

  function removeParam(index: number) {
    setParams((current) => current.filter((_, entryIndex) => entryIndex !== index));
  }

  const rows = parsed
    ? [
        { label: "Protocol", value: parsed.protocol },
        { label: "Host", value: parsed.host },
        { label: "Hostname", value: parsed.hostname },
        { label: "Port", value: parsed.port || "(default)" },
        { label: "Path", value: parsed.pathname },
        { label: "Hash", value: parsed.hash || "(none)" },
        { label: "Origin", value: parsed.origin },
      ]
    : [];

  return (
    <div className="space-y-4">
      <Tabs
        label="URL tool mode"
        value={mode}
        onChange={setMode}
        tabs={[
          { value: "codec", label: "Encode / Decode" },
          { value: "parse", label: "Parse URL & Query" },
        ]}
      />

      {mode === "codec" ? (
        <>
          {textError && <Alert tone="error">{textError}</Alert>}
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Input"
              actions={
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setTextInput(SAMPLE_TEXT);
                      setTextOutput(encodeURIComponent(SAMPLE_TEXT));
                      setTextError(null);
                    }}
                  >
                    <FlaskConical className="size-3.5" aria-hidden="true" />
                    Sample
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setTextInput("");
                      setTextOutput("");
                      setTextError(null);
                    }}
                    disabled={!textInput && !textOutput}
                  >
                    <Eraser className="size-3.5" aria-hidden="true" />
                    Clear
                  </Button>
                </>
              }
            >
              <Label htmlFor="url-text-input" hint={`${textInput.length} characters`}>
                Text or encoded URL
              </Label>
              <textarea
                id="url-text-input"
                value={textInput}
                onChange={(event) => setTextInput(event.target.value)}
                placeholder="https://example.com/search?q=hello world"
                spellCheck={false}
                className={`${textareaClassName} min-h-52`}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="primary" onClick={encodeText} disabled={!textInput}>
                  <Link2 className="size-4" aria-hidden="true" />
                  Encode
                </Button>
                <Button onClick={decodeText} disabled={!textInput}>
                  <Link2 className="size-4" aria-hidden="true" />
                  Decode
                </Button>
                <Button
                  variant="ghost"
                  onClick={swapText}
                  disabled={!textOutput}
                  title="Move output to input"
                >
                  <ArrowLeftRight className="size-4" aria-hidden="true" />
                  Swap
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Uses <code className="font-mono">encodeURIComponent</code> /{" "}
                <code className="font-mono">decodeURIComponent</code>.
              </p>
            </Panel>

            <Panel
              title="Output"
              subtitle="Percent-encoded or decoded text"
              actions={
                <>
                  <CopyButton value={textOutput} />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => downloadText(textOutput, "gootools-url.txt")}
                    disabled={!textOutput}
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    Download
                  </Button>
                </>
              }
            >
              <pre className="min-h-52 max-h-[420px] overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-relaxed text-foreground">
                {textOutput || "Output appears here…"}
              </pre>
            </Panel>
          </div>
        </>
      ) : (
        <>
          <Panel
            title="Full URL"
            subtitle="Credentials, path, query and hash are all kept locally"
            actions={
              <Button
                size="sm"
                variant="ghost"
                onClick={() => updateUrl(SAMPLE_URL)}
              >
                <FlaskConical className="size-3.5" aria-hidden="true" />
                Sample
              </Button>
            }
          >
            <Label htmlFor="url-parse-input" hint="Include the scheme, e.g. https://">
              URL
            </Label>
            <input
              id="url-parse-input"
              value={urlInput}
              onChange={(event) => updateUrl(event.target.value)}
              placeholder="https://example.com/path?q=hello#section"
              spellCheck={false}
              className={`${inputClassName} font-mono`}
            />
            {!parsed && (
              <Alert tone="error" className="mt-3">
                This is not a valid absolute URL. Make sure it starts with{" "}
                <code className="font-mono">https://</code> or another scheme.
              </Alert>
            )}
          </Panel>

          {parsed && (
            <>
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                <Panel title="Parsed parts">
                  <dl className="divide-y divide-border">
                    {rows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0"
                      >
                        <dt className="text-xs text-muted-foreground">{row.label}</dt>
                        <dd className="flex min-w-0 items-center gap-2">
                          <span className="break-all text-right font-mono text-xs text-foreground">
                            {row.value}
                          </span>
                          <CopyButton value={row.value} label="Copy" />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Panel>

                <Panel
                  title="Query parameters"
                  subtitle={`${params.length} parameter${params.length === 1 ? "" : "s"}`}
                  actions={
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setParams((current) => [...current, ["", ""]])}
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                        Add
                      </Button>
                      <CopyButton value={previewUrl} label="Copy URL" />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          downloadText(previewUrl, "gootools-url.txt")
                        }
                      >
                        <Download className="size-3.5" aria-hidden="true" />
                        Download
                      </Button>
                    </>
                  }
                >
                  {params.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border bg-background/50 p-6 text-center text-xs text-muted-foreground">
                      This URL has no query parameters. Add one to build a new URL.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {params.map(([key, value], index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            value={key}
                            onChange={(event) => updateParam(index, 0, event.target.value)}
                            placeholder="key"
                            aria-label={`Parameter ${index + 1} key`}
                            className={`${inputClassName} font-mono`}
                          />
                          <input
                            value={value}
                            onChange={(event) => updateParam(index, 1, event.target.value)}
                            placeholder="value"
                            aria-label={`Parameter ${index + 1} value`}
                            className={`${inputClassName} font-mono`}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeParam(index)}
                            aria-label={`Remove parameter ${index + 1}`}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4">
                    <Label htmlFor="url-preview" hint="Encoded automatically">
                      Rebuilt URL
                    </Label>
                    <pre
                      id="url-preview"
                      className="max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-background p-3 font-mono text-xs text-foreground"
                    >
                      {previewUrl}
                    </pre>
                  </div>
                </Panel>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
