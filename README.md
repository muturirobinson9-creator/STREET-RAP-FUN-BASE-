# STREETRAP FUN BASE

A mobile-first web app / PWA starter for independent music and hip-hop communities.

## What works in this first build
- Responsive website and installable PWA manifest
- Supabase email/password account creation and sign-in
- Public track catalogue and search
- Authenticated audio uploads to Supabase Storage
- Public audio playback for uploaded tracks
- Row-level security for track records and storage uploads

The Videos, Artists, Rap Battles and Community tabs are clearly marked as upcoming modules; they are not falsely presented as working features yet.

## Run locally
1. Install Node.js 20+ on a computer.
2. Extract this project.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and add your Supabase project URL and anon/publishable key.
5. Run `npm run dev`.

## Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run all of `supabase/schema.sql`.
3. In Project Settings > API, copy Project URL and anon/publishable key into `.env`.
4. For production, configure Auth > URL Configuration with your deployed site URL and redirect URLs.
5. Deploy the project to a static host such as Cloudflare Pages. Set the same two environment variables in the host's build settings. Build command: `npm run build`. Output directory: `dist`.

## Important
- Never put a Supabase service-role key in browser code.
- This is the first working foundation, not the complete monetized platform.
- Before public launch, add moderation/reporting, copyright takedown process, upload limits, rate limits, backups, privacy/terms, and stronger admin controls.
- Revenue is not automatic. Ad networks, subscriptions, M-Pesa/payment processing, and artist payouts require separate account approvals and integration.
- Upload only audio you own or have permission to distribute.
