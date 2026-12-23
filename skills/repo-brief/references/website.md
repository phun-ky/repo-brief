## Website

For an app or site that is deployed, not published. The npm publishing, pack
check, `engines` and SBOM parts don't apply; everything else does, adapted.

### Analysis

Start with an inventory: framework and build, hosting and deploy, any backend
and its secrets, tests, CI, docs, security files, labels, issues and milestones;
report it as a table and propose milestones (for example Hardening, Quality
checks, Design, Docs and OpenSSF). Begin with the safety net (CI, rulesets,
sign-off, Dependabot, secrets, security policy), then the quality checks, so
later design work is measured against them. Check that `package.json` metadata
(`name`, `repository`, `homepage`) and the repository description point at the
real repository and site.

### Releases and deploys

- **Decide the release model with the owner** (deploy on merge, or versioned).
- **Deploy from CI only,** after the checks pass (a deploy job that `needs`
  them), with least-privilege permissions, a concurrency group so two deploys
  never race, and no dependency cache in the deploy job (cache poisoning). Check
  the deployed site after each merge, not only the build output.
- **Preview deploys** where the host supports them.
- **One build for every environment:** settings that differ per environment (API
  base URLs, feature flags, public client IDs) come from a runtime `config.json`
  written beside the bundle or at container start, not from build-time
  variables, so the bundle that passed one stage is the one promoted to the
  next. Nothing secret goes in either.
- **Subresource integrity:** take the hashes from the files as written, after
  the bundler's last rewrite (in Vite, `writeBundle`, not `generateBundle`,
  which runs before chunks are rewritten), or the browser rejects them.
- **Keep old URLs working:** list current URLs before changing routes or the
  base path, add redirects, and check them after the deploy. On static hosts
  without rewrites, deep links into a single-page app return HTTP 404 before any
  redirect: prerender static routes, and serve the app itself as the 404 page
  (with `noindex`) for dynamic ones.

### Secrets and backend

- Nothing secret in the repository or the client bundle.
- A key that must ship to the browser (such as a Supabase anon key) is safe only
  with row level security on every table and least-privilege grants (no `ALL` or
  `TRUNCATE` for public roles); check the policies and grants, not just the key.
- Server keys live in the host's or the CI's secret store, in an environment
  only the default branch can use, and are used only in the jobs that need them.
- For a database backend, a CI job resets a local database, runs the database
  tests and the provider's security advisors, never against production, and
  migrations are applied by a workflow, not by hand.
- Server functions validate input, restrict CORS to the site, and don't return
  raw database errors.

### Website quality

Make each check a script that runs in CI. Loop over the router's route table so
a new page is checked automatically; mark known failures as expected failures
(for example `test.fail` in a known-bugs list), so they must keep failing until
fixed.

- **Loads nothing external by default:** self-hosted fonts, no CDNs, no
  analytics or embeds without the owner's decision; a headless browser network
  log per page checked against an allowed list of origins.
- **Security headers:** a Content Security Policy without `unsafe-inline` where
  the stack allows it, plus `Referrer-Policy`, `Permissions-Policy` and
  `X-Content-Type-Options`. Static hosts that can't set headers need a `<meta>`
  CSP (ask the owner before moving hosts), and the security policy lists what it
  can't cover. A test checks the CSP allows every origin the code calls and
  nothing it doesn't (stale CSPs both block real calls and allow unused
  origins).
- **Accessibility:** WCAG 2.2 AA. axe on every page, plus keyboard navigation,
  visible focus, a skip link, landmarks, alt text, colour contrast in both
  themes, and `prefers-reduced-motion`. Automated tools find only part of the
  problems: also look.
- **Performance budgets:** JavaScript and CSS size, images, LCP, CLS and INP on
  a throttled mobile profile; CI fails over budget. Raise a budget only on
  purpose, with the reason and the measurement against the default branch in the
  commit.
- **Responsive and themed:** every page at about 390, 768 and 1440 px, light and
  dark, with no horizontal scroll (compare `scrollWidth` with the viewport).
  Confirm the emulated viewport, and wait for theme transitions before
  capturing.
- **Links and HTML:** a link checker over the built site (internal links,
  anchors and assets on every PR; external links on a schedule), valid HTML, and
  a real 404 page.
- **Metadata:** title and description per page, canonical URLs, Open Graph and
  Twitter cards with an image served from the site, `sitemap.xml`, `robots.txt`,
  a favicon set, and a web manifest if useful (its `scope` must contain
  `start_url`).
