# Phase 1 — Hello Hono: Requirements

**Date:** 2026-08-17
**Amended:** 2026-08-19 — see § Decision 5 and § Decision 6
**Amended:** 2026-08-19 — tests, see § Decision 7, which reverses § Decision 4
**Amended:** 2026-08-20 — responsive design, see § Decision 8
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
5. **A minimal AgentClinic home page.** `GET /` returns a complete HTML document
   rendered from a Hono JSX component. Contract below.
6. **A layout shell and a stylesheet.** `views/layout.tsx` owns the document and
   composes three subcomponents — header, main, footer — each in its own file.
   `public/styles.css` is hand-written CSS, served as a static asset and linked
   from the shell. Added by the 2026-08-19 amendment; see Decisions 5 and 6.
7. **Vitest, and tests for everything above.** The home page contract and the
   two mount points, run in-process through `app.request()`. Added by the second
   2026-08-19 amendment; see Decision 7.
8. **A mobile-first stylesheet, and the two assertions that hold it.** The
   stylesheet from item 6 written per `tech-stack.md` § "Responsive design", and
   the shell's viewport meta asserted rather than assumed. Added by the
   2026-08-20 amendment; see Decision 8.

Items 4, 5, and 6 are separate task groups in `plan.md`, in that order. The server
is proven with a plain-text route first, then the home page replaces it. That way
a wrong response at `/` is unambiguous: if group 4 passed and group 5 fails, the
fault is the JSX configuration, not Hono or the Node adapter. Item 6 arrives after
5 for the same reason in miniature: the shell is a refactor of a page already
known to render.

## Out of scope

Deferred deliberately. Each has a phase that owns it.

| Not in this phase | Owned by |
|---|---|
| Tailwind, and any build step producing `public/styles.css` | Phase 2 |
| Site nav across the four sections | Phase 2 |
| Rendering any page other than `/` through the shell | Phase 5 onwards |
| SQLite, Drizzle, `db/`, `data/` | Phase 3 |
| Any entity route (`/agents`, `/ailments`, …) | Phase 4 onwards |
| Zod, `lib/validation.ts` | Phase 6 |
| A 404 page, favicon, page-title pass | Phase 16 |

Vitest was in this table as "not scheduled" until the second 2026-08-19
amendment moved it into scope. See Decision 7.

"Responsive layout" was never in this table, but it was implicitly Phase 16's —
`roadmap.md` listed it in the polish pass and § "Home page content" below called
the viewport meta a *prerequisite for Phase 16's responsive check*. The 2026-08-20
amendment makes it this phase's, and every phase's. See Decision 8.

Still deferred, and named so the boundary is explicit: the responsive **table**
pattern is Phase 5's and the responsive **form** pattern is Phase 6's, because
this phase has neither a table nor a form to apply them to. Writing either here
would be styling markup that does not exist.

## Decisions

### Decision 1 — `/` renders a minimal JSX page

`GET /` returns a complete HTML document from a `.tsx` component: the clinic
name as an `h1` and a one-line intro. No nav links.

Amended 2026-08-19: this page was originally unstyled, and Decision 6 gives it a
stylesheet. The rest of this decision stands unchanged — the page content is
still an `h1` and one paragraph, and the reasoning below is why the JSX proof
came before the shell rather than with it.

**Why.** The genuinely risky part of Phase 1 is the tsconfig JSX migration
(`jsx: "react-jsx"` plus `jsxImportSource: "hono/jsx"`), not the HTTP server.
Rendering real JSX proves that configuration now, while it is the only thing
changing. Returning plain text instead would leave JSX unproven until Phase 2,
where it would be debugged at the same time as Tailwind and the layout shell.

Nav links are excluded because Phase 2 builds the real nav in the header, and
every link would 404 until Phase 5 at the earliest.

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

Amended 2026-08-19: the swap this decision anticipated for Phase 2 —
`routes/home.tsx` keeping its route and trading its inline markup for a render
through `views/layout.tsx` — happens in this phase instead, per Decision 5. The
three files above keep their names and their responsibilities; `app.ts` gains one
line to serve the stylesheet. Nothing gets moved.

### Decision 4 — no tests this phase — ~~stands~~ **reversed 2026-08-19**

Superseded by Decision 7. Kept because it is the reasoning the phase was built
on, and because the argument it got wrong is worth being able to find.

