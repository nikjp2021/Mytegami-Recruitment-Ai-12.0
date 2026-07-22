# Implementation Guide — MyTegami Recruitment Analyst 4.0

## Overview

Multi-tenant recruitment analysis platform with two use cases:
1. **Bulk Processing** — Companies connect email/webhook for automatic resume ingestion
2. **Manual Individual Scanning** — One-by-one profile analysis against job descriptions

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  Frontend (Vite + React + TypeScript)               │
│  ┌─────────────┬──────────┬──────────────────────┐  │
│  │ Auth Page   │ Org Gate │ Org-scoped Dashboard │  │
│  └──────┬──────┴────┬─────┴──────────┬───────────┘  │
│         │           │                │              │
│         └───────────┼────────────────┘              │
│                     ▼                               │
│           apiClient.ts (X-Org-Id header)            │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│  Backend (Express + TypeScript)                     │
│  ┌──────────────┬───────────────────────────────┐   │
│  │ Auth Routes  │ Better Auth + orgCreated hook │   │
│  └──────────────┴───────────────────────────────┘   │
│  ┌──────────────────────────────────────────────┐   │
│  │ Org Middleware (requireOrg + requireRole)     │   │
│  └──────────────────────────────────────────────┘   │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌────────┐   │
│  │ Orgs │ │Analys│ │Bulk  │ │Integ │ │Webhooks│   │
│  └──┬───┘ └──┬───┘ └──┬───┘ └──┬───┘ └───┬────┘   │
│     └────────┴────────┴────────┴─────────┘         │
│                      ▼                              │
│           Drizzle ORM (Neon PostgreSQL)             │
└─────────────────────────────────────────────────────┘
```

## File Structure

### Frontend (`/`)
```
App.tsx                        # Main app with nav + org routing
index.tsx                      # Entry point, OrgProvider, invite detection
constants.tsx                  # App-wide constants
types.ts                       # TypeScript type definitions

components/
  AuthPage.tsx                 # Login/signup form
  SetupOrgPage.tsx             # First-time workspace setup
  OrgSwitcher.tsx              # Header org dropdown
  DashboardPage.tsx            # KPI cards + quick actions + recent analyses
  InputPanel.tsx               # Manual single-candidate analysis form
  AnalysisPanel.tsx            # Analysis results display
  BulkPipelinePage.tsx         # Inbox + Bulk Imports tabs
  IntegrationsPage.tsx         # Email/webhook integration management
  TeamPage.tsx                 # Members list + invite form
  InviteAcceptPage.tsx         # Public invite landing page
  StepVisualizer.tsx           # Analysis step progress display
  RecommendationCard.tsx       # Final recommendation display
  CodeBlock.tsx                # Code snippet display component

contexts/
  AuthContext.tsx               # Better Auth session management
  OrgContext.tsx                # Organization state + switchOrg

services/
  apiClient.ts                 # HTTP client with X-Org-Id header injection
```

### Backend (`/server/src/`)
```
index.ts                       # Express app setup, route mounting

auth/
  index.ts                     # Better Auth configuration

db/
  index.ts                     # Drizzle client (Neon HTTP)
  schema.ts                    # All table definitions (12 tables)

hooks/
  orgCreated.ts                # Auto-create org on signup

middleware/
  auth.ts                      # requireAuth (session validation)
  org.ts                       # requireOrg + requireRole

routes/
  auth.ts                      # Better Auth catch-all + org auto-creation
  orgs.ts                      # /api/orgs — CRUD + member management
  invites.ts                   # /api/invites — invite flow (public + authed)
  analyses.ts                  # /api/analyses — org-scoped analysis CRUD
  bulk.ts                      # /api/bulk — upload + async processing
  integrations.ts              # /api/integrations — email/webhook config
  jobPosts.ts                  # /api/job-posts — job listing management
  webhooks.ts                  # /api/webhooks — inbound email + webhook handlers

services/
  gemini.ts                    # Gemini 3.5 Flash Lite 5-step analysis pipeline
  fileParser.ts                # PDF/text file parsing (pdf-parse v2.x)
  webhookDispatcher.ts         # Outbound webhook delivery
