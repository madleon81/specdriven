# AgentClinic — Roadmap

Sixteen small phases. Each one is a sitting's work, and each one ends with a
running application.

## How phases work

- **Runnable at every boundary.** `npm run dev` works at the end of every phase.
  There is no phase whose output is a half-finished refactor.
- **One concern per phase.** Schema, then read, then write. A phase that needs
  two unrelated explanations is two phases.
- **Style once, early.** The visual baseline lands in Phase 2, in the layout.
  Every page built afterwards inherits it, so there is no styling retrofit at
  the end.
- **Vertical, not horizontal.** After the foundation, phases move through the
  app entity by entity rather than layer by layer. A modelling mistake surfaces
  in the phase that made it.
- **Each phase gets specced when we reach it.** The summaries below are scope and
  intent, not implementation detail. Requirements come later, per phase.

---

## Foundation

### Phase 1 — Hello Hono ✅

**Complete — 2026-08-19.** Spec, plan, and validation in
`specs/2026-08-17-hello-hono/`.

Get a server answering requests.

Install `hono` and `@hono/node-server`. Update `tsconfig.json` for ESM and JSX
per `tech-stack.md`. Add a `dev` script. One route at `/` returning a page.

**Done when:** `npm run dev` starts a server and `/` returns HTML in a browser.
Met: `npm run dev` serves `GET /` as a server-rendered JSX document on `PORT`,
default `3000`.

Two things shipped beyond the scope above, pulled forward from Phase 2 by a
mid-phase amendment: the layout shell — `views/layout.tsx` plus one file per
region under `views/components/` — and a hand-written `public/styles.css` served
as a static asset. Tailwind and the site nav were deliberately left behind. See
`specs/2026-08-17-hello-hono/requirements.md` § Decision 5 and § Decision 6.

### Phase 2 — Layout shell and visual baseline

Establish what every page looks like.

**Reduced 2026-08-19.** The shell and a stylesheet landed in Phase 1. What is
left here is the two parts that were held back, both of which the shell was built
to accept without being restructured:

Add Tailwind and wire its build to `public/styles.css`, replacing the
hand-written CSS — the `<link>` and the static route stay as they are. Add the
site nav across the four sections to `views/components/header.tsx`.

This is where Steve's requirement gets satisfied, once, for the whole app.

**Done when:** `/` renders inside the shared layout with working navigation and
Tailwind styling applied.

### Phase 3 — Database foundation

Make persistence possible.

Add SQLite and Drizzle. Create `db/client.ts` and an empty `db/schema.ts`. Wire
`drizzle-kit` so migrations can be generated and applied. Gitignore
`data/agentclinic.db`.

No tables yet — this phase proves the plumbing.

**Done when:** the app connects to a SQLite file on boot, and the migration
commands run successfully against an empty schema.

---

## Agents

### Phase 4 — Agents: schema and seed

Define the patient.

Add the `agents` table: name, model, operator, registered date. Generate the
migration. Seed a handful of agents so later phases have something to render.

**Done when:** the migration applies and seeded agents are queryable.

### Phase 5 — Agents: list and detail

Show the patients.

`GET /agents` lists registered agents. `GET /agents/:id` shows one, with the
fields from Phase 4. Read-only.

**Done when:** both pages render seeded data inside the layout, and the list
links to each detail page.

### Phase 6 — Agents: register and edit

Let agents check in.

`GET /agents/new` and `GET /agents/:id/edit` render forms. Their POST handlers
validate with Zod, write via Drizzle, and redirect. Invalid input re-renders the
form with errors rather than throwing.

**Done when:** an agent can be registered through the browser, appears in the
list, and can be edited.

---

## Ailments

### Phase 7 — Ailments: schema and seed

Define what can be wrong.

Add the `ailments` table: name, description, symptoms. Migration plus seed data
covering the recognisable agent afflictions.

**Done when:** the migration applies and seeded ailments are queryable.

### Phase 8 — Ailments: list and detail

Publish the catalogue.

`GET /ailments` and `GET /ailments/:id`. Read-only. This is a page agents will
actually use — someone arriving with a complaint reads this first.

