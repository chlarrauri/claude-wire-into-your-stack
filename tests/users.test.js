const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());

test('GET /users returns the seeded list', async () => {
  const res = await request(app).get('/users');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.equal(res.body.length, 2);
});

test('GET /users/:id returns 404 for a missing user', async () => {
  const res = await request(app).get('/users/999');
  assert.equal(res.status, 404);
});

test('POST /users creates a user', async () => {
  const res = await request(app)
    .post('/users')
    .send({ name: 'Grace Hopper', email: 'grace@example.com' });
  assert.equal(res.status, 201);
  assert.equal(res.body.name, 'Grace Hopper');
  assert.ok(res.body.id);
});

test('PUT /users/:id updates an existing user', async () => {
  const res = await request(app).put('/users/1').send({ name: 'Ada L.' });
  assert.equal(res.status, 200);
  assert.equal(res.body.name, 'Ada L.');
});

test('PUT /users/:id returns 400 when a field is null', async () => {
  const res = await request(app).put('/users/1').send({ name: null });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'name and email cannot be null' });
  const after = await request(app).get('/users/1');
  assert.equal(after.body.name, 'Ada Lovelace');
});

test('PUT /users/:id returns 404 for a missing user', async () => {
  const res = await request(app).put('/users/999').send({ name: 'Nobody' });
  assert.equal(res.status, 404);
});

test('DELETE /users/:id deletes an existing user', async () => {
  const res = await request(app).delete('/users/1');
  assert.equal(res.status, 204);
  assert.equal(res.text, '');
  const after = await request(app).get('/users/1');
  assert.equal(after.status, 404);
});

test('DELETE /users/:id returns 400 for an invalid id', async () => {
  const res = await request(app).delete('/users/abc');
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'id must be a positive integer' });
});

test('DELETE /users/:id returns 404 for a missing user', async () => {
  const res = await request(app).delete('/users/999');
  assert.equal(res.status, 404);
  assert.deepEqual(res.body, { error: 'User not found' });
});

test('GET /users/:id returns the user', async () => {
  const res = await request(app).get('/users/1');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { id: 1, name: 'Ada Lovelace', email: 'ada@example.com' });
});

test('GET and PUT /users/:id return 400 for an invalid id', async () => {
  for (const id of ['abc', '0', '-1', '1.5']) {
    const get = await request(app).get(`/users/${id}`);
    const put = await request(app).put(`/users/${id}`).send({ name: 'Ada L.' });
    for (const res of [get, put]) {
      assert.equal(res.status, 400);
      assert.deepEqual(res.body, { error: 'id must be a positive integer' });
    }
  }
});

test('POST /users returns 400 when a field is missing', async () => {
  for (const body of [{}, { name: 'Grace Hopper' }, { email: 'grace@example.com' }]) {
    const res = await request(app).post('/users').send(body);
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { error: 'name and email are required' });
  }
});

test('PUT /users/:id returns 400 when neither field is given', async () => {
  const res = await request(app).put('/users/1').send({});
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'name or email is required' });
});

test('POST and PUT /users reject invalid fields without saving them', async () => {
  const notStrings = 'name and email must be non-empty strings';
  const badEmail = 'email must be a valid email address';
  const cases = [
    [{ name: 123, email: 'grace@example.com' }, notStrings],
    [{ name: '  ', email: 'grace@example.com' }, notStrings],
    [{ name: 'Grace Hopper', email: { a: 1 } }, notStrings],
    [{ name: 'Grace Hopper', email: 'nope' }, badEmail],
  ];
  const before = (await request(app).get('/users')).body;
  for (const [body, error] of cases) {
    const post = await request(app).post('/users').send(body);
    const put = await request(app).put('/users/1').send(body);
    for (const res of [post, put]) {
      assert.equal(res.status, 400);
      assert.deepEqual(res.body, { error });
    }
  }
  const empty = await request(app).put('/users/1').send({ name: '' });
  assert.equal(empty.status, 400);
  assert.deepEqual(empty.body, { error: notStrings });
  assert.deepEqual((await request(app).get('/users')).body, before);
});

test('malformed JSON returns a JSON 400', async () => {
  const res = await request(app).post('/users').type('json').send('{bad');
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'request body is not valid JSON' });
});
