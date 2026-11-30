"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Binary,
  Download,
  Eraser,
  FileUp,
  FlaskConical,
  Upload,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Label, textareaClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import {
  base64ToBytes,
  decodeBase64ToText,
  encodeTextToBase64,
  extensionForMime,
  sniffMime,
  stripDataUri,
} from "@/lib/base64";
import { downloadText, formatBytes, readFileAsDataUrl } from "@/lib/utils";

const SAMPLE = "GooTools — private by default. No uploads, ever.";
const SAMPLE_BASE64 = encodeTextToBase64(SAMPLE);

type Mode = "text" | "file";
type DecodedFile = {
  url: string;
  mime: string;
  filename: string;
  size: number;
};

export default function Base64Tool() {
  const [mode, setMode] = useState<Mode>("text");

  const [textInput, setTextInput] = useState(SAMPLE);
  const [textOutput, setTextOutput] = useState(SAMPLE_BASE64);
  const [textError, setTextError] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dataUri, setDataUri] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [base64Input, setBase64Input] = useState("");
  const [decoded, setDecoded] = useState<DecodedFile | null>(null);
  const decodedUrl = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (decodedUrl.current) URL.revokeObjectURL(decodedUrl.current);
    };
  }, []);

  function encodeText() {
    if (!textInput) {
      setTextError("Enter some text to encode.");
      return;
    }
    setTextOutput(encodeTextToBase64(textInput));
    setTextError(null);
  }

  function decodeText() {
    if (!textInput.trim()) {
      setTextError("Paste a Base64 string to decode.");
      return;
    }
    try {
      setTextOutput(decodeBase64ToText(textInput));
      setTextError(null);
    } catch {
      setTextOutput("");
      setTextError(
        "Could not decode this input. Check that it is valid Base64 and represents UTF-8 text.",
      );
    }
  }

  function swapText() {
    setTextInput(textOutput);
    setTextOutput(textInput);
    setTextError(null);
  }

  async function handleFile(selected: File | undefined) {
    if (!selected) return;
    try {
      const uri = await readFileAsDataUrl(selected);
      setFile(selected);
      setDataUri(uri);
      setFileError(null);
    } catch {
      setFileError("Could not read that file. Try another one.");
    }
  }

  function decodeFile() {
    if (!base64Input.trim()) {
      setFileError("Paste a Base64 string or data URI first.");
      return;
    }
    try {
      const { mime, base64 } = stripDataUri(base64Input);
      const bytes = base64ToBytes(base64);
      if (bytes.length === 0) throw new Error("Empty payload.");
      const resolvedMime = mime ?? sniffMime(bytes);
      const blob = new Blob([bytes as BlobPart], { type: resolvedMime });
      const url = URL.createObjectURL(blob);
      if (decodedUrl.current) URL.revokeObjectURL(decodedUrl.current);
      decodedUrl.current = url;
      setDecoded({
        url,
        mime: resolvedMime,
        filename: `decoded.${extensionForMime(resolvedMime)}`,
        size: bytes.length,
      });
      setFileError(null);
    } catch {
      setDecoded(null);
      setFileError(
        "Could not decode this Base64 payload. Check for missing characters or an invalid data URI.",
      );
    }
  }

  function clearFile() {
    setFile(null);
    setDataUri("");
    setBase64Input("");
    setFileError(null);
    setDecoded(null);
    if (decodedUrl.current) {
      URL.revokeObjectURL(decodedUrl.current);
      decodedUrl.current = null;
    }
  }

  return (
    <div className="space-y-4">
      <Tabs
        label="Base64 input mode"
        value={mode}
        onChange={setMode}
        tabs={[
          { value: "text", label: "Text" },
          { value: "file", label: "File & Data URI" },
        ]}
      />

      {mode === "text" ? (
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
                      setTextInput(SAMPLE);
                      setTextOutput(SAMPLE_BASE64);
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
              <Label htmlFor="base64-text-input" hint={`${textInput.length} characters`}>
                UTF-8 text or Base64
              </Label>
              <textarea
                id="base64-text-input"
                value={textInput}
                onChange={(event) => setTextInput(event.target.value)}
                placeholder="Paste text or Base64 here…"
                spellCheck={false}
                className={`${textareaClassName} min-h-52`}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="primary" onClick={encodeText} disabled={!textInput}>
                  <Binary className="size-4" aria-hidden="true" />
                  Encode
                </Button>
                <Button onClick={decodeText} disabled={!textInput}>
                  <Binary className="size-4" aria-hidden="true" />
                  Decode
                </Button>
                <Button
                  variant="ghost"
                  onClick={swapText}
                  disabled={!textOutput}
                  title="Move the output into the input"
                >
                  <ArrowLeftRight className="size-4" aria-hidden="true" />
                  Swap
                </Button>
              </div>
            </Panel>

            <Panel
              title="Output"
              subtitle="Base64 or decoded UTF-8 text"
              actions={
                <>
                  <CopyButton value={textOutput} />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => downloadText(textOutput, "gootools-base64.txt")}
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
          {fileError && <Alert tone="error">{fileError}</Alert>}
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="File → Base64" subtitle="Read a local file as a data URI">
              <Label htmlFor="base64-file">Choose a file</Label>
              <input
                id="base64-file"
                type="file"
                onChange={(event) => {
                  void handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
                className="block w-full cursor-pointer rounded-lg border border-border bg-background p-2 text-xs text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground"
              />

              {dataUri ? (
                <>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{file?.name}</span>
                    <span>{formatBytes(file?.size ?? 0)}</span>
                    <span>·</span>
                    <span>{formatBytes(dataUri.length)} as Base64</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <CopyButton value={dataUri} label="Copy data URI" />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        downloadText(dataUri, `${file?.name ?? "file"}.base64.txt`)
                      }
                    >
                      <Download className="size-3.5" aria-hidden="true" />
                      Download Base64
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setFile(null);
                        setDataUri("");
                      }}
                    >
                      <Eraser className="size-3.5" aria-hidden="true" />
                      Remove
                    </Button>
                  </div>
                  <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-background p-3 font-mono text-xs text-muted-foreground">
                    {dataUri}
                  </pre>
                </>
              ) : (
                <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/50 px-4 py-10 text-center">
                  <FileUp className="size-6 text-muted-foreground" aria-hidden="true" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Pick any file — it never leaves your device.
                  </p>
                </div>
              )}
            </Panel>

            <Panel title="Base64 → File" subtitle="Paste raw Base64 or a data URI">
              <Label htmlFor="base64-file-input" hint="Detects image/PDF/zip types">
                Base64 payload
              </Label>
              <textarea
                id="base64-file-input"
                value={base64Input}
                onChange={(event) => setBase64Input(event.target.value)}
                placeholder="data:image/png;base64,iVBORw0KGgo…"
                spellCheck={false}
                className={`${textareaClassName} min-h-32`}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="primary" onClick={decodeFile} disabled={!base64Input}>
                  <Upload className="size-4" aria-hidden="true" />
                  Decode file
                </Button>
                <Button variant="ghost" onClick={clearFile} disabled={!base64Input && !decoded && !file}>
                  <Eraser className="size-4" aria-hidden="true" />
                  Clear
                </Button>
              </div>

              {decoded && (
                <div className="mt-4 rounded-lg border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground">
                    {decoded.mime} · {formatBytes(decoded.size)}
                  </p>
                  {decoded.mime.startsWith("image/") && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={decoded.url}
                      alt="Decoded preview"
                      className="mt-2 max-h-48 w-auto rounded-md border border-border"
                    />
                  )}
                  <Button
                    className="mt-3"
                    variant="primary"
                    onClick={() => {
                      const anchor = document.createElement("a");
                      anchor.href = decoded.url;
                      anchor.download = decoded.filename;
                      anchor.click();
                    }}
                  >
                    <Download className="size-4" aria-hidden="true" />
                    Download {decoded.filename}
                  </Button>
                </div>
              )}
            </Panel>
          </div>

        </>
      )}
    </div>
  );
}
