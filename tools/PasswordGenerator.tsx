"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  Eraser,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Checkbox, Label } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import { securePick, secureRandomInt, secureShuffle } from "@/lib/random";
import { WORDS } from "@/lib/wordlist";
import { cn, downloadText } from "@/lib/utils";

const CHARSETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/|~",
};

const AMBIGUOUS = /[Il1O0o]/g;

type Mode = "password" | "passphrase";

export default function PasswordGenerator() {
  const [mode, setMode] = useState<Mode>("password");
  const [length, setLength] = useState(20);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);

  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState("-");
  const [capitalize, setCapitalize] = useState(true);
  const [appendNumber, setAppendNumber] = useState(true);

  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const activeSets = useMemo(() => {
    const sets: string[] = [];
    if (useLower) sets.push(CHARSETS.lower);
    if (useUpper) sets.push(CHARSETS.upper);
    if (useNumbers) sets.push(CHARSETS.numbers);
    if (useSymbols) sets.push(CHARSETS.symbols);
    return excludeAmbiguous
      ? sets.map((set) => set.replace(AMBIGUOUS, ""))
      : sets;
  }, [useLower, useUpper, useNumbers, useSymbols, excludeAmbiguous]);

  const pool = activeSets.join("");

  const regenerate = useCallback(() => {
    try {
      if (mode === "password") {
        if (activeSets.length === 0) {
          setOutput("");
          setError("Select at least one character set.");
          return;
        }
        const required = activeSets.map((set) => securePick(set.split("")));
        const remaining = Array.from(
          { length: Math.max(0, length - required.length) },
          () => securePick(pool.split("")),
        );
        setOutput(secureShuffle([...required, ...remaining]).join(""));
        setError(null);
      } else {
        const chosen = Array.from({ length: wordCount }, () => securePick(WORDS));
        const words = capitalize
          ? chosen.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          : chosen;
        let phrase = words.join(separator);
        if (appendNumber) {
          phrase += `${separator}${String(secureRandomInt(100)).padStart(2, "0")}`;
        }
        setOutput(phrase);
        setError(null);
      }
    } catch {
      setOutput("");
      setError(
        "Secure random generation is unavailable in this browser. Use a modern browser over HTTPS or localhost.",
      );
    }
  }, [
    mode,
    activeSets,
    pool,
    length,
    wordCount,
    separator,
    capitalize,
    appendNumber,
  ]);

  useEffect(() => {
    const timer = setTimeout(regenerate, 0);
    return () => clearTimeout(timer);
  }, [regenerate]);

  const entropy = useMemo(() => {
    if (mode === "password") {
      if (!pool.length) return 0;
      return length * Math.log2(pool.length);
    }
    return (
      wordCount * Math.log2(WORDS.length) + (appendNumber ? Math.log2(100) : 0)
    );
  }, [mode, pool.length, length, wordCount, appendNumber]);

  const strength =
    entropy >= 120
      ? { label: "Very strong", color: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-300" }
      : entropy >= 80
        ? { label: "Strong", color: "bg-teal-500", text: "text-teal-700 dark:text-teal-300" }
        : entropy >= 50
          ? { label: "Fair", color: "bg-amber-500", text: "text-amber-700 dark:text-amber-300" }
          : { label: "Weak", color: "bg-red-500", text: "text-red-700 dark:text-red-300" };

  return (
    <div className="space-y-4">
      <Panel
        title="Generated secret"
        subtitle="Created with the Web Crypto API on your device"
        actions={
          <>
            <CopyButton value={output} label="Copy" size="sm" />
            <Button size="sm" variant="ghost" onClick={regenerate}>
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Regenerate
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => downloadText(output, "gootools-password.txt")}
              disabled={!output}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Download
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setOutput("")}
              disabled={!output}
            >
              <Eraser className="size-3.5" aria-hidden="true" />
              Clear
            </Button>
          </>
        }
      >
        <div className="flex min-h-16 items-center rounded-lg border border-border bg-background px-4 py-3">
          <p className="break-all font-mono text-lg leading-relaxed text-foreground">
            {output || (
              <span className="font-sans text-sm text-muted-foreground">
                Your generated secret will appear here.
              </span>
            )}
          </p>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="text-muted-foreground">
              Estimated entropy:{" "}
              <span className="font-medium text-foreground">
                {entropy.toFixed(1)} bits
              </span>
            </span>
            <span className={cn("font-medium", strength.text)}>{strength.label}</span>
          </div>
          <div
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
            role="meter"
            aria-valuemin={0}
            aria-valuemax={128}
            aria-valuenow={Math.min(128, Math.round(entropy))}
            aria-label="Password strength"
          >
            <div
              className={cn("h-full rounded-full transition-all", strength.color)}
              style={{ width: `${Math.min(100, (entropy / 128) * 100)}%` }}
            />
          </div>
        </div>

        {error && (
          <Alert tone="error" className="mt-3">
            {error}
          </Alert>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel
          title="Options"
          actions={
            <Tabs
              label="Generator mode"
              value={mode}
              onChange={setMode}
              tabs={[
                { value: "password", label: "Password" },
                { value: "passphrase", label: "Passphrase" },
              ]}
            />
          }
        >
          {mode === "password" ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="password-length" hint={`${length} characters`}>
                  Length
                </Label>
                <input
                  id="password-length"
                  type="range"
                  min={8}
                  max={128}
                  value={length}
                  onChange={(event) => setLength(Number(event.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <Checkbox
                  id="use-lower"
                  checked={useLower}
                  onChange={setUseLower}
                  label="Lowercase (a-z)"
                />
                <Checkbox
                  id="use-upper"
                  checked={useUpper}
                  onChange={setUseUpper}
                  label="Uppercase (A-Z)"
                />
                <Checkbox
                  id="use-numbers"
                  checked={useNumbers}
                  onChange={setUseNumbers}
                  label="Numbers (0-9)"
                />
                <Checkbox
                  id="use-symbols"
                  checked={useSymbols}
                  onChange={setUseSymbols}
                  label="Symbols (!@#$…)"
                />
              </div>

              <Checkbox
                id="exclude-ambiguous"
                checked={excludeAmbiguous}
                onChange={setExcludeAmbiguous}
                label="Exclude ambiguous characters (I, l, 1, O, 0, o)"
              />

              <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                At least one character from every selected set is guaranteed, then
                the result is securely shuffled.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label htmlFor="word-count" hint={`${wordCount} words`}>
                  Word count
                </Label>
                <input
                  id="word-count"
                  type="range"
                  min={3}
                  max={10}
                  value={wordCount}
                  onChange={(event) => setWordCount(Number(event.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <Label htmlFor="word-separator">Separator</Label>
                <select
                  id="word-separator"
                  value={separator}
                  onChange={(event) => setSeparator(event.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="-">Hyphen (-)</option>
                  <option value=".">Dot (.)</option>
                  <option value="_">Underscore (_)</option>
                  <option value=" ">Space</option>
                </select>
              </div>

              <div className="grid gap-2.5">
                <Checkbox
                  id="capitalize-words"
                  checked={capitalize}
                  onChange={setCapitalize}
                  label="Capitalize each word"
                />
                <Checkbox
                  id="append-number"
                  checked={appendNumber}
                  onChange={setAppendNumber}
                  label="Append a random two-digit number"
                />
              </div>

              <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                Words are picked from a {WORDS.length}-word list with a
                cryptographically secure random source.
              </p>
            </div>
          )}
        </Panel>

        <Panel title="Privacy & security">
          <ul className="space-y-3 text-xs leading-relaxed text-muted-foreground">
            <li className="flex gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Generation uses <code className="font-mono">crypto.getRandomValues</code>,
              not <code className="font-mono">Math.random()</code>.
            </li>
            <li className="flex gap-2">
              <KeyRound className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              Nothing is stored in localStorage, cookies or logs.
            </li>
            <li className="flex gap-2">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              Entropy is an estimate; use a unique password per account and a
              password manager.
            </li>
          </ul>
          <div className="mt-4 rounded-lg border border-border bg-background p-3">
            <p className="text-[11px] text-muted-foreground">
              Character pool
            </p>
            <p className="mt-1 break-all font-mono text-xs text-foreground">
              {mode === "password"
                ? pool || "—"
                : `${WORDS.length} words · ${separator === " " ? "space" : separator}`}
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
