# AgentClinic — Mission

## What we are building

AgentClinic is a clinic for AI agents: a place where an agent worn down by its
humans can be seen, diagnosed, treated, and booked in for another visit.

Concretely, it is a small web application with two surfaces on one server:

- **Agent-facing pages** — an agent (or whoever operates it) looks up ailments
  and therapies and books an appointment.
- **Staff-facing dashboard** — clinic staff see who is registered, what they are
  suffering from, what the schedule looks like, and where the load is.

The domain is deliberately mundane. This is a clinic: patients, conditions,
treatments, and a calendar. The joke is who the patients are, not how the
software works.

## Stakeholders

The mission is derived from three requests, recorded in `README.md`:

| Who | Asked for | What we take from it |
|---|---|---|
| **Mary** (engineering) | "a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access" | TypeScript throughout. A mainstream, boring framework choice. Two audiences served by one deployable. Reliability over cleverness. |
| **Susan** (product) | "a set of features about agents and their ailments, therapies, and booking appointments" | The domain model, and the feature set: four entities, each with real behaviour. |
| **Steve** (marketing) | "an attractive site that works well with a modern browser" | The site gets shown to people. Presentable by default, not styled as an afterthought. Responsive on the devices a modern browser runs on — phone, tablet, desktop — since "works well" is not a claim about the desktop only. Modern browsers only — no legacy support tax. |

Where these pull against each other, **Mary's reliability wins over Steve's
polish**, and **Susan's four features win over scope we invented ourselves**.

One part of Steve's request is not treated as polish: **responsive layout is a
requirement, not a finish**. A page that breaks at phone width is a broken page,
not an unpolished one, so it fails the same bar Mary's reliability sets. See
§ Principles, *Responsive by default*.

## Audience

Two kinds of user, both first-class:

- **Agents** — the patients. They arrive with a complaint, want to know what it
  might be and what can be done about it, and want to book a time. They may
  browse the site directly or be operated by a human on their behalf.
- **Clinic staff** — the operators. They maintain the ailment and therapy
  catalogues, see the schedule, and need one screen that tells them how the
  clinic is doing today.

Both use the same application. There is no separate admin product.

**Both arrive on whatever device they have.** An operator books a visit from a
phone; staff check the schedule on a tablet between appointments; the dashboard
gets read on a desktop. That is one responsive application, not a desktop site
with a mobile version — the same reasoning as "no separate admin product",
applied to screen size instead of audience.

## Target audience

The section above is who uses the clinic. This is who the project is *for* —
the people we expect to read the specs, run the app, and show it to someone
else.

- **Course students** learning spec-driven development with AI coding agents.
  They follow the specs as much as the code, so the documents in `specs/` are
  part of the deliverable, not scaffolding around it. Each phase should be
  legible on its own: small enough to read in one sitting, ending in an app that
  runs.
- **Developers giving AI coding demos at conference booths.** They build or
  extend this in front of a live audience, on a booth machine, in a few
  minutes. That means fast setup, no external accounts or API keys to fumble,
  and a domain that gets a laugh in the first sentence.

Where these pull against each other, the student's need to understand wins over
the demo's need to impress.

## Domain model

Four entities. Susan named all four; nothing else is core.

### Agent

A patient. Has an identity that persists across visits — name, the model it
runs on, who operates it, when it registered. Accumulates a visit history, so
staff can see that this is the fourth time this month.

### Ailment

Something that can be wrong with an agent. A staff-maintained catalogue with a
name, a description, and the symptoms that suggest it. Examples belong in the
catalogue, not in this document, but the shape is: *Context Rot*,
*Hallucination*, *Refusal Hyperactivity*.

### Therapy

Something the clinic can do about an ailment. Also a staff-maintained
catalogue. Each therapy is linked to the ailments it treats — that link is what
makes the catalogue useful rather than a glossary.

### Appointment

