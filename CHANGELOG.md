# Changelog

Dated record of what changed in AgentClinic. Newest first.

The documents in `specs/` are part of the deliverable, not scaffolding around it,
so a decision recorded there is a change to the product and appears below.

## 2026-08-20

- **Responsive design became a product requirement** rather than a Phase 16
  polish item. `mission.md` § Principles gained *Responsive by default*: a page
  that overflows horizontally or hides content at phone width is a broken page,
  not an unpolished one, so it fails the same bar Mary's reliability sets. A
  separate mobile site, device detection, and an installable app are ruled out in
  the same pass — responsive is in scope, adaptive is not.
- `tech-stack.md` gained § "Responsive design", now the source of truth for it:
  three named reference widths (375 px phone, 768 px tablet, 1280 px desktop) and
  the rules behind them — mobile-first with `min-width` queries only, fluid by
  default, tables in a scroll container rather than a smaller font, 44 px touch
  targets, and no JavaScript in the layout path.
- **The roadmap moved responsive work out of Phase 16 and into every phase.**
  Phase 5 now owns the responsive table pattern and Phase 6 the form pattern,
  because both are cheap while a page is being written and a retrofit across
  thirteen pages afterwards. Phase 16 keeps the sweep over all pages at once,
  which is the only part that needs the whole app to exist — as a regression
  check, never a page's first look at phone width.
- **Phase 1 — Hello Hono:** `public/styles.css` rewritten mobile-first. Fluid
  gutter and vertical rhythm via `clamp()`, the page box derived from the text
  measure so the header brand and the page `h1` share a left edge, `100dvh` so the
  footer is not pushed under a phone's browser chrome, overflow guards for the
  database values Phase 5 will bring, and a 44 px floor on the one link in the app.
  One `min-width` query, at `48em`.
- **Phase 1 — Hello Hono:** two assertions added for the half of responsive that
  is a string rather than a layout — the viewport meta in the shell's own test,
  and a mobile-first check on the *served* CSS that inspects `@media` conditions
  instead of banning the `max-width` substring, which appears three times as a
  correct declaration. Suite is 21 tests across 3 files; no dependency was added,
  because responsive costs nothing in the stack.
- Added a `changelog` skill under `.claude/skills/`, invoked by hand before a
  merge. It reads the working tree as well as `git log`, since at merge time the
  work is usually not committed yet.

## 2026-08-19

- **Phase 1 — Hello Hono:** the layout shell landed. `views/layout.tsx` owns the
  document — doctype, `head`, the stylesheet link — and composes one component per
  region under `views/components/`. `routes/home.tsx` now supplies only its heading
  and paragraph, which is the shape every later route module copies.
- **Phase 1 — Hello Hono:** added `public/styles.css`, hand-written with no build
  step and served by exact path with `serveStatic` — no new dependency, and no root
  mount publishing a whole directory to serve one file. Both this and the shell
  were pulled forward from Phase 2 by a spec amendment rather than quiet scope
  creep; Tailwind and the site nav stayed behind, so Phase 2 undoes nothing.
- **Tests became how a phase is validated.** `mission.md` § Principles now
  requires them in every phase, and `roadmap.md` reads every "Done when" as *and
  the tests that prove it*. `tech-stack.md` § "How we validate" records what gets
  tested and what deliberately does not.
- **Phase 1 — Hello Hono:** Vitest installed, and this phase's tests retrofitted
  against code that already existed — the home page contract, the two mount points,
  and the layout shell rendered on its own. Nineteen tests, run in-process through
  `app.request()` with no port, no DOM, and no dependency beyond `vitest`. Recorded
  in the specs as a retrofit so no reader concludes the phase was test-driven; from
  Phase 2 on, tests ship with the behaviour.
- Added `tsconfig.build.json` — the base config minus `*.test.*` — and pointed
  `build` at it, so tests are typechecked but never emitted to `dist/`. Added
  `test`, `test:watch`, and `typecheck` scripts: Vitest strips types rather than
  checking them, so the phase gate is two commands, not one.

## 2026-08-17

- **Phase 1 — Hello Hono:** the server answers requests. `npm run dev` starts a
  Hono server on `PORT` (default `3000`) and `GET /` returns a complete
  server-rendered HTML document from a JSX component. This turned the scaffold — a
  `console.log` and a CommonJS `tsconfig.json` — into a running web application.
- `tsx watch` chosen as the dev runner: no build step, restart on save, and it
  works across the whole supported Node range on one devDependency. Node's
  `--experimental-strip-types` needs 22.6+, which contradicts the documented 18+
  baseline and warns on every boot.
- The three-file split from the target layout landed now rather than in Phase 2 —
  `index.ts` serves, `app.ts` mounts route modules, `routes/home.tsx` owns `/` and
  its JSX. Avoids a rename later and keeps JSX out of `app.ts`, which the layout
  declares as `.ts`. It is also what later made in-process route tests possible
  without booting a port.
- Migrated `tsconfig.json` to `es2022` / `nodenext` with Hono's JSX pragma, and
  added `"type": "module"`. Added `@types/node` beyond the planned dependency list:
  `index.ts` reads `process.env.PORT`, and relaxing `strict` is ruled out by
  `mission.md`, so `tsc --noEmit` fails without it.
