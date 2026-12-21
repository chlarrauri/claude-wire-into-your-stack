# Notes

## Which server did you connect, why is it useful here, and what did your permission rule allow?

I connected `docs`, the filesystem MCP server (`@modelcontextprotocol/server-filesystem`), in `.mcp.json`. It needs no credentials, and it lets Claude read `docs/api.md` to check that the documentation still matches the routes. I used it to compare `routes/users.js` with `docs/api.md`.

The rule in `.claude/settings.json` pre-approves only two read-only tools: `mcp__docs__read_text_file` and `mcp__docs__list_directory`. The server's other tools, including those that write, edit or move files, are not pre-approved. The rule matters because the folder setting is not a hard limit: `.mcp.json` points the server at `./docs`, but in Claude Code it reported the whole project as its allowed directory.

## What repeated way of working did your skill capture, and how did you word the description so it fires?

The `add-endpoint` skill captures how a route is added here: the data helper in `db/store.js`, the router, mounting it in `server.js`, `400`/`404` checks with `{ "error": "message" }` bodies, tests, and the `docs/api.md` entry.

The description names the action and gives requests as someone would type them, such as "add DELETE /users/:id" or "create a /posts resource". It also says when not to use it: reviewing, documenting or refactoring existing routes. To test it, I asked "Add a DELETE /users/:id endpoint" without naming the skill, and it triggered.

## What command did you add, and what makes it worth a shortcut?

`/review-route <resource>` reviews one route file against the conventions in `CLAUDE.md`, its section in `docs/api.md` and its tests, then reports a table and a ranked list of findings. The resource name is passed in through `$ARGUMENTS`, for example `/review-route users`.

It is worth a shortcut because the same long checklist applies to every route, and saving it means each review checks the same things in the same format. The prompt tells Claude not to edit any file. Running it on `users` found real problems, such as `PUT` accepting empty strings.

## What hook did you set: does it react or prevent, and on which event?

The hook reacts. It runs on `PostToolUse` with the matcher `Edit|Write`, because tests can only check an edit once it is saved. It does not block or undo the edit.

The command runs `.claude/hooks/run-tests.js`. If the edited file is `server.js` or a `.js` file in `routes/`, `db/` or `tests/`, it runs `npm test`. When tests fail, it exits with code 2, which sends the output back to Claude to fix; when they pass, it stays silent. To see it fire, I changed a `404` to a `500` in `routes/users.js`: the hook reported the failing tests, and it went quiet once I restored the `404`. It does not see changes made through shell commands.

## What did you run headless, and what did you lock down?

`GET /health` was the only route without a test, so I had Claude write one with nobody watching:

```bash
claude -p "Write tests/health.test.js for GET /health. Follow the style of tests/users.test.js (node:test, node:assert, supertest). Check that it returns 200, that status is 'ok' and that uptime is a non-negative number. Create only that file, then run npm test and report the result." \
  --allowedTools "Read" "Edit(tests/health.test.js)" "Bash(npm test)" \
  --permission-mode dontAsk \
  --setting-sources project \
  --strict-mcp-config \
  --output-format json
```

I allowed three things:

- `Read`, to see the route and the existing test style.
- `Edit(tests/health.test.js)`, to write that one file. `Edit` rules also cover the Write tool.
- `Bash(npm test)`, to check the work with that exact command.

`dontAsk` refuses anything that would normally prompt. The run also skips my personal settings and all MCP servers, so nothing outside this project widens the list.

The run added only `tests/health.test.js`, and the full test suite passed. That file is not in this PR, which covers only the Claude Code setup. To check the lock, I ran the same setup again and asked for `tests/not-allowed.test.js`: the write was denied and no file was created.

One limit: `npm test` runs the code Claude just wrote, so this restricts Claude's tools but is not a full sandbox.
