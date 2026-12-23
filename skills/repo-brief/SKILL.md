---
name: repo-brief
description: Modernise, harden and maintain a JavaScript or TypeScript repository (npm package, monorepo, docs site, VS Code extension, Claude Code plugin, website or containerised service) to a high, verifiable standard. Covers the read-only audit, fixes, CI, releases and trusted publishing, packaging and pack checks, tests, docs, OpenSSF, website quality, service rollouts and infrastructure changes. Use when asked to audit, modernise, clean up, harden or maintain a repo, set up or fix CI and releases, prepare a 1.0, or bring a repo up to standard.
---

# Brief: modernise, harden and maintain a repository

A working brief for an AI coding agent (or a person) bringing a JavaScript or
TypeScript repository up to a high, verifiable standard: npm packages (single or
monorepo), packages with a documentation site, VS Code extensions, Claude Code
plugins, and websites. It collects practices and lessons from taking several
real repositories through this process: what to check, what to change, in what
order, and what tends to go wrong.

**Verify everything here against the repository and the current upstream
versions before acting.** Tool versions, defaults and APIs drift; facts marked
"at the time of writing" (October 2026) will age. When the repository or the
tools disagree with this brief, trust what you measure, and tell the owner where
they differed.

Throughout, `<owner>` and `<repo>` are the GitHub owner and repository, and "the
owner" is the person you work for.

## Reference files

Read only what applies, when you reach it. Step 1 decides which.

| File                                                                       | Read when                                                                                  |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [references/phases.md](references/absent.md)                               | Always: Phase 0 audit before any change, Phase 1 fixes, Phase 2 CI and release maintenance |
| [references/environment.md](references/environment.md)                     | Before running tools: Node and npm version pitfalls, local setup                           |
| [references/private-repositories.md](references/private-repositories.md)   | The repository is private                                                                  |
| [references/single-package.md](references/single-package.md)               | One publishing `package.json`, no workspaces                                               |
| [references/monorepo.md](references/monorepo.md)                           | A root `package.json` with `workspaces`                                                    |
| [references/vscode-extension.md](references/vscode-extension.md)           | A VS Code extension (`.vsix`)                                                              |
| [references/packaging.md](references/packaging.md)                         | Anything published: exports, files, dependencies, pack check                               |
| [references/tests-and-conventions.md](references/tests-and-conventions.md) | Tests, coverage, code conventions, folder structure                                        |
| [references/docs.md](references/docs.md)                                   | Going to 1.0, documentation, OpenSSF, docs sites                                           |
| [references/website.md](references/website.md)                             | A deployed website, a docs site or UI demo, or any visual change                           |
| [references/service.md](references/service.md)                             | A server, API or worker deployed as an image                                               |
| [references/infrastructure.md](references/infrastructure.md)               | Terraform, OpenTofu, CDK, Helm, Kubernetes manifests, cloud changes                        |
| [references/claude-code-plugin.md](references/claude-code-plugin.md)       | A Claude Code plugin or skill (`.claude-plugin/`, `skills/`)                               |
| [references/issues-and-labels.md](references/issues-and-labels.md)         | Opening issues, labelling                                                                  |

## Owner settings

Fill these in with the owner before starting, or ask as you go. The recommended
default is listed first. Once decided, they are standing rules: don't ask again,
and record them where the owner keeps decisions.

