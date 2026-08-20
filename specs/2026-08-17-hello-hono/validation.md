# Phase 1 — Hello Hono: Validation

How we know this phase is done and can be merged. Manual checks plus, since the
second 2026-08-19 amendment, an automated suite — § 10 — and since the 2026-08-20
amendment, a responsive check at three named widths — § 11.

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

**Amended again 2026-08-19 — tests.** `requirements.md` § Decision 7 reverses
§ Decision 4 and puts Vitest in this phase. § 10 is new and covers the suite.
Three checks inverted: § 8 no longer forbids Vitest and `*.test.ts` but requires
them, and its `src/` inventory is ten files rather than seven; § 3 expects three
new scripts and a changed `build`. The manual checks in § 4 through § 7 all stay
— § 10 overlaps some of them on purpose, since a browser catches things a string
assertion does not, and the reverse.

**Amended 2026-08-20 — responsive.** `requirements.md` § Decision 8 makes the
stylesheet mobile-first, because responsive design became a product requirement
rather than a Phase 16 polish item (`mission.md` § Principles, and the new
`tech-stack.md` § "Responsive design"). § 11 is new and is the responsive check
at all three reference widths. Two checks changed: § 10a's test count is
twenty-one rather than nineteen, and § 6d's single phone-width line is superseded
by § 11 and now points there. Nothing was removed, and no file was added or
deleted — so § 8's inventory of ten files under `src/` is unchanged.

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
- [ ] `package.json` `devDependencies` contains `tsx`, `typescript`, and
      **`vitest`** — the last added 2026-08-19 by plan group 8.
- [ ] Nothing else was added for testing. No supertest, no jsdom, no
      `@vitest/*` extra: `app.request()` needs none of them.
- [ ] **Amended 2026-08-20:** nothing was added for responsive layout either. No
      Playwright, no headless browser, no CSS framework — `tech-stack.md`
      § "Deliberately not in the stack" rules all three out. Responsive costs
      nothing in `package.json`; it is how the CSS is written.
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
- [ ] `"include"` is still `["src"]` — which is where the tests live, so they are
      typechecked rather than quietly skipped.
- [ ] `.gitignore` includes `dist`

**Amended 2026-08-19:** `tsconfig.build.json` also exists, and is exactly two
things — `"extends": "./tsconfig.json"` and an `exclude` for `src/**/*.test.ts`
and `src/**/*.test.tsx`.

- [ ] It overrides nothing else. A compiler option that differs between the two
      files means the build and the typecheck disagree, which is the failure this
      split is otherwise worth avoiding.

Then:

```
npm run typecheck
```

- [ ] Exits 0, no output. (`npx tsc --noEmit` is the same command; the script
      exists so the gate has a name.)

**Fails if:** the typecheck reports errors, or `strict` was relaxed to get it to
pass. Relaxing `strict` is not an acceptable fix — it is non-negotiable per
`mission.md` § Stakeholders.

---

## 3. Scripts

- [ ] `package.json` `scripts` contains `"dev": "tsx watch src/index.ts"`.
- [ ] `"start": "node dist/index.js"` is present.

**Amended 2026-08-19.** `build` changed and three scripts were added, per plan
group 8. This check previously read `"build": "tsc"`.

- [ ] `"build": "tsc -p tsconfig.build.json"` — no longer bare `tsc`.
- [ ] `"test": "vitest run"` — `run`, not bare `vitest`. Bare `vitest` watches,
      and a watching process as the phase gate hangs CI and hangs an agent.
- [ ] `"test:watch": "vitest"` is present.
- [ ] `"typecheck": "tsc --noEmit"` is present.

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
- [ ] **Amended 2026-08-20:** it is mobile-first — base rules first, one
      `@media (min-width: …)` at the bottom, and no `max-width` media query
      anywhere. Read the file for this; § 11a asserts it, and § 11 checks what it
      produces. `max-width` as a *declaration* is expected and correct — the rule
      is about query conditions, per `tech-stack.md` § "Responsive design".

