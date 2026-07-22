# MyTegami — Complete Recruitment Platform

## The Strategic Question

Should MyTegami build ATS in-house or integrate with existing ATS?

**Answer: Build it.** Here's why.

---

## The Math

### What Customers Pay Today (Separate Tools)

| Tool | What It Does | Annual Cost |
|------|-------------|-------------|
| Greenhouse/Lever | ATS (track candidates) | $6,000 - $12,000 |
| HireVue | Video interviews | $50,000+ |
| Manual screening | Resume review | $5,000 (time cost) |
| **Total** | **Fragmented, no integration** | **$61,000 - $67,000/year** |

### What MyTegami Offers (All-in-One)

| Feature | What It Does | Annual Cost |
|---------|-------------|-------------|
| ATS | Track candidates through pipeline | Included |
| AI Screening | Auto-analyze every resume | Included |
| Video Interviews | AI-powered video profiles | Included |
| Outcome Tracking | Prove ROI to CFO | Included |
| **Total** | **Integrated, one platform** | **$5,988/year ($499/mo)** |

**Value proposition**: "Replace Greenhouse + HireVue + manual screening with one platform. Save $55K+/year."

---

## What the ATS Module Needs

### Core ATS Features (Must-Have)

| Feature | Description | Complexity |
|---------|-------------|------------|
| **Candidate Pipeline** | Kanban board: Applied → Screening → Interview → Offer → Hired | Medium |
| **Job Post Management** | Create, edit, close job posts | Already exists |
| **Candidate Profiles** | Resume, video, notes, scores, timeline | Medium |
| **Status Tracking** | Move candidates through stages | Small |
| **Team Collaboration** | Comments, @mentions, assignments | Medium |
| **Calendar Integration** | Schedule interviews, send invites | Medium |
| **Email Templates** | Rejection, offer, scheduling emails | Small |
| **Reporting** | Pipeline metrics, time-to-hire | Medium |

### What Makes Our ATS Different

| Feature | Greenhouse | MyTegami |
|---------|-----------|----------|
| Track candidates | ✅ | ✅ |
| Auto-screen resumes | ❌ (manual) | ✅ (AI) |
| Video interviews | ❌ (need HireVue) | ✅ (built-in) |
| Outcome tracking | ❌ | ✅ (prove ROI) |
| Financial dashboard | ❌ | ✅ (show CFO savings) |
| Price | $6K+/year | $499/mo ($6K/year) |

---

## Architecture — Full Platform

```
┌─────────────────────────────────────────────────────────────────┐
│                    MYTEGAMI — COMPLETE PLATFORM                  │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │     ATS      │  │  AI SCREEN   │  │    VIDEO     │          │
│  │              │  │              │  │  INTERVIEWS  │          │
│  │ • Pipeline   │  │ • Resume     │  │ • Record     │          │
│  │ • Candidates │  │ • 5-step     │  │ • Analyze    │          │
│  │ • Job Posts  │  │ • Ranking    │  │ • Score      │          │
│  │ • Notes      │  │ • Shortlist  │  │ • Profile    │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                   │
│         └─────────────────┼─────────────────┘                   │
│                           │                                     │
│                    ┌──────▼───────┐                             │
│                    │   OUTCOMES   │                             │
│                    │              │                             │
│                    │ • Hire track │                             │
│                    │ • Performance│                             │
│                    │ • ROI proof  │                             │
│                    └──────┬───────┘                             │
│                           │                                     │
│                    ┌──────▼───────┐                             │
│                    │  FINANCIALS  │                             │
│                    │              │                             │
│                    │ • Dashboard  │                             │
│                    │ • Savings    │                             │
│                    │ • ROI report │                             │
│                    └──────────────┘                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema — ATS Tables

```sql
-- Candidate pipeline stages
CREATE TABLE pipeline_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id),
  job_post_id UUID NOT NULL REFERENCES job_posts(id),
  name TEXT NOT NULL, -- "Applied", "Screening", "Interview", "Offer", "Hired"
  order_index INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Candidate records (the core ATS entity)
CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  linkedin_url TEXT,
  source TEXT, -- "wellfound", "linkedin", "email", "webhook", "manual"
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Candidate-job relationship (pipeline position)
CREATE TABLE candidate_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidates(id),
  job_post_id UUID NOT NULL REFERENCES job_posts(id),
  stage_id UUID REFERENCES pipeline_stages(id),
  status TEXT NOT NULL DEFAULT 'active', -- active | rejected | withdrawn | hired
  analysis_id UUID REFERENCES analyses(id),
  video_interview_id UUID REFERENCES video_interviews(id),
  assigned_to TEXT REFERENCES user(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Candidate notes (collaboration)
CREATE TABLE candidate_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_job_id UUID NOT NULL REFERENCES candidate_jobs(id),
  user_id TEXT NOT NULL REFERENCES user(id),
  content TEXT NOT NULL,
  is_private BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Candidate timeline (activity log)
CREATE TABLE candidate_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_job_id UUID NOT NULL REFERENCES candidate_jobs(id),
  event_type TEXT NOT NULL, -- "stage_changed", "note_added", "email_sent", "interview_scheduled"
  event_data JSONB,
  user_id TEXT REFERENCES user(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Interview scheduling
CREATE TABLE interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_job_id UUID NOT NULL REFERENCES candidate_jobs(id),
  interviewer_id TEXT NOT NULL REFERENCES user(id),
  scheduled_at TIMESTAMP NOT NULL,
  duration_minutes INT DEFAULT 60,
  meeting_url TEXT,
  status TEXT DEFAULT 'scheduled', -- scheduled | completed | cancelled | no_show
  feedback JSONB, -- structured scorecard
  created_at TIMESTAMP DEFAULT NOW()
);

-- Email templates
CREATE TABLE email_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id),
  name TEXT NOT NULL, -- "Rejection", "Offer", "Interview Invite"
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT, -- "rejection" | "offer" | "scheduling" | "general"
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## API Routes — ATS Module

