---
name: changelog
description: Update CHANGELOG.md in the project root with a dated entry for work that is about to be merged, and bootstrap the file from git history if it does not exist yet. Invoke manually before merging a phase or a branch. Triggers - "update the changelog", "changelog", "we're about to merge", "record this phase".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(git log:*), Bash(git status:*), Bash(git diff:*), Bash(git branch:*), Bash(git rev-parse:*), Bash(date:*)
---

# Changelog

Maintain `CHANGELOG.md` in the project root: one heading per date, bullets under
it saying what changed on that date.

This is invoked by hand, before merging. It is not automatic and it does not
commit anything — it writes the file and reports, so the changelog entry goes into
the merge alongside the work it describes.

## The file

`CHANGELOG.md`, project root. Newest date first, so the top of the file is the
most recent thing that happened.

```markdown
# Changelog

Dated record of what changed in AgentClinic. Newest first.

## 2026-08-19

- **Phase 1 — Hello Hono:** the layout shell landed — `views/layout.tsx` owns the
  document and composes one component per region under `views/components/`.
  Pulled forward from Phase 2 by a spec amendment, without Tailwind or the nav.
- Added `public/styles.css`, hand-written and served by exact path, so the page
  is styled without a build step.

## 2026-08-17

- **Phase 1 — Hello Hono:** `npm run dev` starts a Hono server and `GET /`
  returns a server-rendered JSX document.
```

Dates only — no version numbers and no `[Unreleased]` section. This project ships
continuously in phases rather than in releases. If versions are ever wanted, they
are a heading level, not a rewrite.

## 1. Get the date — do not type it from memory

A wrong date in a dated file is the one error this skill can make that nobody
notices. Always run:

```
date +%F
```

For work that is already committed, use the **commit's** date, not today's:

```
git log -1 --date=short --format=%ad <ref>
```

And when the change documents its own date — this project dates its spec
amendments, e.g. *"Amended 2026-08-20"* in `specs/**/requirements.md` — that
stated date wins over today's. Work written on the 19th and merged on the 20th
belongs under the 19th if the specs say so.

## 2. Read what is already there

```
git rev-parse --show-toplevel
```

Read `CHANGELOG.md` if it exists. Collect the set of dates that already have
headings — that set is what makes this skill safe to run twice in one day.

If the file does not exist, go to § 3. Otherwise § 4.

## 3. Bootstrap — only when there is no CHANGELOG.md

Build the whole file from history.

```
git log --reverse --date=short --pretty=format:'%ad %h %s'
git log --reverse --date=short --pretty=format:'=== %ad %h %s%n%b'
```

Read the bodies, not just the subjects. In this repo the commit body carries the
reasoning and is usually where the changelog bullet actually comes from.

Group commits by date, one `## YYYY-MM-DD` heading each, newest first. Then run
§ 4 as well, because uncommitted work is not in `git log` and this is a pre-merge
skill.

## 4. Find what is not yet recorded

Two sources. Check both — a pre-merge run exists precisely because the work is
not committed yet.

**Committed but unrecorded.** Compare every date in the history against the
headings you collected in § 2:

```
git log --date=short --pretty=format:'%ad' | sort -u
```

Any date with no heading needs one. Comparing sets rather than doing `--since`
arithmetic means a date that got skipped earlier gets picked up now instead of
staying missing forever.

**On a branch**, the merge scope is the branch's own commits. Find the default
branch, then:

```
git log <default-branch>..HEAD --date=short --pretty=format:'=== %ad %h %s%n%b'
```

**Not committed at all** — the working tree:

```
git status --short
git diff --stat
git diff --cached --stat
```

Then read the actual changes for anything substantive. A `--stat` line tells you
a file moved, not what changed in it.

## 5. Write the bullets

A bullet is for someone reading the project later, not for someone reading the
diff. Rules, in priority order:

- **One bullet per change, not per commit.** Several commits that are one change
  get one bullet. One commit that did three things gets three.
- **Say what the project can now do, or what is now true of it.** Past tense.
  `Added a mobile-first stylesheet` beats `Update styles.css`.
- **Lead with the phase when the change belongs to one**, bolded, matching the
  roadmap's name for it: `**Phase 1 — Hello Hono:** …`. That is the unit this
  project is organised in, so it is the unit a reader is looking for.
- **Spec changes get bullets too.** `mission.md` § "Target audience" makes the
  documents in `specs/` part of the deliverable, so an amendment to a spec is a
  change to the product, not bookkeeping. Say what the decision was, not that a
  file was edited.
- **Include the why when the what is not self-explanatory**, in the same bullet,
  after an em dash. One clause, not a paragraph — the commit body and the specs
  are where the long version lives.
- **No commit hashes.** The changelog is for reading; `git log` is for
  traceability. (If you later want them, this is the line to change.)
- **Skip** formatting-only commits, typo fixes, merge commits, and WIP commits a
  later commit superseded. A reverted change and its revert cancel out and get no
  bullet at all.

If a date's bullets would exceed roughly eight, the date is doing too much work —
group them under bold sub-labels rather than letting the list sprawl.

## 6. Update the file

- **New date** → new `## YYYY-MM-DD` heading, inserted in date order, newest
  first.
- **Date already has a heading** → append to it. Read the existing bullets first
  and do not restate one that is already there in different words. This is the
  common case when the skill runs twice in a day.
- Never rewrite or reword an existing entry for a past date. Correct one only if
  it is factually wrong, and say so in the report.

## 7. Report, do not commit

Say which dates were added or extended, and how many bullets each got. Leave the
file in the working tree — the person invoking this is about to merge and will
include it in that commit themselves.

Do not run `git add`, `git commit`, or `git merge`. If the changelog turned up
something that looks unmerged or unfinished, say that too; it is worth knowing
before the merge rather than after.

## What this skill does not do

- Does not invent a date. § 1 or nothing.
- Does not read `git log` alone and call it done — uncommitted work is the normal
  case here.
- Does not mirror commit subjects into bullets. If the changelog reads like
  `git log --oneline`, it is not earning its place in the repo.
- Does not touch `specs/`, `README.md`, or any file other than `CHANGELOG.md`.