```

## Database Schema

### Auth Tables (Better Auth)
| Table | Purpose |
|-------|---------|
| `user` | User accounts |
| `session` | Auth sessions |
| `account` | OAuth credentials |
| `verification` | Email verification tokens |

### Organization Tables
| Table | Purpose |
|-------|---------|
| `organizations` | Org name + unique slug |
| `org_members` | User-org membership with role (owner/admin/member) |
| `org_invites` | Pending invites with token + expiry |

### Application Tables
| Table | Purpose |
|-------|---------|
| `analyses` | Analysis results (org-scoped, optional user + jobPost) |
| `integrations` | Email/webhook configs (org-scoped) |
| `job_posts` | Job listings with inbound email (org-scoped) |
| `inbound_messages` | Incoming resumes from email/webhook/bulk |
| `bulk_imports` | Batch upload tracking with progress counters |

## API Routes

### Public
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/*` | Better Auth endpoints |
| GET | `/api/invites/:token` | View invite details |
| POST | `/api/invites/:token/accept` | Accept invite (creates membership) |

### Org-Scoped (requires `X-Org-Id` header)
| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/orgs/current` | member | Get current org |
| PATCH | `/api/orgs/current` | admin+ | Update org |
| GET | `/api/orgs/current/members` | member | List members |
| PATCH | `/api/orgs/current/members/:userId` | admin+ | Change role |
| DELETE | `/api/orgs/current/members/:userId` | admin+ | Remove member |
| GET | `/api/orgs/current/invites` | admin+ | List invites |
| POST | `/api/orgs/current/invites` | admin+ | Create invite |
| DELETE | `/api/orgs/current/invites/:id` | admin+ | Revoke invite |
| GET | `/api/analyses` | member | List analyses |
| POST | `/api/analyses` | member | Run analysis |
| GET | `/api/analyses/:id` | member | Get analysis |
| POST | `/api/bulk/upload` | member | Upload files (up to 50) |
| GET | `/api/bulk/imports` | member | List imports |
| GET | `/api/bulk/imports/:id` | member | Import status |
| GET | `/api/integrations` | member | List integrations |
| POST | `/api/integrations` | admin+ | Create integration |
| GET | `/api/job-posts` | member | List job posts |
| POST | `/api/job-posts` | admin+ | Create job post |
| POST | `/api/webhooks/inbound/:channelId` | public | Receive inbound email |

## Analysis Pipeline (Gemini 3.5 Flash Lite)

| Step | Title | Output |
|------|-------|--------|
| 1 | Data Extraction | Skills, experience, education, keywords |
| 2 | Background Check & Stylometrics | Search queries, AI probability, red flags |
| 3 | Process Validation | Writer's Integrity Framework (timeline, keystroke, blockchain) |
| 4 | Holistic Scoring | Scores (technical, cultural, authenticity, role alignment), cover letter analysis |
| 5 | Final Recommendation | Category, takeaway, actions, background findings, ethics, growth potential |

## Key Technical Decisions

1. **X-Org-Id header** — Simpler than URL-based org paths; frontend injects automatically via `apiClient.ts`
2. **Auto-create org on signup** — No separate org creation step; intercepts Better Auth response in catch-all
3. **localStorage currentOrgId** — Persists selected org across sessions
4. **Async bulk processing** — Returns 202 immediately, processes files in background
5. **Nullable jobPostId** — Bulk uploads and inbound messages don't require a job post
6. **Role hierarchy** — owner > admin > member; mutations require admin+, member can read

## Running

```bash
# Frontend
npm run dev          # Vite dev server
npm run build        # Production build

# Backend
cd server
npm run dev          # tsx watch mode
npx tsc --noEmit     # Type check

# Database
npx drizzle-kit generate  # Generate migration SQL
# Run migration SQL via Neon HTTP driver (drizzle-kit push has interactive prompts)
```

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `GEMINI_API_KEY` | Google Gemini API key |
| `BETTER_AUTH_SECRET` | Auth session secret |
| `BETTER_AUTH_URL` | Auth base URL |
