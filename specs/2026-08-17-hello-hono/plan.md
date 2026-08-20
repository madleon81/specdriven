# Phase 1 — Hello Hono: Plan

Nine task groups, in order. Groups 1–3 are configuration; the app does not run
until group 4, the real home page arrives in group 5, and the layout shell and
its stylesheet in group 6. Group 7 verifies and commits. Groups 8 and 9 were each
added after the previous one had run, and each carries its own
verify-and-commit step, for the reasons in the amendments below.

Do not reorder. The dependency install and the tsconfig migration both have to
precede any JSX being written, or the compiler errors point at the wrong thing.
Group 4 proves the server and group 5 proves the view layer — kept apart so that
if `/` comes back wrong, it is already known whether Hono or the JSX
configuration is at fault.

## Amendment — 2026-08-19

Group 6 was added after groups 1–5 were implemented and committed. It pulls two
things forward from Phase 2: a `views/layout.tsx` page shell composed from three
subcomponents — header, main, and footer, each in its own file under
`views/components/` — and a hand-written `public/styles.css` linked from that
shell.

Two boundaries hold, so this stays a slice of Phase 2 rather than all of it:

- **No Tailwind.** The stylesheet is plain CSS written by hand. Wiring the
  Tailwind build to `public/styles.css` is still Phase 2's job, and it replaces
  this file's contents without touching the shell that links to it.
- **No site nav.** The header carries the clinic name only. Nav links across the
  four sections stay in Phase 2 for the reason `requirements.md` § Decision 1
  gives: every link would 404 until Phase 5.

Group 6 is a new group rather than a rewrite of group 5, because group 5 is
already committed and its job — proving the JSX configuration on the simplest
possible page — was done and does not need doing again. Group 6 refactors that
page's markup into the shell, which is exactly the swap `requirements.md`
§ "Home page content" predicted for Phase 2, arriving one phase early.

`requirements.md` and `validation.md` carry the same amendment, dated the same
day. Both previously placed `views/layout.tsx` and any CSS in Phase 2, and
`validation.md` actively checked that neither was present; see
`requirements.md` § Decision 5 and § Decision 6 for the contract this group
implements, and `validation.md` § 6 for how it is checked.

## Second amendment — 2026-08-19

Group 8 was added after groups 1–6 were implemented and committed. It installs
Vitest and writes this phase's tests, reversing `requirements.md` § Decision 4 —
which ruled tests out of this phase — per § Decision 7.

It comes last rather than being folded into groups 4–6 for one reason: those
groups are committed, and a test written after the code it covers is a weaker
test than one written alongside it. Putting it in its own group keeps that
visible in the history instead of implying this phase was test-driven. Phase 2
onwards has no group 8; the tests belong to the group that adds the behaviour.

Group 7 — verify and commit — had already run by then, so group 8 carries its own
verification and commit steps (8.7 through 8.9) rather than sending the reader back
up the document. `validation.md` § 10 is the section that gets worked through.

## Third amendment — 2026-08-20

Group 9 was added after groups 1–8 were implemented and committed. Responsive
design became a product requirement rather than a Phase 16 polish item —
`mission.md` § Principles and the new `tech-stack.md` § "Responsive design" — so
this phase's stylesheet is rewritten mobile-first and two assertions are added.
`requirements.md` § Decision 8 is the contract; `validation.md` § 11 checks it.

It is one group and a small one, because most of the work was already in the right
shape: the shell has carried the viewport meta since group 6, and `validation.md`
§ 6d already checked the page at phone width. What is missing is that the
stylesheet has no `min-width` query and two fixed spacing values, so it satisfies
the new rule by accident rather than by construction — and Phase 2 replaces its
contents, so the rule is what gets carried forward, not the declarations.

Like group 8 it comes last and carries its own verification and commit (9.5
through 9.7), rather than being folded back into group 6. Group 6 is committed,
and rewriting it in place would hide that this project's responsive rule arrived
after its first stylesheet did. Phase 2 onwards has no group 9 either: mobile-first
is now how the CSS is written in the phase that writes it.

---

## 1. Dependencies