- **End-to-end tests** against the built site served the way the host serves it
  (a small server reproducing the host's 404 behaviour), with third-party
  requests blocked, traces kept on failure, and security tests (XSS, no tokens
  in URLs). Run new tests several times in a row before trusting them.
- **Use every control in a popover or dialog,** don't only look at it: a
  dropdown whose list is appended to `body` counts as a click outside the
  popover that holds it, so the popover closes before the option is picked.
  Measured: a language switch in an account menu that every screenshot showed
  working.
- **Visual changes need screenshots:** before and after, desktop and phone,
  light and dark.
- **A UX review for design and layout changes,** against usability heuristics
  (Nielsen Norman Group's ten, for example): one commit per finding, before and
  after screenshots for each, and the owner deciding per change. The review also
  lists what was looked at and left as it is, and why.

### Languages

For a site or app in more than one language.

- **Messages compiled at build time** (vue-i18n's bundler plugin with its
  runtime-only build, for example), so the page needs no message compiler and
  the CSP no `unsafe-eval`. Search the built bundle for `new Function` and
  `eval` to confirm.
- **The source language is in the bundle** and is the fallback; every other
  language is a file of its own, fetched when chosen, and adding the file is all
  it takes to offer one.
- **Text comes only from the message files.** A lint rule for text in templates
  (`vue/no-bare-strings-in-template`, for example), with the files not yet
  converted listed as exceptions that shrink issue by issue; keys written as
  literals; a test that every message compiles, that no language has a key or
  placeholder the source lacks, that every key the code asks for exists, and
  that every key is used. A language may lack keys: they show in the source
  language.
- **A pseudo-locale** (`en-XA`: accented, about a third longer, in brackets),
  turned on by a query parameter in any build: text that stays plain isn't
  translatable yet, and text that breaks the layout will break in German.
- **`<html lang>` follows the language.** The language switch names each
  language in its own words (with its `lang`), not with flags, which stand for
  countries, and appears only from two languages on. With sign-in, the choice is
  kept per person on the server; otherwise the browser's languages decide.
- **Dates, numbers, relative times and sorting** go through `Intl` with the
  chosen locale, never a hard-coded one.
- **Translations from a translation tool through a scheduled workflow** that
  keeps one pull request on a fixed branch up to date (rebuilt from the default
  branch and force-pushed on each run), with a releasing commit type so merging
  ships it, opened with a GitHub App token (see `GITHUB_TOKEN` above). The
  tool's tokens are CI secrets: a read token for pulling, a write token for
  pushing the source.

### Design and brand

Use this design workflow for websites, docs sites and browser UI demos. It
adapts the subject-led direction and screenshot critique from Taste Skill
(`leonxlnx/taste-skill`) to this brief. These instructions are usable on their
own: no plugin or per-repo skill file is required. An installed personal design
skill may help, but this brief and the owner's decisions take precedence over
its presets. Do not install tools or add dependencies just to follow a preset.

- **Scale the work:** a new visual identity or substantial redesign uses the
  three-direction process below. A small fix follows the approved design and
  needs relevant verification, not three new concepts. A theme or direction the
  owner has already selected is a decision, not a reason to ask again.
- **Read before designing:** identify the audience, main task, content, stack,
  brand constraints and assets that actually exist. Distinguish pages people
  read from app screens people work in. Reuse existing components and preserve
  public APIs, content contracts and URLs unless a change is agreed.
- **Find the idea in the subject:** name the project-specific content, output
  or workflow that should drive the composition. State the idea in one
  sentence. A direction needs an actual concept, not just "clean and modern".
  For reading pages, give each section a purpose and supporting content; for
  app screens, prioritise task order, predictable controls and useful density.
- **Substantial design changes start as three directions,** mocked up locally
  by default, following the owner's mockup settings. Show screenshots side by
  side with the current design. The owner picks one, then implementation
  follows. If the owner has approved reusing an existing theme, screenshots of
  the built site replace the mockups. Show comparable content and states in all
  three, explain the typography, palette, composition and
  trade-offs, and recommend one. Mockups stay separate from production code
  until the owner chooses; record the choice on the issue.
- **Build the chosen direction coherently:** establish type hierarchy, spacing,
  grid, colour roles and image treatment. Carry them beyond the first screen.
  Cards, borders, gradients, shadows and motion need a purpose; neither ban
  them universally nor add them by habit. Do not impose image counts, animation
  counts, a new font or a decorative interaction to satisfy a style preset.
- **Use honest content and assets:** prefer the project's own images and UI.
  Do not invent testimonials, customers, results or capabilities. Keep sample
  content identifiable and separate. Any approved external assets need a source,
  licence and required attribution, and are served locally. Do not send private
  code or content to asset searches or image tools. Existing privacy rules and
  the no-external-requests default still apply.
- **Design the working states:** cover relevant loading, empty, error, success
  and disabled states, long text, keyboard use and narrow screens. Motion must
  support the task, respect reduced motion and leave content available if
  scripts fail. Apply [Website quality](#website-quality), including its
  accessibility and performance checks, throughout implementation.
- **Look, critique, fix:** inspect the built site in a headless browser at the
  required widths and themes. Open the screenshots, including content below
  the first screen, and exercise the controls. Compare against the baseline
  and chosen direction; fix the three most consequential in-scope problems,
  then capture and inspect again. Keep subjective refinement to three rounds;
  unresolved functional or quality failures are reported and remain blockers.
  A screenshot or style score alone proves neither usability nor accessibility.
  Follow the existing UX review decisions for separate findings.
- **Report the evidence:** show before and after screenshots, the chosen idea,
  checks actually run, remaining problems and any sample content or assets that
  need replacing. If browser inspection is unavailable, say so and report visual
  verification as incomplete. Do not claim a design is checked from code alone.
- **Tokens, not hard-coded colours:** colours, fonts and spacing as CSS custom
  properties, redefined for dark mode; a lint step can enforce it.
- **Diagrams as inline SVG,** coloured from the tokens, with `<title>` and
  `<desc>`.
- **A logo set** (a mark that reads at 16 px, light, dark and one-colour, a
  favicon, a README banner in a `<picture>` that follows the viewer's theme, a
  social card), with PNGs rendered from the SVGs by a script and reduced to
  palette PNGs (that took one set from 1.2 MB to 80 kB).

### Code quality

- TypeScript strict, ES modules, a modern target agreed with the owner against
  the supported browsers.
- Validate inputs at the edges with `TypeError` or `RangeError` and clear
  messages; guard lookups against `Object.prototype` keys.
- Zero lint warnings, and the formatter checked in CI.
- An assurance case (threat model, trust boundaries) if the site handles user
  data. OpenSSF criteria that don't apply to a website are N/A with a reason.

