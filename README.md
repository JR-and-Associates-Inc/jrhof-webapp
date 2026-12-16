<p align="center">
  <a href="https://jrhof.org/">
    <img src="https://avatars.githubusercontent.com/u/212161181?s=180&v=4" width="140" alt="Joe Rossi Umpires Hall of Fame logo">
  </a>
</p>

<h1 align="center">Joe Rossi Umpires Hall of Fame</h1>

<p align="center"><strong>Preserving the people, stories, and traditions of Colorado high school baseball officiating.</strong></p>

<p align="center">
  <a href="https://jrhof.org/"><img alt="JRHOF website status" src="https://img.shields.io/website?url=https%3A%2F%2Fjrhof.org&up_message=online&down_message=offline&label=jrhof.org"></a>
  <a href="https://github.com/JR-and-Associates-Inc/jrhof-webapp/actions/workflows/validate.yml"><img alt="Validation status" src="https://github.com/JR-and-Associates-Inc/jrhof-webapp/actions/workflows/validate.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JR-and-Associates-Inc/jrhof-webapp/security"><img alt="CodeQL and secret scanning enabled" src="https://img.shields.io/badge/security-CodeQL%20%2B%20secret%20scanning-2ea44f"></a>
  <a href="LICENSE"><img alt="Source code licensed under MIT" src="https://img.shields.io/badge/code%20license-MIT-blue.svg"></a>
  <a href="https://astro.build/"><img alt="Built with Astro 7.3" src="https://img.shields.io/badge/Astro-7.3-BC52EE?logo=astro&logoColor=white"></a>
  <a href="CONTRIBUTING.md"><img alt="Contributions welcome" src="https://img.shields.io/badge/contributions-welcome-brightgreen.svg"></a>
</p>

<p align="center">
  <a href="https://jrhof.org/">Visit the Hall of Fame</a> ·
  <a href="https://jrhof.org/inductees/">Explore the inductees</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="https://jrhof.org/donate/">Support the mission</a>
</p>

