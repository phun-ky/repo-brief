# Contributing

Thanks for helping. This repository is a Claude Code plugin with one skill, the
repo-brief: Markdown and JSON, no build and no npm package.

## Before you start

Open an issue for anything bigger than a typo, so the change can be agreed
first. Branch from an up-to-date `main`, one branch per issue, named after the
commit type (`docs/...`, `fix/...`, `feat/...`).

## Commits

- **Conventional Commits:** `feat:`, `fix:`, `docs:`, `chore:`, `ci:`; a
  breaking change as `type!:` with a `BREAKING CHANGE:` footer.
- **Signed off:** every commit carries a `Signed-off-by` line (`git commit -s`),
  certifying the [Developer Certificate of Origin](https://developercertificate.org/).
- **No `#` except before an issue number:** changelog tools turn every `#` word
  into an issue link. Write hex colours and other values without it.

Pull requests are merged with merge commits, so each commit message counts.

## Editing the brief

- `skills/repo-brief/SKILL.md` holds the owner settings, Step 1 (what kind of
  repository this is), the working agreement, the pull request rules and the
  final checklist. Keep it short: detail goes in a reference file.
- `skills/repo-brief/references/` has one file per repository type or topic,
  each starting with a `##` heading. The agent reads a file only when Step 1 or
  the reference table says it applies.
- **A new repository type** needs a bullet in Step 1, a row in the reference
  table and its own file in `references/`.
- **Keep anchors stable:** files link to each other by heading
  (`references/website.md#website-quality`), and renaming a heading breaks
  those links. If you must rename one, search for the old anchor
  (`grep -rn 'website.md#website-quality' skills/`) and update every link in
  the same change.
- **Style:** plain, concrete British English (en-GB); no em or en dashes; dates
  as ISO 8601 (2026-12-23). Say what to check and why, from something measured
  in a real repository, not from memory.

## Checking a change

```sh
claude plugin validate .
```

Then install it the way a user would, in a throwaway home so your own setup
doesn't interfere:

```sh
export HOME="$(mktemp -d)"
export CLAUDE_CONFIG_DIR="$HOME/.claude"
claude plugin marketplace add /path/to/your/clone
claude plugin install repo-brief@repo-brief
claude plugin list
```

The plugin should be listed as enabled, and
`$CLAUDE_CONFIG_DIR/plugins/cache/repo-brief/repo-brief/<version>/` should hold
every skill and reference file.

## Releases

Claude Code detects plugin updates from the `version` in
`.claude-plugin/plugin.json`. A change merged without a bump reaches new
installs, but existing users never get it.

1. In the pull request that changes `skills/` or `.claude-plugin/`, bump
   `plugin.json`'s version: patch for wording fixes, minor for new guidance, a
   new type or section, major when the skill's name, invocation or settings
   change incompatibly. Changes to the README or this file need no bump.
2. After the merge, the maintainer tags the merge commit with the version, with
   no `v` (`1.1.0`), and pushes the tag.
3. The maintainer creates the GitHub release from the tag, with notes listing
   the changes.
4. The install check above, run with `phun-ky/repo-brief` instead of the path,
   shows the new version.
