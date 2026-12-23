## Claude Code plugin

For a Claude Code plugin or skill, released by git tag and installed through
a marketplace. When it is only Markdown and JSON, the npm parts (trusted
publishing and provenance, `publishConfig`, `engines`, `publint`, `attw`,
`npm deprecate`), the build, typecheck and coverage, TypeDoc and the API
documentation question, and website quality don't apply, and the install check
below replaces the pack check. A plugin that ships code (hook scripts, an MCP
server with its own `package.json`) also follows the build, test, dependency
and `npm audit` sections for that code. DCO, rulesets, Dependabot, Markdown
lint, actionlint, labels and the security policy apply as usual.

- **Manifest and marketplace:** `.claude-plugin/plugin.json` describes the
  plugin (`name`, `version`, `description`, `author`, `repository`, `license`);
  skills live in `skills/<name>/SKILL.md`, commands, agents and hooks in their
  own folders. A repository that is its own marketplace also has
  `.claude-plugin/marketplace.json`, listing each plugin with its `source`
  (`"./"` when the plugin is the repository root). Users install with
  `/plugin marketplace add <owner>/<repo>` and
  `/plugin install <plugin>@<marketplace>`. A skill copied into
  `.claude/skills/` works without either file, but gets no updates.
- **Validate:** `claude plugin validate .` checks the manifests and the
  skill frontmatter. When the folder also holds a marketplace manifest, it
  checks only the plugin in that folder: run it on each plugin's folder the
  marketplace lists. Run it in CI and before every release.
- **The version is what updates users:** Claude Code caches an installed plugin
  by its `plugin.json` version (`plugins/cache/<marketplace>/<plugin>/<version>/`)
  and detects updates from that field. A change to `skills/` merged without a
  bump reaches new installs from the default branch, but existing users never
  get it. Bump the version in the same PR as the change: patch for wording
  fixes, minor for new guidance, a new type or section, major when the skill's
  name, invocation or settings change incompatibly.
- **Release guard:** a PR that changes `skills/`, `commands/`, `agents/`,
  `hooks/` or `.claude-plugin/` must raise `plugin.json`'s version above the
  last release tag. Docs outside those folders (README, CONTRIBUTING) need no
  bump.
- **Release:** after the merge, tag the merge commit with the version in the
  owner's tag format and create the GitHub release from that tag, with the
  notes. There is nothing to publish: the marketplace reads the repository.
- **Install check in a throwaway home:** install the plugin the way a user
  would, with nothing from your own setup. Point `HOME` and `CLAUDE_CONFIG_DIR`
  at an empty scratch folder, then run
  `claude plugin marketplace add <path to the clone>` and
  `claude plugin install <plugin>@<marketplace>`; check that
  `claude plugin list` shows it enabled and that the cache folder carries the
  new version and every skill and reference file. After a release, repeat with
  `<owner>/<repo>` instead of the path, to check what users get.
- **Skill structure:** keep `SKILL.md` short and move detail to reference files
  it links to, read only when they apply. Links point at headings
  (`references/<file>.md#<heading>`), so renaming a heading breaks them: search
  for the old anchor and update every link in the same change.