This repository contains the production website for the [Joe Rossi Umpires Hall of Fame](https://jrhof.org/), a public-facing program of **JR and Associates, Inc., a Colorado 501(c)(3) nonprofit organization**. The site preserves Colorado high school baseball officiating history, publishes the inductee archive, and supports the Hall of Fame's events and fundraising work.

## Why this project matters

The website is a living public archive, not just an event page. It helps families, officials, researchers, and community members discover the people and stories that shaped Colorado baseball officiating. The project is maintained with nonprofit resources and substantial pro bono support.

Students, educators, coding-bootcamp participants, early-career contributors, and experienced practitioners are welcome. Accessibility, web design, frontend engineering, content quality, testing, documentation, and digital-archive work can all make a meaningful contribution.

## Production platform

- Astro 7.3 prerenders the public site to static files in `dist/`.
- Cloudflare Workers Static Assets serves production at [jrhof.org](https://jrhof.org/) through the Worker named `jrhof-webapp`.
- `main` is the production source branch; every merge deploys. 2027 banquet registration opened on `main` on October 24, 2026; the former board-review branch `preview/go-live` is no longer used and is never merged. Cloudflare account-side build settings, custom-domain attachment, deployment history, and rollback controls are not stored in this public repository.
- `wrangler.jsonc` intentionally has no Worker entrypoint or domain routes for the current public site. The production application has no request-time server code, database, session, or repository-managed secret.
- R2 serves approved optimized media through `https://media.jrhof.org`, the only public media origin. Event-photo originals belong in an organization-controlled archive, not Git or public R2.
- Media is referenced through `src/lib/media.ts` rather than hardcoded URLs. See [Media](docs/MEDIA.md).
- The earlier WordPress and Next.js sites are migration history, preserved only in Git history.

## Measurement and transactions

Google Tag Manager container `GTM-WGDF4SBN` is the single Google loader, loaded a moment after the page so it doesn't slow the first view (ADR-020). It delivers GA4 (`G-VYQQ5E7ZHM`) and the approved Google Ads tag. Do not add hardcoded Google tags or enable Google measurement tools in Cloudflare Zaraz. Cloudflare Web Analytics remains a separate dashboard-managed observer; Microsoft Clarity loads only through GTM, never on preview hosts (ADR-018 in `docs/DECISIONS.md`).

Donations and banquet registration use **Zeffy** forms embedded on jrhof.org (ADR-017, ADR-019): `/donate/` embeds the Zeffy donation form, and the register page embeds a Zeffy ticketing form once registration is switched to open in `src/data/events.ts`; until then it shows an "opens soon" notice and nothing links to it. Stripe Payment Links and Eventbrite are retired. See [Zeffy operations](docs/operations/ZEFFY.md) and the launch checklist in [Project state](docs/PROJECT_STATE.md#launch-checklist).

## Repository map

| Path | Purpose |
| --- | --- |
| `src/pages/` | Public Astro routes. |
| `src/components/` | Active Astro components and the shared measurement bridge. |
| `src/config/` | Public site, transaction-link, and media-origin configuration. |
| `src/data/` | Typed event records and the hand-maintained inductee roster. |
| `public/` | Static assets plus production headers, redirects, robots, and `security.txt`. |
| `manifests/r2/` | Metadata and checksums for media published to R2. |
| `scripts/` | Validation checks and the gallery and portrait media pipelines. |
| `docs/` | Current state, operations, content model, media workflow, measurement, guardrails, and decisions. |

## Local development

Node.js 22.23.4 or newer is required.

```bash
npm ci
npm run dev
```

Use `npm install` only when intentionally changing dependencies.

**Using a coding agent?** [AGENTS.md](AGENTS.md) is the one guide for every tool (Claude Code, Codex, Cursor, Copilot, Gemini and others). `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md` only point to it, so every volunteer's tool follows the same rules.

## Validation

Run before every pull request:

```bash
npm run verify
git diff --check
```

`npm run verify` runs the Astro/TypeScript check, the static build, the content and launch-readiness validations (which inspect the built site), and the page acceptance tests. GitHub Actions runs the same checks on pull requests and `main`.

A separate baseline check (`bash scripts/check-baseline.sh`, run by `.github/workflows/baseline-check.yml`) confirms the repository's security files are present, no secret-style files are tracked, and every workflow is SHA-pinned with explicit permissions.

`npm run deploy` is a real Cloudflare deployment, not a local preview command. Do not run it without production-deployment approval and an identified rollback owner.

## Documentation and handoff

Start with [Project state](docs/PROJECT_STATE.md) for what is live and pending, then the [documentation index](docs/README.md). Key references:

- [Roadmap](docs/ROADMAP.md) and [maintainer handoff](docs/HANDOFF.md)
- [Cloudflare operations](docs/CLOUDFLARE.md) and [Zeffy operations](docs/operations/ZEFFY.md)
- [Events](docs/events-architecture.md), [inductee content model](docs/CONTENT_MODEL.md) and [media](docs/MEDIA.md)
- [Measurement](docs/ANALYTICS.md)

Normal changes use a focused branch, preserve redirects, run all validations, obtain review, merge to `main`, verify the Cloudflare build/deployment, and smoke-test production. Update the affected docs in the same pull request. Do not change Cloudflare, analytics, advertising, Stripe, Zeffy, Search Console, DNS, legal copy, or transaction behavior without the named owner for that system.

## Security

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md), never through a public issue. The public discovery file is served at [`/.well-known/security.txt`](https://jrhof.org/.well-known/security.txt).

## Licensing and content rights

Original website **source code** is licensed under the [MIT License](LICENSE).

The MIT License does not cover the nonprofit's name, logos, trademarks, branding, photographs, portraits, video, audio, biographies, historical records, event materials, website copy, archival material, or other non-code content. See [CONTENT_RIGHTS.md](CONTENT_RIGHTS.md) and [COPYRIGHT.md](COPYRIGHT.md) before reusing material.
