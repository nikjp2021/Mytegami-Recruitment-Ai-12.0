# MyTegami Recruitment Analyst 4.0 — Product Document

## Product Vision

MyTegami is an AI-powered recruitment analysis platform that helps hiring teams detect AI-generated applications and make informed candidate decisions through a rigorous 5-step verification pipeline.

## Target Users

| Persona | Role | Need |
|---------|------|------|
| **Recruiter** | Runs analyses on incoming candidates | Quickly verify authenticity, get actionable recommendations |
| **Hiring Manager** | Reviews analysis reports | Make go/no-go decisions on candidates |
| **HR Admin** | Manages team, integrations, job posts | Set up automated pipelines, manage team access |
| **Recruitment Agency** | Processes high volume of applications | Bulk analysis, multi-client org management |

## Core Value Proposition

> "Stop wasting time on AI-generated resumes. MyTegami's 5-step verification pipeline analyzes every application for authenticity, skills alignment, and cultural fit — so you only interview real, qualified candidates."

## Key Features (Current State v4.0)

### 1. Manual Analysis (Single Candidate)
- Paste/upload job description + resume + optional cover letter
- Runs Gemini 3.5 Flash Lite 5-step pipeline
- Returns tabbed report with scores, findings, and recommendations

### 2. Bulk Pipeline
- Upload up to 50 resumes at once
- Async background processing
- Progress tracking per import

### 3. Inbound Webhooks
- Each job post gets a unique webhook URL
- Accepts email-formatted payloads with attachments
- Auto-parses PDF/DOCX/TXT files
- Triggers analysis pipeline automatically

### 4. Outbound Webhooks
- Configurable webhook URLs for notifications
- Fires events: `analysis.completed`, `analysis.failed`, `bulk.completed`

### 5. Multi-Tenant Organizations
- Auto-created on signup ("{Name}'s Workspace")
- Role hierarchy: owner > admin > member
- Invite system with token-based links
- Org switcher in header

### 6. Team Management
- View/remove members
- Change roles (owner-only)
- Create/revoke invites
- Public invite landing page

### 7. Dashboard
- KPI cards: total analyses, verified human, AI detected, avg score
- Quick actions: manual scan, bulk pipeline, job posts
- Recent analyses table with scores and badges

## Analysis Pipeline (Gemini 3.5 Flash Lite)

| Step | Title | Purpose | Output |
|------|-------|---------|--------|
| 1 | Data Extraction | Parse resume into structured data | Skills, experience, education, keywords |
| 2 | Background Check & Stylometrics | Verify history, detect AI writing | Search queries, AI probability, red flags |
| 3 | Process Validation | Writer's Integrity Framework | Timeline, keystroke, blockchain verification |
| 4 | Holistic Scoring | Multi-dimensional scoring | Technical fit, cultural alignment, authenticity, role alignment |
| 5 | Final Recommendation | Synthesize all findings | Category (Verified/Review/AI), actions, growth potential |

## Recommendation Categories

- **Verified Human** — High authenticity, strong candidate fit
- **Review for Nuance** — Some concerns, worth deeper review
- **High AI Probability** — Strong indicators of AI-generated content

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React + TypeScript + Tailwind CSS | React 19 |
| Build | Vite | 6.2 |
| Backend | Express.js + TypeScript | Express 4.21 |
| Auth | Better Auth | 1.2.8 |
| ORM | Drizzle ORM | 0.45.2 |
| Database | Neon PostgreSQL (serverless) | - |
| AI | Google Gemini 3.5 Flash Lite | @google/genai 2.13 |
| File Parsing | pdf-parse v2, mammoth | - |

## Database Schema (12 Tables)

### Auth Tables
- `user` — User accounts
- `session` — Auth sessions (7-day expiry)
- `account` — OAuth credentials
- `verification` — Email verification tokens

### Organization Tables
- `organizations` — Org name + unique slug
- `org_members` — User-org membership with role
- `org_invites` — Pending invites with token + 7-day expiry

### Application Tables
- `analyses` — Analysis results (org-scoped)
- `integrations` — Email/webhook configs
- `job_posts` — Job listings with unique channel ID
- `inbound_messages` — Incoming resumes from all sources
- `bulk_imports` — Batch upload tracking

