## Monorepo

- **Workspaces and builds:** `workspaces` in the root `package.json`; `tsc -b`
  with project references; each package with a published `tsconfig.build.json`
  and a typecheck `tsconfig.json`; shared settings in a base config. The root
  declares the toolchain it runs.
- **Per-package releases in dependency order:** a release planner that releases
  only packages whose published files changed, with per-package tags
  (`@scope/pkg@1.2.3`) and per-package release config; a dependent whose caret
  range no longer matches a sibling gets a patch; tests for the planner. Run its
  dry run for every PR. Build and run the pack check once before the per-package
  releases.
- **A footer for deliberate versions** (for example
  `Release-As: <pkg>@<version>`, carried by an empty commit if needed), refusing
  bare versions.
- **Siblings depend on each other with caret ranges,** never exact versions, and
  CI checks the ranges match the local versions.
- **Release commits must be consistent:** when a release moves dependents'
  ranges, their `package.json` files and the synced lockfile go in the same
  commit, or `npm ci` fails on intermediate commits. One release commit for all
  packages released together, with one tag each, keeps every commit on the
  default branch consistent.
- **Peer ranges count like dependencies** in the planner: a sibling's new
  version outside a dependent's peer range moves that range and patches the
  dependent.
- **A workspace with no release tag yet** is released at its current version on
  the first run, not bumped.
- **Order from the workspace graph,** not a hand-kept list, once there are more
  than a few packages; a CI check also enforces the allowed directions (for
  example: apps depend on packages, never on each other).
- **The planner credits a commit only to the packages whose published files it
  touches;** a root change meant to bump every package goes in one commit with a
  change to each.
- **New packages** are first published manually, then trusted publishing is set
  up; they start below 1.0.
- **The pack check loops over every workspace,** installs all tarballs together,
  imports each package and runs any `bin`.
- **Coverage per package, of its own source only,** or packages that import each
  other skew the numbers.
- **Path filters and labeler rules per package;** API docs with TypeDoc's
  `entryPointStrategy: "packages"` (repository settings such as `gitRevision` go
  inside `packageOptions`); package READMEs link to the docs and the root
  README.

