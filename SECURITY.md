# Security Policy

GooTools is a static client-side application. There is no backend, no database and no user data stored on a server, so most traditional server-side risks do not apply. The relevant attack surface is the browser code, the build pipeline and the dependencies.

## Supported versions

Only the latest commit on `main` and the current production deployment are supported. Fixes are shipped by redeploying `main`; older commits are not patched.

| Version | Supported |
| --- | --- |
| `main` / latest deployment | ✅ |
| Older commits, forks and preview deployments | ❌ |

## Reporting a vulnerability

**Do not open a public issue for security problems.**

Use GitHub's private vulnerability reporting:

1. Go to <https://github.com/geoffreyoner/GooTools/security/advisories/new>.
2. Describe the issue, the affected tool or file, and the steps to reproduce it.
3. Include the browser and version, and any proof-of-concept input.
4. If possible, suggest a fix or mitigation.

You can expect an initial response as soon as possible, usually within a week. Once the report is validated, the fix is prepared privately and published together with an advisory and credit (unless you prefer to stay anonymous).

## Scope

In scope:

- Cross-site scripting (XSS) through any tool input or rendered output, including Markdown, JSON, JWT and URL values.
- Leaks of user input to the network, third parties or storage beyond the documented theme preference.
- Supply-chain or build issues in the repository (dependencies, GitHub Actions, deployment config).
- Clickjacking, open redirects or other browser-side issues that affect the deployed site.

Out of scope:

- Reports that only affect outdated browsers without Web Crypto, Canvas or `Intl` support.
- Denial of service caused by intentionally huge local inputs (for example compressing a very large image) without a security impact beyond the reporter's own tab.
- Missing security headers that do not enable a concrete attack.
- Social engineering, physical access or issues in third-party services (Vercel, GitHub, Tako).

## Safe harbour

Good-faith research that follows this policy, avoids privacy violations, avoids destroying data and does not degrade the service for others will not be pursued or reported. Test against your own deployment or a local build whenever possible.

## No bug bounty

This is a free community project without a paid bounty program. Public credit in the advisory is offered for valid reports.
