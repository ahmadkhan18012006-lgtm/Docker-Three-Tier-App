import { Router } from 'express';
import { query } from '../config/db.js';

const router = Router();
const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);

function parseTaskId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function validateTaskPayload(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('Title is required and must be a non-empty string.');
    } else if (body.title.trim().length > 150) {
      errors.push('Title must be 150 characters or fewer.');
    } else {
      data.title = body.title.trim();
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push('Description must be a string.');
    } else if (body.description.length > 2000) {
      errors.push('Description must be 2000 characters or fewer.');
    } else {
      data.description = body.description.trim();
    }
  } else if (!partial) {
    data.description = '';
  }

  if (body.priority !== undefined) {
    if (typeof body.priority !== 'string' || !VALID_PRIORITIES.has(body.priority)) {
      errors.push('Priority must be one of: low, medium, high.');
    } else {
      data.priority = body.priority;
    }
  } else if (!partial) {
    data.priority = 'medium';
  }

  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') {
      errors.push('Completed must be a boolean.');
    } else {
      data.completed = body.completed;
    }
  } else if (!partial) {
    data.completed = false;
  }

  return { errors, data };
}

// GET /api/tasks - List all tasks
router.get('/', async (_req, res, next) => {
  try {
    const result = await query(
      'SELECT id, title, description, completed, priority, created_at, updated_at FROM tasks ORDER BY created_at DESC, id DESC'
    );
    res.json({ tasks: result.rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/:id - Get a single task
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseTaskId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    const result = await query(
      'SELECT id, title, description, completed, priority, created_at, updated_at FROM tasks WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json({ task: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks - Create a new task
router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = validateTaskPayload(req.body ?? {}, { partial: false });
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const result = await query(
      `INSERT INTO tasks (title, description, completed, priority)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, description, completed, priority, created_at, updated_at`,
      [data.title, data.description, data.completed, data.priority]
    );

    res.status(201).json({ task: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/tasks/:id - Update an existing task
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseTaskId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    const { errors, data } = validateTaskPayload(req.body ?? {}, { partial: true });
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const fields = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(data)) {
      fields.push(`${key} = $${paramIndex++}`);
      values.push(value);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update.' });
    }

    values.push(id);

    const result = await query(
      `UPDATE tasks
       SET ${fields.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, title, description, completed, priority, created_at, updated_at`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json({ task: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseTaskId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    const result = await query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json({ message: 'Task deleted.', id: result.rows[0].id });
  } catch (err) {
    next(err);
  }
});

export default router;