The original decision, as written: validation is a documented manual check (see
`validation.md`). `tech-stack.md` names Vitest, but `roadmap.md` does not ask for
tests in Phase 1, and adding a test framework alongside the ESM/JSX migration
puts two unrelated concerns in one phase — which `roadmap.md` § "How phases work"
rules out. The right moment for Vitest is the first phase with logic worth
testing, which by `tech-stack.md` § Conventions ("logic worth testing lives
outside the route") means Phase 6 at the earliest.

Two of those three premises no longer hold. `roadmap.md` § "How phases work" now
asks for tests in every phase, and "logic worth testing lives outside the route"
was read as *only* logic is worth testing — a route's output is a contract, and
this phase's whole deliverable is one. The one premise that did hold — that a
test framework is a second concern — is the reason Decision 7 records this as a
retrofit rather than pretending it was always here.

### Decision 5 — the layout shell lands now, one file per subcomponent

*Added 2026-08-19.*

`views/layout.tsx` owns the document — doctype, `<html lang="en">`, `<head>`, and
the stylesheet link — and composes three subcomponents, each in its own file:

```
src/views/
├── layout.tsx              # the document; composition and nothing else
└── components/
    ├── header.tsx          # <header>, the clinic name
    ├── main.tsx            # <main>, the page container
    └── footer.tsx          # <footer>, one static line
```

`Layout` takes `title` (defaulting to `AgentClinic`) and `children`. A page
passes its content and nothing else — no page repeats the doctype or the meta
tags.

**Why now rather than Phase 2.** `roadmap.md` § "How phases work" says *style
once, early* — the shell is what every later page inherits, and every page built
before it exists is a page that gets revisited. The two genuinely Phase-2 parts
are excluded, so nothing here has to be undone: Tailwind (Decision 6) and the
nav (Decision 1). Phase 2 then adds the nav to `header.tsx` and points the
Tailwind build at `public/styles.css`, and touches nothing else.

**Why one file each rather than three components inside `layout.tsx`.** Each has
its own reason to change, and the header is the one Phase 2 reopens to add the
nav — a change that should not open the file that owns the document. Keeping them
apart also keeps `layout.tsx` readable as composition: if a rule about how a page
looks lands there, it is in the wrong file.

The cost is three small files, two of which are four lines long. That is accepted
deliberately: `main.tsx` looks trivial now, and it is the only place the content
width and page padding are decided, so it stops thirteen later pages each
deciding for themselves.

`tech-stack.md` § "Project layout" previously annotated `views/components/` as
shared pieces only — tables, forms, badges — which would have read as excluding
shell pieces. It was amended the same day to name the three region files
explicitly, and § Conventions now carries the rule ("the shell is one file per
region"). So this is the documented shape, not a local exception to it.

**`title` exists now**, unused beyond its default, because the alternative is
every page from Phase 5 onwards hard-coding `AgentClinic` and Phase 16's
page-title pass having to undo all of them.

### Decision 6 — a hand-written stylesheet, served by exact path

*Added 2026-08-19.*

`public/styles.css` is CSS written by hand, with no build step, linked from the
shell as `<link rel="stylesheet" href="/styles.css">`. It is served by
`serveStatic` from `@hono/node-server/serve-static` — already installed, so no
new dependency:

```ts
app.use('/styles.css', serveStatic({ path: './public/styles.css' }))
```

**Why not Tailwind now.** Tailwind is a build step, a config file, and a
watch-mode interaction with `tsx watch`. Adding it here would put a second
unrelated concern in a phase that already contains the ESM/JSX migration, which
`roadmap.md` § "How phases work" rules out. Phase 2 still owns it, and it lands
as a replacement for this file's *contents* — the shell, the `<link>`, and the
static route all stay as they are, which is what makes this a small file to throw
away.

The stylesheet is deliberately small: a custom-property block, a `body` grid, and
one rule block per subcomponent, keyed on `.site-header`, `.site-main`,
`.site-footer`, and `.brand`. Those class names are the contract between the
stylesheet and the components. Modern CSS only, per `tech-stack.md`
§ Conventions.

**Why an exact path rather than serving all of `public/`.** There is one asset. A
`root` mount publishes whatever lands in that directory later by accident, and
costs a filesystem lookup on every request that falls through it. Phase 2 widens
it to a `root` mount when there is a second asset to justify one.

**`public/styles.css` is committed** — at this point it is hand-written source,
not build output. Phase 2 is the phase that turns it into generated output and
decides whether to ignore it.

### Decision 7 — Vitest lands here, retrofitted

*Added 2026-08-19, after groups 1–6 were committed.* Reverses Decision 4.

`tech-stack.md` § "How we validate" makes Vitest the validation mechanism and
`mission.md` § Principles makes passing tests part of every phase. Phase 1 is
already merged, so its tests are written against code that exists. That is the
wrong order and it happens once: from Phase 2 on, tests ship with the phase.

What lands:

- `vitest` as a devDependency. The `test`, `test:watch`, and `typecheck` scripts.
- `tsconfig.build.json` — the base config plus an `exclude` for `*.test.*`, so
  tests are typechecked but not emitted into `dist/`. `build` points at it.
- `src/routes/home.test.tsx` — the § "Home page content" contract, assertion by
  assertion: status and content type, a complete document rather than a fragment,
  the four `head` elements, the `h1` and intro inside `<main>`, the three regions
  as siblings in order, and the two absences the contract insists on (no script
  tag, no nav links).
- `src/app.test.ts` — the mount points. `/styles.css` answers 200 as `text/css`
  and is CSS rather than a page, and the four future entity paths still 404.
- `src/views/layout.test.tsx` — the shell rendered directly, no app involved: the
  document it owns, the doctype emitted once as markup rather than as text, the
  three regions in order with no page content supplied, both `title` paths, and
  children landing inside `<main>` in the order given.

**Why routes, given "logic worth testing lives outside the route".** There is no
logic in this phase; there is a contract, and it is the deliverable. Three of the
failures `validation.md` was written to catch — escaped JSX from a wrong
`jsxImportSource`, a fragment with no doctype, a `serveStatic` path falling
through to an HTML 200 — are silent in a browser and one assertion each here.

**In-process, through `app.request()`.** No port, no listening server, no HTTP
client, so the suite has no setup and no teardown to get wrong. It also means
`app.ts` exporting the app rather than serving it — Decision 3, which anticipated
exactly this — is what makes the tests possible.

**Asserting on markup, not snapshots.** Each assertion names the thing the
contract requires, so a failure says which clause broke. A snapshot would fail on
every wording change and teach the next person to re-record it without reading
it. `tech-stack.md` § "How we validate" carries this as the general rule.

**Why `Layout` gets a test of its own and the three regions do not.** `Layout`
takes an input that can be wrong. `title` has a default and a supplied path, and
nothing in the app supplies one yet — Decision 5 keeps the prop for Phase 16, so
the supplied path is unexercised code from now until then, which is precisely the
kind that is broken when someone finally uses it. `children` has a documented
position, inside `<main>` and nowhere else.

`Header`, `Main`, and `Footer` take no props and have no branches, and the home
page test renders all three through the shell. A test per file would restate the
markup and fail on every wording change. `tech-stack.md` § "How we validate"
carries this as the general rule: a component gets its own test when it takes an
input that can be wrong.

**The title is asserted to be escaped.** From Phase 5 the title carries database
values — an agent's name, an ailment's. Hono JSX escapes by default, so this
passes today and would keep passing silently if someone reached for `raw()` to
solve a formatting problem. It is in the shell, so getting it wrong is an
injection point on every page at once. One assertion, once.

**What is not tested.** `src/index.ts`, which reads `PORT` and calls `serve`.
Testing it means either booting a listener or restructuring it so the port
resolution is importable, and it is one `Number(process.env.PORT) || 3000`.
`validation.md` § 4 checks it by hand. Phase 3 revisits this if configuration
grows past one value.

### Decision 8 — the stylesheet is mobile-first, and the viewport meta is asserted

*Added 2026-08-20, after group 8 was committed.*

Responsive design became a product requirement rather than a Phase 16 polish
item: `mission.md` § Principles now carries *responsive by default*, and
`tech-stack.md` § "Responsive design" is the contract — three reference widths
(375 px, 768 px, 1280 px), mobile-first base rules, `min-width` queries only.
This phase owns the only stylesheet and the only page, so it is where that starts.

What changes:

- **`public/styles.css` is rewritten mobile-first.** The phone layout is the base
  rule set; one `min-width` query adds desktop spacing. The custom-property
  block, the `body` grid, and the four class blocks from Decision 6 all stay —
  this is the same small file, written to a rule it was not written to before.
- **`src/views/layout.test.tsx` asserts the viewport meta.** The shell owns it.
- **`src/app.test.ts` asserts the served CSS is mobile-first** — at least one
  `min-width` query, no `max-width` query.

What does not change: `layout.tsx`, `home.tsx`, the three region components,
`app.ts`, `package.json`, and the dependency list. No file is created and none is
deleted. The viewport meta was already in the shell, from § "Home page content"
— it is now tested rather than merely present.

**Why the stylesheet had to change at all**, given the page already survived a
narrow viewport (`validation.md` § 6d checked exactly that, and passed). Two
things:

- `--gutter: 1.5rem` and `padding: 3rem var(--gutter)` are fixed. They read on a
  phone by accident — one `h1` and one paragraph will read almost anywhere — not
  because the file was written for one. Phase 2 replaces the *contents* of this
  file with Tailwind output, and the thing being carried forward is the rule, not
  the declarations. A stylesheet that happens to work narrow teaches the next
  person nothing about what to preserve.
- There is no `min-width` query in it, so the assertion added above would fail on
  the file as it stood. A rule the project's only stylesheet does not follow is a
  rule nobody will follow in Phase 5.

**Why an assertion on the CSS text, given the suite has no browser.** Both of
these are silent failures on a desktop, which is where the page gets reviewed. A
missing viewport meta makes a phone render at ~980 px and every media query dead
— the page looks *fine* at 1280 px, and looks like a zoomed-out screenshot on the
device. A `max-width` query means the narrow layout is the override rather than
the base, which inverts the rule and breaks the moment a query fails to match.
Neither costs more than one assertion, and neither is visible in the check a
person actually runs.

**Why not Playwright.** Measuring an actual scrollbar means a headless browser, a
second test stack, and a download — `tech-stack.md` § "Deliberately not in the
stack" rules it out. The layout half of the check stays manual, in
`validation.md` § 11, at the three named widths.

**Why 375 px and not 320 px** as the design floor. 375 px is the narrowest
current phone; designing to 320 px means designing for a device nobody in the
audience of `mission.md` § "Target audience" is holding. The check at 375 px is
the one that must pass; nothing is *permitted* to break above 320 px, which is a
weaker claim and the reason the stylesheet uses no fixed widths at all rather
than one tuned to 375.

## Home page content

The contract for `GET /`. Plan group 5 implements the page, group 6 puts it inside
the shell; `validation.md` § 5 and § 6 check exactly this.

```
GET /  →  200, Content-Type: text/html

<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>AgentClinic</title>
    <link rel="stylesheet" href="/styles.css">
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/">AgentClinic</a>
    </header>
    <main class="site-main">
      <h1>AgentClinic</h1>
      <p>A clinic for AI agents.</p>
    </main>
    <footer class="site-footer">
      <p>AgentClinic · built with Hono</p>
    </footer>
  </body>
</html>
```

```
GET /styles.css  →  200, Content-Type: text/css
```

Everything from `<header>` to `</footer>` comes from the shell; the page itself
supplies only the `h1` and the paragraph. Two requests total — the document and
the stylesheet. No third request and no 404.

The clinic name appears twice on purpose: once in the header as the site brand and
a link home, once as the page's `h1`. The `h1` stays in the page content rather
than moving into the header so that a later page's `h1` is its own title and not
the site name.

Four things here are load-bearing, because each is a thing that can silently not
happen:

- **A complete document, not a fragment.** Doctype, `html`, `head`, `body`. A
  fragment renders in a browser and looks fine, which is what makes it easy to
  ship by accident.
- **Rendered from JSX, not from a template string.** This is the phase's proof
  that `jsx: "react-jsx"` and `jsxImportSource: "hono/jsx"` are configured
  correctly.
- **`lang` and the two meta tags.** Cheap now, and the viewport tag is what makes
  the stylesheet's media queries do anything at all. **Amended 2026-08-20:** this
  bullet used to call the viewport tag "a prerequisite for Phase 16's responsive
  check". Responsive is no longer Phase 16's — it is this phase's and every
  phase's, per Decision 8 — so the tag is load-bearing now rather than in
  advance, and `layout.test.tsx` asserts it.
- **Nothing else.** No nav links and no script tag. Amended 2026-08-19: the
  `class` attributes, the `<link>`, and the footer are now part of the contract
  above, per Decisions 5 and 6. The nav and the script tag are still excluded —
  Phase 2 and Phase 16 own them, and a placeholder version of either here means
  writing it twice.

The intro line is `A clinic for AI agents.` — taken from the first sentence of
`mission.md` § "What we are building", so the two documents do not drift.

**No client-side JavaScript.** The page ships none, per `mission.md` § Principles.
The stylesheet is the only subresource.

## Constraints carried in from the constitution

- **TypeScript `strict: true`** stays on. Non-negotiable per Mary
  (`mission.md` § Stakeholders).
- **Server-rendered by default.** No client-side JavaScript ships from this
  phase (`mission.md` § Principles).
- **The app runs after every phase.** This phase ends with a working
  `npm run dev` (`mission.md` § Principles).
- **Tests are how a phase is validated.** Added to `mission.md` § Principles on
  2026-08-19, and satisfied here by Decision 7 rather than by Decision 4's
  manual-only check.
- **Responsive by default.** Added to `mission.md` § Principles on 2026-08-20.
  The stylesheet is mobile-first and `/` is checked at all three reference widths
  from `tech-stack.md` § "Responsive design" — see Decision 8 and `validation.md`
  § 11.
- **Modern browsers only.** No polyfills, no legacy transpile target
  (`tech-stack.md` § Conventions). This is what makes the responsive rules above
  cheap: `clamp`, logical properties, and `min-width` queries need nothing behind
  them.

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
- `specs/tech-stack.md` § "Responsive design" — the reference widths and rules
  Decision 8 implements
- `plan.md` — the task groups for this phase
- `validation.md` — how we know this phase is done
