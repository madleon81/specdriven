# Phase 1 — Hello Hono: Plan

Seven task groups, in order. Groups 1–3 are configuration; the app does not run
until group 4, the real home page arrives in group 5, and the layout shell and
its stylesheet in group 6.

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
    anything is committed. It has nine sections now: § 6 covers the shell and the
    stylesheet, and § 5, § 8, and the merge criteria were amended where the old
    wording ruled out group 6.

    Read the amended checks rather than the remembered ones. Four in particular
    inverted: § 5's network-panel count is now two requests, not one; § 5 no
    longer fails on the page requesting CSS; § 8 expects `public/styles.css` and
    `views/layout.tsx` to exist; and § 8's `src/` inventory is seven files, not
    three. Anything a check still forbids — Tailwind, the nav — is forbidden on
    purpose and is not to be reinterpreted while running it. That is how a phase
    ends up green against a document nobody trusts.

7.2 Confirm the scope boundary that remains — no Tailwind and no Tailwind build
    step, no site nav, no `db/`, no entity routes, no Zod, no test framework. See
    `requirements.md` § "Out of scope", read together with the amendment above.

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

## Files this phase touches

```
my-agentclinic/
├── package.json            modified  — type, deps, dev + start scripts
├── package-lock.json       new       — from npm install
├── tsconfig.json           modified  — es2022, nodenext, JSX
├── .gitignore              modified  — dist
├── public/
│   └── styles.css          new       — hand-written baseline CSS  (group 6)
└── src/
    ├── index.ts            rewritten — serve on PORT              (group 4)
    ├── app.ts              new       — Hono app, mounts routes    (groups 4, 5)
    │                                   and serves /styles.css     (group 6)
    ├── routes/
    │   └── home.tsx        new       — GET / and the home page    (group 5)
    │                                   rendered through Layout    (group 6)
    └── views/
        ├── layout.tsx      new       — the document, composes the
        │                               three subcomponents        (group 6)
        └── components/
            ├── header.tsx  new       — <header>, clinic name      (group 6)
            ├── main.tsx    new       — <main>, page container     (group 6)
            └── footer.tsx  new       — <footer>, one static line  (group 6)
```

Four files changed, eight created. Nothing else — in particular no
`tailwind.config` and no `postcss.config`.
