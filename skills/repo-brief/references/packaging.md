## Packaging

- **ES modules first.** Deno, browsers and bundlers all use ES modules, and Node
  22.12 and later can `require()` an ES module, so an ES-module-only package
  with `engines.node` `>=22.12.0` works for nearly everyone. A dual ES module
  and CommonJS build (`.cjs`, `.d.cts`, a `require` condition) helps CommonJS
  tools and older Node, but risks two copies of a module's state when both load:
  fine for stateless utilities, risky for libraries with state. Where script-tag
  users exist, add a UMD build pointed at by `unpkg` and `jsdelivr`.
- **`exports`** as a map: `types` and `default` (or `import` and `require`
  conditions, each with its own `types`), plus `./package.json`, and a
  `./dist/*` passthrough so every deep path that worked before keeps working.
  With that passthrough, adding `exports` where there was none isn't breaking;
  without it, it is. Keep top-level `main` and `types` for old resolvers.
- **`files`:** the built output, `src` without tests, `CHANGELOG.md`. Source
  maps must resolve: ship the sources they point at, embed them
  (`sourcesContent`), or don't publish maps.
- **`"sideEffects": false`** only where importing really has no side effects.
- **Target and resolution:** a modern target (ES2022 covers Node 22 and browsers
  from about 2021) unless consumers need older; raising it later is breaking.
  `moduleResolution: Bundler` when a bundler produces the published files;
  `NodeNext` when compiler output is published as is (Bundler allows
  extensionless imports that break in Node).
- **Runtime dependencies use caret ranges,** never exact versions.
- **Prereleases for testing a branch** in a consumer: `X.Y.Z-<key>.<n>` (for
  example a ticket key), published under a dist-tag named after the key, never
  `latest`, by a script that refuses a dirty tree or the `latest` tag and prints
  the install line. Consumers pin the exact prerelease in a branch only; CI on
  the default branch rejects prerelease versions in `package.json`. A scheduled
  job deletes old prereleases.

### Dependencies are declared, never bundled

A runtime dependency goes in `dependencies` and stays external in the ES module
(and any CommonJS) build. Don't inline it and then move it to `devDependencies`:
consumers lose deduplication, security updates and an accurate dependency tree.
The one exception is a UMD or script-tag build for CDNs, which can't resolve
dependencies and may inline them. A package with a CommonJS build needs
dependencies that can be required on every Node its `engines` allows (an
ES-module-only dependency fails with `ERR_REQUIRE_ESM` before Node 22.12); fix
that dependency first. The pack check enforces the rule (no `node_modules` code
in the module builds, every imported package declared), and the SBOM lists both
declared and inlined packages.

