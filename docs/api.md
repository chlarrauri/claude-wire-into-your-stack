# API reference

Base URL: `http://localhost:3000`

All request and response bodies are JSON. Errors come back as `{ "error": "message" }`. A body that is not valid JSON returns `400` with `{ "error": "request body is not valid JSON" }`.

## Health

### GET /health
Returns the service status.

Response `200`:
```json
{ "status": "ok", "uptime": 12.34 }
```

## Users

A user looks like:
```json
{ "id": 1, "name": "Ada Lovelace", "email": "ada@example.com" }
```

### GET /users
Returns an array of all users.

### GET /users/:id
Returns a single user, `400` if the id is not a positive integer, or `404` if no user has that id.

Errors:
- `400` — `{ "error": "id must be a positive integer" }`
- `404` — `{ "error": "User not found" }`

### POST /users
Creates a user. Body requires `name` and `email`; returns `201` with the created user, or `400` if either field is missing or invalid. Both must be non-empty strings, and `email` must look like an email address.

Errors:
- `400` — `{ "error": "name and email are required" }`
- `400` — `{ "error": "name and email must be non-empty strings" }`
- `400` — `{ "error": "email must be a valid email address" }`

### PUT /users/:id
Updates an existing user. Body may include `name`, `email`, or both; a field that is given must be a non-empty string, and `email` must look like an email address. Returns the updated user, `400` if the id is not a positive integer, neither field is given or a field is invalid, or `404` if the user does not exist.

Errors:
- `400` — `{ "error": "id must be a positive integer" }`
- `400` — `{ "error": "name or email is required" }`
- `400` — `{ "error": "name and email cannot be null" }`
- `400` — `{ "error": "name and email must be non-empty strings" }`
- `400` — `{ "error": "email must be a valid email address" }`
- `404` — `{ "error": "User not found" }`

### DELETE /users/:id
Deletes a user. No body. Returns `204` with no content, `400` if the id is not a positive integer, or `404` if the user does not exist.

Errors:
- `400` — `{ "error": "id must be a positive integer" }`
- `404` — `{ "error": "User not found" }`
