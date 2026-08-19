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
| **Styling** | Tailwind CSS | Built to a static stylesheet, served as an asset. |
| **Database** | SQLite | Single file. No server to run or configure. |
| **Driver** | `better-sqlite3` | Synchronous. The default Drizzle SQLite path. |
| **Data access** | Drizzle ORM | Schema as TypeScript, typed queries, generated migrations. |
| **Validation** | Zod, via `@hono/zod-validator` | Form and query parsing at the route boundary. |
| **Tests** | Vitest | Same TypeScript config, no separate transform step. |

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
│   ├── routes/               # one module per entity
│   │   ├── agents.tsx
│   │   ├── ailments.tsx
│   │   ├── therapies.tsx
│   │   ├── appointments.tsx
│   │   └── dashboard.tsx
│   ├── views/
│   │   ├── layout.tsx        # the document: head, stylesheet link, composition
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
│       └── validation.ts     # shared Zod schemas
├── drizzle/                  # generated migrations
├── public/
│   └── styles.css            # Tailwind output
├── data/
│   └── agentclinic.db        # SQLite file (gitignored)
├── package.json
└── tsconfig.json
```

## Conventions

- **Routes render, they do not compute.** A route validates input, calls into
  `db/`, and returns a view. Logic worth testing lives outside the route.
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

## Configuration

Environment variables, all optional in development:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `DATABASE_PATH` | `data/agentclinic.db` | SQLite file location |
| `NODE_ENV` | `development` | Enables dev-only logging |

## Known adjustments

The starting scaffold needs two changes when Phase 1 begins:

- `tsconfig.json` currently targets `es2016` with `commonjs` modules. Hono and
  its Node adapter expect ESM — this moves to `es2022` with `nodenext`
  resolution, and `jsx: "react-jsx"` with `jsxImportSource: "hono/jsx"` gets
  added for the view layer.
- `package.json` has no dependencies and only a `build` script. Phase 1 adds
  `hono`, `@hono/node-server`, and a `dev` script.

Both are Phase 1 work, not constitution work.

## Deliberately not in the stack

| Not using | Instead | Why |
|---|---|---|
| React / Next.js | Hono JSX on the server | The brief is server-side TypeScript. No client runtime needed. |
| Postgres / MySQL | SQLite | Nothing at this scale justifies a database server. |
| Prisma | Drizzle | Heavier, generates a client, less direct about the SQL it runs. |
| Docker | Run it with `npm run dev` | One process and one file. Containers add ceremony without solving a problem we have. |
| An auth library | Nothing yet | Out of scope per `mission.md`. |
| A component library | Tailwind and our own components | Four entities' worth of UI. A dependency would cost more than it saves. |

## Related documents

- `specs/mission.md` — what we are building and for whom
- `specs/roadmap.md` — the order we build it in
