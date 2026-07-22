# Changelog

All notable changes to MyTegami Recruitment Analyst.

## [4.0.1] — 2026-07-22

### Updated

- **Gemini Model**: Updated from `gemini-2.5-flash` to `gemini-3.5-flash-lite` (recommended by Google for low-latency tasks)
- **SDK Version**: Updated `@google/genai` from v1.52.0 to v2.13.0
- **API Change**: Updated `responseSchema` to `responseJsonSchema` (breaking change in SDK v2.x)
- **Documentation**: Updated all docs to reflect model and SDK changes

## [4.0.0] — 2026-06-17

### Multi-Tenant Organization Model

Complete restructuring from flat user-scoped architecture to multi-tenant Organization-based platform.

### Added

#### Backend — New Files
- `server/src/hooks/orgCreated.ts` — Auto-creates org with unique slug on user signup
- `server/src/middleware/org.ts` — `requireOrg` (validates X-Org-Id header) and `requireRole(...roles)` (role-based access: owner > admin > member)
- `server/src/routes/orgs.ts` — CRUD for organizations + member management (list, update, remove members, change roles)
- `server/src/routes/invites.ts` — Create/revoke/list invites; public invite view and accept flow at `/api/invites/:token`
- `server/src/routes/bulk.ts` — POST `/api/bulk/upload` (up to 50 files, async background processing); GET `/api/bulk/imports` for status tracking

#### Backend — New Database Tables
- `organizations` — id, name, slug (unique), timestamps
- `org_members` — orgId, userId, role (owner/admin/member)
- `org_invites` — orgId, email, token (unique), role, invitedBy, expiresAt, acceptedAt
- `bulk_imports` — orgId, jobPostId, fileName, totalCandidates, processedCount, failedCount, status

#### Backend — Schema Changes (Existing Tables)
- `analyses` — Added `orgId` (FK → organizations), `candidateName`, `source` (manual/webhook/email/bulk); `userId` now nullable
- `integrations` — Added `orgId` (FK → organizations)
- `job_posts` — Added `orgId` (FK → organizations)
- `inbound_messages` — Added `orgId` (FK → organizations); `userId` now nullable; `jobPostId` now nullable

#### Frontend — New Files
- `contexts/OrgContext.tsx` — OrgProvider with currentOrg, orgs list, switchOrg; persists currentOrgId to localStorage
- `components/SetupOrgPage.tsx` — First-time workspace setup screen
- `components/OrgSwitcher.tsx` — Header dropdown for switching between orgs
- `components/DashboardPage.tsx` — KPI cards (total analyses, pending, this week), quick actions, recent analyses table
- `components/TeamPage.tsx` — Members list with role badges, invite form, role management (owner/admin only)
- `components/InviteAcceptPage.tsx` — Public invite landing page (client-side route detection)
- `components/BulkPipelinePage.tsx` — Inbox tab (incoming messages) + Bulk Imports tab (upload + status tracking)

#### Frontend — Modified Files
- `App.tsx` — New navigation: Dashboard, Analyze, Pipeline, Integrations, Team; org-scoped routing
- `index.tsx` — Wrapped with OrgProvider; invite route detection via `window.location.pathname`; auth → org gate flow
- `services/apiClient.ts` — All requests include `X-Org-Id` header; new endpoints for orgs, invites, bulk imports
- `contexts/AuthContext.tsx` — signUp handles org field from auth response

### Changed
- All existing API routes (`/api/analyses`, `/api/integrations`, `/api/job-posts`, `/api/webhooks`) are now org-scoped via `requireOrg` middleware
- Webhook dispatcher now uses `orgId` instead of `userId`
- Analysis creation includes `orgId`, `candidateName`, and `source` fields
- `pdf-parse` upgraded to v2.x class-based API
- `gemini.ts` handles nullable `response.text`

### Fixed
- `bulk.ts` — `inboundMessages.jobPostId` made nullable for bulk uploads without job post association
- `gemini.ts` — `(response.text ?? "").trim()` prevents undefined access
- All Express route handlers use `req.params.id as string` cast for correct typing
- Drizzle ORM uses `eq()` syntax for `.where()` clauses

### Database Migration
- `server/drizzle/0000_new_la_nuit.sql` — Full migration (12 tables, 30 statements)
- Applied incrementally: `CREATE TABLE IF NOT EXISTS` for new tables, `ALTER TABLE ADD COLUMN` for existing
- Live database updated with `ALTER TABLE inbound_messages ALTER COLUMN job_post_id DROP NOT NULL`

### Verified
- Root `tsc --noEmit` — 0 errors
- Server `tsc --noEmit` — 0 errors
- `vite build` — Clean build (45 modules)
- All 8 database tables match schema definitions
- All 19 foreign key constraints verified
- All 23 schema imports validated
- All org-scoped routes use `requireOrg` middleware
- Frontend sends `X-Org-Id` on every API request