| Setting                    | Recommended default                                                                                                                                     | Alternatives                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Commit convention          | Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`; breaking as `type!:` plus a `BREAKING CHANGE:` footer)           | Conventional Commits with emoji, or the repo's own style                        |
| Sign-off                   | Every commit signed off (`git commit -s`), checked by a DCO check                                                                                       | No sign-off                                                                     |
| AI attribution             | Ask the owner; if they forbid it, never add `Co-Authored-By` trailers, "Generated with" footers or "written by AI" lines, whatever the tooling suggests | Allowed                                                                         |
| Merge method               | Merge commits only, so each commit message drives the release                                                                                           | Squash only (the PR title drives it), or several                                |
| Who merges and publishes   | The agent pushes branches and opens PRs; the owner merges, publishes, and changes settings and secrets                                                  | The agent may merge                                                             |
| Module format              | ES modules only; `require()` through Node's require(esm)                                                                                                | ES modules plus a CommonJS build for stateless packages, or everywhere          |
| Release model for websites | Deploy on every merge to the default branch, no versions                                                                                                | Versioned releases without npm publishing                                       |
| Labels                     | The owner's existing label scheme, applied consistently across repos                                                                                    | GitHub's defaults                                                               |
| Writing style              | Plain, concrete British English (en-GB), except identifiers an API defines; no em or en dashes                                                          | American English, or the owner's style guide                                    |
| Dates and times            | ISO 8601 (2026-12-08, 14:30, 24-hour clock) everywhere, unless the platform, the code, the cloud or the database sets another format                    | The owner's locale                                                              |
| Mockups                    | Local mockups shown as headless browser screenshots; nothing published to third-party services without asking                                           | Hosted previews                                                                 |
| CI runtime                 | Node 24 (an active LTS) in every workflow                                                                                                               | Another LTS                                                                     |
| API documentation          | Ask, for packages: inline in `README.md`, or a VitePress site with TypeDoc on GitHub Pages. Either way, TypeDoc's Markdown output lives in `docs/`      | (no default: the owner chooses)                                                 |
| Ticket key                 | None                                                                                                                                                    | An issue-tracker key (Jira, for example) in the branch name and a commit footer |
| Release model for services | Build once per merge, deploy that build to the first environment automatically, promote the same build to later ones by hand                            | Continuous deploy to every environment                                          |
| Extension registries       | VS Code extensions on the Visual Studio Marketplace and Open VSX, both through trusted publishing (OIDC)                                                | Marketplace only                                                                |
| Cloud and infrastructure   | Read-only calls freely; every change only after a step-by-step dry run and the owner's explicit yes, one yes per change                                 | The agent may apply changes in named environments                               |

## Step 1: what kind of repository is this?

Decide this first and tell the owner. The reference files are split the same
way; sections without a label apply to all.

- **Single package:** one `package.json` that publishes, no `workspaces`. Note
  whether the name is scoped (`@scope/name`) or unscoped. See
  [Single package](references/single-package.md#single-package).
- **Monorepo:** a root `package.json` with `workspaces`, each workspace
  publishing its own package. See [Monorepo](references/monorepo.md#monorepo).
- **Website:** an app or site that is deployed, not published. See
  [Website](references/website.md#website); the npm publishing parts don't
  apply.
- **VS Code extension:** a `package.json` with `publisher`, `engines.vscode` and
  `contributes`, packaged as a `.vsix` and published to the Visual Studio
  Marketplace (and Open VSX), not to npm. See
  [VS Code extension](references/vscode-extension.md#vs-code-extension); the npm
  publishing parts don't apply, the release guard and the pack check do,
  adapted.
- **Service:** a server, API or worker deployed as a container image (or a built
  archive), not published. See [Service](references/service.md#service); the npm
  publishing parts don't apply. A monorepo can hold services next to packages:
  apply both.
- **Claude Code plugin or skill:** Markdown and JSON with
  `.claude-plugin/plugin.json` (often with `.claude-plugin/marketplace.json`)
  and `skills/<name>/SKILL.md`, released by git tag and installed through a
  marketplace, not published to npm. See
  [Claude Code plugin](references/claude-code-plugin.md#claude-code-plugin); the
  npm publishing parts don't apply, and the install check replaces the pack
  check. A plugin that ships code (hook scripts, an MCP server) also gets the
  build and test parts for that code.

Infrastructure code in the repository (Terraform, OpenTofu, CDK, Helm charts,
Kubernetes manifests) also follows
[Infrastructure and cloud](references/infrastructure.md#infrastructure-and-cloud).

Also note whether the repository is **public or private**; a private one follows
[Private repositories](references/private-repositories.md#private-repositories)
on top of everything else.

A package with a documentation site is a package plus
[Docs sites](references/docs.md#docs-sites). A config package with no build (a
shared lint config, for example) skips the build and coverage parts; its pack
check installs the packed package and runs it on fixtures instead.

**API documentation (packages and monorepos):** ask the owner, as a
multiple-choice question, whether the API documentation lives inline in
`README.md` or on a VitePress site with TypeDoc deployed to GitHub Pages (see
[Docs sites](references/docs.md#docs-sites)). Whichever they choose, TypeDoc's
Markdown output is always generated into `docs/` (for example `docs/api`, with
`typedoc-plugin-markdown`), committed, and checked in CI
(`typedoc --emit none --treatWarningsAsErrors`).

## Working agreement

- **Start with a read-only audit**
  ([Phase 0](references/phases.md#phase-0-audit-read-only)) and report before
  changing anything. Wait for the owner's go.
- **Fixes first:** anything broken that users hit gets a `fix/...` branch and a
  release before maintenance work; security fixes before everything. Planned
  work gets an issue and a branch per issue or coherent change, from an
  up-to-date default branch.
- **Review every diff before committing:** run the `/code-review` skill on the
  diff before each commit, whatever its size or type, fix the real findings,
  and tell the owner which ones were skipped and why.
- **After a merge,** releases and deploys run automatically: wait for the run,
  verify the result (the published package or the deployed site), and update the
  default branch before branching again.
- **Ask the questions that are the owner's** (policy, naming, design, versions,
  deleting things, settings) as multiple-choice questions with the recommended
  option first. Record each decision on its issue. When the owner defers a fix
  that breaks a rule, record it and say so truthfully in the docs meanwhile.
- **Verify, don't assume.** Say plainly what passed, what failed and what you
  skipped. When you got something wrong, say so and fix it. When you find a
  problem while doing something else, open an issue with what you measured
  instead of widening the current PR. A claim in a document (README, security
  policy, OpenSSF answers) is checked against the code or the API before it's
  written.
- **Verify what reaches users, not only what CI checks.** Look inside the
  published tarball and install it, or load the deployed site, after every
  release or deploy. Several real failures passed every CI check: releases that
  shipped without their built files, a package whose every export came from a
  dependency that had been removed, and packages that exported nothing because
  of how Node resolved their entry point.
- **README and CONTRIBUTING** contain only what users and contributors need, not
  maintainer notes.
- **Cloud and infrastructure changes need a dry run and the owner's yes.**
  Read-only calls (`list`, `describe`, `get`, plans, diffs) are fine. Before any
  change to accounts, credentials, IAM, DNS, clusters or configuration, give a
  step-by-step dry run of what the owner will do and what the agent will do,
  with the tool's own preview where one exists (`--dry-run`, `tofu plan`,
  `cdk diff`, change sets, `kubectl auth can-i`). One yes covers one change.
  Record each applied step with what was verified afterwards.
- **Secrets never enter the conversation, the docs or the logs.** Credentials
  for local checks live in an ignored `.env` or the secret store, are read by
  the script that needs them, and are never printed; workflows mask them.
  Personal names and email addresses stay out of docs and examples.
- **Long-running work keeps a handover file:** where things are, how to check
  them, the standing rules, what is waiting on the owner, and the next steps.
  Update it at the end of every session, and record decisions with who made them
  (the owner, or the agent for technical calls). Check that the folder holding
  these notes is under version control; if it isn't, say so once.

### Pull requests

- **Title:** a commit-convention line that matches the main commit.
- **Description:** one or two sentences: the problem and the fix.
- **What has changed:** one line per change.
- **How to test:** only the steps or commands, the success criteria (what
  passing looks like) and the failure criteria (what a broken change looks
  like). Results go in as plain statements ("Measured: ..."). Something that can
  only be checked after merging is a post-merge step with its own success and
  failure criteria. Include the release impact from a dry run (which package
  gets which version, or "no release") or the deploy impact.
- **No personal pronouns** in the description: no "I", "I ran", "I'll", "we" or
  "my"; state facts and results impersonally.
- **Related issues** and the merge order if it depends on another PR.
- With merge commits, each commit message drives the release: when one PR mixes
  a user-facing change with tooling, split it into a `fix:` commit and a
  `chore:` or `ci:` commit so the release decision and the changelog are right.
- **No `#` in commit messages except before an issue number:** the changelog
  parser turns every `#` word into an issue link (a hex colour such as `#99ACB2`
  became a link to issue 99ACB2). Write hex colours and other values without the
  `#`, and read the changelog in the release dry run before pushing.

