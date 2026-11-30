"use client";

import { useState, type ReactNode } from "react";
import {
  Braces,
  Download,
  Eraser,
  FlaskConical,
  ListTree,
  Minimize2,
  Wand2,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Label, textareaClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import { downloadText } from "@/lib/utils";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

const SAMPLE = `{
  "name": "GooTools",
  "author": "Goomys",
  "private": true,
  "tools": [
    { "slug": "json-formatter", "category": "data", "live": true },
    { "slug": "base64", "category": "security", "live": true }
  ],
  "stats": { "uploads": 0, "tools": 12 }
}`;

const SAMPLE_VALUE = JSON.parse(SAMPLE) as JsonValue;

function describeError(text: string, error: unknown): string {
  const message = error instanceof Error ? error.message : "Invalid JSON.";
  if (/line \d+/i.test(message)) return message;
  const match = message.match(/position (\d+)/i);
  if (!match) return message;
  const position = Number(match[1]);
  const before = text.slice(0, position);
  const line = before.split("\n").length;
  const column = position - before.lastIndexOf("\n");
  return `${message} (line ${line}, column ${column})`;
}

function JsonTree({ value }: { value: JsonValue }) {
  return (
    <div className="font-mono text-xs leading-relaxed">
      {renderNode(value, 0)}
    </div>
  );
}

function renderNode(value: JsonValue, depth: number): ReactNode {
  if (value === null) {
    return <span className="text-rose-600 dark:text-rose-400">null</span>;
  }
  if (typeof value === "string") {
    return (
      <span className="break-all text-emerald-700 dark:text-emerald-400">
        {JSON.stringify(value)}
      </span>
    );
  }
  if (typeof value === "number") {
    return <span className="text-amber-700 dark:text-amber-400">{value}</span>;
  }
  if (typeof value === "boolean") {
    return <span className="text-violet-700 dark:text-violet-400">{String(value)}</span>;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-muted-foreground">[]</span>;
    return (
      <details open={depth < 2}>
        <summary className="text-muted-foreground">
          Array <span className="text-foreground">[{value.length}]</span>
        </summary>
        <ul className="ml-3 border-l border-border pl-3">
          {value.map((item, index) => (
            <li key={index} className="py-0.5">
              <span className="mr-1 text-sky-700 dark:text-sky-400">{index}:</span>
              {renderNode(item, depth + 1)}
            </li>
          ))}
        </ul>
      </details>
    );
  }
  const entries = Object.entries(value);
  if (entries.length === 0) return <span className="text-muted-foreground">{"{}"}</span>;
  return (
    <details open={depth < 2}>
      <summary className="text-muted-foreground">
        Object <span className="text-foreground">{"{" + entries.length + "}"}</span>
      </summary>
      <ul className="ml-3 border-l border-border pl-3">
        {entries.map(([key, item]) => (
          <li key={key} className="py-0.5">
            <span className="mr-1 text-sky-700 dark:text-sky-400">
              {JSON.stringify(key)}:
            </span>
            {renderNode(item, depth + 1)}
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function JsonFormatter() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState(JSON.stringify(SAMPLE_VALUE, null, 2));
  const [parsed, setParsed] = useState<JsonValue | null | undefined>(SAMPLE_VALUE);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [view, setView] = useState<"text" | "tree">("text");
  const [indent, setIndent] = useState("2");

  function updateInput(value: string) {
    setInput(value);
    setOutput("");
    setParsed(undefined);
    setError(null);
    setNotice(null);
  }

  function parse(): JsonValue | undefined {
    try {
      const value = JSON.parse(input) as JsonValue;
      setError(null);
      setParsed(value);
      return value;
    } catch (caught) {
      setParsed(undefined);
      setOutput("");
      setError(describeError(input, caught));
      return undefined;
    }
  }

  function format() {
    const value = parse();
    if (value === undefined) return;
    setOutput(JSON.stringify(value, null, Number(indent)));
    setNotice("Valid JSON — formatted successfully.");
    setView("text");
  }

  function minify() {
    const value = parse();
    if (value === undefined) return;
    setOutput(JSON.stringify(value));
    setNotice("Valid JSON — minified successfully.");
    setView("text");
  }

  function validate() {
    const value = parse();
    if (value !== undefined) setNotice("Valid JSON — no syntax errors found.");
  }

  function loadSample() {
    setInput(SAMPLE);
    setOutput(JSON.stringify(SAMPLE_VALUE, null, Number(indent)));
    setParsed(SAMPLE_VALUE);
    setError(null);
    setNotice(null);
    setView("text");
  }

  function clear() {
    setInput("");
    setOutput("");
    setParsed(undefined);
    setError(null);
    setNotice(null);
    setView("text");
  }

  return (
    <div className="space-y-4">
      <Panel bodyClassName="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={format} disabled={!input.trim()}>
          <Wand2 className="size-4" aria-hidden="true" />
          Format
        </Button>
        <Button onClick={minify} disabled={!input.trim()}>
          <Minimize2 className="size-4" aria-hidden="true" />
          Minify
        </Button>
        <Button onClick={validate} disabled={!input.trim()}>
          <Braces className="size-4" aria-hidden="true" />
          Validate
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="json-indent" className="text-xs text-muted-foreground">
            Indent
          </label>
          <select
            id="json-indent"
            value={indent}
            onChange={(event) => setIndent(event.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="1">1 space</option>
          </select>
        </div>
      </Panel>

      {error && <Alert tone="error">{error}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Raw JSON"
          actions={
            <>
              <Button size="sm" variant="ghost" onClick={loadSample}>
                <FlaskConical className="size-3.5" aria-hidden="true" />
                Sample
              </Button>
              <Button size="sm" variant="ghost" onClick={clear} disabled={!input}>
                <Eraser className="size-3.5" aria-hidden="true" />
                Clear
              </Button>
            </>
          }
        >
          <Label htmlFor="json-input" hint={`${input.length} characters`}>
            Paste JSON
          </Label>
          <textarea
            id="json-input"
            value={input}
            onChange={(event) => updateInput(event.target.value)}
            placeholder='{ "hello": "world" }'
            spellCheck={false}
            className={`${textareaClassName} min-h-[420px]`}
          />
        </Panel>

        <Panel
          title="Output"
          subtitle={parsed !== undefined ? "Valid JSON" : "Nothing parsed yet"}
          actions={
            <>
              <Tabs
                label="Output view"
                value={view}
                onChange={setView}
                tabs={[
                  { value: "text", label: "Text" },
                  { value: "tree", label: "Tree" },
                ]}
              />
              <CopyButton value={output} disabled={!output} />
              <Button
                size="sm"
                variant="ghost"
                onClick={() => downloadText(output, "gootools.json", "application/json")}
                disabled={!output}
              >
                <Download className="size-3.5" aria-hidden="true" />
                Download
              </Button>
            </>
          }
        >
          {parsed === undefined ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/50 p-6 text-center">
              <ListTree className="size-7 text-muted-foreground" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-foreground">
                Your formatted JSON will appear here
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Paste JSON, then choose Format, Minify or Validate.
              </p>
            </div>
          ) : view === "tree" ? (
            <div className="min-h-[420px] max-h-[520px] overflow-auto rounded-lg border border-border bg-background p-3">
              <JsonTree value={parsed} />
            </div>
          ) : (
            <pre className="min-h-[420px] max-h-[520px] overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-relaxed text-foreground">
              {output}
            </pre>
          )}
        </Panel>
      </div>
    </div>
  );
}
