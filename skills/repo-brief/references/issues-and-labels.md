## Issues and labels

- **Planned work lives in issues** grouped by milestones, not in TODO files;
  close a milestone when its last issue closes. Issue bodies: the problem, a
  proposal, what's left to decide, tests, release or deploy impact. Issue and PR
  numbers share one sequence: create the issues first, then fill in the real
  numbers for cross-references.
- **One label scheme,** the owner's, applied consistently: propose the
  differences and ask before deleting any. Issue templates use labels that
  exist.
- **Before renaming or deleting a label,** check the workflows, the labeler
  config and Dependabot for its name: a labeler with `sync-labels` and
  failed-build notifiers can recreate missing labels.
- **Labels set by apps** (size labels, for example) are left to the app.
- **Labeler rules** anchored to the branch prefix with its slash (`^fix/`; an
  unanchored `fix` also matches `docs/fix-...`), and only for files the
  repository has. A labeler that runs under `pull_request_target` reads its
  config from the default branch, so a PR can't show its own config change: test
  the config locally with the labeler's own matching code against the branches
  and files of real PRs.

