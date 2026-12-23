# Tests and code conventions

## Tests

- **A fast test runner** (for TypeScript, for example `node:test` with Node's
  own globs, quoted; directly on Node's type stripping where the code is
  erasable-only, see
  [Environment and tooling lessons](environment.md#environment-and-tooling-lessons),
  otherwise through tsx). No DOM shim unless a test needs one. Tests are
  required for features; a bug fix comes with a test that fails without it; for
  packaging and release bugs, that test is a CI check.
- **Coverage thresholds in CI,** of the shipped source only, with source maps so
  lines map to the TypeScript. A sensible target is 99% lines, 100% functions,
  95% branches; a repository below it enforces its current measured floor now
  and raises it as tests are added. No coverage-disable comments to reach a
  number.
- **Property-based tests** (for example fast-check) where a rule holds for every
  input. Break the model once on purpose to prove a property can fail. Tests
  don't depend on chance: seed or mock randomness.
- **Test against the real thing** where it matters: a real local HTTP or
  WebSocket server, real threads, real bundler builds for anything that loads
  workers or WebAssembly, a headless browser for browser code.
- **Prove every new CI check fails** on broken input once (a lint error in code
  and in Markdown, a type error in a test, a failing test, coverage below the
  threshold, a docs warning) before trusting it.
- **Stress new or changed tests** (many runs, on more than one Node version,
  with a timeout per run). Every test cleans up what it starts.

## Code conventions

Make ownership obvious: keep code close to what uses it, expose only what needs
to be shared, name by intent, and keep control flow and organisation simple
enough to follow without untangling it.

- **Name functions by intent, not mechanics.** A function that returns a
  boolean reads as a state or a question: `isVersionExpired()`, not
  `versionIsExpired()`; `hasApples()`, not `checkForApples()`.
- **Return early.** Handle negative, invalid and exceptional cases at the top
  of a function and exit (return or throw) instead of wrapping the main logic
  in `else` blocks, so the happy path is obvious, indentation stays shallow and
  no work runs that an early exit would skip.
- **No nested ternaries:** use an early return, an `if` or a small function
  instead.
- **No logic in JSX:** move it into a component of its own, or return early
  before the markup.
- **Renaming a published function is breaking:** keep the old name as a
  deprecated alias for one full major (see [Going to 1.0](docs.md#going-to-10)).

### Folder structure

For frontend apps and packages, not VitePress docs sites. Modularise before
splitting into microservices or micro-frontends: give each feature strong
internal boundaries, so it can be understood on its own, stays loosely coupled
and can be split out later. A repository with another structure moves towards
this one with new code; restructuring existing code is its own issue, not part
of an unrelated change.

- **`src/`** holds what is shared or global: `assets`, `components`, `config`,
  `contexts`, `features`, `lib`, `models`, `pages`, `services`, `stores`,
  `styles`, `test`, `types`, `utils`.
- **Most code lives in `src/features/<domain>/`,** with its own `components`,
  `config`, `contexts`, `helpers`, `models`, `services`, `stores`, `styles`,
  `test`, `types` and `utils` as needed, and an `index.ts` that defines its
  public surface. Other code imports a feature only through that `index.ts`.
- **Keep code next to what owns it;** move it to a shared folder only when a
  second owner needs it. The global `components`, `services` and `utils` hold
  only what several features share; they are not a place for code without a
  home.
- **Components follow the same rule:** a `TableHeader` that exists only for
  `Table` lives in `Table/`, not in `src/components/`. A complex component can
  have its own small structure (`components`, `helpers`, `styles`, `types`,
  `utils`).
- **What each folder holds:**
  - `assets`: static files (images, icons, fonts, prebuilt CSS and scripts);
  - `components`: UI that is genuinely reusable, grouped by type (navigation,
    page sections, forms, tables, feedback);
  - `config`: the app's own configuration, not test or tool configuration;
  - `contexts` and `stores`: the framework's contexts and stores, if it has
    them;
  - `features`: domain or application functionality, reusable or not;
  - `helpers`: code that returns different components depending on its input;
  - `lib`: configuration for third-party libraries, and copies of them the
    repository compiles itself (a prebuilt one goes in `assets`);
  - `pages`: entry points for routes (URLs), with as little logic as possible;
  - `services`: shared code that fetches, provides or processes data;
  - `styles`: global styles;
  - `types`: types, interfaces and enums;
  - `utils`: standalone, drop-in functions or classes (one that grows large
    becomes a package of its own);
  - `test`: test scaffolding and setup (fixtures, mocks, test helpers), not
    tests;
  - `__tests__`: the tests, next to the code they test (the test globs and the
    release guard expect `src/**/__tests__/**`);
  - views: larger, replaceable parts of a page.
