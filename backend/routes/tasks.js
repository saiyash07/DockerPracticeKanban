const express = require('express');
const router  = express.Router();
const pool    = require('../db');

// ─── GET /api/tasks ──────────────────────────────────────────────────────────
// Returns all tasks ordered by creation date
router.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM tasks ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('[GET /tasks]', err.message);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// ─── GET /api/tasks/:id ──────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query(
      'SELECT * FROM tasks WHERE id = $1',
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('[GET /tasks/:id]', err.message);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// ─── POST /api/tasks ─────────────────────────────────────────────────────────
// Body: { title, description?, status?, priority? }
router.post('/', async (req, res) => {
  const { title, description = '', status = 'TODO', priority = 'MEDIUM' } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Task title is required' });
  }

  const validStatuses  = ['TODO', 'IN_PROGRESS', 'DONE'];
  const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${validStatuses.join(', ')}` });
  }
  if (!validPriorities.includes(priority)) {
    return res.status(400).json({ error: `priority must be one of: ${validPriorities.join(', ')}` });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO tasks (title, description, status, priority)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title.trim(), description, status, priority]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('[POST /tasks]', err.message);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// ─── PUT /api/tasks/:id ──────────────────────────────────────────────────────
// Body: { title?, description?, status?, priority? }
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, status, priority } = req.body;

  const validStatuses  = ['TODO', 'IN_PROGRESS', 'DONE'];
  const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];

  if (status  && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${validStatuses.join(', ')}` });
  }
  if (priority && !validPriorities.includes(priority)) {
    return res.status(400).json({ error: `priority must be one of: ${validPriorities.join(', ')}` });
  }

  try {
    // Fetch existing record first so we only update provided fields
    const existing = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Task not found' });

    const current = existing.rows[0];
    const updated = {
      title:       title       !== undefined ? title.trim() : current.title,
      description: description !== undefined ? description  : current.description,
      status:      status      !== undefined ? status       : current.status,
      priority:    priority    !== undefined ? priority     : current.priority,
    };

    const { rows } = await pool.query(
      `UPDATE tasks
          SET title = $1, description = $2, status = $3, priority = $4
        WHERE id = $5
        RETURNING *`,
      [updated.title, updated.description, updated.status, updated.priority, id]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error('[PUT /tasks/:id]', err.message);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// ─── DELETE /api/tasks/:id ───────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted successfully', id: parseInt(id) });
  } catch (err) {
    console.error('[DELETE /tasks/:id]', err.message);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;
