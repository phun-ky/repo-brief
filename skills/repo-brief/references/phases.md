# Phases

## Phase 0: audit (read-only)

Report as a table (has, partly, missing), then propose issues and a milestone
per theme (for example Fixes, Hardening, Release automation, Docs and OpenSSF,
1.0), and ask which to create.

- **What it publishes:** `npm pack --dry-run` per package: built code and types
  in, tests and configs out. Does the latest git tag match
  `npm view <pkg> version`?
- **Which registry it publishes to:** npm's registry or GitHub Packages
  (`npm.pkg.github.com`). Look at `publishConfig.registry` in each
  `package.json`, `.npmrc` (`@scope:registry=`), `registry-url` in the publish
  workflow's `setup-node` step, and what each registry holds: `npm view <pkg>`
  for npm, and `gh api "/users/<owner>/packages?package_type=npm"` (or
  `/orgs/<org>/packages`, with a token that has `read:packages`) for GitHub
  Packages. Report it, and ask the owner if the configuration and the registries
  disagree, or a package is on both. The choice changes other steps: GitHub
  Packages only takes packages scoped to the repository's owner, needs a token
  to install even public packages (the README must say how), publishes with
  `GITHUB_TOKEN` and `packages: write` instead of npm trusted publishing, and
  has no npm provenance; a project that installs from it needs a `registries`
  entry in `dependabot.yml`, or Dependabot can't update those packages. README
  install instructions must point at the registry actually used. A VS Code
  extension publishes to the Marketplace and Open VSX instead (`npm view`
  returns 404); see [VS Code extension](vscode-extension.md#vs-code-extension)
  for how to query them.
- **Whether the published package works:** download the latest tarball, look
  inside, install it in an empty project, and call it every way a consumer
  would: `import`, `require` (on the oldest Node `engines` allows), old deep
  paths, a script tag, a bundler. `publint` and `@arethetypeswrong/cli` can pass
  on a package that exports nothing at runtime; only calling it catches that.
- **A known trap:** with `"type": "module"`, Node treats every `.js` file as an
  ES module, so a UMD or CommonJS file as `main` loads as an ES module that
  exports nothing. Bundlers reading `module` still work, which hides it.
- **Whether it bundles its dependencies:** look for `node_modules` paths in the
  built files' source maps (see
  [Dependencies are declared, never bundled](packaging.md#dependencies-are-declared-never-bundled)).
- **Whether runtime dependencies are pinned exactly:** an exact version in a
  published package's `dependencies` keeps consumers on it even when it has a
  known vulnerability; `npm audit` then reports "No fix available" to them.
- **Whether it builds and passes locally:** build, typecheck (including tests),
  tests, lint.
- **Whether CI checks anything** or only installs; whether lint covers every
  file type in the repo (Markdown included) or only `**/*.js`.
- **Whether the README examples run:** extract every code block and run it.
- **Lint configuration:**
  - A shared ESLint config must load on the ESLint major in use; check that it
    lints JS, TS and Markdown without parsing errors.
  - typescript-eslint's `recommended` includes a block that sets its parser
    without `files`, so it also applies to `.md`, and Prettier then formats
    Markdown with the wrong parser: scope those blocks to JS and TS files.
  - **Don't put `processor: markdown.processors.markdown` on `**/*.md`** if the
    Markdown itself should be linted: with the processor, ESLint lints only the
    code blocks and silently skips the prose (measured: a file with a broken
    link reference and bad list formatting got no Markdown findings). Run the
    doc examples instead.
  - Declare every package the config file imports (`globals`,
    `@eslint/markdown`, `typescript-eslint`), and in a monorepo the toolchain
    the root runs (`typescript`, `prettier`, the ESLint config); otherwise a
    hoisted copy pulled in by another package wins, possibly an older major.
- **Stale configuration:** a legacy `.eslintrc*` next to a flat config; an
  `.npmrc` with `_authToken=${NPM_TOKEN}` (it breaks trusted publishing once the
  secret is gone); config files for tools that aren't installed; path filters or
  labeler rules copied from other projects for files that don't exist; README
  requirements that don't match `engines`; README images or scripts that don't
  exist; a `homepage` that returns 404; issue templates using labels that don't
  exist.
- **Security and housekeeping:** `npm audit` and `npm audit --omit=dev`;
  Dependabot alerts (a 403 means they're off); whether CodeQL default setup is
  on (`repos/<owner>/<repo>/code-scanning/default-setup`); private vulnerability
  reporting; secret scanning; classic branch protection or rulesets; allowed
  merge methods; the default workflow token permission
  (`repos/<owner>/<repo>/actions/permissions/workflow`); open Dependabot PRs (a
  security fix waiting for a merge is urgent); labels; milestones with no open
  issues; old issues and PRs.
- **Tokens in tool configuration:** the config files of command-line tools for
  hosted services (`.phrase.yml`, `.sentryclirc`, `crowdin.yml`, `.npmrc`, for
  example) often hold a real token. Check the tip and the history
  (`git log -p --all -- <file>`), compare tokens by a hash without printing
  them, and check who can read the repository (an `internal` one is readable by
  the whole enterprise). Removing a committed token doesn't revoke it: revoke
  it, then move it to a CI secret that the tool reads from the environment.
- **Visual surfaces, where present:** inventory pages, docs and UI demos, the
  existing brand, components, assets and main user tasks. Capture a local
  baseline and report design problems under
  [Design and brand](website.md#design-and-brand). Propose design work
  separately; the audit does not authorise a redesign.
- **Generated files:** anything generated and committed (route tables, API
  types, design tokens, docs indexes) has a CI step that regenerates it and
  fails on a difference (`git diff --exit-code`), or a test that does the same.
- **Services and deploys:** whether CI builds the image and starts it (not only
  the source build); what `.dockerignore` lets in; the deploy workflows, their
  triggers and which environments they reach; how the workflows authenticate to
  the cloud (OIDC roles or stored keys) and what those roles may do; the GitHub
  environments, their variables, secrets and protection rules, measured against
  what the plan enforces. See [Service](service.md#service).

## Phase 1: fixes

Fix anything broken that users hit on a `fix/...` branch. Every fix comes with
the CI step that would have caught it (lint, tests, build, the pack check), and
the publish workflow's paths and the release guard's file list must include the
files that changed, or the fix won't be released. A docs-only commit usually
doesn't release; when the README on npm breaks users (a crashing example),
release the correction as a fix.

## Phase 2: CI and release maintenance

1. **Node and `engines`.** For a published package, `engines.node` is a promise
   to consumers: the intersection of every runtime dependency's and peer's
   `engines.node` (`npm view <dep>@<range> engines.node`) and what the package
   itself needs. An ES-module-only package needs `>=22.12.0` for `require()` to
   work through require(esm). Test the packed package on the oldest Node it
   allows rather than copying a range from elsewhere. Narrowing `engines` is
   breaking: do it in a major. Ask before removing `engines.npm`. Pin the CI
   Node version in every workflow, and hold `@types/node` to that major.
2. **The publish workflow.**
   - Don't install the latest npm globally: a newer npm major may block
     dependency install scripts. Node 24 ships npm 11, which supports npm
     trusted publishing (11.5.1 or later).
   - `npm ci`, never `npm install`, and no `git checkout -- package-lock.json`
     afterwards.
   - Narrow `paths` to what can change a release: source, `package.json`,
     lockfile, README, LICENSE, release and build config, the release guard, the
     workflow, `scripts/**`.
   - With `workflow_dispatch`, use

     ```yaml
     if: >-
       github.event_name == 'workflow_dispatch' ||
       github.event.pull_request.merged == true
     ```

     or manual runs are always skipped.

   - **npm trusted publishing** (OIDC, no long-lived tokens, no `.npmrc` token
     line), which also adds provenance. Then: an
     `npm audit --omit=dev --audit-level=high` gate, a CycloneDX SBOM uploaded
     to each GitHub release, signed-off release commits, and a pack check before
     `npm publish` (for release-it, in the `after:bump` hook, so the bumped
     build is checked). Read-only default permissions, `id-token: write` on the
     publish job only, a `concurrency` group, and the actor passed through
     `env`, never interpolated into a script. Provenance on an old release
     doesn't prove trusted publishing is set up now: the owner checks the
     package's npm settings, and that no unused token secret remains.
   - **The SBOM:** `npm sbom --sbom-format cyclonedx --omit dev`, plus any
     package a build inlines (from the source maps, with version and hash from
     the lockfile, marked as bundled if it's also a dependency). Validate it
     with cyclonedx-cli.
3. **Release tooling.** If release-it with `@release-it/conventional-changelog`
   is used: at the time of writing, release-it 21 with the plugin's 12.x, which
   pull in conventional-changelog-conventionalcommits 10. That version ignores
   `hidden: true` and treats every listed type without an `effect` as a bump:
   give each type an `effect` (feat, fix, perf, revert: `bump`; chore, docs,
   refactor: `changelog`; release, style, test: `hidden`), and include `revert`.
   If commit-and-tag-version is used: below 1.0.0 it shifts each bump down one
   level, so a `feat` releases as a patch and a breaking change as a minor; pass
   `--release-as minor` when a minor is wanted. Whatever the tool, the commit
   types and scopes in the commit prompt (commitizen or git-cz), commitlint and
   the changelog config must be the same list, or the hook rejects what the
   prompt offers.
4. **The check workflow.** `npm ci`, the CI Node version, lint, typecheck, tests
   with coverage, build, pack check, docs check (and a docs build if there's a
   site, so a broken site fails the PR, not the deploy), and any document
   checks. **No path filter on `pull_request`** for the required check: it must
   run on every PR, or a PR touching only unlisted files never gets it and can't
   merge. With several jobs, make one aggregate job the required check (`needs`
   all of them, `if: ${{ !cancelled() }}`, failing when any failed or was
   skipped).
5. **GitHub Actions.** Current majors, each pinned to a commit SHA with a
   version comment. Read each major's release notes for input changes (for
   example, newer `actions/setup-node` caches only with a `packageManager`
   field; newer `actions/checkout` restricts fork PRs under
   `pull_request_target`; `actions/labeler` v5 changed its config format). A
   failed-build notifier that can create labels should be told not to (or a
   renamed label is recreated under its old name); an auto-assign action should
   skip Dependabot. Run every job on a pinned runner image. Read-only default
   `permissions` in every workflow, write per job only (the repository's default
   token may be `write`). Validate with actionlint, with shellcheck on `PATH`
   (or it skips `run:` blocks).
6. **Security workflows:** OpenSSF Scorecard and dependency review. CodeQL
   through GitHub's default setup (a CodeQL workflow conflicts with it). Secret
   scanning with push protection.
7. **Dependabot:** weekly; minor and patch grouped (with a comment saying why);
   each major in its own PR, so one blocked major doesn't hold back the rest;
   the `github-actions` ecosystem included with the same grouping; one
   dependency label; `allow: direct`; an `open-pull-requests-limit` that leaves
   room for the group plus majors (2 is too low). A major that can't land until
   other tools support it gets an issue and
   `@dependabot ignore this major version`. Dependabot closes PRs for
   dependencies you remove and replaces a group PR after a conflicting merge. In
   a monorepo, security updates may open per-workspace PRs without the root
   lockfile, which fail `npm ci`. Every ecosystem gets
   `cooldown: { default-days: 14 }` (with a comment saying why), so only
   versions published at least two weeks ago are proposed: a compromised release
   is usually caught within days. Cooldown applies to version updates only;
   security updates still open at once. GitHub's default is 3 days. When
   releases follow commit types, the `commit-message` prefixes decide what
   releases: runtime bumps `fix` (they reach users), development bumps `chore`.
   commitlint rejects Dependabot's default messages unless the config ignores
   them or the prefixes match the convention. Add the `docker` ecosystem for
   base images, and ignore runtime majors outside the LTS line the repository
   pins (`.nvmrc`), so a Node major moves deliberately.
8. **Clean-ups:** remove unused legacy configs and rules that are no-ops on the
   current tool versions; remove devDependencies nothing uses (check scripts,
   configs and plugins first, since some load by name); ask before removing a
   tool a script still uses, even if it carries most of the audit findings.
9. **Vulnerabilities:** refresh in-range packages first
   (`npx --yes npm@<ci-major> update <pkg>`, including the tree of the tool that
   pulls them in). Use targeted `overrides` with caret ranges only when a parent
   at its latest version pins a vulnerable range; check the override's breaking
   changes and whether the vulnerable code is reachable, and prove the output is
   unchanged. Never `npm audit fix --force`, and not a blanket `npm audit fix`
   either: its suggested fix is often a downgrade to an old major. Overrides
   don't reach consumers of a published package; its own runtime dependencies
   use caret ranges so consumers get fixes. An accepted exception goes in both
   the dependency review config (`allow-ghsas`) and the security policy, with
   why and when to remove it.
10. **Secrets:** a personal or fine-grained token only where `GITHUB_TOKEN`
    can't do the job (typically a release pushing its commit and tag past branch
    rules). Secrets are empty on Dependabot PRs, so anything else that uses such
    a token (a failed-build notifier, for example) fails there: give it
    `GITHUB_TOKEN` with the job permission it needs. A release that pushes past
    branch rules is better served by a GitHub App made for releases (in the
    ruleset's bypass list) than by a personal token. **A reusable workflow
    (`workflow_call`) sees its environment's secrets only when the caller passes
    them** (`secrets: inherit`, or each secret by name); otherwise they are
    empty and a step guarded on them skips silently. A step that skips for
    missing secrets writes that to `$GITHUB_STEP_SUMMARY`, and the first real
    run is read to confirm it didn't skip.
11. **Rulesets on the default branch,** instead of classic branch protection
    (OpenSSF Scorecard can't read classic protection with its token). One
    ruleset for merging: PR-only, the allowed merge methods, resolved review
    threads, required status checks (the check, the DCO check, dependency
    review) with the branch up to date, CodeQL results (no errors, no high or
    critical alerts), and a bypass for repository admins if the release pushes
    to the branch. A second ruleset with no bypass: no force pushes, no
    deletion. Give the owner the JSON and step-by-step instructions, and read
    the rules back through the API
    (`repos/<owner>/<repo>/rules/branches/<branch>`) afterwards. With one
    maintainer, required approvals, code owner review and last-push approval
    can't be on, and Scorecard will say so; record why in the governance
    document.
12. **DCO:** a DCO GitHub app as a required check, but only after it has been
    seen reporting on a PR (a required check that never reports blocks every
    merge). Such apps react to a PR being opened or pushed to, not reopened. A
    `prepare-commit-msg` hook adds `Signed-off-by` (in `.githooks/`, enabled
    from the `prepare` script with
    `git config core.hooksPath .githooks || true`).

    **When the owner forbids AI attribution, enforce it** rather than rely on
    care: tools add it on their own (GitHub's web editor adds
    `Co-authored-by: Copilot`, coding agents add their own trailers and
    footers). The block has four parts:
    - one pattern file (`.githooks/ai-attribution.patterns`, one extended
      regular expression per line, matched case-insensitively);
    - a `commit-msg` hook that checks the message against it, leaving out git's
      comment lines and the diff below `git commit -v`'s scissors line;
    - a step in the required check that runs the same hook over every commit in
      the pull request (`git rev-list "$BASE..$HEAD"`, with a full-depth
      checkout), which is what catches commits that never ran a local hook;
    - a test with rejected and accepted messages, including a human co-author
      and a subject that only mentions a tool by name.

    Search the whole history of the default branch for attribution in the
    audit, not only recent commits; report what is there, and leave rewriting
    history to the owner.

13. **Security policy:** private vulnerability reporting on; `SECURITY.md` with
    supported versions, how to report, how reports are handled (with response
    times), security expectations checked against the code (what the software
    guarantees and what it doesn't), how to verify releases, the dependency
    policy with response times, accepted exceptions, code scanning and secrets;
    a LICENSE in every published package; and `security-insights.yml`, validated
    against the OpenSSF spec's CUE schema
    (`cue vet -d '#SecurityInsights' schema.cue security-insights.yml`). Don't
    claim anything that isn't true yet.
