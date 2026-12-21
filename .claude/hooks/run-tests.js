// PostToolUse hook: run the test suite after Claude edits the API's JS files.
// Exit 2 sends stderr back to Claude; exit 0 stays silent.
// Don't rename this to test-*.js, or `node --test` may run it as a test.
const { spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const { tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
const file = path.relative(root, path.resolve(root, input?.file_path ?? ''));

const watched = /^(server\.js|(routes|db|tests)[\\/].*\.js)$/;
if (!watched.test(file)) process.exit(0);

const result = spawnSync('npm test', { cwd: root, encoding: 'utf8', shell: true });
if (result.status !== 0) {
  console.error(`Tests fail after the edit to ${file}:\n${result.stdout}${result.stderr}`);
  process.exitCode = 2;
}
