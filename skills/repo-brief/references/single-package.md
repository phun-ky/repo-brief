## Single package

- **Release guard.** Changelog-driven release tools count every commit, so a
  devDependency bump or a fix that only touches a workflow publishes an
  identical version (in one repository, most releases over several years were
  exactly that). A guard script before the release step:
  - fails loudly on a shallow clone (`git rev-parse --is-shallow-repository`);
  - finds the last release tag (check whether tags have a `v` prefix);
  - looks at non-merge commits since that tag that touch published files: the
    source without tests (`':(exclude,glob)src/**/__tests__/**'`), the build
    config, `package.json`, README, LICENSE, and the lockfile if any build
    inlines dependencies;
  - releases only for feat, fix, perf, revert or a breaking change, and
    otherwise logs a clear skip line;
  - writes `release=true|false` to `$GITHUB_OUTPUT`, and the audit, release and
    SBOM steps run only when it's true.
- **A `release:dry-run` script** that runs the guard and the release tool in
  dry-run mode. Test the guard in a scratch clone with scenario commits (chore
  only, devDependency bump, fix, feat, breaking with `!` and with a footer, feat
  touching only CI, fix touching only tests, docs on the README, a fix through a
  merge commit, a revert of a released fix, a fix and its own revert, a shallow
  clone) and show the planned changelog for each. Stage only the files you mean:
  `git add -A` can commit a `node_modules` symlink. A dry run doesn't run hooks;
  to test them, run the release for real in the scratch clone with publishing,
  pushing and the GitHub release turned off.
- **Scoped packages** are private on npm by default: they need
  `"publishConfig": { "access": "public" }`, and the first publish is manual (by
  the owner) before trusted publishing can be set up. Unscoped packages need no
  `access`. The owner deprecates broken old versions (`npm deprecate`).
- **The pack check** (`scripts/check-pack.mjs` or similar): pack the package;
  check every file `exports`, `main`, `module`, `types`, `unpkg` and `jsdelivr`
  point at is in the tarball, with LICENSE, README and CHANGELOG, and no tests;
  run `publint --strict` and `@arethetypeswrong/cli` (with `--profile esm-only`
  for an ES-module-only package); install the tarball in an empty project; check
  every source map resolves (sources published or embedded); then call the
  package through `import`, `require`, old deep paths, the UMD build as a script
  global and under CommonJS (if there is one), and a browser bundle. It also
  enforces the dependency rule. On newer Node, `require()` of an ES module
  works, so a `require` call alone can't catch a package that needs CommonJS on
  an older Node: attw's "node16 (from CJS)" result does, and so does running the
  packed package on the `engines` floor. Prove every check fails on a broken
  package, including the previous release's configuration, before trusting it.
- **TypeScript:** one `tsconfig.build.json` for the published output (strict)
  and one `tsconfig.json` for typechecking with tests (`noEmit`, sources and
  tests included). TypeScript 6 no longer loads `@types/*` automatically: set
  `"types": ["node"]` where tests need it.