### 6d. It is actually styled

In the browser at `http://localhost:3000`:

- [ ] The page is visibly styled — not the browser's default serif on white.
- [ ] The footer sits at the bottom of the viewport on this short page, rather
      than directly under the intro line.
- [ ] The console is clean. No 404, no CSS parse error.
- [ ] **Superseded 2026-08-20.** This line read "at phone width the layout still
      reads: nothing overflows horizontally and the text keeps its gutter" — one
      check, at an unnamed width, as a footnote to styling. Responsive is a
      requirement now, so it is § 11: three named widths, checked in full. Do
      § 11 instead of this line, not as well as it.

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
the stylesheet are now required, and what remains deferred is narrower. **Amended
again the same day:** the Vitest line inverted too, and the `src/` inventory grew
by the two test files.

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
- [ ] Vitest and `*.test.*` **do** exist, per `requirements.md` § Decision 7.
      Before group 8 this check required their absence.
- [ ] No `vitest.config.ts`. The defaults cover this phase; a config file here
      means something was configured that did not need to be.
- [ ] The temporary plain-text `/` handler from plan step 4.1 is gone from
      `src/app.ts`.
- [ ] `src/` contains exactly ten files: `index.ts`, `app.ts`, `app.test.ts`,
      `routes/home.tsx`, `routes/home.test.tsx`, `views/layout.tsx`,
      `views/layout.test.tsx`, and `header.tsx`, `main.tsx`, `footer.tsx` under
      `views/components/`. Nothing else — in particular no component in
      `views/components/` that nothing renders, and no test file beside those
      three. Before group 8 this check read seven files and named no test.
- [ ] No new dependency was added for the shell or the stylesheet.
      `serveStatic` comes from `@hono/node-server`, which was already installed
      in group 1. `vitest` is the one addition group 8 makes, and it is a
      devDependency. Group 9 adds none at all.
- [ ] **Added 2026-08-20:** no responsive work leaked forward either. No table
      and no form styles in `public/styles.css` — this phase's markup has
      neither, and the patterns belong to Phase 5 and Phase 6 respectively per
      `requirements.md` § "Out of scope". No `@container` queries, no
      `:has()`-based layout: there is one page with three regions, and reaching
      for either means solving a problem this phase does not have.
- [ ] **Added 2026-08-20:** no user-agent sniffing, no device detection, and no
      second template for narrow screens anywhere in `src/`. One page, one
      stylesheet, the viewport decides — `mission.md` § "Out of scope" and
      `tech-stack.md` § Conventions.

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

**Amended 2026-08-19** — for the group 8 commit, which is separate because
groups 1–7 were already committed when it started:

- [ ] `tsconfig.build.json` and all three `*.test.*` files are staged.
- [ ] The updated `package-lock.json` is staged — `vitest` pulls in a subtree,
      and leaving the lockfile out means a fresh clone gets a different one.
- [ ] The message says the tests were **retrofitted** and points at
      `requirements.md` § Decision 7. A reader who cannot tell this phase was not
      test-driven will draw the wrong conclusion about the ones that follow.

**Amended 2026-08-20** — for the group 9 commit, separate again for the same
reason:

- [ ] Exactly three files staged: `public/styles.css`, `src/app.test.ts`, and
      `src/views/layout.test.tsx`. No new file, no deleted file, and in particular
      no change to `src/views/layout.tsx` — the viewport meta was already there.
- [ ] `package.json` and `package-lock.json` are **not** staged. Responsive
      layout added no dependency; if either is in the diff, something was
      installed that § 1 rules out.
- [ ] The message says the stylesheet was made **mobile-first because responsive
      design became a product requirement**, and points at `requirements.md`
      § Decision 8 and `tech-stack.md` § "Responsive design". Without that the
      diff reads as a styling tidy-up, and the rule it establishes for Phases 2
      through 16 is invisible.

