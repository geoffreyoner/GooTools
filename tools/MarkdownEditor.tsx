"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Download,
  Eraser,
  FileCode2,
  FileDown,
  FlaskConical,
  Printer,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Label, textareaClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { downloadText } from "@/lib/utils";

const SAMPLE = `# GooTools Markdown Preview

Write **GitHub-flavored Markdown** and see it render instantly. Everything runs locally in your browser.

## Why GooTools?

- 100% client-side — no uploads
- Sanitized preview with DOMPurify
- Export to \`.md\`, \`.html\` or PDF

> Tip: use the toolbar to copy the Markdown or download the rendered HTML.

### Code

\`\`\`ts
const tools = ["json", "base64", "hash"];
console.log(tools.length);
\`\`\`

### Table

| Tool | Category | Client-side |
| --- | --- | --- |
| JSON Formatter | Data | Yes |
| Base64 | Security | Yes |
| Timestamp | Time | Yes |

### Task list

- [x] Write Markdown
- [x] Preview it live
- [ ] Ship something useful

[Learn more about Markdown](https://www.markdownguide.org/)
`;

function buildHtmlDocument(body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GooTools Markdown Export</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; background: #fff; color: #111827; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; line-height: 1.7; }
  article { max-width: 760px; margin: 0 auto; padding: 48px 24px; }
  h1, h2, h3, h4 { line-height: 1.25; margin: 1.4em 0 0.5em; }
  h1 { font-size: 2rem; }
  h2 { font-size: 1.5rem; }
  h3 { font-size: 1.2rem; }
  p, ul, ol, blockquote, pre, table { margin: 0.9em 0; }
  a { color: #0f766e; }
  code { background: #f1f3f6; border-radius: 4px; padding: 0.1em 0.35em; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em; }
  pre { background: #f1f3f6; border: 1px solid #e2e5ea; border-radius: 8px; padding: 14px; overflow-x: auto; }
  pre code { background: transparent; padding: 0; }
  blockquote { border-left: 3px solid #d7dce3; padding-left: 16px; color: #4b5563; }
  table { width: 100%; border-collapse: collapse; font-size: 0.95rem; }
  th, td { border: 1px solid #dfe3e8; padding: 8px 10px; text-align: left; }
  th { background: #f1f3f6; }
  img { max-width: 100%; border-radius: 8px; }
  hr { border: 0; border-top: 1px solid #dfe3e8; }
  @media print { article { max-width: none; padding: 0; } }
</style>
</head>
<body>
<article>
${body}
</article>
</body>
</html>`;
}

export default function MarkdownEditor() {
  const [markdown, setMarkdown] = useState(SAMPLE);
  const [html, setHtml] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function render() {
      if (!markdown.trim()) {
        setHtml("");
        return;
      }
      try {
        const [{ marked }, { default: DOMPurify }] = await Promise.all([
          import("marked"),
          import("dompurify"),
        ]);
        const raw = marked.parse(markdown, {
          async: false,
          gfm: true,
          breaks: true,
        }) as string;
        const clean = DOMPurify.sanitize(raw, {
          USE_PROFILES: { html: true },
        });
        if (active) {
          setHtml(clean);
          setError(null);
        }
      } catch {
        if (active) {
          setError("Could not render this Markdown.");
          setHtml("");
        }
      }
    }
    void render();
    return () => {
      active = false;
    };
  }, [markdown]);

  const stats = useMemo(() => {
    const words = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
    return { words, characters: markdown.length };
  }, [markdown]);

  function downloadHtml() {
    downloadText(
      buildHtmlDocument(html),
      "gootools-markdown.html",
      "text/html;charset=utf-8",
    );
  }

  function exportPdf() {
    const popup = window.open("", "_blank");
    if (!popup) {
      setError("Allow pop-ups for this site to export a PDF.");
      return;
    }
    popup.document.open();
    popup.document.write(buildHtmlDocument(html));
    popup.document.close();
    popup.focus();
    setTimeout(() => popup.print(), 400);
    setError(null);
  }

  return (
    <div className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}

      <Panel bodyClassName="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setMarkdown(SAMPLE)}
        >
          <FlaskConical className="size-3.5" aria-hidden="true" />
          Sample
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setMarkdown("")}
          disabled={!markdown}
        >
          <Eraser className="size-3.5" aria-hidden="true" />
          Clear
        </Button>
        <CopyButton value={markdown} label="Copy Markdown" />
        <Button
          size="sm"
          onClick={() => downloadText(markdown, "gootools-markdown.md", "text/markdown;charset=utf-8")}
          disabled={!markdown}
        >
          <FileDown className="size-3.5" aria-hidden="true" />
          .md
        </Button>
        <Button size="sm" onClick={downloadHtml} disabled={!html}>
          <Download className="size-3.5" aria-hidden="true" />
          .html
        </Button>
        <Button size="sm" variant="primary" onClick={exportPdf} disabled={!html}>
          <Printer className="size-3.5" aria-hidden="true" />
          PDF
        </Button>
        <span className="ml-auto text-xs text-muted-foreground">
          {stats.words} words · {stats.characters} characters
        </span>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Markdown" subtitle="GitHub-flavored Markdown supported">
          <Label htmlFor="markdown-input" hint="Live preview →">
            Editor
          </Label>
          <textarea
            id="markdown-input"
            value={markdown}
            onChange={(event) => setMarkdown(event.target.value)}
            placeholder="# Start writing Markdown…"
            spellCheck={false}
            className={`${textareaClassName} min-h-[520px]`}
          />
        </Panel>

        <Panel
          title="Preview"
          subtitle="Sanitized HTML"
          actions={
            <>
              <CopyButton value={html} label="Copy HTML" disabled={!html} />
              <FileCode2 className="size-4 text-muted-foreground" aria-hidden="true" />
            </>
          }
        >
          {!markdown.trim() ? (
            <div className="flex min-h-[520px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/50 p-6 text-center">
              <FileCode2 className="size-7 text-muted-foreground" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-foreground">
                Nothing to preview yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Start typing Markdown on the left.
              </p>
            </div>
          ) : html ? (
            <div
              className="markdown-body min-h-[520px] max-h-[720px] overflow-auto rounded-lg border border-border bg-background p-4"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <div className="flex min-h-[520px] items-center justify-center text-xs text-muted-foreground">
              Rendering preview…
            </div>
          )}
          <p className="mt-2 text-[11px] text-muted-foreground">
            PDF export opens the print dialog — choose “Save as PDF”.
          </p>
        </Panel>
      </div>
    </div>
  );
}
