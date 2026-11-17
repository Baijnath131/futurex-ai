# FutureX AI — Full-Stack Starter

**FutureX AI** is an early-stage AI and digital services agency founded by **Baijnath Gupta**.

This repository contains a starter business website and admin dashboard built with React, Vite, Node.js, Express, Supabase Auth and PostgreSQL.

## Project structure

- `frontend/` — React website, contact form, admin login and dashboard.
- `backend/` — Express API for health checks and saving enquiries.
- `supabase/schema.sql` — PostgreSQL tables, trigger functions and Row Level Security policies.
- `.env.example` files — safe templates for local configuration.

## Run locally

Requirements: Node.js 22 LTS and a Supabase project.

1. In Supabase SQL Editor, run the complete `supabase/schema.sql` file once.
2. Create `frontend/.env` from `frontend/.env.example` and fill in your project URL and publishable key.
3. Create `backend/.env` from `backend/.env.example` and fill in your project URL and secret key.
4. Keep the backend secret key only in `backend/.env`. Never put it in the frontend or commit any real `.env` file.
5. Open a terminal in the **top-level project folder** (the folder containing this root `package.json`).
6. Run `npm run setup` once to install dependencies for the root, backend and frontend.
7. Run `npm run dev` to start both backend and frontend together.
8. Open `http://localhost:5174`. The API health endpoint is `http://localhost:4000/api/health`.

The top-level `npm run dev` command starts both servers. Keep that terminal open. Press `Ctrl+C` once to stop both.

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