---

## 10. The test suite

*Added 2026-08-19.* The contract is `requirements.md` § Decision 7, and the work
is plan group 8. This section is the only one that does not need a browser or a
running server.

### 10a. The gates pass

```
npm run typecheck
npm test
npm run build
```

- [ ] `typecheck` exits 0 with no output. Run it *first*: Vitest strips types
      rather than checking them, so a test file with a type error runs green and
      `npm test` alone will not tell you.
- [ ] `npm test` reports three files and **twenty-one** tests, all passing, and
      exits — it does not sit in watch mode. **Amended 2026-08-20:** nineteen
      before group 9, which added two assertions to existing files. Still three
      files: responsive did not add a test file, because the viewport meta belongs
      to the shell's test and the stylesheet to the mount point's.
- [ ] `npm run build` exits 0.
- [ ] `dist/` contains no `*.test.js`. If it does, `build` is still running bare
      `tsc` instead of `-p tsconfig.build.json` — see § 3.

### 10b. What the suite covers

Read the three files against `requirements.md` § "Home page content" and
§ Decision 5. The point is that the assertions match the contract, not that they
are green.

`src/routes/home.test.tsx`:

- [ ] Status 200 and a `text/html` content type.
- [ ] The body starts with `<!DOCTYPE html>` and contains `<html lang="en">` — the
      fragment-not-document failure from § 5.
- [ ] All four `head` elements: charset, viewport, `<title>AgentClinic</title>`,
      and the stylesheet `<link>`.
- [ ] The `h1` and the intro paragraph are inside `<main class="site-main">`, not
      merely somewhere in the body.
- [ ] `site-header`, `site-main`, `site-footer` all appear, in that order.
- [ ] The body does not contain `&lt;h1&gt;` — escaped JSX from a wrong
      `jsxImportSource`, which § 5 checks by eye.
- [ ] No `<script`, and no `href` to `/agents`, `/ailments`, `/therapies`, or
      `/dashboard`. The scope boundary in § 8, asserted rather than eyeballed.

`src/app.test.ts`:

- [ ] `/styles.css` returns 200 with `Content-Type: text/css`.
- [ ] Its body contains `.site-header` and no doctype — the § 6a failure where a
      wrong `serveStatic` path falls through to the routes and answers 200 with
      HTML.
- [ ] The four future entity paths return 404.
- [ ] **Added 2026-08-20:** the served CSS is mobile-first — it has at least one
      `@media` condition, and every one of them is a `min-width` rather than a
      `max-width`. Asserted on the conditions, not on the substring: `max-width`
      appears as a declaration three times and is correct there. A test that
      banned the string would fail on the CSS the rule requires.

`src/views/layout.test.tsx` — the shell on its own, which is the only file here
that renders a component rather than making a request:

- [ ] The document: doctype prelude, `<html lang="en">`, closing tag.
- [ ] **Added 2026-08-20:** `<meta name="viewport" content="width=device-width,
      initial-scale=1">`. The shell owns it, so it is on every page. Without it a
      phone lays out at ~980 px and every media query in the stylesheet is dead —
      and the page still looks right at 1280 px, which is where it gets reviewed.
      That is why this is an assertion and not a thing to remember.
- [ ] The doctype appears **exactly once** and not as `&lt;!DOCTYPE`. It goes
      through `hono/html` rather than JSX, and getting that wrong puts visible
      text at the top of every page.
- [ ] The three regions render in order with no children passed at all — an empty
      page is still a valid document.
- [ ] `title` defaults to `AgentClinic`, **and** uses a supplied title when given
      one. The second is the path nothing in the app exercises until Phase 16, per
      `requirements.md` § Decision 5, which is the reason it is asserted now.
- [ ] `title` is **escaped**: a title containing `<script>` comes back as
      `&lt;script&gt;`. Phase 5 puts database values in this position, and the
      shell is on every page.
