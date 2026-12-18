---
name: add-endpoint
description: 'Add a new HTTP endpoint or resource to this Express API (Course API) — e.g. "add DELETE /users/:id", "create a /posts resource", "add a PATCH route". Covers the data helper in db/store.js, the router in routes/, mounting in server.js, 400/404 validation with { "error": "..." } bodies, node:test + supertest tests, and the docs/api.md entry. Use only when creating or extending routes, not for reviewing, documenting or refactoring existing ones.'
---

# Add an endpoint to the Course API

Follow these steps in order. Model new code on `routes/users.js`, `db/store.js` and `tests/users.test.js`.

## 1. Store first
- Add the data helper(s) to `db/store.js` and export them in `module.exports`.
- Follow the existing helpers: a lookup or change on a missing id returns `undefined` (see `getUser`, `updateUser`). The route turns that into a `404`.
- Routes never hold state. All reads and writes go through the store.
- For a new resource, add its seed data to `seed()` so that `reset()` restores it.

## 2. Router
- Existing resource: add the handler to `routes/<resource>.js`.
- New resource: create `routes/<resource>.js` that exports an `express.Router()`.
- Put a one-line comment above each handler: `// METHOD /path — what it does.`

## 3. Mount (new resource only)
- In `server.js`, `require` the router and add `app.use('/<resource>', <resource>Router);` next to the existing mounts.

## 4. Validation and errors
- Convert ids with `Number(req.params.id)`.
- Bad or missing input returns `400`. A missing record returns `404`.
- Every error body uses the shape `{ error: 'message' }`. Return early with `return res.status(...).json({ error: ... })`.
- Success codes: `200` with the record, `201` with the created record, `204` with no body for a delete.

## 5. Tests
- Put tests in `tests/<resource>.test.js` and use `node:test`, `node:assert` and `supertest` against `require('../server')`.
- Add `test.beforeEach(() => store.reset());` so that each test starts from the seed data.
- Write one test for each status code the endpoint can return: success, `400` and `404`.

## 6. Docs
- Add a `### METHOD /path` section to `docs/api.md` in the existing style. The section names the body fields, the success response and each error status.

## 7. Verify
- Run `npm test` and `npm run lint`. Both must pass before you report the endpoint as done.
