# Phase 1 — Hello Hono: Plan

Six task groups, in order. Groups 1–3 are configuration; the app does not run
until group 4, and the real home page arrives in group 5.

Do not reorder. The dependency install and the tsconfig migration both have to
precede any JSX being written, or the compiler errors point at the wrong thing.
Group 4 proves the server and group 5 proves the view layer — kept apart so that
if `/` comes back wrong, it is already known whether Hono or the JSX
configuration is at fault.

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
    - No `class` attributes, no stylesheet link, no nav links, no footer. Every
      one of those belongs to Phase 2.

5.2 In `src/app.ts`, delete the temporary text route from 4.1 and mount the home
    routes at `/` instead. `app.ts` stays free of JSX, so it stays a `.ts` file
    as `tech-stack.md` § "Project layout" declares.

5.3 Load `http://localhost:3000` in a modern browser. Confirm the tab title reads
    `AgentClinic`, the heading renders as a heading, and view-source shows a
    complete HTML document — not an escaped-JSX string and not a fragment
    missing its doctype.

5.4 Confirm nothing was pre-empted from Phase 2: no CSS is requested by the page
    (the network panel shows one document request and no stylesheet), and the
    page ships no JavaScript.

**Group done when:** `GET /` returns the documented HTML document, rendered from
JSX, and the browser displays the clinic name and intro line.

---

## 6. Verify and commit

6.1 Work through `validation.md` top to bottom. Every check passes before
    anything is committed.

6.2 Confirm the scope boundary held — no Tailwind, no `db/`, no
    `views/layout.tsx`, no entity routes, no test framework. See
    `requirements.md` § "Out of scope".

6.3 Confirm the temporary text route from 4.1 is gone. Nothing scaffolded for a
    single group survives into the commit.

6.4 Confirm `package-lock.json` is included in the commit and `node_modules`,
    `dist` are not.

6.5 Commit on `phase-01-hello-hono`. The commit message names the phase, and the
    body records the two decisions a reader would otherwise have to reverse
    engineer: `tsx` as the dev runner, and the three-file split arriving now.

**Group done when:** `validation.md` is fully green and the work is committed on
the phase branch.

---

## Files this phase touches

```
my-agentclinic/
├── package.json            modified  — type, deps, dev + start scripts
├── package-lock.json       new       — from npm install
├── tsconfig.json           modified  — es2022, nodenext, JSX
├── .gitignore              modified  — dist
└── src/
    ├── index.ts            rewritten — serve on PORT           (group 4)
    ├── app.ts              new       — Hono app, mounts routes (groups 4, 5)
    └── routes/
        └── home.tsx        new       — GET / and the home page (group 5)
```

Four files changed, three created. Nothing else.
