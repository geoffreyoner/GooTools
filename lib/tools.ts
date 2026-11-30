import {
  Binary,
  Braces,
  CaseSensitive,
  Clock,
  FileText,
  Fingerprint,
  GitCompare,
  Hash,
  ImageDown,
  KeyRound,
  Link2,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export const siteConfig = {
  name: "GooTools",
  author: "Goomys",
  authorUrl: "https://github.com/geoffreyoner",
  repoUrl: "https://github.com/geoffreyoner/GooTools",
  donateUrl: "https://tako.id/gxmysz",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://gootools.dev",
  tagline: "Fast, private, 100% client-side web & developer utilities.",
};

export const categories = [
  {
    id: "text",
    name: "Text & Writing",
    description: "Clean up, compare and convert text without leaving the browser.",
  },
  {
    id: "data",
    name: "Data & Conversion",
    description: "Inspect and reshape JSON, URLs and tokens.",
  },
  {
    id: "security",
    name: "Security & Crypto",
    description: "Encode, hash and generate secrets locally.",
  },
  {
    id: "media",
    name: "Images & Media",
    description: "Shrink images on your own device — nothing is uploaded.",
  },
  {
    id: "time",
    name: "Date & Time",
    description: "Translate timestamps into something humans can read.",
  },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export type Tool = {
  slug: string;
  name: string;
  description: string;
  category: CategoryId;
  icon: LucideIcon;
  tags: string[];
};

export const tools: Tool[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    description:
      "Validate, beautify, minify and explore JSON with clear error positions and a tree view.",
    category: "data",
    icon: Braces,
    tags: ["json", "format", "validate", "minify", "beautify", "tree"],
  },
  {
    slug: "text-case-converter",
    name: "Text Case Converter",
    description:
      "Convert any text to camelCase, snake_case, kebab-case, CONSTANT_CASE and more in one click.",
    category: "text",
    icon: CaseSensitive,
    tags: ["case", "uppercase", "lowercase", "camel", "snake", "kebab", "title"],
  },
  {
    slug: "base64",
    name: "Base64 Encode / Decode",
    description:
      "Convert UTF-8 text or local files to Base64 and back, including Data URI output.",
    category: "security",
    icon: Binary,
    tags: ["base64", "encode", "decode", "data uri", "file", "binary"],
  },
  {
    slug: "timestamp-converter",
    name: "Timestamp Converter",
    description:
      "Convert Unix timestamps to local, UTC and ISO dates — or turn any date back into epoch.",
    category: "time",
    icon: Clock,
    tags: ["unix", "epoch", "timestamp", "date", "time", "iso 8601"],
  },
  {
    slug: "password-generator",
    name: "Password & Passphrase Generator",
    description:
      "Generate cryptographically secure passwords or diceware-style passphrases with a strength meter.",
    category: "security",
    icon: KeyRound,
    tags: ["password", "passphrase", "random", "secure", "generator", "entropy"],
  },
  {
    slug: "image-compressor",
    name: "Image Compressor",
    description:
      "Compress JPG, PNG and WebP images in bulk with a quality slider and ZIP download.",
    category: "media",
    icon: ImageDown,
    tags: ["image", "compress", "webp", "jpg", "png", "zip", "batch"],
  },
  {
    slug: "markdown-editor",
    name: "Markdown Preview & Editor",
    description:
      "Write GitHub-flavored Markdown with a live, sanitized preview and export to HTML or PDF.",
    category: "text",
    icon: FileText,
    tags: ["markdown", "editor", "preview", "gfm", "html", "pdf"],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder & Inspector",
    description:
      "Decode JWT headers and payloads locally and check issued, expiry and not-before times.",
    category: "data",
    icon: ShieldCheck,
    tags: ["jwt", "token", "decode", "payload", "exp", "auth"],
  },
  {
    slug: "url-encoder",
    name: "URL Encoder / Decoder",
    description:
      "Encode or decode URL components and break any URL into editable query parameters.",
    category: "data",
    icon: Link2,
    tags: ["url", "uri", "encode", "decode", "query", "params"],
  },
  {
    slug: "uuid-generator",
    name: "UUID & ULID Generator",
    description:
      "Generate secure UUID v4 or time-sortable ULIDs one at a time or up to 1,000 in bulk.",
    category: "security",
    icon: Fingerprint,
    tags: ["uuid", "ulid", "guid", "id", "generator", "bulk"],
  },
  {
    slug: "text-diff",
    name: "Text Diff & Compare",
    description:
      "Compare two texts line by line and highlight additions and deletions instantly.",
    category: "text",
    icon: GitCompare,
    tags: ["diff", "compare", "text", "changes", "patch"],
  },
  {
    slug: "hash-generator",
    name: "Hash & Checksum Generator",
    description:
      "Compute MD5, SHA-1, SHA-256, SHA-384, SHA-512 and CRC32 hashes from text or a file.",
    category: "security",
    icon: Hash,
    tags: ["hash", "md5", "sha256", "sha512", "checksum", "crc32"],
  },
];

export function getTool(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function getCategory(id: CategoryId) {
  return categories.find((category) => category.id === id)!;
}

export const categoryStyles: Record<
  CategoryId,
  { tint: string; dot: string }
> = {
  text: {
    tint: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    dot: "bg-sky-500",
  },
  data: {
    tint: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  security: {
    tint: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  media: {
    tint: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  time: {
    tint: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    dot: "bg-rose-500",
  },
};
