# repo-brief

<!-- markdownlint-disable MD013 MD033 -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/logo/banner-dark.png">
  <img alt="repo-brief: a page with a commit line that ends in a check mark, with the tagline: audit, fix and maintain JavaScript and TypeScript repos" src="./assets/logo/banner-light.png">
</picture>
<!-- markdownlint-enable MD013 MD033 -->

A Claude Code plugin with one skill: a working brief for bringing a JavaScript
or TypeScript repository up to a high, verifiable standard. It covers npm
packages (single or monorepo), packages with a docs site, VS Code extensions,
websites and containerised services: a read-only audit first, then fixes, CI,
releases, packaging, tests, docs, OpenSSF, website quality, rollouts and
infrastructure changes.

## Install

In Claude Code:

```text
/plugin marketplace add phun-ky/repo-brief
/plugin install repo-brief@repo-brief
```

To offer it to everyone who works in a repository, add this to that
repository's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "repo-brief": {
      "source": { "source": "github", "repo": "phun-ky/repo-brief" }
    }
  },
  "enabledPlugins": { "repo-brief@repo-brief": true }
}
```

## Use

Ask Claude to audit, modernise or harden the repository, or run
`/repo-brief:repo-brief`. It starts with a read-only audit and reports before
changing anything.

Before it starts, it asks you to confirm the owner settings (commit convention,
merge method, who merges and publishes, writing style and so on). The
recommended defaults are listed first. Change them to suit your project.

## Without the plugin

Copy `skills/repo-brief/` into a repository as `.claude/skills/repo-brief/` and
commit it. That copy won't get updates.

The skill follows the open [Agent Skills](https://agentskills.io) format, so
other coding agents can read it too. For OpenAI Codex, Gemini CLI and GitHub
Copilot, copy it to `.agents/skills/repo-brief/` instead. The folder comes from
their documentation; the skill isn't tested in those tools yet.

## Layout

- `skills/repo-brief/SKILL.md`: owner settings, repository triage, working
  agreement, pull request rules and the final checklist.
- `skills/repo-brief/references/`: one file per repository type or topic, read
  only when it applies.

## Releases

Claude Code offers an update only when `.claude-plugin/plugin.json`'s
`version` goes up, and it installs from `main`. A change to `skills/` merged
without a bump reaches new installs, but existing users never get it. So every
pull request that changes the plugin is a release.

1. In the pull request that changes `skills/` or `plugin.json`, raise
   `version` in `plugin.json` (semver: patch for fixes, minor for new guidance,
   major for changes that break how the skill is used), and add the release to
   [CHANGELOG.md](CHANGELOG.md). The `check` workflow fails if the version is
   not above both `main`'s and the last release tag.
2. Right after the merge, tag the merge commit with the version, no `v`:

   ```sh
   git switch main && git pull
   git tag -a 1.1.0 -m 1.1.0
   git push origin 1.1.0
   ```

3. Create the GitHub release from the tag, with the changelog entry as notes:

   ```sh
   gh release create 1.1.0 --title 1.1.0 --notes-file <notes>
   ```

## Licence

MIT
