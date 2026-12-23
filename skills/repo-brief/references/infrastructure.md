# Infrastructure and cloud

- **One account (or project) per environment,** with nothing running in the
  organisation's management account. Anything that has to run there today is
  recorded as interim.
- **Infrastructure as code** for everything new, in the repository that owns it,
  planned on the PR and applied from the default branch; a manual step is the
  exception and is recorded with its dry run.
- **The dry-run rule** from the
  [Working agreement](../SKILL.md#working-agreement) applies to every change,
  and read-only checks come first: what exists, who can assume which role, what
  a role may do (`kubectl auth can-i`, IAM policy simulation).
- **A plan from the default branch must not destroy what an environment runs.**
  If an environment was applied from another branch, a plan from the default
  branch shows the drift as deletions: read every plan before applying, and
  record the drift as a finding.
- **Shared infrastructure has limits:** a shared load balancer holds a limited
  number of rules (at the time of writing, 100 per AWS Application Load Balancer
  by default), and a controller that can't fit a new route may stop applying
  changes for every route on it. Check the counts before adding routes to a
  shared balancer.
- **Least privilege for deploy roles:** one role per repository and environment,
  scoped to its namespace or resources; a broad admin role used by pipelines is
  a finding, not a pattern to copy.
