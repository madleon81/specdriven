# Phase 1 — Hello Hono: Requirements

**Date:** 2026-08-17
**Branch:** `phase-01-hello-hono`
**Roadmap phase:** Phase 1 — Hello Hono (Foundation)

## Goal

Get a server answering requests. At the end of this phase `npm run dev` starts a
Hono server on Node and `GET /` returns a server-rendered HTML page.

This is the phase that turns the starting scaffold — a `console.log` and a
CommonJS `tsconfig.json` — into a running web application.

## Starting state

Verified on this branch before any work:

| Thing | Current state |
|---|---|
| `package.json` | No dependencies. Only a `build` script. `main` points at `dist/index.js`. No `type` field. |
| `tsconfig.json` | `target: es2016`, `module: commonjs`, `strict: true`, `outDir: dist`. No JSX config. |
| `src/index.ts` | `console.log('Happy developing ✨')` |
| `src/` | One file. No `app.ts`, no `routes/`, no `views/`. |
| `.gitignore` | Covers `node_modules`, `/tmp`, `/out-tsc`, editor files. No `dist`. |

`specs/tech-stack.md` § "Known adjustments" anticipates exactly the first two
rows. This phase performs those adjustments.

## In scope

1. **Dependencies.** Add `hono` and `@hono/node-server` as dependencies, `tsx`
   as a devDependency.
2. **ESM + JSX config.** Migrate `tsconfig.json` to `es2022` / `nodenext` with
   Hono's JSX pragma. Add `"type": "module"` to `package.json`.
3. **A `dev` script** that runs the server from TypeScript source with restart on
   save.
4. **A server that answers requests.** A Hono app, served through
   `@hono/node-server`, listening on `PORT` with a default of `3000`, per
   `specs/tech-stack.md` § Configuration.
5. **A minimal AgentClinic home page.** `GET /` returns an unstyled but complete
   HTML document rendered from a Hono JSX component. Contract below.

Items 4 and 5 are separate task groups in `plan.md`, in that order. The server is
proven with a plain-text route first, then the home page replaces it. That way a
wrong response at `/` is unambiguous: if group 4 passed and group 5 fails, the
fault is the JSX configuration, not Hono or the Node adapter.

## Out of scope

Deferred deliberately. Each has a phase that owns it.

| Not in this phase | Owned by |
|---|---|
| Tailwind, any CSS, `public/styles.css` | Phase 2 |
| `views/layout.tsx`, site nav, footer | Phase 2 |
| SQLite, Drizzle, `db/`, `data/` | Phase 3 |
| Any entity route (`/agents`, `/ailments`, …) | Phase 4 onwards |
| Zod, `lib/validation.ts` | Phase 6 |
| Vitest and any test infrastructure | Not scheduled; see Decision 4 |
| A 404 page, favicon, page-title pass | Phase 16 |

## Decisions

### Decision 1 — `/` renders a minimal unstyled JSX page

`GET /` returns a complete HTML document from a `.tsx` component: the clinic
name as an `h1` and a one-line intro. No CSS, no nav links.

**Why.** The genuinely risky part of Phase 1 is the tsconfig JSX migration
(`jsx: "react-jsx"` plus `jsxImportSource: "hono/jsx"`), not the HTTP server.
Rendering real JSX proves that configuration now, while it is the only thing
changing. Returning plain text instead would leave JSX unproven until Phase 2,
where it would be debugged at the same time as Tailwind and the layout shell.

Nav links are excluded because Phase 2 builds the real nav in `views/layout.tsx`
and every link would 404 until Phase 5 at the earliest.

The exact markup is specified in § "Home page content" below.

### Decision 2 — `tsx watch` is the dev runner

```json
"dev": "tsx watch src/index.ts"
```

**Why.** `specs/tech-stack.md` requires Node.js 18+ and ESM but names no runner.
`tsx` is the standard Hono-on-Node path: no build step, restart on save, works on
the whole supported Node range, one devDependency.

Rejected: Node's `--experimental-strip-types` needs Node 22.6+, which contradicts
the documented 18+ baseline and prints an experimental warning on every boot — a
bad fit for the conference-booth audience in `mission.md`. Rejected: `tsc --watch`
plus `node --watch`, which needs two processes and gives the slowest
edit→reload loop.

`tsc` is retained as the `build` script so `npx tsc --noEmit` stays available as a
typecheck.

### Decision 3 — the three-file split from the target layout lands now

`specs/tech-stack.md` § "Project layout" is the target shape. This phase creates
its first three files rather than putting everything in `src/index.ts`:

- `src/index.ts` — server entry: reads `PORT`, calls `serve`, logs the address.
  Created in plan group 4.
- `src/app.ts` — the Hono app; mounts route modules. `.ts`, no JSX. Created in
  group 4, and edited in group 5 to mount the home route.
- `src/routes/home.tsx` — the `/` route and its JSX page. Created in group 5.

