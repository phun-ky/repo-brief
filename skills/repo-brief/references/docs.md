# Docs

## Going to 1.0

- **A 1.0 milestone** with every decision that would be breaking afterwards.
- **An API review** per package: probe the real behaviour with good and bad
  input, post the findings as a table, ask the decisions, then implement:
  validation with `TypeError` and `RangeError`, one error class with `cause`, no
  promise that can wait forever (timeouts, cancellation with `AbortSignal`),
  frozen lookup tables, `Object.hasOwn` for lookups.
- **Release notes** per major and an **upgrading guide** with before and after
  code for every breaking change.
- **Policies:** deprecations stay through one full major; the security policy
  supports the current major, and the previous one for high and critical fixes
  for a stated period; security comes before the deprecation grace period.

Above 1.0, the same review goes into the next major's milestone, together with
deferred rule fixes (narrowing `engines`, unbundling).

## Documentation and OpenSSF

- **README examples are run** before they're published: extract every code block
  and run it against the packed package (Node for JavaScript, a headless browser
  for HTML), and check the printed values match the comments.
- **OpenSSF Best Practices:** passing, then silver and OSPS Baseline. The owner
  registers the project on bestpractices.dev (check it with
  `https://www.bestpractices.dev/projects.json?url=<repo url>` and
  `projects/<id>.json`). Keep the answers in the repository (for example
  `.bestpractices.json`, in the official criteria order), with a script that
  builds pre-filled edit URLs (split below about 6000 characters; the site
  rejects long URLs) and a CI check that every status is valid and justified and
  every linked file and heading exists. Check each answer against the repository
  or an API. Criteria that need a second maintainer stay Unmet honestly.
- **OpenSSF Scorecard:** read results with `--show-details` (the scorecard
  binary with a token), not from the summary. Signed-Releases looks for
  signature or provenance files attached to the GitHub release, not npm
  provenance; Packaging looks for a publish command it recognises. When npm
  provenance already proves the releases, it is fine to leave both scores low by
  choice; record the decision once instead of chasing the score.
- **`GOVERNANCE.md`** (including how reviews work with one maintainer),
  **`ROADMAP.md`** (planned, considered, not planned, linking issues), and
  **`CONTRIBUTING.md`** (every script, tests and coverage, sign-off, commit
  style, deprecations, how releases happen). Mark anything the owner hasn't
  decided as a proposal.
- Badges for OpenSSF Best Practices and Scorecard in the README.

## Docs sites

For a package with a documentation site (for example VitePress with TypeDoc):

- **API pages** generated into the site (`typedoc-vitepress-theme`), from the
  package's entry files (expanding a whole `src` folder also documents the
  tests), with a docs check in CI
  (`typedoc --emit none --treatWarningsAsErrors`). Either the release
  regenerates and commits them, or the deploy generates them; pick one.
- **Deploy** from CI to the host (for GitHub Pages: `configure-pages`,
  `upload-pages-artifact`, `deploy-pages`, pinned), with `pages: write` and
  `id-token: write` on the deploy job only. A project site under a user or
  organisation site with a custom domain is served at `/<repo>/`, so the site
  needs that base path, and links in `<head>` carry it themselves.
- **Loads nothing external:** a theme that imports a remote stylesheet makes
  every visitor request another origin; copy it into the theme. Self-host fonts
  (for VitePress, `vitepress/theme-without-fonts` plus `@fontsource`), use
  inline SVG diagrams instead of mermaid (it can add megabytes of JavaScript),
  and serve the Open Graph image from the site. Check every page with a headless
  browser network log.
- **A favicon `<link>`** (without one, browsers request `/favicon.ico` from the
  domain root) and a `sitemap.xml`.
- **Ignore the build output and cache** (for VitePress, `docs/.vitepress/cache`
  and `docs/.vitepress/dist`) before staging the docs folder.
- **Syntax highlighting:** Shiki doesn't know `shell-session` or `curl`; use
  `sh`.
- **Pinned dev servers:** at the time of writing, vitepress 1.6.4 pins vite 5,
  whose dev-server advisories fail dependency review. Overriding vite to a
  patched 6.x under `vitepress` built a pixel-identical site in one test;
  compare text and screenshots before trusting it.
- **Screenshots of the built site** before a visual change is done: desktop and
  phone, light and dark. Headless Chrome windows can't be narrower than 500 px:
  emulate phones with the DevTools protocol
  (`Emulation.setDeviceMetricsOverride`).
- The [Website quality](website.md#website-quality) checks apply too, scaled to
  the site.
- Apply [Design and brand](website.md#design-and-brand) to visual work here too.
  Keep navigation, search, API signatures and code examples easy to use;
  generated API content stays generated.