- [ ] Children land inside `<main class="site-main">`, and siblings keep the order
      they were given.
- [ ] The shell renders `class="brand"` but no `<h1>` of its own — a page's
      heading is its own title, not the site name.
- [ ] There is no test file under `views/components/`. `Header`, `Main`, and
      `Footer` have no props and no branches; asserting their markup twice is how
      a suite starts failing on wording changes.

Across all three:

- [ ] Every request goes through `app.request()`. No test starts a server, binds a
      port, or needs a teardown. A port appearing in a test file means the suite
      can now fail because something else was listening.
- [ ] No test imports a renderer, a DOM, or an assertion library beyond Vitest's
      own `expect`.

### 10c. The suite is not vacuous

The check that matters most, because a green suite that asserts nothing is worse
than none — it is believed.

- [ ] Change the intro paragraph in `src/routes/home.tsx`, run `npm test`, and
      watch `home.test.tsx` fail. Revert, and watch it pass.
- [ ] Change the `title` default in `src/views/layout.tsx` and watch **both**
      `layout.test.tsx` and `home.test.tsx` fail. The shell is shared; a change
      there showing up in one file only means the other is not really asserting
      on it.
- [ ] The failure names the assertion that broke, not a diff of the whole
      document. If it reads as a snapshot mismatch, the test is a snapshot and
      `tech-stack.md` § "How we validate" rules those out here.

**Fails if:** the suite passes against changed behaviour, or if a check in § 4
through § 7 was deleted on the grounds that a test now covers it. Nothing was
deleted; § 10 was added alongside.

---

## 11. Responsive layout

*Added 2026-08-20.* The contract is `requirements.md` § Decision 8 and
`tech-stack.md` § "Responsive design"; the work is plan group 9.

This is the half of the responsive requirement that Vitest cannot see. § 11a is
read from the file, § 11b onwards is a browser at three widths. Use the device
toolbar's responsive mode and type the widths in — a phone emulation preset is a
device profile, not a width, and this check is about widths.

### 11a. The stylesheet is mobile-first

Read `public/styles.css`.

- [ ] Every rule outside a media query is the phone layout. Nothing above the
      query assumes width.
- [ ] There is at least one `@media (min-width: …)`.
- [ ] There is no `@media (max-width: …)`, and no `@media` that is not a
      `min-width`. This is the rule; a `max-width` query makes the narrow layout
      an override of the wide one, which is the inversion the whole rule exists
      to prevent.
- [ ] No fixed pixel width on anything holding content. `max-width` with a
      character measure is right; `width: 600px` is the bug. Border widths in
      `px` are not widths in this sense.
- [ ] The one query is in `em`, not `px` — so it tracks a reader who has scaled
      their font up rather than only a narrow window.

### 11b. Phone — 375 px

- [ ] No horizontal scrollbar, and the page cannot be dragged sideways.
- [ ] The `h1`, the intro paragraph, the brand, and the footer line are all fully
      visible. Nothing is clipped, nothing overlaps.
- [ ] The text keeps a gutter on both sides — it does not touch the edge of the
      viewport.
- [ ] The footer sits at the bottom of the visible viewport, not below the fold.
      This is the `100dvh` line in plan step 9.1; with `100vh` alone the browser
      chrome is counted and the footer is pushed just out of sight, which is the
      one failure that looks like nothing at all on a desktop.
- [ ] The brand link is at least 44 px tall — tappable without aiming.

Then narrow it further, to 320 px:

- [ ] Still no horizontal scrollbar. 375 px is the width we design to and 320 px
      is the width nothing is allowed to break at — `requirements.md` § Decision 8
      explains why those are two different claims.

### 11c. Tablet — 768 px

- [ ] No horizontal scrollbar. Nothing clipped.
- [ ] The gutter and the vertical spacing are visibly larger than at 375 px, and
      they got there smoothly — drag the window from 375 to 768 and watch for a
      width where the layout jumps or is briefly wrong. `clamp()` is what makes
      that continuous; a jump means a fixed value survived group 9.
