import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendDir, '.env') });
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';

const app = express();
const port = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({
  origin: (process.env.CORS_ORIGIN || 'http://localhost:5174,http://localhost:5173').split(',').map(x => x.trim())
}));
app.use(express.json({ limit: '25kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 80 }));

const db = process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
  : null;

app.get('/api/health', (_req, res) => res.json({ ok: true, databaseConfigured: Boolean(db) }));

app.post('/api/inquiries', async (req, res) => {
  if (!db) return res.status(503).json({ error: 'Database is not configured.' });

  const { name, email, service, message } = req.body || {};
  if (
    typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string' ||
    !name.trim() || !message.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) return res.status(400).json({ error: 'Enter a name, valid email and message.' });

  if (name.length > 120 || email.length > 254 || message.length > 5000) {
    return res.status(400).json({ error: 'Input is too long.' });
  }

  const { error } = await db.from('inquiries').insert({
    name: name.trim(),
    email: email.trim(),
    service: String(service || 'General enquiry').slice(0, 120),
    message: message.trim(),
    status: 'new'
  });

  if (error) {
    console.error(error.message);
    return res.status(500).json({ error: 'Could not save enquiry.' });
  }
  return res.status(201).json({ ok: true });
});

const server = app.listen(port, () => console.log(`FutureX AI API running on port ${port}`));
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Stop the existing FutureX AI backend before starting another copy.`);
  } else {
    console.error('Backend startup failed:', error.message);
  }
  process.exit(1);
});
