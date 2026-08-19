# Phase 1 — Hello Hono: Validation

How we know this phase is done and can be merged. Manual checks, no test
framework — per `requirements.md` § Decision 4.

Run these from `my-agentclinic/`, in order. Every check has an expected result
stated, because "it seemed to work" is not a passing check. Sections map to the
task groups in `plan.md`.

**Amended 2026-08-19.** The layout shell and a hand-written stylesheet were pulled
forward from Phase 2 — `requirements.md` § Decision 5 and § Decision 6. § 6 is new
and covers them. Four checks inverted, and are called out where they appear: § 5's
network-panel count is two requests rather than one, § 5 no longer fails when the
page requests CSS, and § 8 now expects `public/styles.css` and `src/views/` to
exist and inventories seven files under `src/` rather than three. What is still
forbidden — Tailwind, the site nav — is forbidden on purpose.

---

## 0. Prerequisite — Node is available

Not optional, and first because everything below depends on it.

```
node -v          → v18.x or higher
npm -v           → responds with a version
```

- [ ] `node -v` reports 18 or higher.
- [ ] `npm -v` responds with a version.

**Fails if:** either command is not recognised, or `node -v` reports below 18.
Stop and install Node before doing any of the work; nothing in this phase can be
verified without it.

**Status on the development machine: satisfied 2026-08-17.** Node v24.19.0 and
npm 11.17.0 are installed at
`C:\Users\msawa\AppData\Local\Programs\nodejs`. Details and rationale in
`requirements.md` § Toolchain.

The check stays in this document because it is not machine-specific — a fresh
clone elsewhere has to pass it too. Two ways it can still fail *here*:

- **`PATH` not yet updated.** The install directory above must be on the user
  `PATH`. If `node` is not recognised, that is the reason.
- **A stale process.** Programs launched before the `PATH` change do not inherit
  it. Restart the terminal, the editor, and the agent session before concluding
  the install is broken.

---

## 1. Install

```
npm install
```

- [ ] Completes with no errors.
- [ ] `package.json` `dependencies` contains `hono` and `@hono/node-server`.
- [ ] `package.json` `devDependencies` contains `tsx` and `typescript`.
- [ ] `package-lock.json` exists.

---

## 2. Configuration

Read `tsconfig.json` and confirm each line. `tech-stack.md` § "Known
adjustments" is the source of truth here, so this is checked by reading, not
only by "it compiled".

- [ ] `target` is `es2022`
- [ ] `module` is `nodenext`
- [ ] `moduleResolution` is `nodenext`
- [ ] `jsx` is `react-jsx`
- [ ] `jsxImportSource` is `hono/jsx`
- [ ] `strict` is still `true`
- [ ] `package.json` has `"type": "module"`
- [ ] `.gitignore` includes `dist`

Then:

```
npx tsc --noEmit
```

- [ ] Exits 0, no output.

**Fails if:** the typecheck reports errors, or `strict` was relaxed to get it to
pass. Relaxing `strict` is not an acceptable fix — it is non-negotiable per
`mission.md` § Stakeholders.

---

## 3. Scripts

- [ ] `package.json` `scripts` contains `"dev": "tsx watch src/index.ts"`.
- [ ] `"build": "tsc"` is still present.
- [ ] `"start": "node dist/index.js"` is present.

---

## 4. The server answers requests

```
npm run dev
```

- [ ] The server starts without an unhandled error or a stack trace.
- [ ] It logs the address it is listening on, including the port.
- [ ] The logged port is `3000`.

In a second terminal:

```
curl -i http://localhost:3000
```

- [ ] Status is `200`.
- [ ] A response body comes back.

Then stop the server and confirm the port is configurable:

```
PORT=4000 npm run dev          # PowerShell: $env:PORT=4000; npm run dev
curl -i http://localhost:4000
```

- [ ] The server logs port `4000` and responds there.
- [ ] Unset `PORT` afterwards, so the remaining checks run against `3000`.

**Fails if:** the server exits immediately, an ESM/`ERR_MODULE_NOT_FOUND` error
appears (usually a missing `.js` extension on the `./app.js` import), or `PORT`
is ignored.

