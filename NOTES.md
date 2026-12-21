# Notes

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

The run added only `tests/health.test.js`, and all 16 tests pass. To check the lock, I ran the same setup again and asked for `tests/not-allowed.test.js`: the write was denied and no file was created.

One limit: `npm test` runs the code Claude just wrote, so this restricts Claude's tools but is not a full sandbox.
