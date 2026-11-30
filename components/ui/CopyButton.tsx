"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { copyText } from "@/lib/utils";

type CopyButtonProps = {
  value: string;
  label?: string;
  size?: "sm" | "md";
  className?: string;
  disabled?: boolean;
};

export function CopyButton({
  value,
  label = "Copy",
  size = "sm",
  className,
  disabled,
}: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await copyText(value);
      setState("copied");
    } catch {
      setState("error");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  }

  return (
    <Button
      size={size}
      variant="secondary"
      onClick={handleCopy}
      disabled={disabled || !value}
      className={className}
      title={state === "error" ? "Copy failed — select the text manually" : label}
    >
      {state === "copied" ? (
        <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : state === "error" ? (
        <TriangleAlert className="size-3.5 text-red-600 dark:text-red-400" />
      ) : (
        <Copy className="size-3.5" />
      )}
      <span>
        {state === "copied" ? "Copied" : state === "error" ? "Failed" : label}
      </span>
    </Button>
  );
}