---

## 5. The home page

The contract is `requirements.md` § "Home page content". Check the response
against it, not against a rough impression of it.

```
curl -s http://localhost:3000
```

- [ ] `Content-Type` is `text/html` — check with `curl -I` if unsure.
- [ ] The body starts with `<!DOCTYPE html>`.
- [ ] `<html lang="en">` is present.
- [ ] `<head>` contains `<meta charset="utf-8">`, the viewport meta, and
      `<title>AgentClinic</title>`.
- [ ] `<body>` contains `<h1>AgentClinic</h1>`.
- [ ] `<body>` contains the intro paragraph `A clinic for AI agents.`
- [ ] The markup is real HTML — **not** an escaped string like
      `&lt;h1&gt;AgentClinic&lt;/h1&gt;`, which is what a misconfigured
      `jsxImportSource` produces.

Then in a modern browser at `http://localhost:3000`:

- [ ] The tab title reads `AgentClinic`.
- [ ] The heading renders as a heading and the intro line as body text.
- [ ] View-source shows the complete document, matching the checks above.
- [ ] **Amended 2026-08-19:** the network panel shows exactly *two* requests —
      the document and `/styles.css`. Nothing else: no script, no favicon request
      that 404s loudly in the console. Before group 6 this check read "exactly one
      request, no stylesheet".

**Fails if:** the response is a fragment without a doctype, the JSX arrives
escaped, or the page pulls in JavaScript. **Amended 2026-08-19:** the page pulling
in CSS was previously a failure and is now required — see § 6. Pulling in Tailwind,
a nav, or any client-side script still means Phase 2 work leaked into this phase.

---

## 6. The layout shell and the stylesheet

*Added 2026-08-19.* The contract is `requirements.md` § Decision 5, § Decision 6,
and § "Home page content".

### 6a. The stylesheet is served

```
curl -i http://localhost:3000/styles.css
```

- [ ] Status is `200`.
- [ ] `Content-Type` is `text/css`.
- [ ] The body is the CSS, not an HTML error page — a `root`/`path` mistake in
      `serveStatic` typically falls through to a route and returns HTML with a
      200, which looks fine until nothing is styled.

**Fails if:** it 404s. Check the mount in `src/app.ts` and that the process is
running from the package root — the `serveStatic` path is relative to the working
directory.

### 6b. The shell renders

From the `curl -s http://localhost:3000` output in § 5:

- [ ] `<head>` contains `<link rel="stylesheet" href="/styles.css">`.
- [ ] `<body>` contains `<header class="site-header">`, `<main class="site-main">`,
      and `<footer class="site-footer">` — as three siblings, in that order.
- [ ] The header contains the clinic name as a link to `/`.
- [ ] The `<h1>` and the intro paragraph are inside `<main>`, not loose in
      `<body>`.
- [ ] The footer contains one line of text and no links.

### 6c. The files are where the spec says

- [ ] `src/views/layout.tsx` exists and contains the doctype, `<head>`, and the
      composition of the three subcomponents — and no styling rules of its own.
- [ ] `src/views/components/header.tsx`, `main.tsx`, and `footer.tsx` each exist
      and each contain exactly one component. Three components inside
      `layout.tsx` does **not** pass — `requirements.md` § Decision 5 requires one
      file each.
- [ ] `src/routes/home.tsx` contains no doctype, no `<head>`, and no `<html>` — it
      renders `<Layout>` with the heading and paragraph as children, and nothing
      else.
- [ ] `public/styles.css` is hand-written CSS with no build step behind it.

### 6d. It is actually styled

In the browser at `http://localhost:3000`:

- [ ] The page is visibly styled — not the browser's default serif on white.
- [ ] The footer sits at the bottom of the viewport on this short page, rather
      than directly under the intro line.
- [ ] The console is clean. No 404, no CSS parse error.
- [ ] At phone width the layout still reads: nothing overflows horizontally and
      the text keeps its gutter.

**Fails if:** the markup is right but nothing is styled — that is a `/styles.css`
that 404s (see 6a) or a class-name mismatch between the components and the
stylesheet.

