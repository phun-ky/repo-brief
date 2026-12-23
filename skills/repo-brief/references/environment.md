## Environment and tooling lessons

- **Test on the Node version CI uses,** not only your local one. Keep a binary
  of the CI version (and of the oldest version `engines` allows) in a scratch
  folder. Tool output differs between npm majors: `npm pack --json` returns an
  array in npm 11 and an object keyed by name inside a workspace in npm 12.
- **Regenerate the lockfile with the npm major CI uses** (for example
  `npx --yes npm@11 install`), and compare the lockfile before and after: only
  the packages you meant should change.
- **Scratch work** (downloaded tools, clones, test projects) goes outside the
  repository. Clones with `node_modules` fill disk quotas quickly: delete them
  when done, using literal paths or `"${DIR:?}"`, never a bare `$VAR/*`.
- **zsh** doesn't word-split `$VAR` or `set -- $var`, treats an unmatched glob
  as an error (quote `--include='*.js'`; for files that may not exist, use
  `find <dir> -name '*.tgz' -delete` instead of a glob), and fails on
  `echo =====`. It also applies history modifiers inside variable names:
  `$ACCT:repository` becomes `$ACCT` with `:r` applied, so write
  `${ACCT}:repository`.
- **Stopping a background server:** `pkill -f "node dist/server.js"` also
  matches the shell that runs the command and kills it. Use an anchored pattern
  (`pkill -f '^node dist/server.js'`) or `fuser -k <port>/tcp`.
- **A new repository without commits** can't `git mv`; use `mv`.
- **Node runs TypeScript directly** (type stripping, on by default from Node
  22.18 and 23.6): scripts and tests can be `.ts` files run with `node`, without
  tsx, when the code uses only erasable syntax. Enforce that with
  `erasableSyntaxOnly` and `verbatimModuleSyntax`, import with `.ts` extensions
  (`allowImportingTsExtensions`), and add `rewriteRelativeImportExtensions`
  where `tsc` also emits the files. Node's `--env-file-if-exists=.env` loads a
  local `.env` without a dependency.
- **Formatters rewrite what you edit:** Prettier realigns Markdown tables and
  changes CSS quotes, so after formatting, edit those files by pattern rather
  than by exact text.
- **Toolchain majors lag:** a peer range in a code generator or linter can hold
  a project on an older TypeScript (at the time of writing, TypeDoc and
  typescript-eslint did not support TypeScript 7's native compiler). Ignore that
  major in Dependabot with a comment saying why, and where a tool declares an
  older peer than the one installed, align it with
  `"overrides": { "<tool>": { "typescript": "$typescript" } }` after checking
  its output is unchanged.
- **Headless screenshots:** `chrome --headless=new --screenshot` captures before
  a single-page app has rendered. Drive Chrome over the DevTools protocol (or
  Playwright with the system Chrome, installed in a scratch folder, not the
  repository): open, wait for the element, scroll it into view, then capture.
  `--blink-settings=preferredColorScheme=0` forces dark mode.
- **Registry lag:** a new npm version can take minutes to appear. Check the
  workflow log, the tag and the GitHub release before calling a release failed.
  npm reports a write with a dead token as 404: run `npm whoami` first.
- **Pinning actions:** resolve each tag through the API
  (`repos/<org>/<action>/git/ref/tags/<tag>`); an annotated tag points at a tag
  object, so dereference it to the commit. Some actions' "latest release" is not
  an action version (CodeQL's is a bundle): use the newest version tag.
- **GitHub Packages from the command line:** `npm view @scope/pkg` answers 401
  without a `read:packages` token in `~/.npmrc`, even for your own package;
  `gh api /orgs/<org>/packages/npm/<name>/versions` works with the `gh` login. A
  publish from a laptop needs a classic token with `write:packages`
  (fine-grained tokens don't cover packages): keep it short-lived and personal.
- **Worktrees for parallel branches** (`git worktree add`) share the repository
  but not `node_modules`: link it in (`ln -s ../<repo>/node_modules`) before
  committing, or the commit hooks (commitlint, for example) fail.
- **A push or pull request made with `GITHUB_TOKEN` starts no workflows**
  (GitHub's guard against loops), so a bot's pull request opened that way never
  gets its checks, and a required check blocks it. Push and open such pull
  requests with a GitHub App's installation token.

