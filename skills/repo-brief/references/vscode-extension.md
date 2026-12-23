## VS Code extension

For an extension packaged as a `.vsix` and published to the Visual Studio
Marketplace and Open VSX (which VSCodium, Cursor, Gitpod and Theia install
from). The npm parts (npm trusted publishing and provenance, `publishConfig`,
`engines.node`, `publint`, `attw`, `npm deprecate`) don't apply; the release
guard, the pack check, the audit gate, Dependabot, rulesets, DCO and the rest
do. These lessons come from an extension that contributes themes only; for an
extension with code (activation events, a bundle), decide the build and the
dependency handling with the owner.

- **Where it's published:** query the Marketplace
  (`POST https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery`
  with header `Accept: application/json;api-version=3.0-preview.1`, filter
  `filterType: 7` with `<publisher>.<name>`, `flags: 1`) and Open VSX
  (`https://open-vsx.org/api/<publisher>/<name>`), and compare the newest
  version with the latest tag. After a publish, the search API can list the old
  version for a while after the download URL already serves the new one; check
  both before calling a release failed.
- **Look inside what users got:** download
  `https://marketplace.visualstudio.com/_apis/public/gallery/publishers/<publisher>/vsextensions/<name>/<version>/vspackage`;
  the zip arrives gzip-compressed (`gunzip -c` first). A `.vscodeignore` left as
  the generator wrote it (`.vscode/**`, `.vscode-test/**`, `.gitignore`,
  `vsc-extension-quickstart.md`) ships everything added later: in one case every
  workflow, the Dependabot and labeler config, the lint and release config, and
  1.1 MB of screenshots, in every release.
- **`.vscodeignore` is an allowlist:** `**`, then a `!` line per shipped file
  (`!package.json`, `!README.md`, `!CHANGELOG.md`, `!LICENSE`, the contributed
  files). README images don't need to ship: vsce rewrites relative image links
  to the GitHub repository (`github.com/<owner>/<repo>/raw/HEAD/...`), so check
  the published README before excluding them.
- **The pack check reads the `.vsix`** (Node's `zlib` opens the zip, no
  dependency): package it (`vsce package --out <name>.vsix`), then fail on a
  file outside the expected list, a packaged manifest that differs from
  `package.json` (`name`, `publisher`, `version`, `displayName`,
  `engines.vscode`, and `extension.vsixmanifest`), a contributed file that is
  missing or doesn't parse (vsce packages a theme path that doesn't exist
  without complaint), a theme whose `type` doesn't match its `uiTheme`, and a
  README image that isn't an absolute https URL. It runs on every PR and after
  the version bump, and the release publishes that same file. Prove it fails on
  the previous release's `.vsix`.
- **`vsce package --no-dependencies`** when the extension has no runtime
  dependencies: otherwise vsce runs `npm list --production`, which fails with
  `ELSPROBLEMS` ("extraneous") on a symlinked `node_modules` in a scratch clone
  or worktree. The exact file list catches a dependency that sneaks in.
- **Release guard:** as for a single package, with the shipped files as the
  published paths: the contributed files, `package.json`, README, LICENSE and
  `.vscodeignore`. The changelog ships too, but the release tool writes it.
- **Publish before tagging:** with release-it, `npm.publish: false`;
  `after:bump` packages and checks the `.vsix`; `before:git:release` publishes
  that file to the Marketplace and Open VSX with `--skip-duplicate`; then
  release-it commits, tags, pushes and creates the GitHub release with the
  `.vsix` attached (`github.assets`). A failed publish leaves no release commit
  and no tag, and a rerun is safe. Test the hooks for real in a scratch clone
  with the publish hook replaced (`'--hooks.before:git:release=false'` must
  leave no commit or tag).
- **Marketplace Trusted Publishing, not a PAT:** Azure DevOps retires global
  PATs, which Marketplace publishing needs, on 2026-12-01, and PATs expire
  before that (the error reads "The Personal Access Token used has expired").
  Publish with `vsce publish --oidc --packagePath <vsix>` (vsce 4.1.0 or later;
  4.1.0 aligned the token exchange with the Marketplace), `id-token: write` on
  the publish job only. The owner creates the policy:
  marketplace.visualstudio.com/manage, the publisher, Trusted Publishing, Create
  (repository owner, repository, workflow file name, environment). There is no
  PAT fallback; each GitHub OIDC token is exchanged once, and the Marketplace
  token lasts 15 minutes. `--azure-credential` (Entra ID) is the Azure Pipelines
  route. After the first OIDC publish, the owner deletes the PAT secret and
  revokes the PAT.
- **A publishing environment and a push trigger:** the publish job runs in a
  GitHub environment (for example `marketplace`) that only the default branch
  can deploy to, named in the policy. Create it before the first run
  (`PUT repos/<owner>/<repo>/environments/<name>` with a custom branch policy),
  or the first job creates it without rules. A `pull_request: closed` run is on
  the PR's merge ref, which that rule refuses, so the publish workflow runs on
  `push` to the default branch with a `paths` filter; the release commit's own
  push starts it again, and the guard skips it.
- **Open VSX:** claim the namespace first (the claim asks for a commit URL or a
  domain as proof; a commit in a repository owned and authored by the GitHub
  account of the same name serves as the commit proof), then register a trusted
  publisher at open-vsx.org, user settings, trusted publishers, with the same
  repository, workflow and environment. Publish with
  `ovsx publish <vsix> --trusted-publishing --skip-duplicate` (ovsx 1.3.0 or
  later). ovsx tries OIDC by itself whenever the job can get an ID token and no
  `OVSX_PAT` is set, so switch the step on with a repository variable once the
  trusted publisher exists, and log a skip line until then.
- **`engines.vscode` is the consumer-facing range;** narrowing it is breaking.
  `engines.node` doesn't apply to users (CI still pins the Node it uses).
- **No SBOM** while the `.vsix` ships no dependencies; the audit gate stays.
- **Leftovers from an npm template to remove:** `.npmrc` with an npm token line,
  `publishConfig.access`, `NPM_TOKEN` in the workflow and as a secret.
- **A theme's tests:** a contrast test (WCAG 2.x relative luminance) for every
  token colour against `editor.background`, and for the UI foreground/background
  pairs the theme sets, plus a check that any contrast tables in the README
  match the theme files. Colours copied from a dark theme into a light one are a
  common failure (comments at 2.18:1 while the README claimed AA, in one case).
- **Verify a release:** download the new version from the Marketplace, run the
  pack check on it, compare the contributed files with the tag, and check the
  tag and the `.vsix` on the GitHub release. Then Open VSX, once enabled.