## Verify before handing back

- A clean install with the CI npm major.
- Build, typecheck, lint (Markdown included), tests with coverage, docs check
  and build, format check.
- The pack check: only intended files, and the packed package installs and works
  from every entry point on the `engines` floor and the CI Node; the build
  output compared with the last release when nothing user-facing was meant to
  change.
- For a VS Code extension: the pack check on the packaged `.vsix`, and after a
  release on the `.vsix` downloaded from the Marketplace.
- For a service: the image builds and starts and answers its health check; after
  a deploy, the smoke test (including the real-credential check) passed in that
  environment, read from the run, not assumed.
- For a Claude Code plugin: `claude plugin validate .` passes, the version is
  bumped when the skill changed, and the install check in a throwaway home
  shows the new version.
- actionlint and shellcheck clean; schemas validated (Dependabot,
  security-insights, SBOM).
- The release dry run gives the expected decision.
- `npm audit` clean or explained, and `npm audit --omit=dev` clean.
- Every commit's diff went through `/code-review` before it was committed, and
  the skipped findings are listed with why.
- For visual changes, the approved direction is implemented and the
  [design evidence](references/website.md#design-and-brand) is included,
  alongside the applicable
  [Website quality](references/website.md#website-quality) results, also for
  docs sites and UI demos.

Report what changed, what differed from this brief, and what the owner needs to
do by hand: trusted publishing settings, secrets, rulesets, the DCO app, private
vulnerability reporting, Dependabot alerts, first publishes, `npm deprecate`,
hosting settings, OpenSSF registration, GitHub environments and their variables
and secrets, Marketplace and Open VSX trusted publishing policies, the Open VSX
namespace claim, cloud roles and other changes waiting on a dry run.