1.1 Confirm the toolchain is usable: `node -v` reports 18 or higher, `npm -v`
    responds. If not, stop — nothing below can be verified. See
    `validation.md` § 0.

    Already satisfied on the development machine: Node v24.19.0 / npm 11.17.0,
    per `requirements.md` § Toolchain. If `node` is not recognised, the `PATH`
    entry is missing or the shell predates it — restart the shell first.

1.2 Install runtime dependencies:

```
npm install hono @hono/node-server
```

1.3 Install the dev runner:

```
npm install -D tsx
```

1.4 Confirm `package.json` now lists `hono` and `@hono/node-server` under
    `dependencies`, and `tsx` and `typescript` under `devDependencies`.

**Group done when:** `npm install` completes without errors and
`node_modules/hono` exists.

---

## 2. ESM and JSX configuration

This is the group that `tech-stack.md` § "Known adjustments" describes. Both
files change together — `"type": "module"` without `nodenext` resolution, or
vice versa, produces a broken intermediate state.

2.1 In `package.json`, add `"type": "module"`.

2.2 In `tsconfig.json` `compilerOptions`, set:

| Option | Value | Why |
|---|---|---|
| `target` | `es2022` | Per `tech-stack.md`. Modern Node, no legacy transpile. |
| `module` | `nodenext` | ESM, as `@hono/node-server` expects. |
| `moduleResolution` | `nodenext` | Matches `module`. |
| `jsx` | `react-jsx` | Automatic runtime, no import needed in every view. |
| `jsxImportSource` | `hono/jsx` | Points the runtime at Hono, not React. |

2.3 Leave `strict: true`, `skipLibCheck`, `esModuleInterop`,
    `forceConsistentCasingInFileNames`, `outDir: dist`, and
    `"include": ["src"]` as they are.

2.4 Add `dist` to `.gitignore` — `build` writes there and it is not currently
    ignored.

**Group done when:** `npx tsc --noEmit` passes against the existing
`src/index.ts` with the new configuration.

---

## 3. Scripts

3.1 In `package.json` `scripts`, add:

```json
"dev": "tsx watch src/index.ts"
```

3.2 Keep `"build": "tsc"`.

3.3 Add `"start": "node dist/index.js"` so a built artifact has a documented way
    to run. Not exercised by this phase's validation, but it costs one line and
    prevents `main`/`build` pointing at something with no runner.

