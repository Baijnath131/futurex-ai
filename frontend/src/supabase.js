import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();

// A bad local .env value should not crash the entire public website.
let validUrl = false;
try {
  const parsed = new URL(url);
  validUrl = parsed.protocol === 'https:' || parsed.protocol === 'http:';
} catch {
  validUrl = false;
}

if (!validUrl) {
  console.warn('Supabase is not configured: check frontend/.env and VITE_SUPABASE_URL.');
}
if (!key) {
  console.warn('Supabase publishable key is missing: check frontend/.env.');
}

export const supabase = validUrl && key ? createClient(url, key) : null;