## API Surface

### Public Endpoints
- `POST /api/auth/sign-up/email` — Register
- `POST /api/auth/sign-in/email` — Login
- `GET /api/invites/:token` — View invite
- `POST /api/invites/:token/accept` — Accept invite
- `POST /api/webhooks/inbound/:channelId` — Receive applications

### Org-Scoped Endpoints (require `X-Org-Id` header)
- `GET/POST /api/orgs` — List/create organizations
- `GET/PUT /api/orgs/current` — Current org
- `GET/PUT/DELETE /api/orgs/current/members/:userId` — Member management
- `GET/POST/DELETE /api/orgs/current/invites` — Invite management
- `GET/POST/DELETE /api/analyses` — Analysis CRUD
- `POST /api/bulk/upload` — Bulk resume upload
- `GET /api/bulk/imports` — Import status
- `GET/POST/PUT/DELETE /api/integrations` — Integration management
- `GET/POST/PUT/DELETE /api/job-posts` — Job post management

## User Flows

### Flow 1: New User Signup
1. Visit app → Auth page
2. Create account (name, email, password)
3. Auto-created org ("{Name}'s Workspace")
4. Redirected to empty Dashboard
5. First action: Manual Scan or create Job Post

### Flow 2: Manual Analysis
1. Click "Analyze" in nav
2. Paste/upload job description
3. Paste/upload resume (required)
4. Optionally add cover letter
5. Click "Analyze Application"
6. Watch 5-step progress
7. View tabbed report with recommendation

### Flow 3: Bulk Processing
1. Create Job Post with description
2. Go to Pipeline → Upload Resumes
3. Select job post (optional)
4. Upload up to 50 files
5. Background processing begins
6. Track progress in Bulk Imports tab
7. View results in Inbox tab

### Flow 4: Webhook Integration
1. Create Job Post → get unique webhook URL
2. Configure external service (email forwarding, Zapier, etc.)
3. Applications arrive at webhook endpoint
4. Files auto-parsed, analysis triggered
5. Results appear in pipeline + outbound webhook fires

### Flow 5: Team Invitation
1. Admin goes to Team page
2. Clicks "Invite Member"
3. Enters email + role (member/admin)
4. Invite link generated
5. Recipient clicks link → sees invite page
6. Signs up or signs in → accepts invite
7. Added to org with assigned role

## Non-Functional Requirements

| Requirement | Status | Notes |
|-------------|--------|-------|
| Authentication | ✅ | Email/password via Better Auth |
| Authorization | ✅ | Role-based (owner/admin/member) |
| Multi-tenancy | ✅ | Org-scoped data isolation |
| File upload | ✅ | PDF, DOCX, TXT (server-side parsing) |
| Async processing | ✅ | Bulk + webhook analysis runs in background |
| Mobile responsive | ⚠️ | Basic responsive, not fully tested |
| Error handling | ⚠️ | Inconsistent across routes |
| Testing | ❌ | No test suite |
| Rate limiting | ❌ | No rate limiting on any endpoint |
| Logging | ❌ | Only console.log |
| Monitoring | ❌ | No observability |
| CI/CD | ❌ | No pipeline |
| Documentation | ⚠️ | README + CHANGELOG exist, no API docs |

## Known Issues

### Critical
1. Frontend has `GEMINI_API_KEY` exposed (should be backend-only)
2. Client-side `pdfjsLib`/`mammoth` globals referenced but never loaded
3. No rate limiting on auth or analysis endpoints
4. No input validation/sanitization on several routes

### High
5. `services/geminiService.ts` exists but is unused dead code
6. No CORS configuration for production domains
7. Database migrations not properly tracked (using `push` instead of `generate`)
8. No error boundaries in React

### Medium
9. Duplicated components: `StatusBadge`, `ProgressBar`, `Section`
10. `RecommendationCard.tsx` is 553 lines — needs decomposition
11. No TypeScript strict mode
12. No ESLint/Prettier configuration

### Low
13. No dark mode support
14. No notification system for completed analyses
15. No analysis history browsing beyond dashboard
16. No export beyond CSV (no PDF report)
