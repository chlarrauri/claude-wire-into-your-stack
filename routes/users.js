const express = require('express');
const store = require('../db/store');

const router = express.Router();

const isValidId = (id) => Number.isInteger(id) && id >= 1;

// Return an error message if a given name or email is invalid, or null if both
// are fine. Fields left undefined are skipped, so PUT can update just one.
function validateFields({ name, email }) {
  const given = [name, email].filter((value) => value !== undefined);
  if (given.some((value) => typeof value !== 'string' || !value.trim())) {
    return 'name and email must be non-empty strings';
  }
  if (email !== undefined && !/^[^\s@]+@[^\s@]+$/.test(email)) {
    return 'email must be a valid email address';
  }
  return null;
}

// GET /users — list all users.
router.get('/', (req, res) => {
  res.json(store.listUsers());
});

// GET /users/:id — fetch one user; 400 on a bad id, 404 if it doesn't exist.
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  const user = store.getUser(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json(user);
});

// POST /users — create a user. Requires name and email.
router.post('/', (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }
  const invalid = validateFields({ name, email });
  if (invalid) {
    return res.status(400).json({ error: invalid });
  }
  const user = store.createUser({ name, email });
  return res.status(201).json(user);
});

// PUT /users/:id — update an existing user (added in Project 2).
router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  const { name, email } = req.body;
  if (name === undefined && email === undefined) {
    return res.status(400).json({ error: 'name or email is required' });
  }
  if (name === null || email === null) {
    return res.status(400).json({ error: 'name and email cannot be null' });
  }
  const invalid = validateFields({ name, email });
  if (invalid) {
    return res.status(400).json({ error: invalid });
  }
  const user = store.updateUser(id, { name, email });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json(user);
});

// DELETE /users/:id — delete a user; 400 on a bad id, 404 if it doesn't exist.
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  const user = store.deleteUser(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.status(204).end();
});

module.exports = router;
