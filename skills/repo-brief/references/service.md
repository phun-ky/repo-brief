## Service

For a server, API or worker deployed as a container image. The npm publishing,
pack check and `engines` promise don't apply (`"private": true`); the SBOM,
audit gate, Dependabot, rulesets and the rest do.

### Build once, promote by digest

- **One build per merge** to the default branch, after CI passes: an image
  tagged with the commit SHA in one registry shared by every environment.
  Nothing is rebuilt for a later stage; each stage deploys the same digest.
- **The first environment deploys automatically; later ones by hand** (a
  `workflow_dispatch` promotion), unless the owner chose otherwise. Registry
  tags such as `<env>-<sha>`, written after a stage's smoke test passes, enforce
  the order: a promotion to a stage needs the tag of the stage before, and
  defaults to the newest build that has it.
- **The deploy configuration travels with the build.** The deploy job checks out
  the promoted commit, so the chart and its per-environment values are those of
  that build: a values fix reaches a stage only in a newer build that has passed
  the stages before. Say so in the PR when a fix is in values.
- **Plan-only until configured:** a stage whose role or variables aren't set
  prints what it would do and changes nothing, so the workflow can merge before
  the cloud side exists. Say plainly which stages are plan-only.
- **The version and changelog** for a deployable come from the commits (one
  version for the service), and the production deploy, or the release workflow,
  tags it. Nobody tags by hand.
- **Workflows authenticate with OIDC,** one narrow role per purpose (pushing to
  the registry, deploying to one environment), never stored cloud keys. Some
  repositories use immutable OIDC subjects
  (`repo:<owner>@<owner-id>/<repo>@<repo-id>:environment:<env>`): read the
  format with `gh api repos/<owner>/<repo>/actions/oidc/customization/sub`
  before writing a trust policy, or the first run fails with "Not authorized to
  perform sts:AssumeRoleWithWebIdentity". The immutable form is safer: a
  recreated repository with the same name can't assume the role. A role that
  trusts every repository in an organisation (`repo:<org>/*`) is a finding.

### The image

- **The `.dockerignore` is an allowlist** (`**`, then `!package.json`,
  `!package-lock.json`, `!src/**` and so on), so secrets and local files never
  reach the build context. Every runtime file the service reads (a config file
  next to the code, for example) must be listed, or the image builds and then
  fails at runtime: **CI builds the image and starts it** and calls its health
  check, not only the source build.
- **Bundle own code only** (esbuild, for example) and install production
  dependencies with `npm ci --omit=dev` in the image: dependencies stay
  declared, auditable and in the SBOM.
- **Pin the base image** to the LTS line the repository uses; Dependabot's
  `docker` ecosystem proposes updates, majors ignored.

### Rollouts and smoke tests

- **A health endpoint** that answers only when the service can serve, and
  start-up work (loading and compressing large documents, warming caches) done
  before the server listens, so readiness covers it. Measured: compressing a 1.4
  MB OpenAPI document on the first request blocked the process long enough for
  the load balancer to answer 504.
- **Readiness proves each dependency as the workload itself:** one round trip
  through each (a write, read, decrypt and delete in its table, for example)
  with the workload's own role, so a missing permission or a key policy
  condition fails the deploy, not the first user's request. The smoke test
  asserts each check by name.
- **Rollouts race the load balancer:** the orchestrator calls a new pod ready
  before the load balancer's health checks do, and an old pod that closes its
  listener at once on SIGTERM drops requests. Give the pod a `preStop` sleep
  longer than the load balancer's deregistration and health-check window, a
  `minReadySeconds`, and a termination grace period above both, sized from the
  real target group's interval and thresholds (read-only), not guessed. Load
  balancer readiness gates are the proper fix where the controller supports
  them.
- **A smoke test after every deploy,** with retries on every check (not only the
  first): the health endpoint, a public document, and **one real call with real
  credentials** (a dedicated, least-privilege check client per environment),
  because answers without credentials (401) prove routing, not that the service
  works. Measured: every request through a ported database path failed on the
  first real-credential call, while health checks and unauthenticated checks
  passed.
- **Check the content type of a few static files** in the smoke test too: a
  single-page app's fallback answers a missing file with `index.html` and 200.
  Measured: a web manifest and an icon were served as HTML in a release because
  the `.dockerignore` left `public/` out, and every status check passed.
- **A failed smoke test is a failed deploy:** the run fails and says how to roll
  back (deploy the previous digest).

### Runtime behaviour worth checking early

- **Every outbound call has a timeout.** Measured: the AWS SDK for JavaScript v3
  sets none by default, and its `requestTimeout` only logs a warning unless
  `throwOnRequestTimeout` is set, so a call to an endpoint whose security group
  dropped the traffic hung the process, without an error, until the liveness
  probe killed it. Set connection and request timeouts on every client and on
  `fetch` (`AbortSignal.timeout`), and retry only a failed or hung connection,
  never an answer.
- **Sessions survive a deploy.** Sessions in the process's memory sign everyone
  out at every deploy and restart. Keep them in a store (a DynamoDB table, for
  example), keyed by a hash of the cookie's random ID, each encrypted with a key
  whose encryption context names the item (so data copied to another item
  doesn't decrypt), and check the expiry on read (TTL deletion is lazy). An
  OAuth refresh token that works only once is written back after each refresh. A
  cache per process keeps most requests off the store.
- **Connection proxies refuse some session settings.** A managed database proxy
  (Amazon RDS Proxy, for example) rejects startup parameters such as
  `statement_timeout`, and a `SET` after connecting pins every proxy connection.
  Use a client-side query timeout behind the proxy, and keep the server-side one
  for direct connections.
- **Timestamps:** check the real column types in each environment (`timestamp`
  against `timestamptz`) before parsing; drivers return a `Date` for one and
  text for the other.
- **Shadow comparison before switching callers:** when a service replaces an old
  one, run the same requests against both with real credentials and diff the
  answers (ignoring known, explained differences) before any caller moves.
- **API documentation served by the service** (Swagger UI, for example) loads
  from the service's own `node_modules`, not a CDN, under a Content Security
  Policy scoped to the docs pages; large documents are precompressed with an
  ETag.
- **Errors are Problem Details** (RFC 9457) on new APIs, and a missing or
  invalid credential is 401 with a challenge, not 403.
- **Deprecations are announced in headers** (`Deprecation`, RFC 9745, and
  `Link: <...>; rel="successor-version"`) on the old paths, with a date.

### Database migrations

- Made on the feature branch and reviewed in the PR; CI fails when models and
  migrations disagree.
- Each stage runs migrations once, as a pre-deploy job built from the same
  image, and any error fails the deploy.
- Schema changes are expand and contract (add, backfill, switch, then remove in
  a later release), so the previous digest keeps working and a rollback is safe.
- No laptop migrates a shared database.

### Incidents

- **An incident register outside the blast radius:** one issue per incident in a
  repository of its own (an issue form, labels for severity and status), not a
  page in the service it covers, which is down when it is needed most. The
  service can show the register; it never holds it. Security incidents and
  personal data breaches keep their details somewhere restricted.
- **Severity by impact on customers,** not by cause, agreed with the owner.
- **Blameless post-mortems** for the serious ones, as a pull request adding a
  Markdown file within a few working days: how it made sense at the time, not
  who; people appear as roles; follow-up actions become issues with an owner and
  a date. Under the GDPR every personal data breach is documented (Art. 33(5)),
  whether it was notified or not.

