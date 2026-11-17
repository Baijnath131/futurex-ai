import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';

const app = express();
const port = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({
  origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map(x => x.trim())
}));
app.use(express.json({ limit: '25kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 80 }));

const db = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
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

app.listen(port, () => console.log(`FutureX AI API running on port ${port}`));
