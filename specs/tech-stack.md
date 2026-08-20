# AgentClinic — Tech Stack

Server-side TypeScript. One Node process serves both the staff dashboard and the
agent-facing pages as server-rendered HTML.

## The stack

| Layer | Choice | Notes |
|---|---|---|
| **Runtime** | Node.js 18+ | Plain Node. No Bun or Deno requirement. |
| **Language** | TypeScript, `strict: true` | Non-negotiable per Mary. |
| **Framework** | [Hono](https://hono.dev) via `@hono/node-server` | Routing, middleware, and views. |
| **Views** | Hono JSX, rendered on the server | `.tsx` components producing HTML. No client runtime. |
| **Styling** | Tailwind CSS | Built to a static stylesheet, served as an asset. Mobile-first, per § "Responsive design". |
| **Database** | SQLite | Single file. No server to run or configure. |
| **Driver** | `better-sqlite3` | Synchronous. The default Drizzle SQLite path. |
| **Data access** | Drizzle ORM | Schema as TypeScript, typed queries, generated migrations. |
| **Input validation** | Zod, via `@hono/zod-validator` | Form and query parsing at the route boundary. |
| **Tests** | Vitest | How a phase is validated. Same TypeScript config, no separate transform step. |

## Why Hono

The brief was server-side TypeScript with a popular stack. Hono is the strongest
fit for four reasons:

1. **TypeScript-first, not TypeScript-tolerant.** Types flow through routing,
   middleware, and validators by inference. Express types are a separate
   `@types` package maintained apart from the runtime; Fastify needs generics
   declared by hand. With Hono, a validated route body is typed because it was
   validated, not because someone wrote an interface.

2. **Views are built in.** Hono ships a JSX renderer that produces HTML on the
   server. Components compose, props are typechecked, and no bundler runs for
   the browser. Express or Fastify would need a template engine bolted on, and
   templates are strings — the compiler cannot see inside them.

3. **A very small dependency surface.** Hono's core has no dependencies. This is
   what Mary's "reliable" cashes out to in practice: less code we did not write,
   fewer transitive updates, fewer ways to break on a Tuesday.

4. **Popular and current.** Hono is a mainstream choice with active maintenance
   and a large user base — not a bet on something obscure.

### What we gave up

Rich client-side interactivity. Live filtering on the patient list, or
drag-to-reschedule on the calendar, is hand-rolled here — as a small script, or
with something like htmx if it comes to that. Next.js would have handled that
better, at the cost of shipping React to the browser and reasoning about the
server/client boundary. We are building a site, not an app, so this is the right
trade. If the dashboard ever genuinely needs to feel like an application, that
is a reason to revisit this document.

## Why SQLite

One file, no daemon, no connection string, no container. It gets copied for a
backup and deleted to start over. At clinic scale — hundreds of agents,
thousands of appointments — nothing about it is a constraint.

Writes serialise. That is fine for one clinic and would not be fine for a
thousand, which is a problem we do not have.

The driver is `better-sqlite3`, imported through `drizzle-orm/better-sqlite3`.
It is synchronous, which suits server-rendered pages: a route reads its rows and
returns HTML, with no async plumbing bought for a database call that resolves in
microseconds. It is also the most travelled Drizzle SQLite path, so the answer to
a problem usually already exists.

It is a native addon and installs a prebuilt binary for current Node versions.
On a machine with no prebuild available, `npm install` falls back to compiling
and needs build tools — the one setup step that can bite at a conference booth.
If that becomes a recurring problem, `node:sqlite` (Node 22+, no build step) is
the escape hatch, at the cost of a less-worn Drizzle path.

## Why Drizzle

The schema lives in TypeScript and the query results are typed from it, so a
renamed column is a compile error rather than a runtime surprise. Migrations are
generated from schema changes. It is a thin layer over SQL — close enough to the
database that reading a query tells you what it does.

## Responsive design

`mission.md` § Principles makes responsive layout a requirement rather than a
polish item. This section is what that cashes out to in CSS, and it is the source
of truth every phase and every validation document points at.

### Reference widths

Three widths, checked on every page in the phase that builds it. They are named
so that "responsive" is a check with a result rather than an impression.

| Name | Width | Stands for |
|---|---|---|
| **Phone** | 375 px | The narrowest device we design for. Nothing below this is supported, but nothing breaks above 320 px either. |
| **Tablet** | 768 px | Where a one-column layout has room to become two, and where the nav has room to sit inline. |
| **Desktop** | 1280 px | Where the content stops growing and the measure holds instead. |

The check at each width is the same three things: no horizontal scrollbar, no
content clipped or overlapping, and every control reachable and tappable. A page
that needs a fourth thing checked is a page with a layout problem to fix, not a
check to add.

### Rules

- **Mobile-first.** The base rules are the phone layout. Media queries only ever
  add at a wider viewport — `min-width`, never `max-width`. A stylesheet read
  top-to-bottom then describes the simple case first and the enhancements after,
  and the narrow layout cannot be broken by a query that fails to match.
- **Fluid by default, breakpoints where content demands.** Widths are
  percentages, `max-width`, or `min()`/`clamp()`. A breakpoint is added when the
  content stops reading well, not at a device's spec sheet. Two breakpoints for
  the whole app is a success, not a shortfall.
- **No fixed pixel widths on anything that holds content.** `max-width` with a
  character measure, yes. A `width: 900px` container is a horizontal scrollbar on
  a phone.
- **The viewport meta tag is in the shell.** `<meta name="viewport"
  content="width=device-width, initial-scale=1">` lives in `views/layout.tsx` and
  therefore on every page. Without it a phone renders at ~980 px and every media
  query below is dead code, which is why it is asserted in a test rather than
  trusted.
- **Type and spacing scale, they do not jump.** `clamp()` for headings and for
  the page gutter, so there is no width at which the layout is momentarily wrong
  between two breakpoints.
- **Tables get a scroll container, not a smaller font.** The staff dashboard and
  the four list pages are tables, and a table is the one element that genuinely
  cannot reflow below its content. It goes in a block that scrolls on its own
  axis, so the page does not.
- **Touch targets are at least 44 px on their short edge**, including nav links
  and row actions. Cheap when the styles are written; a retrofit across thirteen
  pages otherwise.
- **No JavaScript in the layout path.** Layout is CSS. A resize listener, a
  hamburger that needs a click handler, or anything measuring the viewport in JS
  contradicts `mission.md` § Principles, *server-rendered by default*. A
  narrow-width nav that needs to collapse uses `<details>` or wraps.

### What Tailwind changes about this, and what it does not

Tailwind (Phase 2) is mobile-first by construction: an unprefixed utility is the
phone rule and `sm:`/`md:`/`lg:` are `min-width` queries, which is the first rule
above enforced by the tool. It changes where the rules live, not what they are —
the reference widths and the checks stay exactly as above, and Tailwind's default
`sm` (640 px) / `md` (768 px) / `lg` (1024 px) cover them without configuration.

Until then, `public/styles.css` is hand-written and follows the same rules by
hand.

## How we validate

Vitest is the validation mechanism. A phase is not done because it looked right
in a browser; it is done when its tests pass. Every phase of the roadmap lands
with tests, and they are the evidence the phase works.

Vitest reads the project's `tsconfig.json` directly. It needs no config of its
own, no separate transform step, and no compile pass before a test runs. It uses
the same `describe`/`it`/`expect` vocabulary as Jest, so nothing here is novel.

Tests do not typecheck themselves — Vitest transpiles and discards types. So the
gate is two commands, not one:

| Script | Command | Purpose |
|---|---|---|
| `npm test` | `vitest run` | Run once and exit. The phase gate, and what CI would call. |
| `npm run test:watch` | `vitest` | Re-run on change while building a phase. |
| `npm run typecheck` | `tsc --noEmit` | Typechecks `src/`, tests included. |

`tsconfig.json` covers everything under `src/`, tests included, so `typecheck`
sees them. The build does not: `npm run build` runs against
`tsconfig.build.json`, which is that file plus an `exclude` for `*.test.*`, so
test files are typechecked but never emitted to `dist/`. That is the one place a
second TypeScript config is worth its keep.

What gets tested:

- **Routes**, by calling `app.request()` — Hono's built-in test entry point. No
  listening server, no HTTP client, no port. Assert the status and the rendered
  HTML.
- **Components that take an input that can be wrong.** A component with props or
  a branch is rendered directly and asserted on: awaiting a Hono JSX expression
  returns the markup, so this needs no renderer and no DOM. A component with no
  props and no branches does not get its own test — the page that renders it
  already covers it.
- **Zod schemas** in `lib/validation.ts`, on both the accept and reject paths.
  Rejecting bad input is the half that breaks quietly.
- **Anything under `db/`** worth a query, against an in-memory or temporary
  SQLite file rather than the development database.

**Responsive layout is validated in two halves, because Vitest cannot see a
layout.** There is no DOM and no browser in the suite, so nothing here measures a
rendered width. What is automated is the part that is a string and silently
absent when wrong:

- **The viewport meta tag**, asserted in the shell's own test. Without it every
  media query in the stylesheet is dead and the page renders zoomed-out on a
  phone — a failure that is invisible on a desktop, which is where it gets
  reviewed.
- **The stylesheet is mobile-first**, asserted against the served CSS: every
  `@media` condition in it is a `min-width`, and there is at least one. Note that
  this is about the *query conditions*, not the declarations — `max-width` on a
  container is the fluid-layout rule doing its job, and a test that banned the
  string outright would forbid the thing it is meant to require. That is the
  first rule of § "Responsive design" as one assertion, and it is the rule most
  likely to be broken by someone in a hurry.

The other half — no horizontal overflow, nothing clipped, controls reachable — is
a browser check at the three reference widths, written into each phase's
`validation.md` and run before the phase is merged. It is a manual check on
purpose: adding Playwright to measure a scrollbar width would be a second test
stack and a browser download, for thirteen pages of layout that a person can see
is wrong in a second. If the app ever grows past what a person will re-check
every phase, that is the moment to revisit this, not before.

**Escaping is tested where a value reaches markup.** Hono JSX escapes by
default, which is exactly why the absence of escaping is invisible until it
matters. Any component interpolating a database value asserts on it once.

Views are not snapshot-tested. Markup churns by design, and a test that fails on
every wording change teaches people to delete tests. Assertions name the clause
they are checking, so a failure says which one broke.

Test files sit next to what they test as `*.test.ts` — or `*.test.tsx` for
routes and views — so a phase touching one file touches its test in the same
directory.

## Project layout

Target shape. It arrives incrementally over the roadmap; nothing here is created
before the phase that needs it.

```
my-agentclinic/
├── specs/
│   ├── mission.md
│   ├── tech-stack.md
│   └── roadmap.md
├── src/
│   ├── index.ts              # server entry: build app, listen
│   ├── app.ts                # Hono app, route registration
│   ├── routes/               # one module per entity, each with its test
│   │   ├── agents.tsx
│   │   ├── agents.test.tsx
│   │   ├── ailments.tsx
│   │   ├── therapies.tsx
│   │   ├── appointments.tsx
│   │   └── dashboard.tsx
│   ├── views/
│   │   ├── layout.tsx        # the document: head, stylesheet link, composition
│   │   ├── layout.test.tsx
│   │   └── components/
│   │       ├── header.tsx    # site header and nav
│   │       ├── main.tsx      # page container
│   │       ├── footer.tsx    # site footer
│   │       └── ...           # shared pieces (tables, forms, badges)
│   ├── db/
│   │   ├── schema.ts         # Drizzle table definitions
│   │   ├── client.ts         # connection singleton
│   │   └── seed.ts           # catalogue seed data
│   └── lib/
│       ├── validation.ts     # shared Zod schemas
│       └── validation.test.ts
├── drizzle/                  # generated migrations
├── public/
│   └── styles.css            # Tailwind output
├── data/
│   └── agentclinic.db        # SQLite file (gitignored)
├── package.json
├── tsconfig.json             # covers src/, tests included
├── tsconfig.build.json       # the above, minus tests
└── vitest.config.ts          # only if defaults stop being enough
```

## Conventions

- **Routes render, they do not compute.** A route validates input, calls into
  `db/`, and returns a view. Logic worth testing lives outside the route.
- **A phase ends with `npm test` passing.** Tests ship with the phase that adds
  the behaviour, not in a catch-up pass afterwards.
- **The shell is one file per region.** `views/layout.tsx` owns the document —
  doctype, `head`, the stylesheet link — and composes the page regions. Each
  region is its own component file under `views/components/`, so the file that
  owns the document is not the file reopened to change the nav. Pages pass
  content as children and never repeat the document boilerplate.
- **One route module per entity.** Matches the roadmap phases, so a phase
  touches few files.
- **Forms post, then redirect.** Standard POST-redirect-GET. No JSON round-trips
  for page interactions.
- **JSON only where an agent needs it programmatically**, under `/api/*`. Pages
  are the primary surface; the API is not built speculatively.
- **Every query goes through Drizzle.** No raw SQL strings outside migrations.
- **Modern browsers only.** Per Steve. Current CSS, no polyfills, no
  transpilation for old targets.
- **Mobile-first, every page.** Base styles are the phone layout; `min-width`
  queries add from there. A page ships having been checked at all three reference
  widths in § "Responsive design" — in its own phase, not in Phase 16.
- **Layout lives in CSS, not in a route.** No device detection, no user-agent
  branching, no separate mobile template. One page, one stylesheet, the viewport
  decides.

## Configuration

Environment variables, all optional in development:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `DATABASE_PATH` | `data/agentclinic.db` | SQLite file location |
| `NODE_ENV` | `development` | Enables dev-only logging |

## Known adjustments

Done in Phase 1:

- `tsconfig.json` moved from `es2016`/`commonjs` to `es2022` with `nodenext`
  resolution, since Hono and its Node adapter expect ESM, and gained
  `jsx: "react-jsx"` with `jsxImportSource: "hono/jsx"` for the view layer.
- `package.json` gained `hono`, `@hono/node-server`, and `dev`/`build`/`start`
  scripts.

Also done, 2026-08-19, when Vitest became the validation mechanism: `vitest`
installed as a devDependency, the `test`, `test:watch`, and `typecheck` scripts
added, `tsconfig.build.json` created, and `build` pointed at it. Phase 1's tests
were written at the same time, against code that already existed — see
`specs/2026-08-17-hello-hono/requirements.md` § Decision 7.

Also done, 2026-08-20, when responsive design became a product requirement rather
than a Phase 16 polish item: `public/styles.css` was rewritten mobile-first per
§ "Responsive design", and two assertions were added — the viewport meta in
`src/views/layout.test.tsx` and the mobile-first check on the served CSS in
`src/app.test.ts`. No dependency changed; responsive layout costs nothing in the
stack, only in how the CSS is written. See
`specs/2026-08-17-hello-hono/requirements.md` § Decision 8.

Nothing is outstanding. All of the above was phase work, not constitution work —
except the responsive rule itself, which is constitution work and lives in
`mission.md` § Principles and § "Responsive design" above.

## Deliberately not in the stack

| Not using | Instead | Why |
|---|---|---|
| React / Next.js | Hono JSX on the server | The brief is server-side TypeScript. No client runtime needed. |
| Postgres / MySQL | SQLite | Nothing at this scale justifies a database server. |
| Prisma | Drizzle | Heavier, generates a client, less direct about the SQL it runs. |
| Docker | Run it with `npm run dev` | One process and one file. Containers add ceremony without solving a problem we have. |
| An auth library | Nothing yet | Out of scope per `mission.md`. |
| A component library | Tailwind and our own components | Four entities' worth of UI. A dependency would cost more than it saves. |
| A CSS grid framework | CSS grid and flexbox directly | Modern CSS is the responsive framework. A layout library would be a dependency wrapping features the browser already has. |
| Playwright / a headless browser | A manual check at the three reference widths | See § "How we validate". A second test stack to measure a scrollbar, for a check a person does in seconds. |
| User-agent detection, a `/m/` site | One responsive stylesheet | Out of scope per `mission.md`. Two layouts to keep in step, and both wrong when a window is resized. |

## Related documents

- `specs/mission.md` — what we are building and for whom
- `specs/roadmap.md` — the order we build it in
