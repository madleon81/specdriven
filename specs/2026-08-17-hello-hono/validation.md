# Phase 1 — Hello Hono: Validation

How we know this phase is done and can be merged. Manual checks, no test
framework — per `requirements.md` § Decision 4.

Run these from `my-agentclinic/`, in order. Every check has an expected result
stated, because "it seemed to work" is not a passing check. Sections map to the
task groups in `plan.md`.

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
- [ ] The network panel shows exactly one request — the document. No stylesheet,
      no script, no favicon request that 404s loudly in the console.

**Fails if:** the response is a fragment without a doctype, the JSX arrives
escaped, or the page pulls in CSS or JavaScript. The last one means Phase 2 work
leaked into this phase.

---

## 6. Watch mode

With `npm run dev` still running, edit the intro paragraph in
`src/routes/home.tsx` — change a word — and save.

- [ ] `tsx` restarts the server automatically.
- [ ] Reloading the browser shows the edited text with no manual restart.
- [ ] Revert the edit, save, and confirm the page returns to the documented
      wording from § 5.

---

## 7. Scope boundary held

Confirm this phase did not reach into a later one. From `git status` and the
working tree:

- [ ] No Tailwind dependency, no `public/`, no `styles.css` — Phase 2.
- [ ] No `views/layout.tsx`, no site nav, no footer — Phase 2.
- [ ] No `db/`, no `drizzle/`, no `data/`, no SQLite or Drizzle dependency —
      Phase 3.
- [ ] No route other than `/` — Phase 4 onwards.
- [ ] No Zod, no `lib/` — Phase 6.
- [ ] No Vitest, no `*.test.ts` — see `requirements.md` § Decision 4.
- [ ] The temporary plain-text `/` handler from plan step 4.1 is gone from
      `src/app.ts`.
- [ ] `src/` contains exactly `index.ts`, `app.ts`, and `routes/home.tsx`.

---

## 8. Commit hygiene

- [ ] Branch is `phase-01-hello-hono`.
- [ ] `package-lock.json` is staged.
- [ ] `node_modules/` and `dist/` are not staged.
- [ ] `git status` shows nothing unexpected — no stray scratch files.
- [ ] The commit message names the phase and records the two decisions from
      `requirements.md` that are not obvious from the diff: `tsx` as the dev
      runner, and the three-file split landing now.

---

## Merge criteria

All of the following, together:

1. § 0 through § 8 pass, unmodified — no check was skipped or reinterpreted to
   make it pass.
2. `npm install && npm run dev` on a clean clone reaches a working
   `http://localhost:3000`. This is the roadmap's own bar for Phase 1: *"`npm run
   dev` starts a server and `/` returns HTML in a browser."*
3. The home page matches `requirements.md` § "Home page content" exactly.
4. Phase 2 can start by adding Tailwind and `views/layout.tsx` without first
   undoing anything built here.

## Related documents

- `requirements.md` — scope, decisions, and the home page contract
- `plan.md` — the six task groups
- `specs/roadmap.md` — Phase 1's "Done when", and what Phase 2 expects to find
