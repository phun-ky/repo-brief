# repo-brief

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

## Layout

- `skills/repo-brief/SKILL.md`: owner settings, repository triage, working
  agreement, pull request rules and the final checklist.
- `skills/repo-brief/references/`: one file per repository type or topic, read
  only when it applies.

## Licence

MIT