**Why.** The layout document already commits to `index.ts` and `app.ts` as
separate files, and routes as `.tsx`. Creating them in the right place now costs
three small files and avoids a rename in Phase 2. It also keeps JSX out of
`app.ts`, which the target layout declares as `.ts`.

The one piece of throwaway code in this phase is deliberate: group 4 gives `/` a
plain-text handler in `app.ts` so the server can be verified before the view layer
exists, and group 5 deletes it when `routes/home.tsx` takes over. Plan step 6.3
checks it is gone.

In Phase 2, `routes/home.tsx` keeps its route and swaps its inline markup for a
render through `views/layout.tsx`. Nothing here gets moved.

### Decision 4 — no tests this phase

Validation is a documented manual check (see `validation.md`). `tech-stack.md`
names Vitest, but `roadmap.md` does not ask for tests in Phase 1, and adding a
test framework alongside the ESM/JSX migration puts two unrelated concerns in one
phase — which `roadmap.md` § "How phases work" rules out.

The right moment for Vitest is the first phase with logic worth testing, which by
`tech-stack.md` § Conventions ("logic worth testing lives outside the route")
means Phase 6 at the earliest.

## Home page content

The contract for `GET /`. Plan group 5 implements exactly this; `validation.md`
§ 5 checks exactly this.

```
GET /  →  200, Content-Type: text/html

<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>AgentClinic</title>
  </head>
  <body>
    <h1>AgentClinic</h1>
    <p>A clinic for AI agents.</p>
  </body>
</html>
```

Four things here are load-bearing, because each is a thing that can silently not
happen:

- **A complete document, not a fragment.** Doctype, `html`, `head`, `body`. A
  fragment renders in a browser and looks fine, which is what makes it easy to
  ship by accident.
- **Rendered from JSX, not from a template string.** This is the phase's proof
  that `jsx: "react-jsx"` and `jsxImportSource: "hono/jsx"` are configured
  correctly.
- **`lang` and the two meta tags.** Cheap now, and the viewport tag is a
  prerequisite for Phase 16's responsive check rather than a thing to remember
  then.
- **Nothing else.** No `class` attributes, no `<link>` to a stylesheet, no nav,
  no footer, no script tag. Those are Phase 2 and Phase 16 work, and a
  placeholder version of any of them here means writing it twice.

The intro line is `A clinic for AI agents.` — taken from the first sentence of
`mission.md` § "What we are building", so the two documents do not drift.

The page inherits Phase 2's layout later: `routes/home.tsx` keeps its route and
swaps this inline markup for a render through `views/layout.tsx`. The markup here
is deliberately the subset that survives that swap unchanged in meaning.

## Constraints carried in from the constitution

- **TypeScript `strict: true`** stays on. Non-negotiable per Mary
  (`mission.md` § Stakeholders).
- **Server-rendered by default.** No client-side JavaScript ships from this
  phase (`mission.md` § Principles).
- **The app runs after every phase.** This phase ends with a working
  `npm run dev` (`mission.md` § Principles).
- **Modern browsers only.** No polyfills, no legacy transpile target
  (`tech-stack.md` § Conventions).

## Toolchain

**Resolved, 2026-08-17.** This started as a blocking risk: `node` and `npm` were
on neither `PATH` nor any of the usual Windows install locations, so nothing in
this phase could be verified. Recorded here because the resolution is a fact
about this machine that the next phase inherits.

| | |
|---|---|
| **Node** | v24.19.0 — current LTS ("Krypton"), comfortably above the `tech-stack.md` floor of 18+ |
| **npm** | 11.17.0 |
| **Location** | `C:\Users\msawa\AppData\Local\Programs\nodejs` |
| **Install method** | Official `nodejs.org` win-x64 zip, SHA256 verified against `SHASUMS256.txt` before extracting |
| **PATH entry** | `C:\Users\msawa\AppData\Local\Programs\nodejs` — one directory, nothing else |

Two things about this install worth knowing before Phase 3:

- **It is a per-user zip install, not the MSI.** The shell doing the work is not
  elevated, and the MSI writes to `Program Files`. Functionally identical;
  uninstalls by deleting the one folder.
- **npm's global prefix is the Node directory itself**, which is a zip-install
  property. So `npm i -g` shims land in the directory already on `PATH`, and no
  `%APPDATA%\npm` entry is needed. An MSI install would have needed both.

**Node 24 rather than 22** is a Phase 3 hedge. `better-sqlite3` is a native addon,
and `tech-stack.md` § "Why SQLite" flags compile-from-source as the one setup step
that can bite at a conference booth. Node 24 has been LTS long enough that
prebuilt binaries for it are well established.

`validation.md` § 0 retains the Node check as a prerequisite, since a fresh clone
on a different machine still has to pass it.

## Related documents

- `specs/mission.md` — what we are building and for whom
- `specs/tech-stack.md` — what we build it with, and why
- `specs/roadmap.md` — the order we build it in
- `plan.md` — the task groups for this phase
- `validation.md` — how we know this phase is done