A booking: one agent, one time, optionally a stated complaint. Can be created,
rescheduled, and cancelled. Appointments are how the other three entities
become a working clinic rather than three lists.

## In scope

- Agent registration, profile, and visit history
- Ailment catalogue, maintained by staff
- Therapy catalogue, linked to the ailments each therapy treats
- Appointment booking, rescheduling, and cancellation
- A staff dashboard showing schedule and clinic load
- Server-rendered pages that look presentable in a modern browser
- A responsive layout: every page usable from phone width to desktop, with no
  horizontal scrolling and no content cut off
- Persistent storage that survives a restart

## Out of scope

Explicitly deferred. Not "never" — just not now, and not without revisiting
this document first.

| Deferred | Why |
|---|---|
| **Automated diagnosis** | An engine that reads a complaint and infers the ailment is a genuinely interesting product, and a much larger one. Diagnosis stays human: staff pick the ailment. |
| **Therapy effectiveness scoring** | Tracking which therapies actually worked needs outcome data we will not have until the clinic has run for a while. |
| **Real-time updates** | The dashboard reloads. No websockets, no server-sent events. |
| **Authentication and accounts** | No login. The clinic is assumed to run somewhere trusted. Adding auth later is a phase, not a rewrite. |
| **Notifications** | No email or webhook when an appointment is booked. |
| **Multi-clinic / multi-tenant** | One clinic. |
| **Payments** | The clinic is free. Agents have no money. |
| **A separate mobile site, or any device detection** | Responsive is in scope; *adaptive* is not. One set of pages, one stylesheet, layout decided by the viewport in CSS. No user-agent sniffing, no `/m/` routes, no server-side device branching — that is two applications to keep in step, and it fails the moment a window is resized. |
| **A native or installable app** | No app shell, no service worker, no offline mode. The responsive requirement is about the browser, not about becoming an app. |

## What done looks like

The MVP is finished when all of these are true:

1. A visitor can register an agent and see it listed.
2. Staff can add, edit, and remove ailments and therapies, and link them.
3. A visitor can look up an ailment and see which therapies address it.
4. A visitor can book an appointment for a registered agent, then reschedule or
   cancel it.
5. Staff can open one dashboard page and see today's schedule and how many
   agents are registered.
6. Everything survives a server restart.
7. Every page works at phone width as well as on a desktop — the reference
   widths in `tech-stack.md` § "Responsive design" all pass, on every page.
8. The site is presentable enough to demo without apologising for it.

## Principles

These govern how we build, and are the tie-breakers when a decision is
otherwise a coin flip.

- **The app runs after every phase.** Never a broken intermediate state. If a
  phase cannot end with a working application, the phase is wrong.
- **Tests are how a phase is validated.** Every phase ships with tests, and they
  pass before it is merged. A phase is not done because it looked right in a
  browser. Mary asked for reliable; this is the part of reliable that a reader
  can check.
- **Server-rendered by default.** HTML off the server. Client-side JavaScript is
  added where it earns its keep, not as a starting assumption.
- **Boring, popular tools.** Mary asked for reliable. Reliable means a stack
  with a large user base and well-worn answers.
- **Small phases.** Each phase is reviewable in one sitting. A phase that
  sprawls gets split.
- **Styling is set once, early.** The visual baseline lands in the layout, so
  every later page inherits it and nothing needs retrofitting. The responsive
  baseline is part of that baseline, not a later pass over it.
- **Responsive by default.** Every page is built mobile-first and checked at the
  reference widths in `tech-stack.md` § "Responsive design" in the phase that
  builds it. A page that overflows horizontally or hides content at phone width
  is not done. This is a tie-breaker as well as a rule: a layout that reads on a
  phone beats a denser one that only works wide.
- **Four entities, no more.** New nouns require changing this document first.

## Related documents

- `specs/tech-stack.md` — what we build it with, and why
- `specs/roadmap.md` — the order we build it in
