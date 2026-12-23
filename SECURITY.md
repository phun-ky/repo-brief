# Security Policy

repo-brief is a Claude Code plugin. It contains no code that runs on your
machine: it is text that tells Claude how to work in a repository. A flaw in
that text can still do harm, because Claude acts on it.

## Scope

In scope:

- **The skill text:** `skills/repo-brief/SKILL.md` and the files in
  `skills/repo-brief/references/`. For example, an instruction that leads
  Claude to expose a secret, run untrusted code, weaken a security setting or
  publish something without asking first.
- **The plugin manifests:** `.claude-plugin/plugin.json` and
  `.claude-plugin/marketplace.json`, which decide what is installed and from
  where.
- **The workflows:** the GitHub Actions workflows in `.github/workflows/`. For
  example, a workflow that leaks a token or runs untrusted input with write
  access.

Out of scope:

- **Claude Code itself.** Report those to Anthropic.
- **The repositories you use the plugin on**, and the tools the skill asks
  Claude to use. Report those to their maintainers.

## Supported Versions

Only the [latest release](https://github.com/phun-ky/repo-brief/releases/latest)
is supported. Claude Code installs the plugin from `main`, and every change to
the plugin raises its version and is a release (see
[Releases](README.md#releases)), so what `main` serves is the latest release,
tagged right after the merge. A fix is released as a new version.

To get a fix:

- **Plugin:** Claude Code doesn't update plugins from this marketplace by
  itself unless you turn auto-update on. Run `/plugin`, open the Marketplaces
  tab, select `repo-brief` and choose "Update marketplace", which also updates
  the plugin. Turn on auto-update there to get fixes without asking.
- **A copy of the skill** in `.claude/skills/` gets no updates: copy
  `skills/repo-brief/` again from the latest release.

## Reporting a Vulnerability

Report vulnerabilities privately with GitHub's
[private vulnerability reporting](https://github.com/phun-ky/repo-brief/security/advisories/new).
Please don't open a public issue for a security problem.

## How Reports Are Handled

1. **Acknowledgement:** you'll get a reply within 7 days confirming the report
   was received.
2. **Assessment:** the maintainer reproduces the issue and judges its severity,
   and may ask you for details.
3. **Fix:** a fix is developed in a private GitHub security advisory and
   released as a new version. A fix to a workflow takes effect when it is
   merged to `main` and needs nothing from users. The aim is a fix within 30 days for serious
   issues.
4. **Disclosure:** the advisory is published when the fix is released, with a
   CVE where one applies. Please keep the issue private until then.
5. **Credit:** reporters are credited in the advisory and the release notes,
   unless they ask to stay anonymous.

## Scanning

- **Secret scanning** is on, with push protection, which blocks pushes that
  contain a supported type of secret.
- **Dependabot alerts** are on.
- **CodeQL** (GitHub's default setup) is on and analyses the GitHub Actions
  workflows.
