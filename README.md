# SAIM AI — Version 3.0 source

A refreshed responsive Next.js interface for the SAIM AI creative studio.

## Included
- New dark premium purple/blue responsive workspace UI
- Video generation form (text-to-video and image-to-video)
- Image generation form
- Video task status checking
- Projects page wired to the existing `/api/projects` endpoint
- Admin information screen with explicit server-side security warning
- Existing Supabase auth scaffolding, SQL schema, API routes and environment template carried forward from v2

## Important status
This is a **source-code starter**, not a deployed or production-ready service. The UI and API routes have not been build-tested in this environment. The video provider endpoint/model/payload assumptions in the inherited route files must be checked against the provider's current API docs. A successful request requires valid provider credentials and configured services.

Not yet complete: production deployment, end-to-end testing, secure owner/admin role enforcement, billing/subscriptions, full project storage lifecycle, rate limiting, abuse controls, mobile app-store packaging, and production security review. Do not present these features as live until implemented and tested.

## Setup
1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Have a parent/guardian manage any paid provider, hosting, or billing accounts.
5. Configure Supabase and provider keys locally. **Never paste secret keys into ChatGPT or commit them to source control.**
6. Apply `supabase/schema.sql` to a new Supabase project.
7. Run `npm run dev` and test locally.
8. Run `npm run typecheck` and `npm run build`; fix any errors before deployment.

## Owner policy
SAIM is the intended product owner. Unlimited owner credits are a product rule only; they do not make third-party model usage free. Enforce owner status and credit exemptions exclusively on the server using verified authentication and database roles. The client must never decide who is an admin.