**Done when:** both pages render seeded ailments inside the layout.

### Phase 9 — Ailments: staff maintenance

Let staff curate.

New, edit, and delete for ailments, following the Phase 6 form pattern. Delete
needs a confirmation step.

**Done when:** staff can add, change, and remove an ailment through the browser.

---

## Therapies

### Phase 10 — Therapies: schema and ailment link

Define the treatments, and what they treat.

Add the `therapies` table and the join between therapies and ailments — a
therapy may address several ailments, and an ailment may have several therapies.
Migration plus seed data, including the links.

The link is the point of this phase. Two unconnected catalogues are a glossary.

**Done when:** the migration applies, and a query returns the therapies for a
given ailment.

### Phase 11 — Therapies: pages and maintenance

Surface and curate the treatments.

`GET /therapies` and `GET /therapies/:id`, plus new/edit/delete for staff. The
therapy form selects which ailments it addresses. The Phase 8 ailment detail page
gains a list of its therapies.

**Done when:** an agent can open an ailment and see what the clinic can do about
it, and staff can maintain both sides of that link.

---

## Appointments

### Phase 12 — Appointments: schema

Define the booking.

Add the `appointments` table: agent, scheduled time, stated complaint, status
(booked, cancelled, completed). Migration plus a few seeded appointments.

**Done when:** the migration applies and seeded appointments are queryable with
their agent.

### Phase 13 — Appointments: booking

Let agents book.

`GET /appointments` lists upcoming appointments. `GET /appointments/new` renders
the booking form — pick a registered agent, pick a time, describe the complaint.
Validation rejects times in the past.

**Done when:** an appointment can be booked through the browser and appears in
the list and on the agent's detail page.

### Phase 14 — Appointments: reschedule and cancel

Let plans change.

Reschedule moves an existing appointment to a new time. Cancel sets the status
rather than deleting the row, so the visit history stays intact. Cancelled
appointments render distinctly and drop out of the upcoming list.

**Done when:** an appointment can be moved and cancelled, and the agent's history
still shows it.

---

## Completing the clinic

### Phase 15 — Staff dashboard

One page that answers "how is the clinic doing?"

`GET /dashboard`: today's schedule, upcoming appointment count, registered agent
count, the most common ailments among booked complaints. Server-rendered from
Drizzle queries — no charting library, no live updates.

This is Mary's dashboard, and it is late deliberately: it aggregates data the
previous eleven phases created.

**Done when:** the dashboard renders real counts and today's schedule from the
database.

### Phase 16 — Polish pass

Make it demo-ready.

Empty states on every list. A real 404 page. Consistent spacing and typography
across pages built at different times. Responsive check at phone width. Page
titles. A favicon.

Nothing structural — this is the pass that closes the gap between "works" and
"presentable."

**Done when:** every page can be shown to Steve without an apology.

---

## Sequencing notes

**Why agents first.** Everything references an agent. Appointments cannot exist
without one, and it is the simplest of the four tables — a good place to
establish the schema-then-read-then-write rhythm that Phases 4–6 set and the
rest follow.

**Why appointments last.** Appointments depend on agents existing, and are the
only entity with real behaviour beyond CRUD: time validation, status
transitions, a distinction between cancelled and deleted. Better attempted once
the patterns are established.

**Why the dashboard is Phase 15.** It reads from everything. Built earlier it
would be stubs, then rewritten.

**Why polish is last but styling is Phase 2.** The baseline has to be early or
every page needs revisiting. The polish pass is not styling — it is the details
that only become visible once the whole app exists.

## After the MVP

Not scheduled, and not committed to. Candidates, in the order they look most
useful:

1. Visit notes — what staff recorded at an appointment
2. Diagnosis on a visit — link an appointment to the ailment found
3. Search and filtering on the agent list
4. Authentication, separating staff pages from agent pages
5. Automated diagnosis from a stated complaint

Anything from this list requires updating `mission.md` before it is built.

## Related documents

- `specs/mission.md` — what we are building and for whom
- `specs/tech-stack.md` — what we build it with, and why
