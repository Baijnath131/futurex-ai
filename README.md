# FutureX AI — Full-Stack Starter

**FutureX AI** is an early-stage AI and digital services agency founded by **Baijnath Gupta**.

This repository contains a starter business website and admin dashboard built with React, Vite, Node.js, Express, Supabase Auth and PostgreSQL.

## Project structure

- `frontend/` — React website, contact form, admin login and dashboard.
- `backend/` — Express API for health checks and saving enquiries.
- `supabase/schema.sql` — PostgreSQL tables, trigger functions and Row Level Security policies.
- `.env.example` files — safe templates for local configuration.

## Run locally

Requirements: Node.js 20+ and an account/project on Supabase.

1. Create a Supabase project you control.
2. Open the Supabase SQL Editor and run the complete `supabase/schema.sql` file.
3. Copy `frontend/.env.example` to `frontend/.env` and fill in your Supabase project URL and publishable key (`sb_publishable_...`).
4. Copy `backend/.env.example` to `backend/.env` and fill in the Supabase project URL and secret key (`sb_secret_...`).
5. Keep the secret key only in the backend environment. Never put it in the frontend or commit any real `.env` file.
6. In one terminal run: `cd backend && npm install && npm run dev`
7. In another terminal run: `cd frontend && npm install && npm run dev`
8. Visit `http://localhost:5173`. The API health endpoint is `http://localhost:4000/api/health`.

## Create the owner/admin account

Create your own user in Supabase Dashboard → Authentication → Users. Then, in the SQL Editor, promote only your own account:

```sql
update public.profiles
set role = 'admin'
where email = 'YOUR_OWN_EMAIL';
```

## Current scope and limitations

- Public services, indicative pricing and contact form.
- Enquiries are saved through the Express API when Supabase is configured.
- Supabase email/password sign-in and read-only admin views for enquiries, clients, projects, services, payments and SEO reports.
- Payment rows are manual records; no payment gateway is connected.
- Admin create/edit/delete workflows are not yet implemented.
- This is starter code, not a deployed or production-hardened service.

Before launch, replace the placeholder business email, verify service descriptions and pricing, configure Auth redirect URLs, production CORS and HTTPS, add privacy/terms pages, backups, monitoring and spam protection, and review applicable Indian business, tax and privacy requirements.

**Security:** Real secrets, passwords, API keys and Supabase service-role keys must never be committed to GitHub or shared in chat. The `.gitignore` excludes local environment files.
