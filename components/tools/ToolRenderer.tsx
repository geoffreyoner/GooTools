"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const loading = () => (
  <div className="h-72 animate-pulse rounded-xl border border-border bg-card" />
);

const renderers: Record<string, ComponentType> = {
  "json-formatter": dynamic(() => import("@/tools/JsonFormatter"), { loading }),
  "text-case-converter": dynamic(() => import("@/tools/TextCaseConverter"), {
    loading,
  }),
  base64: dynamic(() => import("@/tools/Base64Tool"), { loading }),
  "timestamp-converter": dynamic(() => import("@/tools/TimestampConverter"), {
    loading,
  }),
  "password-generator": dynamic(() => import("@/tools/PasswordGenerator"), {
    loading,
  }),
  "image-compressor": dynamic(() => import("@/tools/ImageCompressor"), {
    loading,
  }),
  "markdown-editor": dynamic(() => import("@/tools/MarkdownEditor"), { loading }),
  "jwt-decoder": dynamic(() => import("@/tools/JwtDecoder"), { loading }),
  "url-encoder": dynamic(() => import("@/tools/UrlCodec"), { loading }),
  "uuid-generator": dynamic(() => import("@/tools/UuidGenerator"), { loading }),
  "text-diff": dynamic(() => import("@/tools/TextDiff"), { loading }),
  "hash-generator": dynamic(() => import("@/tools/HashGenerator"), { loading }),
};

export function ToolRenderer({ slug }: { slug: string }) {
  const Tool = renderers[slug];
  if (!Tool) return null;
  return <Tool />;
}
