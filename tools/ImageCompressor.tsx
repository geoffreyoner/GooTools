"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  FileArchive,
  ImageDown,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Label, inputClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { clamp, downloadBlob, formatBytes } from "@/lib/utils";

type OutputFormat = "webp" | "jpeg" | "png";

type Result = {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  extension: string;
};

type Item = {
  id: string;
  file: File;
  preview: string;
  status: "pending" | "working" | "done" | "error";
  result?: Result;
  error?: string;
};

const FORMAT_MIME: Record<OutputFormat, string> = {
  webp: "image/webp",
  jpeg: "image/jpeg",
  png: "image/png",
};

const FORMAT_EXTENSION: Record<OutputFormat, string> = {
  webp: "webp",
  jpeg: "jpg",
  png: "png",
};

async function compressImage(
  file: File,
  quality: number,
  format: OutputFormat,
  maxWidth: number | undefined,
): Promise<{ blob: Blob; width: number; height: number }> {
  if (typeof createImageBitmap !== "function") {
    throw new Error("This browser cannot decode images for compression.");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const scale =
      maxWidth && bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available in this browser.");
    if (format === "jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (value) =>
          value
            ? resolve(value)
            : reject(new Error("The browser could not encode this image.")),
        FORMAT_MIME[format],
        format === "png" ? undefined : quality,
      );
    });
    return { blob, width, height };
  } finally {
    bitmap.close();
  }
}