---

## 7. Watch mode

With `npm run dev` still running, edit the intro paragraph in
`src/routes/home.tsx` — change a word — and save.

- [ ] `tsx` restarts the server automatically.
- [ ] Reloading the browser shows the edited text with no manual restart.
- [ ] Revert the edit, save, and confirm the page returns to the documented
      wording from § 5.

Then confirm the stylesheet is not in the watch path, which is expected and worth
knowing rather than debugging later:

- [ ] Editing `public/styles.css` does **not** restart the server — `tsx watch`
      watches the module graph, and CSS is not in it. A browser reload picks the
      change up, because the file is read per request.

---

## 8. Scope boundary held

Confirm this phase did not reach into a later one. From `git status` and the
working tree. **Amended 2026-08-19:** the first two lines inverted — the shell and
the stylesheet are now required, and what remains deferred is narrower.

- [ ] No Tailwind dependency, no `tailwind.config.*`, no `postcss.config.*`, and
      no build step producing `public/styles.css` — Phase 2.
- [ ] No site nav. The header carries the clinic name only; no links to
      `/agents`, `/ailments`, `/therapies`, or `/dashboard`, all of which would
      404 — Phase 2.
- [ ] `public/styles.css` and `src/views/` **do** exist, per
      `requirements.md` § Decision 5 and § Decision 6. Before group 6 this check
      required their absence.
- [ ] No `db/`, no `drizzle/`, no `data/`, no SQLite or Drizzle dependency —
      Phase 3.
- [ ] No route other than `/` and the `/styles.css` asset — Phase 4 onwards.
- [ ] No Zod, no `lib/` — Phase 6.
- [ ] No Vitest, no `*.test.ts` — see `requirements.md` § Decision 4.
- [ ] The temporary plain-text `/` handler from plan step 4.1 is gone from
      `src/app.ts`.
- [ ] `src/` contains exactly seven files: `index.ts`, `app.ts`,
      `routes/home.tsx`, `views/layout.tsx`, and `header.tsx`, `main.tsx`,
      `footer.tsx` under `views/components/`. Nothing else — in particular no
      component in `views/components/` that nothing renders.
- [ ] No new dependency was added for any of this. `serveStatic` comes from
      `@hono/node-server`, which was already installed in group 1.

---

## 9. Commit hygiene

- [ ] Branch is `phase-01-hello-hono`.
- [ ] `package-lock.json` is staged.
- [ ] `node_modules/` and `dist/` are not staged.
- [ ] `public/styles.css` **is** staged. It is hand-written source at this point,
      not build output — `requirements.md` § Decision 6. Phase 2 is the phase that
      turns it into generated output and decides whether to ignore it.
- [ ] `git status` shows nothing unexpected — no stray scratch files.
- [ ] The commit message names the phase and records the decisions from
      `requirements.md` that are not obvious from the diff: `tsx` as the dev
      runner, the three-file split landing now, and the layout shell plus
      hand-written stylesheet being pulled forward from Phase 2 without Tailwind
      or the nav.

---

## Merge criteria

All of the following, together:

1. § 0 through § 9 pass, as written — no check was skipped, and none was
   reinterpreted to make it pass. Checks the 2026-08-19 amendment changed were
   rewritten in this document, not reinterpreted while running.
2. `npm install && npm run dev` on a clean clone reaches a working
   `http://localhost:3000`. This is the roadmap's own bar for Phase 1: *"`npm run
   dev` starts a server and `/` returns HTML in a browser."*
3. The home page matches `requirements.md` § "Home page content" exactly,
   including the stylesheet link and the three shell elements.
4. Phase 2 can start by adding the nav to `views/components/header.tsx` and
   pointing a Tailwind build at `public/styles.css`, without undoing anything
   built here. The shell, the `<link>`, and the static route all survive that
   change; only the stylesheet's contents are replaced.

## Related documents

- `requirements.md` — scope, decisions, and the home page contract
- `plan.md` — the seven task groups
- `specs/roadmap.md` — Phase 1's "Done when", and what Phase 2 expects to find