**Group done when:** `npm run dev` executes (it will still just print the
scaffold's `console.log` until group 4).

---

## 4. Server that answers requests

The plumbing, with no view layer involved. Two files, per `requirements.md`
§ Decision 3.

4.1 Create `src/app.ts`:
    - Build the Hono app and export it.
    - Register a temporary `GET /` returning plain text, e.g.
      `c.text('AgentClinic')`. This is scaffolding for one group only; group 5
      replaces it.
    - No `serve` call here — this file stays importable, which is what makes an
      in-process request test possible later without booting a port.

4.2 Rewrite `src/index.ts`:
    - Import `serve` from `@hono/node-server` and the app from `./app.js`
      (`.js` extension in the specifier — `nodenext` requires it even though the
      source is `.ts`).
    - Read the port: `Number(process.env.PORT) || 3000`.
    - Call `serve({ fetch: app.fetch, port })` and log the URL the server is
      listening on.
    - The scaffold's `console.log('Happy developing ✨')` goes away.

**Group done when:** `npm run dev` starts a server, logs its port, and
`curl http://localhost:3000` returns `AgentClinic` with status 200. Hono, the
Node adapter, ESM, and `tsx watch` are now all proven independently of JSX.

---

## 5. Minimal AgentClinic home page

The view layer. This is the group that satisfies "one route at `/` returning a
page" from `roadmap.md`, and the group that proves the JSX configuration from
group 2.

5.1 Create `src/routes/home.tsx`:
    - A Hono instance exported as the module's default.
    - `GET /` returns the home page via `c.html(...)`.
    - The page is the contract in `requirements.md` § "Home page content":
      a `<!DOCTYPE html>` prelude, `<html lang="en">`, `<head>` with
      `<meta charset="utf-8">`, a viewport meta, and
      `<title>AgentClinic</title>`, then a `<body>` containing
      `<h1>AgentClinic</h1>` and one intro paragraph:
      `A clinic for AI agents.`
    - No `class` attributes, no stylesheet link, no nav links, no footer. The
      shell and the stylesheet arrive in group 6; the nav stays in Phase 2.

5.2 In `src/app.ts`, delete the temporary text route from 4.1 and mount the home
    routes at `/` instead. `app.ts` stays free of JSX, so it stays a `.ts` file
    as `tech-stack.md` § "Project layout" declares.

5.3 Load `http://localhost:3000` in a modern browser. Confirm the tab title reads
    `AgentClinic`, the heading renders as a heading, and view-source shows a
    complete HTML document — not an escaped-JSX string and not a fragment
    missing its doctype.

5.4 Confirm the page ships no JavaScript, and that at this point it requests no
    CSS either — the network panel shows one document request and nothing else.
    The stylesheet added in group 6 makes this a second request; until then, one.

**Group done when:** `GET /` returns the documented HTML document, rendered from
JSX, and the browser displays the clinic name and intro line.

---

## 6. Layout shell and stylesheet

Added by the 2026-08-19 amendment. Groups 1–5 are committed before this starts,
so `git diff` for this group is the whole of the change and nothing else.

The order inside the group matters for one reason: the stylesheet is created and
served (6.1, 6.2) before anything links to it (6.3). A `<link>` to a URL that
404s renders an unstyled page that looks exactly like a CSS bug, and there is no
reason to spend time distinguishing the two.

6.1 Create `public/styles.css` — hand-written CSS, no build step:
    - A small custom-property block for colour, the text measure, and the page
      gutter. One place to change, which is what makes it cheap to throw away
      when Tailwind lands.
    - `body` as a three-row grid (`auto 1fr auto`) at `min-height: 100vh`, so
      the footer sits at the bottom on a short page without being fixed.
    - One rule block per subcomponent, keyed on `.site-header`, `.site-main`,
      `.site-footer`, plus `.brand`. Class names are the contract between this
      file and the three components; nothing is styled by element selector
      outside those blocks.
    - Modern CSS only — custom properties, `clamp`, logical properties. Per
      `tech-stack.md` § Conventions, modern browsers only, no polyfills.

6.2 In `src/app.ts`, serve it:

```ts
app.use('/styles.css', serveStatic({ path: './public/styles.css' }))
```

    - `serveStatic` comes from `@hono/node-server/serve-static` — already
      installed, no new dependency.
    - Mounted by exact path, not as a `root` mount over all of `public/`. There
      is one asset; exposing a whole directory to serve it publishes anything
      that lands there later by accident. Phase 2 widens this to a `root` mount
      when there is a second asset to justify it.
    - The path is relative to the process working directory, so this holds for
      both `npm run dev` and `npm start` as long as both run from the package
      root — which they do.
    - This goes above the route mount. `app.ts` stays free of JSX.

6.3 Create the three subcomponents, one per file, under
    `src/views/components/`. Each is a default export, matching the existing
    one-export-per-file convention in `routes/home.tsx`:
    - `header.tsx` — `<header class="site-header">` containing the clinic name as
      a link to `/`. Name only; no nav, per the amendment note.
    - `main.tsx` — `<main class="site-main">` wrapping `children`. Thin on
      purpose: it is the one place the page container and its max width are
      decided, so no page decides that for itself.
    - `footer.tsx` — `<footer class="site-footer">` with a single static line. No
      links, and no year — a rendered year is a moving value that makes the
      output of `curl` differ between runs for no benefit.

    One file each rather than three components in `layout.tsx`. Each is a
    separate concern with its own reason to change, and the header is the one
    Phase 2 reopens to add the nav — a change that should not touch the file that
    owns the document. It also means `layout.tsx` reads as composition and
    nothing else.

    `src/views/components/` is where these go, per `tech-stack.md`
    § "Project layout" and its § Conventions rule "the shell is one file per
    region". Both were amended on 2026-08-19 to say so — the layout tree there
    previously described `components/` as shared pieces only.

6.4 Create `src/views/layout.tsx` — the shell:
    - Imports the three subcomponents from `./components/*.js` (`.js`
      specifiers, as in group 4).
    - Default-exports `Layout`, which owns the document: the `<!DOCTYPE html>`
      prelude, `<html lang="en">`, the `<head>` from `requirements.md` § "Home
      page content" plus `<link rel="stylesheet" href="/styles.css">`, and a
      `<body>` rendering `<Header />`, `<Main>{children}</Main>`, `<Footer />`.
    - Takes `title` (defaulting to `AgentClinic`) and `children`. `title` exists
      now because the alternative is every future page hard-coding the same
      string and Phase 16's page-title pass having to undo it.
    - No markup of its own beyond the document and those three elements' worth of
      composition. If a rule about how the page looks lands here rather than in a
      subcomponent or the stylesheet, it is in the wrong file.

6.5 Rewrite `src/routes/home.tsx` to render through the shell:
    - Import `Layout` from `../views/layout.js` (`.js` specifier, as in group 4).
    - `GET /` returns `<Layout><h1>AgentClinic</h1><p>A clinic for AI
      agents.</p></Layout>`.
    - The doctype, `<head>`, and `html` boilerplate leave this file entirely.
      The route now supplies content and nothing else, which is the shape every
      later route module copies.
    - The heading and intro text do not change. `<h1>` stays in the page content
      rather than moving into the header, so a later page's `h1` is its own
      title and not the site name.

6.6 `npx tsc --noEmit` — expected to pass. `Child` is imported as a type from
    `hono/jsx` for the `children` props in `main.tsx` and `layout.tsx`; `strict`
    stays on and is not relaxed to make this compile.

6.7 Load `http://localhost:3000` and confirm:
    - View-source shows `header`, `main`, and `footer` as siblings inside
      `<body>`, each with its class, and the `<link>` in `<head>`.
    - `GET /styles.css` returns 200 with `Content-Type: text/css`.
    - The network panel shows exactly two requests — the document and the
      stylesheet. No third request, no 404.
    - The page is visibly styled, and the footer sits at the bottom of the
      viewport rather than directly under the intro line.

**Group done when:** `/` renders inside the shell, the stylesheet loads and
applies, and the tab title still reads `AgentClinic`.

---

## 7. Verify and commit

7.1 Work through `validation.md` top to bottom. Every check passes before
    anything is committed. § 6 covers the shell and the stylesheet, and § 5, § 8,
    and the merge criteria were amended where the old wording ruled out group 6.
    (§ 10 arrived later still, with group 8.)

    Read the amended checks rather than the remembered ones. Four in particular
    inverted: § 5's network-panel count is now two requests, not one; § 5 no
    longer fails on the page requesting CSS; § 8 expects `public/styles.css` and
    `views/layout.tsx` to exist; and § 8's `src/` inventory is seven files, not
    three. Anything a check still forbids — Tailwind, the nav — is forbidden on
    purpose and is not to be reinterpreted while running it. That is how a phase
    ends up green against a document nobody trusts.

7.2 Confirm the scope boundary that remains — no Tailwind and no Tailwind build
    step, no site nav, no `db/`, no entity routes, no Zod. See
    `requirements.md` § "Out of scope", read together with the amendments above.

    "No test framework" was on this list until the second 2026-08-19 amendment.
    Group 8 adds one deliberately; it is no longer a boundary to hold.

7.3 Confirm the temporary text route from 4.1 is gone. Nothing scaffolded for a
    single group survives into the commit.

7.4 Confirm `package-lock.json` is included in the commit and `node_modules`,
    `dist` are not. `public/styles.css` **is** committed — it is hand-written
    source at this point, not build output. It becomes generated output in
    Phase 2, and that is the phase that decides whether to ignore it.

7.5 Commit on `phase-01-hello-hono`. The commit message names the phase, and the
    body records the decisions a reader would otherwise have to reverse
    engineer: `tsx` as the dev runner, the three-file split arriving now, and the
    layout shell plus hand-written stylesheet being pulled forward from Phase 2
    without Tailwind or the nav.

**Group done when:** `validation.md` is fully green — after being amended to
match this plan — and the work is committed on the phase branch.

---

## 8. Vitest and this phase's tests

Added by the second 2026-08-19 amendment. The contract is `requirements.md`
§ Decision 7; `validation.md` § 10 checks it.

8.1 Install the test runner:

```
npm install -D vitest
```

    No other test dependency. `app.request()` is Hono's own in-process entry
    point, so there is no supertest, no HTTP client, and no DOM environment to
    configure. No `vitest.config.ts` either — Vitest finds `src/**/*.test.*` and
    reads `tsconfig.json` for the JSX pragma on its own.

8.2 In `package.json` `scripts`, add:

```json
"test": "vitest run",
"test:watch": "vitest",
"typecheck": "tsc --noEmit"
```

    `typecheck` is not decoration. Vitest strips types rather than checking
    them, so a test file with a type error runs green — which is how the first
    draft of 8.4 passed while `app.request()`'s return type was being misused.

8.3 Create `tsconfig.build.json` — `extends: "./tsconfig.json"` plus an
    `exclude` for `src/**/*.test.ts` and `src/**/*.test.tsx` — and change
    `build` to `tsc -p tsconfig.build.json`.

    `tsconfig.json` keeps `"include": ["src"]`, so tests are typechecked. Without
    the split they would also be emitted to `dist/`, which is why this is here
    and not left to whoever next runs `npm run build`.

8.4 Create `src/routes/home.test.tsx` — the § "Home page content" contract,
    one assertion per clause. Status and content type; a complete document rather
    than a fragment; the four `head` elements; the `h1` and intro inside
    `<main>`; header, main and footer as siblings in that order; and the two
    absences the contract insists on — no `<script`, and no link to `/agents`,
    `/ailments`, `/therapies`, or `/dashboard`.

    Also assert the body does not contain `&lt;h1&gt;`. That is the escaped-JSX
    failure from a wrong `jsxImportSource`, which `validation.md` § 5 checks by
    eye and which no other assertion here would catch.

    `app.request()` returns `Response | Promise<Response>`, so await it — do not
    chain `.then`. Under `strict` that is a type error, and under Vitest alone it
    is not, which is 8.2's point.

8.5 Create `src/app.test.ts` — the mount points, not the pages. `/styles.css`
    answers 200 with `Content-Type: text/css`, and its body contains
    `.site-header` and no doctype: a wrong `serveStatic` path falls through to
    the routes and answers 200 with HTML, which looks fine until nothing is
    styled. Then the four future entity paths still 404.

8.6 Create `src/views/layout.test.tsx` — the shell rendered directly, with no
    route and no app. Awaiting a Hono JSX expression returns the markup, so
    `String(await (<Layout />))` is the whole harness; there is no renderer to
    import and no DOM to configure.

    Annotate the helper as `HtmlEscapedString | Promise<HtmlEscapedString>`,
    imported from `hono/utils/html`. `JSX.Element` is not a global namespace
    under `jsx: "react-jsx"` and does not compile — another failure `npm test`
    alone reports as green.

    What it covers: the document `Layout` owns; the doctype emitted once, as
    markup rather than as escaped text; the three regions in order with no page
    content supplied; both `title` paths; `title` escaped rather than
    interpolated; children inside `<main>`, in the order given; and no `<h1>`
    from the shell itself, since a page's heading is its own.

    `Header`, `Main`, and `Footer` get no test file. No props, no branches, and
    8.4 already renders all three through the shell — see `requirements.md`
    § Decision 7.

8.7 Run all three gates, in this order:

```
npm run typecheck
npm test
npm run build
```

    Then confirm `dist/` contains no `*.test.js` — the check that 8.3 worked.

8.8 Confirm the suite is not vacuous. Two mutations, reverted after each:

    - Change the intro paragraph in `src/routes/home.tsx`. Expect
      `home.test.tsx` to fail.
    - Change the `title` default in `src/views/layout.tsx`. Expect both
      `layout.test.tsx` and `home.test.tsx` to fail — the shell is shared, so a
      change there should surface in more than one place.

    A suite that passes against changed behaviour is worse than no suite, because
    it is believed.

8.9 Work through `validation.md` § 10, then commit. The message says the tests
    were retrofitted and points at `requirements.md` § Decision 7, so the reader
    is not left assuming this phase was test-driven.

**Group done when:** `npm test` and `npm run typecheck` both pass, `npm run build`
emits no test files, and § 7.1's checks still pass unchanged — the tests describe
the app that was already there and did not adjust it to be easier to test.

---

## 9. Mobile-first stylesheet

Added by the third 2026-08-20 amendment. The contract is `requirements.md`
§ Decision 8 and `tech-stack.md` § "Responsive design"; `validation.md` § 11
checks it.

One source file and two test files. No dependency, no new file, nothing deleted.

9.1 Rewrite `public/styles.css` mobile-first. Same four class blocks and the same
    custom-property block as group 6 — this is a rewrite of the declarations, not
    a restructure of the file.

    - **Base rules are the phone layout.** Everything above the media query is
      what a 375 px viewport gets. Read top to bottom the file now describes the
      narrow case first, which is the property Phase 2's Tailwind output has by
      construction and this file has to have by hand.
    - **Fluid gutter and vertical rhythm.** `--gutter` becomes
      `clamp(1rem, 4vw, 2rem)` and a new `--block` carries the page's vertical
      padding as a clamp. Both were fixed values; the fixed ones are the reason
      this file satisfied the rule by accident rather than by construction.
    - **Derive the page box from the measure.** `--content:
      calc(var(--measure) + 2 * var(--gutter))`, and `.site-main` takes that as
      its `max-width` with the gutter as inside padding. Deriving it is what lets
      9.1's last bullet align the header with the page text without either one
      naming a width.
    - **`min-height: 100dvh`, with `100vh` above it as the fallback.** On a phone
      `100vh` counts browser chrome that is not there, which puts the footer
      below the fold on a page short enough that the whole point was for it to
      sit at the bottom. This is the group-6 grid, corrected for the device it
      was never checked on.
    - **Overflow guards on `body`:** `overflow-wrap: break-word`, because from
      Phase 5 the page carries database values — a model identifier with no
      spaces in it widens the document at 375 px otherwise. Plus
      `-webkit-text-size-adjust: 100%`, so a phone in landscape does not inflate
      the text out of the layout the query below was written for.
    - **`.brand` gets `min-height: var(--tap)`** — a `--tap` of `2.75rem`, the
      44 px touch-target floor from `tech-stack.md` § "Responsive design". It is
      the only link in the app today, and Phase 2's nav inherits the variable
      rather than rediscovering the number.
    - **One `min-width` query, at `48em`.** `em` rather than `px` so it tracks a
      reader who has scaled their font up, and `48em` is the 768 px tablet
      reference width at the default size. What it adds: `.site-header` and
      `.site-footer` become a single centred column capped at `--measure`, so
      from tablet up their content lines up with the page text instead of sitting
      out at the window edge, while their background and border stay full-bleed.
      Below that width there is no room either side and nothing to align, which
      is why this is an enhancement and not the layout.

    No `max-width` media query anywhere — that inverts the rule, and 9.3 asserts
    it. No rules for tables, forms, or images: `tech-stack.md`
    § "Responsive design" covers all three, and this phase has none of them in
    its markup. Phase 5 owns the table pattern and Phase 6 the form pattern.

9.2 In `src/views/layout.test.tsx`, assert the viewport meta tag. The shell owns
    it and every page inherits it, so this belongs to the shell's own test rather
    than to the home page's.

    Without the tag a phone lays out at ~980 px and every query in 9.1 is dead
    code — and the page still looks correct at 1280 px, which is where it gets
    reviewed. That is the whole reason it is an assertion and not a thing to
    remember.

9.3 In `src/app.test.ts`, assert the *served* stylesheet is mobile-first: pull the
    `@media` conditions out of the response body, expect at least one, and expect
    every one of them to be a `min-width` and none a `max-width`.

    Assert on the conditions, not on the string `max-width`. The declaration
    `max-width` appears three times in 9.1 and is the fluid-layout rule working;
    a test that banned the substring would fail on correct CSS and get deleted.

    It goes in `app.test.ts` rather than a new test file because that file already
    owns the stylesheet mount — it is the one place the CSS is read as a response
    body rather than as a file on disk, which is also the form the browser sees.

9.4 `npx tsc --noEmit` — expected to pass. No type changes; the two new
    assertions use string and array operations only.

9.5 Run the three gates, in this order:

```
npm run typecheck
npm test
npm run build
```

    `npm test` now reports three files and twenty-one tests. The file count does
    not change — 9.2 and 9.3 add assertions to existing files rather than files.

9.6 Work through `validation.md` § 11 in a browser at all three reference widths,
    then re-run § 5, § 6, and § 7. § 6d's phone-width check is superseded by § 11
    and says so; the rest of § 6 is unchanged and must still pass, because 9.1
    kept every class name and the whole shell contract.

    Check the alignment claim in 9.1's last bullet at 1280 px specifically: the
    brand in the header and the `h1` in main share a left edge. If they do not,
    `--content` is not being derived from `--measure` and `--gutter`, and the two
    boxes are being centred against different widths.

9.7 Commit. The message says the stylesheet was made mobile-first because
    responsive design became a product requirement, and points at
    `requirements.md` § Decision 8 — not at a styling tidy-up, which is what the
    diff looks like without it.

**Group done when:** `npm test` and `npm run typecheck` pass, `/` reads at 375 px,
768 px, and 1280 px per `validation.md` § 11, and the checks in § 5 through § 7
still pass unchanged — the stylesheet's contract with the components did not move,
only the rules behind it.

---

## Files this phase touches

```
my-agentclinic/
├── package.json            modified  — type, deps, dev + start scripts
│                                       vitest, test + typecheck     (group 8)
├── package-lock.json       new       — from npm install
├── tsconfig.json           modified  — es2022, nodenext, JSX
├── tsconfig.build.json     new       — the above, minus tests       (group 8)
├── .gitignore              modified  — dist
├── public/
│   └── styles.css          new       — hand-written baseline CSS  (group 6)
│                           rewritten — mobile-first                (group 9)
└── src/
    ├── index.ts            rewritten — serve on PORT              (group 4)
    ├── app.ts              new       — Hono app, mounts routes    (groups 4, 5)
    │                                   and serves /styles.css     (group 6)
    ├── app.test.ts         new       — the two mount points        (group 8)
    │                       modified  — CSS is mobile-first         (group 9)
    ├── routes/
    │   ├── home.tsx        new       — GET / and the home page    (group 5)
    │   │                               rendered through Layout    (group 6)
    │   └── home.test.tsx   new       — the home page contract      (group 8)
    └── views/
        ├── layout.tsx      new       — the document, composes the
        │                               three subcomponents        (group 6)
        ├── layout.test.tsx new       — the shell, rendered direct   (group 8)
        │                   modified  — the viewport meta           (group 9)
        └── components/
            ├── header.tsx  new       — <header>, clinic name      (group 6)
            ├── main.tsx    new       — <main>, page container     (group 6)
            └── footer.tsx  new       — <footer>, one static line  (group 6)
```

Four files changed, twelve created. Nothing else — in particular no
`tailwind.config`, no `postcss.config`, and no `vitest.config.ts`.

Three test files, not six. `views/components/` gets none — see step 8.6.

Group 8 touched no source file from groups 4–6 — only `package.json` and the new
files. The tests describe the app as it was; nothing was restructured to make it
testable, because Decision 3 already left `app.ts` exporting the app rather than
serving it.

Group 9 created nothing and deleted nothing: one stylesheet rewritten and two
assertions added to test files that already existed. In particular it did **not**
touch `layout.tsx` — the viewport meta it now asserts has been in the shell since
group 6, which is why responsive design becoming a requirement cost this phase a
stylesheet and not a restructure.
