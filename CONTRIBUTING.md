# Contributing to GooTools

Thanks for taking the time to improve GooTools. This project is a static, client-side Next.js app: every feature must work without a backend and without sending user data anywhere.

## Before you start

- Search [existing issues](https://github.com/geoffreyoner/GooTools/issues) before opening a new one.
- For a large feature, open an issue first so we can agree on scope.
- Report security problems privately as described in [SECURITY.md](SECURITY.md).

## Local setup

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/geoffreyoner/GooTools.git
cd GooTools
npm install
npm run dev
```

The site runs at <http://localhost:3000>.

## Checks before pushing

CI runs the same commands, so please run them locally:

```bash
npm run lint
npm run typecheck
npm run build
```

The build must stay clean — no TypeScript errors, no ESLint errors and no warnings that indicate broken code.

## Project conventions

- **Client-side only.** Do not add API routes, server actions, databases or telemetry.
- **One responsibility per file.** Tool components live in `tools/`, shared helpers in `lib/`, reusable UI in `components/ui/`.
- **Follow the existing style.** Reuse `Panel`, `Button`, `CopyButton`, `Alert`, `Field` and `Tabs` instead of inventing new primitives.
- **Match the structure of neighbouring tools** for actions: sample, clear, copy, download and validation/error states.
- **No new dependencies for a few lines of code.** Prefer the platform (Web Crypto, Canvas, `Intl`, `URL`) and packages already installed.
- **No placeholders.** Every button and input must fully work, including edge cases and error messages.
- **Accessibility matters.** Label inputs, keep keyboard navigation working and do not remove focus styles.
- **No secrets.** Never commit API keys, tokens or `.env` files.

When adding a tool, register it in `lib/tools.ts` and map it in `components/tools/ToolRenderer.tsx` so its page gets metadata, search and the command palette entry.

## Pull requests

- Keep the diff focused. Avoid unrelated refactors and formatting churn.
- Describe **what** changed and **why**, and list the checks you ran.
- Link the related issue when there is one.
- Update the README if user-facing behaviour or setup changes.
- Make sure the [PR template](.github/pull_request_template.md) checklist is satisfied.

## Commit messages

Short, imperative and scoped where useful, for example:

```text
fix: preserve file extension after image compression
docs: document self-hosting with Docker
feat(tools): add CIDR calculator
```

## License

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
