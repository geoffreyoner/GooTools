"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Clock, Download, Eraser, FlaskConical, RotateCcw } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Label, inputClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { cn, downloadText } from "@/lib/utils";

type Unit = "auto" | "s" | "ms";

const SAMPLE_EPOCH = 1735689600;

function parseTimestamp(value: string, unit: Unit): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const numeric = Number(trimmed);
    const milliseconds =
      unit === "ms" || (unit === "auto" && Math.abs(numeric) >= 1e11)
        ? numeric
        : numeric * 1000;
    const date = new Date(milliseconds);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

function relativeTime(date: Date, now: number): string {
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const difference = date.getTime() - now;
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 31_536_000_000],
    ["month", 2_592_000_000],
    ["week", 604_800_000],
    ["day", 86_400_000],
    ["hour", 3_600_000],
    ["minute", 60_000],
    ["second", 1_000],
  ];
  for (const [unit, milliseconds] of units) {
    if (Math.abs(difference) >= milliseconds || unit === "second") {
      return formatter.format(Math.round(difference / milliseconds), unit);
    }
  }
  return "now";
}

function toLocalDateTimeValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export default function TimestampConverter() {
  const [input, setInput] = useState(String(SAMPLE_EPOCH));
  const [unit, setUnit] = useState<Unit>("s");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const initial = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, []);

  const date = useMemo(() => parseTimestamp(input, unit), [input, unit]);
  const hasInput = input.trim().length > 0;

  const rows = date
    ? [
        { label: "Unix timestamp (seconds)", value: String(Math.floor(date.getTime() / 1000)) },
        { label: "Unix timestamp (milliseconds)", value: String(date.getTime()) },
        { label: "ISO 8601", value: date.toISOString() },
        { label: "UTC", value: date.toUTCString() },
        {
          label: "Local time",
          value: date.toLocaleString(undefined, {
            dateStyle: "full",
            timeStyle: "long",
          }),
        },
        {
          label: "Relative",
          value: now === null ? "—" : relativeTime(date, now),
        },
        {
          label: "Day of week",
          value: date.toLocaleDateString(undefined, { weekday: "long" }),
        },
        {
          label: "Your time zone",
          value: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      ]
    : [];

  const copyAll = rows.map((row) => `${row.label}: ${row.value}`).join("\n");

  function useNow() {
    const current = new Date();
    setInput(String(Math.floor(current.getTime() / 1000)));
    setUnit("s");
    setNow(current.getTime());
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Panel
        title="Timestamp or date"
        actions={
          <>
            <Button size="sm" variant="ghost" onClick={useNow}>
              <Clock className="size-3.5" aria-hidden="true" />
              Now
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setInput(String(SAMPLE_EPOCH));
                setUnit("s");
              }}
            >
              <FlaskConical className="size-3.5" aria-hidden="true" />
              Sample
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setInput("");
                setUnit("auto");
              }}
              disabled={!hasInput}
            >
              <Eraser className="size-3.5" aria-hidden="true" />
              Clear
            </Button>
          </>
        }
      >
        <Label htmlFor="timestamp-input" hint="Epoch or any parsable date">
          Value
        </Label>
        <div className="flex gap-2">
          <input
            id="timestamp-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="1735689600 or 2025-01-01T00:00:00Z"
            spellCheck={false}
            className={`${inputClassName} font-mono`}
          />
          <select
            aria-label="Timestamp unit"
            value={unit}
            onChange={(event) => setUnit(event.target.value as Unit)}
            className="h-9 shrink-0 rounded-lg border border-border bg-background px-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="auto">Auto</option>
            <option value="s">Seconds</option>
            <option value="ms">Milliseconds</option>
          </select>
        </div>

        <div className="mt-4">
          <Label htmlFor="timestamp-datetime" hint="Converts to an epoch value">
            Or pick a date & time
          </Label>
          <input
            id="timestamp-datetime"
            type="datetime-local"
            step="1"
            value={date ? toLocalDateTimeValue(date) : ""}
            onChange={(event) => {
              const value = event.target.value;
              if (!value) return;
              const parsed = new Date(value);
              if (!Number.isNaN(parsed.getTime())) {
                setInput(parsed.toISOString());
                setUnit("ms");
              }
            }}
            className={inputClassName}
          />
        </div>

        {hasInput && !date && (
          <Alert tone="error" className="mt-4">
            Could not parse “{input.trim()}”. Try a Unix timestamp, an ISO 8601
            string or a standard date.
          </Alert>
        )}

        {!hasInput && (
          <div className="mt-4 rounded-lg border border-dashed border-border bg-background/50 p-4 text-center text-xs text-muted-foreground">
            Enter a timestamp or pick a date to see every representation.
          </div>
        )}

        <p className="mt-4 flex items-start gap-1.5 text-xs text-muted-foreground">
          <CalendarClock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Auto mode treats numbers below 100,000,000,000 as seconds. Everything is
          calculated on your device.
        </p>
      </Panel>

      <Panel
        title="Converted values"
        subtitle={date ? "All times shown in your locale" : "Waiting for valid input"}
        actions={
          <>
            <CopyButton value={copyAll} label="Copy all" disabled={!date} />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => downloadText(copyAll, "gootools-timestamp.txt")}
              disabled={!date}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Download
            </Button>
          </>
        }
      >
        {date ? (
          <dl className="divide-y divide-border">
            {rows.map((row) => (
              <div
                key={row.label}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0",
                )}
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
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <RotateCcw className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-foreground">
              No valid timestamp yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try the sample or press “Now”.
            </p>
          </div>
        )}
      </Panel>
    </div>
  );
}