export default function ImageCompressor() {
  const [items, setItems] = useState<Item[]>([]);
  const [quality, setQuality] = useState(0.75);
  const [format, setFormat] = useState<OutputFormat>("webp");
  const [maxWidthInput, setMaxWidthInput] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const counter = useRef(0);
  const itemsRef = useRef<Item[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.preview);
        if (item.result) URL.revokeObjectURL(item.result.url);
      }
    };
  }, []);

  function addFiles(list: FileList | null) {
    const incoming = Array.from(list ?? []).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (incoming.length === 0) {
      setError("Choose at least one image file (JPG, PNG, WebP or GIF).");
      return;
    }
    const next = incoming.map<Item>((file) => {
      counter.current += 1;
      return {
        id: `image-${counter.current}`,
        file,
        preview: URL.createObjectURL(file),
        status: "pending",
      };
    });
    setItems((current) => [...current, ...next]);
    setError(null);
    setNotice(null);
  }

  function removeItem(id: string) {
    const target = items.find((item) => item.id === id);
    if (target) {
      URL.revokeObjectURL(target.preview);
      if (target.result) URL.revokeObjectURL(target.result.url);
    }
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function clearAll() {
    for (const item of items) {
      URL.revokeObjectURL(item.preview);
      if (item.result) URL.revokeObjectURL(item.result.url);
    }
    setItems([]);
    setError(null);
    setNotice(null);
  }

  async function compressAll() {
    if (items.length === 0 || processing) return;
    setProcessing(true);
    setError(null);
    setNotice(null);
    if (maxWidthInput && !Number.isFinite(Number(maxWidthInput))) {
      setError("Max width must be a number.");
      setProcessing(false);
      return;
    }
    const maxWidth = maxWidthInput
      ? clamp(Math.round(Number(maxWidthInput)), 16, 10_000)
      : undefined;

    let failures = 0;
    for (const item of items) {
      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, status: "working", error: undefined }
            : entry,
        ),
      );
      try {
        const result = await compressImage(item.file, quality, format, maxWidth);
        if (item.result) URL.revokeObjectURL(item.result.url);
        const url = URL.createObjectURL(result.blob);
        setItems((current) =>
          current.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  status: "done",
                  result: {
                    ...result,
                    url,
                    extension: FORMAT_EXTENSION[format],
                  },
                }
              : entry,
          ),
        );
      } catch (caught) {
        failures += 1;
        setItems((current) =>
          current.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  status: "error",
                  error:
                    caught instanceof Error
                      ? caught.message
                      : "Could not compress this image.",
                }
              : entry,
          ),
        );
      }
    }

    setProcessing(false);
    if (failures > 0) {
      setError(
        `${failures} image${failures === 1 ? "" : "s"} could not be compressed. Try a different format.`,
      );
    } else {
      setNotice("Compression finished. Download images one by one or as a ZIP.");
    }
  }

  async function downloadZip() {
    const done = items.filter((item) => item.result);
    if (done.length === 0) return;
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const usedNames = new Map<string, number>();
      for (const item of done) {
        const base = item.file.name.replace(/\.[^.]+$/, "") || "image";
        const name = `${base}-compressed.${item.result!.extension}`;
        const seen = usedNames.get(name) ?? 0;
        usedNames.set(name, seen + 1);
        zip.file(
          seen === 0 ? name : `${base}-compressed-${seen + 1}.${item.result!.extension}`,
          item.result!.blob,
        );
      }
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, "gootools-images.zip");
      setError(null);
    } catch {
      setError("Could not create the ZIP file. Try downloading images individually.");
    }
  }

  const doneCount = items.filter((item) => item.result).length;

  return (
    <div className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel title="Add images" subtitle="Batch compression, entirely in your browser">
          <label
            htmlFor="image-files"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              addFiles(event.dataTransfer.files);
            }}
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/50 px-4 py-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/40"
          >
            <Upload className="size-7 text-muted-foreground" aria-hidden="true" />
            <span className="mt-2 text-sm font-medium text-foreground">
              Click to choose images, or drop them here
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              JPG, PNG, WebP or GIF · batch supported · nothing is uploaded
            </span>
            <input
              id="image-files"
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
              className="sr-only"
            />
          </label>
          {items.length > 0 && (
            <p className="mt-3 text-xs text-muted-foreground">
              {items.length} image{items.length === 1 ? "" : "s"} queued ·{" "}
              {formatBytes(items.reduce((total, item) => total + item.file.size, 0))}{" "}
              total
            </p>
          )}
        </Panel>

        <Panel title="Compression settings">
          <div className="space-y-4">
            <div>
              <Label htmlFor="image-quality" hint={`${Math.round(quality * 100)}%`}>
                Quality
              </Label>
              <input
                id="image-quality"
                type="range"
                min={10}
                max={100}
                value={Math.round(quality * 100)}
                onChange={(event) => setQuality(Number(event.target.value) / 100)}
                disabled={format === "png"}
                className="w-full accent-primary disabled:opacity-40"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                {format === "png"
                  ? "PNG ignores quality; lower the max width to shrink the file."
                  : "Lower quality means a smaller file and more visible artifacts."}
              </p>
            </div>

            <div>
              <Label htmlFor="image-format">Output format</Label>
              <select
                id="image-format"
                value={format}
                onChange={(event) => setFormat(event.target.value as OutputFormat)}
                className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="webp">WebP — best compression</option>
                <option value="jpeg">JPEG — universal, no transparency</option>
                <option value="png">PNG — lossless, larger files</option>
              </select>
            </div>

            <div>
              <Label htmlFor="image-max-width" hint="Optional">
                Max width (px)
              </Label>
              <input
                id="image-max-width"
                type="number"
                inputMode="numeric"
                min={16}
                max={10000}
                value={maxWidthInput}
                onChange={(event) => setMaxWidthInput(event.target.value)}
                placeholder="Keep original size"
                className={inputClassName}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                onClick={compressAll}
                disabled={items.length === 0 || processing}
              >
                {processing ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ImageDown className="size-4" aria-hidden="true" />
                )}
                {processing ? "Compressing…" : "Compress all"}
              </Button>
              <Button
                onClick={downloadZip}
                disabled={doneCount === 0 || processing}
              >
                <FileArchive className="size-4" aria-hidden="true" />
                Download ZIP
              </Button>
              <Button
                variant="ghost"
                onClick={clearAll}
                disabled={items.length === 0 || processing}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Clear all
              </Button>
            </div>
          </div>
        </Panel>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <ImageDown className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">
            No images queued
          </p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Add a few images above, choose a format, then compress. Files stay on
            this device.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const saved = item.result
              ? item.file.size - item.result.blob.size
              : 0;
            const savedPercent =
              item.result && item.file.size > 0
                ? Math.round((saved / item.file.size) * 100)
                : 0;
            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"
              >
                <div className="relative flex h-36 items-center justify-center bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.result?.url ?? item.preview}
                    alt={item.file.name}
                    className="max-h-36 max-w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={processing}
                    aria-label={`Remove ${item.file.name}`}
                    className="absolute right-2 top-2 grid size-6 cursor-pointer place-items-center rounded-md bg-background/90 text-muted-foreground shadow-sm hover:text-foreground disabled:opacity-50"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <p className="truncate text-xs font-medium text-foreground" title={item.file.name}>
                    {item.file.name}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {formatBytes(item.file.size)}
                    {item.result && (
                      <>
                        {" → "}
                        <span className="font-medium text-foreground">
                          {formatBytes(item.result.blob.size)}
                        </span>
                        <span
                          className={
                            saved >= 0
                              ? "ml-1 text-emerald-700 dark:text-emerald-400"
                              : "ml-1 text-amber-700 dark:text-amber-400"
                          }
                        >
                          ({saved >= 0 ? "−" : "+"}
                          {Math.abs(savedPercent)}%)
                        </span>
                      </>
                    )}
                  </p>
                  {item.result && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {item.result.width} × {item.result.height} px
                    </p>
                  )}

                  <div className="mt-auto pt-3">
                    {item.status === "working" && (
                      <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                        Compressing…
                      </p>
                    )}
                    {item.status === "pending" && (
                      <p className="text-[11px] text-muted-foreground">
                        Ready to compress
                      </p>
                    )}
                    {item.status === "error" && (
                      <p className="text-[11px] text-red-600 dark:text-red-400">
                        {item.error}
                      </p>
                    )}
                    {item.result && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          const base = item.file.name.replace(/\.[^.]+$/, "") || "image";
                          downloadBlob(
                            item.result!.blob,
                            `${base}-compressed.${item.result!.extension}`,
                          );
                        }}
                      >
                        <Download className="size-3.5" aria-hidden="true" />
                        Download
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
