import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import tasksRouter from '../routes/tasks.js';
import { checkDatabaseHealth } from '../config/db.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/health', async (_req, res) => {
  try {
    const dbOk = await checkDatabaseHealth();
    if (!dbOk) {
      return res.status(503).json({ status: 'error', database: 'disconnected' });
    }
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Health check failed:', err.message);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/tasks', tasksRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

export default app;
