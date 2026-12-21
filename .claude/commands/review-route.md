---
description: Review routes/<resource>.js against the project conventions, docs/api.md and its tests
argument-hint: <resource>
allowed-tools: Read, Grep, Glob
---

Resource argument: "$ARGUMENTS"

## 0. Check the argument first
If there is nothing, or only spaces, between the quotes on the "Resource argument" line above, no resource was given. Ask which resource to review (for example `users`) and stop: do not read any file, do not guess a resource, and ignore every step below.

Otherwise, review the `$ARGUMENTS` resource of this Express API. This is a read-only review: do not edit any file.

## 1. Read
- `CLAUDE.md` (the conventions are listed there)
- `server.js`
- `routes/$ARGUMENTS.js`
- `db/store.js`
- `tests/$ARGUMENTS.test.js`
- `docs/api.md`

If `routes/$ARGUMENTS.js` does not exist, say so, list the files in `routes/`, and stop.

## 2. Conventions: check every handler
- The router is mounted in `server.js` under `/$ARGUMENTS`.
- The route holds no state. All data access goes through `db/store.js`.
- Bad or missing input returns `400`. A missing record returns `404`.
- Every error body has the shape `{ error: '...' }`.
- Ids are converted with `Number(req.params.id)`.
- Each handler has a one-line `// METHOD /path — ...` comment above it.
- Look for validation gaps: input that should be rejected but is accepted, such as `null`, empty strings or ids that aren't numbers.

## 3. Docs sync
- Every route has a `### METHOD /path` section in `docs/api.md`.
- For each section, check that the status codes, body fields and exact error messages match the code.
- Flag any `docs/api.md` section under this resource that has no matching route.

## 4. Tests
- For each route, check that every status code it can return has a test in `tests/$ARGUMENTS.test.js`.

## 5. Report
Start with this table, one row per route, marking each cell ✅ or ❌:

| Route | Conventions | Docs | Tests |
|---|---|---|---|

Then give a numbered list of findings ordered by severity, starting with bugs, then docs mismatches, then missing tests. Cite each one as `file:line` and say in one sentence what is wrong. If nothing is wrong, say so in one line. End with "No files were changed."