- [ ] This is where the one media query starts applying: the header and footer
      content is no longer at the window edge.

### 11d. Desktop — 1280 px

- [ ] No horizontal scrollbar. Nothing clipped.
- [ ] The text stops growing — the measure holds and the line length stays
      readable rather than running the full window width.
- [ ] The header and footer backgrounds and borders still span the full window,
      full-bleed, while their content is contained. Both, not one.
- [ ] **The brand in the header and the `h1` in main share a left edge.** This is
      the alignment claim in plan step 9.1, and the reason `--content` is derived
      from `--measure` and `--gutter` rather than being a number. If they are one
      gutter apart, that derivation is wrong.

### 11e. Not by accident

- [ ] Zoom the browser to 200% at 1280 px. The layout holds — this is the same
      code path as a narrow viewport, and a layout that only works at 100% is a
      layout measured in device pixels.
- [ ] Temporarily delete the viewport meta from `src/views/layout.tsx`, load the
      page at 375 px, and see it render zoomed-out and wrong. Revert. That is what
      the § 10b assertion is protecting, and it is worth having seen once — it is
      the failure that is completely invisible on the machine it gets reviewed on.
- [ ] `npm test` fails while that tag is missing. If it passes, the § 10b
      assertion is not doing anything.

**Fails if:** any width scrolls horizontally, any content is clipped, or the
layout jumps between widths. **Also fails if** a check here was passed by shipping
a `max-width` query — that reads as responsive and is the rule inverted, which
Phase 5 would then copy.

---

## Merge criteria

All of the following, together:

1. § 0 through § 11 pass, as written — no check was skipped, and none was
   reinterpreted to make it pass. Checks the 2026-08-19 and 2026-08-20 amendments
   changed were rewritten in this document, not reinterpreted while running.
2. `npm install && npm run dev` on a clean clone reaches a working
   `http://localhost:3000`. This is the roadmap's own bar for Phase 1: *"`npm run
   dev` starts a server and `/` returns HTML in a browser."*
3. `npm install && npm test && npm run typecheck` on that same clean clone both
   pass. **Added 2026-08-19.** This is the roadmap's added bar — *tested at every
   boundary* — and it is checked on a clean clone because a suite that only passes
   against a warm `node_modules` is a suite that fails for the next person.
4. The home page matches `requirements.md` § "Home page content" exactly,
   including the stylesheet link and the three shell elements.
5. Phase 2 can start by adding the nav to `views/components/header.tsx` and
   pointing a Tailwind build at `public/styles.css`, without undoing anything
   built here. The shell, the `<link>`, and the static route all survive that
   change; only the stylesheet's contents are replaced.
6. **Added 2026-08-19.** Phase 2's own tests can be written the same way — import
   `app`, call `app.request()`, assert on the markup — with no new dependency and
   no harness to build. Phase 2 will change what § 10b asserts about the header
   and the stylesheet; that is the amendment it owns, not a reason to restructure
   the suite.
7. **Added 2026-08-20.** `/` passes § 11 at all three reference widths, and
   Phase 2's Tailwind output can replace `public/styles.css` while keeping the
   properties § 11a asserts — mobile-first, `min-width` queries only. Tailwind
   gives that by construction, so this is a boundary Phase 2 inherits rather than
   one it has to defend. Phase 2 owns the same § 11 check for the nav it adds; the
   nav at 375 px is the one part of the header this phase cannot check because it
   does not exist yet.

## Related documents

- `requirements.md` — scope, decisions, and the home page contract
- `plan.md` — the nine task groups
- `specs/tech-stack.md` § "How we validate" — Vitest, the scripts, and what gets
  tested across the project
- `specs/tech-stack.md` § "Responsive design" — the reference widths and the
  rules § 11 checks
- `specs/roadmap.md` — Phase 1's "Done when", and what Phase 2 expects to find
