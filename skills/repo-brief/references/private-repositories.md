## Private repositories

Check the visibility first (`gh repo view <owner>/<repo> --json visibility`) and
say it in the Step 1 report. A private repository's code and contents must not
leave GitHub's private access. Everything else in this brief applies, with these
differences:

- **No public site without the owner's decision.** GitHub Pages from a private
  repository is public on most plans (only enterprise plans can restrict it), so
  a docs site, preview or website deploy needs the owner to confirm it may be
  public. TypeDoc's Markdown output in `docs/` stays in the repository either
  way.
- **No npm publish unless the package is meant to be public:** otherwise
  `"private": true`, or a private registry the owner chooses (GitHub Packages,
  for example; see the registry check in Phase 0). npm provenance (and trusted
  publishing's provenance) requires a public repository.
- **No third-party services that receive code or reports:** no Codecov or
  similar coverage upload, no public OpenSSF Scorecard results
  (`publish_results: false`, or leave Scorecard out), no bestpractices.dev
  registration, no badges pointing at public services.
- **No code, file contents, paths or findings in public places:** not in issues
  or PRs on public repositories (upstream bug reports included), gists,
  pastebins, web searches, published pages or AI artifacts. Report an upstream
  problem with a minimal reproduction that contains none of the private code.
- **GitHub's own features are fine,** but some need a paid plan on private
  repositories: rulesets, CodeQL (code scanning), secret scanning with push
  protection and private vulnerability reporting. Check what the plan offers
  (`gh api orgs/<org> -q .plan.name`) before planning on them, and say what
  isn't available. CodeQL and the dependency review action need GitHub's paid
  code security on private repositories; without it, an
  `npm audit --omit=dev --audit-level=high` gate and Dependabot stand in, and
  the security policy says so.
- **Deployment environments depend on the plan too** (at the time of writing,
  for private repositories): environments exist on every plan, but deployment
  branch rules, environment variables and environment secrets need a paid plan,
  and required reviewers, prevent self-review and "no bypass" need an enterprise
  plan. On a lower plan a "prod approval" in a workflow is not enforced: say so,
  and don't describe it as a gate.
- **Free-plan quotas:** GitHub Packages and Actions artifacts share a small
  storage quota for private repositories, and a few hundred MB of container
  image fills it after one or two pushes. Check the quota before choosing GHCR
  for images, and clean up old versions.
- Release assets and SBOMs attached to GitHub releases stay private with the
  repository.
- **No Marketplace or Open VSX publish without the owner's decision:** both are
  public. A private extension stays a `.vsix` attached to the private GitHub
  release, or goes to a private marketplace the owner chooses.