```
GET    /api/candidates                    List candidates (with filters)
POST   /api/candidates                    Create candidate
GET    /api/candidates/:id                Get candidate profile
PATCH  /api/candidates/:id                Update candidate
DELETE /api/candidates/:id                Delete candidate

GET    /api/candidates/:id/timeline       Get candidate activity timeline
POST   /api/candidates/:id/notes          Add note to candidate
GET    /api/candidates/:id/notes          Get candidate notes

GET    /api/pipeline/:jobPostId           Get pipeline for job post
PATCH  /api/pipeline/move                 Move candidate to different stage

GET    /api/interviews                    List interviews
POST   /api/interviews                    Schedule interview
PATCH  /api/interviews/:id                Update interview status
POST   /api/interviews/:id/feedback       Submit interview feedback

GET    /api/email-templates               List email templates
POST   /api/email-templates               Create email template
POST   /api/candidates/:id/email          Send email to candidate
```

---

## Frontend — ATS Pages

### Pipeline View (Kanban Board)
```
┌─────────────────────────────────────────────────────────────────┐
│  Pipeline: Senior Frontend Engineer                    [+ Add]  │
│                                                                  │
│  Applied (12)    Screening (8)    Interview (4)    Offer (1)    │
│  ┌──────────┐   ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │ Sarah C. │   │ Alex D.  │    │ Sam L.   │    │ Jordan K.│  │
│  │ Score:87 │   │ Score:92 │    │ Score:89 │    │ Score:94 │  │
│  │ 📹 Video │   │ 📹 Video │    │ 📹 Video │    │ 📹 Video │  │
│  └──────────┘   └──────────┘    └──────────┘    └──────────┘  │
│  ┌──────────┐   ┌──────────┐    ┌──────────┐                   │
│  │ Mike R.  │   │ Lisa T.  │    │ Chris P. │                   │
│  │ Score:78 │   │ Score:85 │    │ Score:91 │                   │
│  └──────────┘   └──────────┘    └──────────┘                   │
└─────────────────────────────────────────────────────────────────┘
```

### Candidate Profile
```
┌─────────────────────────────────────────────────────────────────┐
│  Sarah Chen — Senior Frontend Engineer                          │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ TABS: Overview | Resume | Video | Analysis | Notes | Timeline │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  [Move to Screening]  [Schedule Interview]  [Send Email]  [Reject]│
└─────────────────────────────────────────────────────────────────┘
```

---

## Integration Strategy — Not Just Wellfound

| Platform | Integration Type | Priority |
|----------|-----------------|----------|
| **Wellfound** | Webhook + Email | P0 (launch channel) |
| **LinkedIn** | Job post sync | P1 |
| **Greenhouse** | API import/export | P1 |
| **Lever** | API import/export | P1 |
| **Gmail/Outlook** | Email forwarding | P1 |
| **Slack** | Notifications | P1 |
| **Google Calendar** | Interview scheduling | P2 |
| **Zapier/Make** | Universal connector | P2 |
| **Workday** | Enterprise API | P3 |

---

## Pricing — Complete Platform

| Tier | Price | Includes |
|------|-------|----------|
| **Starter** | $99/mo | ATS + AI Screening (100 candidates/mo) |
| **Pro** | $299/mo | ATS + AI Screening + Video Interviews (500 candidates/mo) |
| **Business** | $499/mo | Everything + Outcomes + Financial Dashboard |
| **Enterprise** | Custom | Unlimited + SSO + API + Dedicated Support |

### vs. Competitors

| Platform | ATS | Screening | Video | Total |
|----------|-----|-----------|-------|-------|
| Greenhouse + HireVue | $6K + $50K | Manual | $50K | $56K/yr |
| Lever + Spark Hire | $5K + $3.6K | Manual | $3.6K | $8.6K/yr |
| **MyTegami Business** | **Included** | **AI** | **Included** | **$6K/yr** |

**We're 10x cheaper than the competition and provide more value.**

---

## Implementation Phases

### Phase 1: ATS Core (Weeks 1-3)
- [ ] Candidate model + CRUD API
- [ ] Pipeline stages + Kanban board
- [ ] Candidate profile page
- [ ] Notes + timeline
- [ ] Stage movement (drag-and-drop)

### Phase 2: AI Screening + Video (Weeks 4-6)
- [ ] Auto-screen inbound applications
- [ ] Candidate ranking by score
- [ ] Video interview module
- [ ] Composite scoring (Resume + Video)

### Phase 3: Workflow (Weeks 7-9)
- [ ] Interview scheduling
- [ ] Email templates
- [ ] Candidate communication
- [ ] Team collaboration (@mentions)

### Phase 4: Integrations (Weeks 10-12)
- [ ] Wellfound webhook
- [ ] LinkedIn job sync
- [ ] Greenhouse/Lever import
- [ ] Gmail/Outlook forwarding

### Phase 5: Intelligence (Weeks 13-16)
- [ ] Outcome tracking
- [ ] Financial dashboard
- [ ] Pipeline analytics
- [ ] Hiring templates
