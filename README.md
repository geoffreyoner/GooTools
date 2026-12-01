# GooTools

[![CI](https://github.com/geoffreyoner/GooTools/actions/workflows/ci.yml/badge.svg)](https://github.com/geoffreyoner/GooTools/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/live-gootools.vercel.app-000?logo=vercel&logoColor=white)](https://gootools.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**Fast, private, 100% client-side web & developer utilities — by [Goomys](https://github.com/geoffreyoner).**

GooTools is a Next.js catalog of everyday developer tools that run entirely in the browser. There is no backend, no upload endpoint and no analytics. Text, tokens, images and files are processed with Web APIs on the user's device.

- **Live site:** <https://gootools.vercel.app>

## Features

- **12 MVP tools** across text, data, security, media and time
- **Instant search + category filters** on the home page
- **Command palette** with `Ctrl+K` / `Cmd+K`, arrow-key navigation and `Enter` to open
- **Dark / light theme** with system preference on first visit and no flash on load
- **Dynamic SEO metadata** per tool, JSON-LD `SoftwareApplication`, sitemap and robots.txt
- **Copy, download, clear, sample and validation** actions on every tool
- Fully responsive, keyboard accessible and mobile friendly

### MVP tools

| Tool | Category | Highlights |
| --- | --- | --- |
| JSON Formatter & Validator | Data | Beautify, minify, validate, error positions, tree view |
| Text Case Converter | Text | 9 cases from camelCase to CONSTANT_CASE |
| Base64 Encode / Decode | Security | UTF-8 text, files, Data URI, file reconstruction |
| Timestamp Converter | Time | Epoch ↔ ISO/local/UTC, relative time, date picker |
| Password & Passphrase Generator | Security | Web Crypto, strength meter, diceware-style phrases |
| Image Compressor | Media | Batch JPG/PNG/WebP, quality, resize, ZIP download |
| Markdown Preview & Editor | Text | GFM, sanitized live preview, `.md`/`.html`/PDF export |
| JWT Decoder & Inspector | Data | Header, payload, signature, exp/iat/nbf status |
| URL Encoder / Decoder | Data | Component encoding, URL parser, editable query params |
| UUID & ULID Generator | Security | Bulk generation up to 1,000 IDs |
| Text Diff & Compare | Text | Line-by-line diff with additions/deletions |
| Hash & Checksum Generator | Security | MD5, SHA-1/256/384/512, CRC32 for text and files |

## Tech stack

- [Next.js 16](https://nextjs.org/) App Router (static generation)
- React 19 + TypeScript
- Tailwind CSS v4
- lucide-react icons
- `marked` + `dompurify` for Markdown
- `diff` for text comparison
- `jszip` for image ZIP downloads
- `spark-md5` for MD5 (Web Crypto does not provide it)

## Getting started

Requires **Node.js 20.9 or newer** and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emitting files |

> The scripts call the Next.js binary through Node directly and pass `--webpack`. This keeps `npm run build` working on Termux/Android ARM64, where Turbopack native bindings are unavailable and `/usr/bin/env` shebangs do not exist. The same commands work on regular Linux, macOS and Windows.

### Environment

Copy `.env.example` to `.env.local` for local development, or set the variable in your hosting dashboard:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

The value is used for `metadataBase`, canonical URLs, Open Graph URLs, `sitemap.xml` and `robots.txt`. It defaults to `https://gootools.dev`.

## Project structure

```text
app/
  layout.tsx              Global shell, theme bootstrap, SEO defaults
  page.tsx                Home page + hero
  globals.css             Tailwind v4 tokens, dark theme, Markdown styles
  tools/[slug]/page.tsx   Static tool route + per-tool metadata/JSON-LD
  sitemap.ts, robots.ts   SEO endpoints
components/
  layout/                 Header, footer, logo, theme toggle, command palette
  home/                   Tool catalog, search/filter, tool cards
  tools/                  Client-side tool loader (code-split per tool)
  ui/                     Button, panel, tabs, copy button, alerts, fields
lib/
  tools.ts                Single source of truth for the tool catalog
  base64.ts, hash.ts, id.ts, text-case.ts, random.ts, utils.ts
tools/
  One client component per MVP tool
log/                      Local audit/build notes (git-ignored)
```

## Privacy

- No API routes, no backend, no database.
- No analytics or third-party scripts.
- Only the theme preference is stored in `localStorage` under `gootools_theme`.
- Inputs are never persisted. Closing or reloading the page clears everything.
- Image, file and hashing work happens with Canvas, `FileReader` and Web Crypto in the browser.

## Deployment

The app is statically generated per route and can be deployed to Vercel or any Next.js-compatible host:

```bash
npm run build
npm run start
```

Set `NEXT_PUBLIC_SITE_URL` in the host environment for correct canonical and sitemap URLs.

## Known limitations

- Image compression and file hashing run on the main thread; very large files can briefly block the UI or exceed browser memory.
- File hashing reads the whole file into memory (no streaming yet).
- PDF export opens the browser print dialog instead of generating a PDF file.
- There is no automated test suite yet; CI verifies lint, type checking and the production build.

## Contributing

Bug reports, feature ideas and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, conventions and the pull request checklist.

- All tools must keep working **without a backend**.
- Do not add tracking, analytics or third-party scripts that receive user input.

## Security

GooTools processes everything locally, so the main risks are in the client code and the build pipeline. Please report vulnerabilities privately — see [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).

## Roadmap

Phase 2 and 3 tools from the PRD (regex tester, QR codes, color tools, crontab, CIDR, Docker Compose converter, EXIF, SVG optimizer, PWA/offline support, favorites/recent tools and tool chaining) are intentionally not included in this MVP.

## Credits

Built with ❤️ by **[Goomys](https://github.com/geoffreyoner)**.

GooTools is free to use. If you find a bug, open an issue in the repository.

## Support

If GooTools saves you time, you can buy the author a coffee:

- ☕ [Donate via Tako](https://tako.id/gxmysz)
