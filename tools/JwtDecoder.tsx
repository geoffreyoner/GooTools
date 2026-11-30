"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Clock,
  Download,
  Eraser,
  FlaskConical,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Label, textareaClassName } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { cn, downloadText } from "@/lib/utils";

const SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ikdvb215cyIsInJvbGUiOiJtYWludGFpbmVyIiwiaWF0IjoxNzM1Njg5NjAwLCJleHAiOjQxMDI0NDQ4MDB9.signature-not-verified";

type Decoded =
  | {
      ok: true;
      header: unknown;
      payload: unknown;
      signature: string;
    }
  | { ok: false; error: string };

function decodeSegment(segment: string): unknown {
  let base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4 !== 0) base64 += "=";
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  return JSON.parse(text);
}

function decodeJwt(input: string): Decoded {
  const token = input.trim().replace(/^Bearer\s+/i, "");
  if (!token) return { ok: false, error: "Paste a JWT to inspect it." };
  const parts = token.split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `A JWT must have 3 dot-separated parts — this one has ${parts.length}.`,
    };
  }
  try {
    return {
      ok: true,
      header: decodeSegment(parts[0]),
      payload: decodeSegment(parts[1]),
      signature: parts[2],
    };
  } catch {
    return {
      ok: false,
      error:
        "Could not decode this token. Header and payload must be valid Base64URL-encoded JSON.",
    };
  }
}

function formatRelative(milliseconds: number): string {
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const absolute = Math.abs(milliseconds);
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 31_536_000_000],
    ["month", 2_592_000_000],
    ["day", 86_400_000],
    ["hour", 3_600_000],
    ["minute", 60_000],
    ["second", 1_000],
  ];
  for (const [unit, size] of units) {
    if (absolute >= size || unit === "second") {
      return formatter.format(Math.round(milliseconds / size), unit);
    }
  }
  return "now";
}

type TimeClaim = {
  key: "exp" | "iat" | "nbf";
  label: string;
  seconds: number;
};

export default function JwtDecoder() {
  const [input, setInput] = useState(SAMPLE);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const initial = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, []);

  const decoded = useMemo(() => decodeJwt(input), [input]);

  const claims = useMemo<TimeClaim[]>(() => {
    if (!decoded.ok || typeof decoded.payload !== "object" || decoded.payload === null) {
      return [];
    }
    const payload = decoded.payload as Record<string, unknown>;
    const labels: Record<TimeClaim["key"], string> = {
      exp: "Expires at",
      iat: "Issued at",
      nbf: "Not before",
    };
    return (Object.keys(labels) as TimeClaim["key"][])
      .filter((key) => typeof payload[key] === "number")
      .map((key) => ({
        key,
        label: labels[key],
        seconds: payload[key] as number,
      }));
  }, [decoded]);

  const headerText = decoded.ok ? JSON.stringify(decoded.header, null, 2) : "";
  const payloadText = decoded.ok ? JSON.stringify(decoded.payload, null, 2) : "";

  return (
    <div className="space-y-4">
      <Panel
        title="Encoded token"
        subtitle="Paste a JWT or Bearer token — it never leaves this page"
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
                decoded.ok &&
                downloadText(
                  JSON.stringify(
                    {
                      header: decoded.header,
                      payload: decoded.payload,
                      signature: decoded.signature,
                    },
                    null,
                    2,
                  ),
                  "gootools-jwt.json",
                  "application/json",
                )
              }
              disabled={!decoded.ok}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Download JSON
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
        <Label htmlFor="jwt-input" hint={`${input.trim().length} characters`}>
          JWT
        </Label>
        <textarea
          id="jwt-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…"
          spellCheck={false}
          className={`${textareaClassName} min-h-32`}
        />
      </Panel>

      {!decoded.ok && input.trim() && <Alert tone="error">{decoded.error}</Alert>}

      {decoded.ok && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Header"
              subtitle="Algorithm and token type"
              actions={<CopyButton value={headerText} label="Copy JSON" />}
            >
              <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-relaxed text-foreground">
                {headerText}
              </pre>
            </Panel>

            <Panel
              title="Payload"
              subtitle="Claims and custom data"
              actions={<CopyButton value={payloadText} label="Copy JSON" />}
            >
              <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-relaxed text-foreground">
                {payloadText}
              </pre>
            </Panel>
          </div>

          <Panel
            title="Signature"
            subtitle="Shown as-is — not verified"
            actions={<CopyButton value={decoded.signature} label="Copy" />}
          >
            <pre className="overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-background p-3 font-mono text-xs text-muted-foreground">
              {decoded.signature || "(empty signature)"}
            </pre>
            <Alert tone="info" className="mt-3">
              Decoding does not verify authenticity. Without the signing secret or
              public key, treat this payload as untrusted input.
            </Alert>
          </Panel>

          {claims.length > 0 && (
            <Panel title="Time claims" subtitle="Evaluated against your local clock">
              <dl className="divide-y divide-border">
                {claims.map((claim) => {
                  const milliseconds = claim.seconds * 1000;
                  const difference = now === null ? 0 : milliseconds - now;
                  const date = new Date(milliseconds);
                  const expired = claim.key === "exp" && now !== null && difference < 0;
                  const notYet = claim.key === "nbf" && now !== null && difference > 0;
                  return (
                    <div
                      key={claim.key}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div>
                        <dt className="text-xs font-medium text-foreground">
                          {claim.label}{" "}
                          <code className="font-mono text-[11px] text-muted-foreground">
                            {claim.key}
                          </code>
                        </dt>
                        <dd className="mt-0.5 text-xs text-muted-foreground">
                          {Number.isNaN(date.getTime())
                            ? "Invalid date"
                            : date.toLocaleString(undefined, {
                                dateStyle: "medium",
                                timeStyle: "long",
                              })}
                          {now !== null && (
                            <span> · {formatRelative(difference)}</span>
                          )}
                        </dd>
                      </div>
                      {claim.key !== "iat" ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                            expired || notYet
                              ? "bg-red-500/10 text-red-700 dark:text-red-300"
                              : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                          )}
                        >
                          {expired || notYet ? (
                            <ShieldAlert className="size-3" aria-hidden="true" />
                          ) : (
                            <ShieldCheck className="size-3" aria-hidden="true" />
                          )}
                          {expired ? "Expired" : notYet ? "Not yet valid" : "Valid"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
                          <Clock className="size-3" aria-hidden="true" />
                          Issued
                        </span>
                      )}
                    </div>
                  );
                })}
              </dl>
            </Panel>
          )}

          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <BadgeCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Decoded locally. Signature verification is intentionally out of scope.
          </p>
        </>
      )}
    </div>
  );
}
