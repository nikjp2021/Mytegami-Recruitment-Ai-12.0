# MyTegami — Customer Journey & Multi-Stakeholder Requirements

## The Core Problem We Solve

Hiring is broken. Companies spend $4,700 per hire (SHRM average), take 42 days to fill a position, and 46% of new hires fail within 18 months. The root cause: **bad candidates get through the screening process**.

MyTegami's job is not just to detect AI resumes. It is to **ensure every candidate who reaches an interview desk is real, qualified, and likely to succeed**.

---

## The Hiring Journey — End to End

```
┌─────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌────────┐
│  Job     │───▶│ Candidate│───▶│ Resume   │───▶│ Screen & │───▶│ Interview│───▶│ Offer  │
│ Requisi- │    │ Sourcing │    │ Receives │    │ Analyze  │    │ & Decide │    │ & Hire │
│ tion     │    │          │    │          │    │          │    │          │    │        │
└─────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘    └────────┘
     │              │               │               │               │              │
     ▼              ▼               ▼               ▼               ▼              ▼
  HR/Leader    Recruiter      MyTegami        Recruiter +     Hiring Mgr +    HR/Finance
  sets req     sources        receives &      MyTegami        Recruiter       makes offer
               candidates     parses          scores          decides
```

### Where MyTegami Fits Today
- **Receives** resumes (webhook, email, bulk upload)
- **Analyzes** via 5-step Gemini pipeline
- **Reports** recommendation to recruiter

### Where MyTegami MUST Fit to Be a B2B Product
- **Every stage** from sourcing to offer needs intelligence
- **Every stakeholder** needs visibility and value
- **Every hire** needs to be trackable for ROI

---

## Stakeholder Map — Who Cares About What

### Stakeholder 1: The Recruiter (TA Specialist)
**Day-to-day pain**: Drowning in 250+ applications per role. Spending 23 seconds per resume (TheLadders study). Missing good candidates in the noise.

**What they need from MyTegami**:
| Need | Current State | Required State |
|------|--------------|----------------|
| Fast screening | Manual paste per candidate | Auto-screen all incoming applications |
| Priority ranking | No ranking | Candidates ranked by fit score |
| Duplicate detection | None | Detect same person across job posts |
| Candidate notes | None | Add private notes per candidate |
| Shortlist sharing | None | Share ranked shortlist with hiring manager |
| Batch actions | None | Bulk reject, bulk shortlist, bulk email |

**Success metric**: Screen 100 candidates in 2 hours (vs. 8 hours today)

### Stakeholder 2: The Hiring Manager
**Day-to-day pain**: Gets a pile of "screened" resumes from recruiter with no context. Doesn't trust the screening. Interviews unqualified candidates. Wastes 4-6 hours/week on bad interviews.

**What they need from MyTegami**:
| Need | Current State | Required State |
|------|--------------|----------------|
| See ranked candidates | None | Dashboard showing top candidates per role |
| Understand why | Partial (final recommendation) | Clear "why this candidate" explanation |
| Compare candidates | None | Side-by-side comparison of top 3-5 |
| Interview prep | None | Pre-built interview questions based on gaps |
| Feedback loop | None | Mark candidates as "interviewed" with notes |
| Approval workflow | None | Approve/reject recruiter's shortlist |

**Success metric**: Trust the shortlist enough to skip resume review entirely

### Stakeholder 3: HR / People Operations
**Day-to-day pain**: No visibility into pipeline health. Can't report on diversity metrics. Doesn't know cost-per-hire. Can't prove ROI of tools.

**What they need from MyTegami**:
| Need | Current State | Required State |
|------|--------------|----------------|
| Pipeline overview | Basic dashboard | Full funnel metrics (applied → screened → interviewed → offered → hired) |
| Diversity tracking | None | Demographic data collection (opt-in) with aggregated reporting |
| Compliance | None | Audit trail of all screening decisions |
| Vendor ROI | None | Report showing time saved, cost reduction |
| Budget tracking | None | Cost-per-hire calculation including tool costs |

**Success metric**: Generate monthly hiring report in 5 minutes (vs. 2 hours of manual work)

### Stakeholder 4: Leadership / Executives
**Day-to-day pain**: Hiring is a black box. Don't know if the process is working. Can't connect hiring decisions to business outcomes.

**What they need from MyTegami**:
| Need | Current State | Required State |
|------|--------------|----------------|
| Executive dashboard | None | Key metrics: time-to-hire, cost-per-hire, quality-of-hire |
| Quality tracking | None | Track new hire performance at 90 days, 6 months, 1 year |
| Benchmark data | None | Compare metrics against industry benchmarks |
| Strategic insights | None | "Which sourcing channel gives best candidates?" |

**Success metric**: Board-level hiring report auto-generated quarterly

### Stakeholder 5: The Candidate
**Day-to-day pain**: Applies to jobs, never hears back. Doesn't know if their resume was even read.

**What they need from MyTegami** (indirect):
| Need | Current State | Required State |
|------|--------------|----------------|
| Acknowledgment | None | Auto-acknowledgment email on application |
| Status updates | None | "Your application is being reviewed" status page |
| Fair process | Unknown | Bias-free, consistent evaluation |

**Success metric**: Candidate NPS improves; fewer "where is my application?" emails

### Stakeholder 6: The Recruitment Agency (B2B2B)
**Day-to-day pain**: Managing multiple clients. Each client has different job posts, different standards. Reporting to clients is manual.

**What they need from MyTegami**:
| Need | Current State | Required State |
|------|--------------|----------------|
| Multi-client mgmt | Single org | Multiple workspaces per client |
| Client reporting | None | Auto-generated client reports |
| White-label | None | Branded reports with client logo |

**Success metric**: Manage 10 clients without hiring 5 more recruiters

---

## The Business Model — How We Get Paid

### Pricing Tiers

| Tier | Target | Price | Includes |
|------|--------|-------|----------|
| **Starter** | Small teams (1-5 recruiters) | $99/mo | 100 analyses/mo, 1 job post, email support |
| **Pro** | Growing companies (5-20 recruiters) | $499/mo | 1,000 analyses/mo, unlimited job posts, webhooks, priority support |
| **Enterprise** | Large organizations (20+ recruiters) | Custom | Unlimited analyses, SSO, dedicated support, SLA, API access |
| **Agency** | Recruitment agencies | $999/mo | Multi-client, white-label, client reporting, bulk processing |

### Revenue Levers
1. **Per-analysis pricing** — $0.50-$2.00 per candidate analyzed
2. **Seat-based pricing** — Per recruiter/user
3. **Usage-based add-ons** — API calls, storage, premium AI models
4. **Enterprise contracts** — Annual commitments with volume discounts

---

## Requirements by Journey Stage

### Stage 1: Job Requisition & Posting

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-1.1 | Create job post with title, description, requirements | P0 | Recruiter, HR | Small |
| REQ-1.2 | Auto-generate job description from bullet points using AI | P1 | Recruiter | Medium |
| REQ-1.3 | Publish to job boards (LinkedIn, Indeed) via API | P1 | Recruiter, HR | Large |
| REQ-1.4 | Clone existing job posts | P2 | Recruiter | Small |
| REQ-1.5 | Job post templates library | P2 | HR | Medium |

### Stage 2: Candidate Sourcing & Application

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-2.1 | Inbound email parsing with attachment extraction (EXISTS) | P0 | Recruiter | Done |
| REQ-2.2 | Bulk file upload with async processing (EXISTS) | P0 | Recruiter | Done |
| REQ-2.3 | Webhook endpoint for external integrations (EXISTS) | P0 | HR | Done |
| REQ-2.4 | Candidate self-apply form (public careers page) | P1 | Recruiter, Candidate | Medium |
| REQ-2.5 | LinkedIn profile import (paste URL → extract data) | P1 | Recruiter | Medium |
| REQ-2.6 | Duplicate candidate detection across job posts | P1 | Recruiter | Medium |

### Stage 3: Screening & Analysis (CORE)

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-3.1 | 5-step AI analysis pipeline (EXISTS) | P0 | Recruiter | Done |
| REQ-3.2 | Auto-screen all incoming applications | P0 | Recruiter | Medium |
| REQ-3.3 | Candidate ranking by fit score | P0 | Recruiter, Hiring Mgr | Small |
| REQ-3.4 | Configurable screening criteria per job post | P1 | Recruiter | Medium |
| REQ-3.5 | Red flag alert system | P1 | Recruiter | Small |
| REQ-3.6 | Candidate comparison (side-by-side) | P1 | Hiring Mgr | Medium |

### Stage 4: Shortlisting & Decision

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-4.1 | Shortlist candidates (mark as "shortlisted") | P0 | Recruiter | Small |
| REQ-4.2 | Share shortlist with hiring manager (view-only link) | P0 | Hiring Mgr | Small |
| REQ-4.3 | Hiring manager feedback (approve/reject with notes) | P0 | Hiring Mgr | Small |
| REQ-4.4 | Candidate notes (private recruiter notes) | P1 | Recruiter | Small |
| REQ-4.5 | Auto-generated interview questions based on candidate gaps | P1 | Hiring Mgr | Medium |

### Stage 5: Interview & Evaluation

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-5.1 | Interview scorecard (structured evaluation form) | P1 | Hiring Mgr | Medium |
| REQ-5.2 | Multi-interviewer feedback aggregation | P1 | Hiring Mgr | Medium |
| REQ-5.3 | Interview debrief notes | P2 | Recruiter | Small |

### Stage 6: Offer & Onboarding

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-6.1 | Offer approval workflow | P2 | HR, Leadership | Medium |
| REQ-6.2 | Candidate offer status tracking | P2 | Recruiter | Small |
| REQ-6.3 | New hire quality tracking (90-day check-in) | P2 | Leadership | Large |

---

## Cross-Cutting Requirements

### Analytics & Reporting

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-A.1 | Pipeline funnel visualization | P0 | HR, Leadership | Medium |
| REQ-A.2 | Time-to-hire tracking per role | P0 | HR, Leadership | Small |
| REQ-A.3 | Source effectiveness report | P1 | HR, Leadership | Medium |
| REQ-A.4 | Cost-per-hire calculation | P1 | Leadership, Finance | Medium |

### Integrations

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-I.1 | ATS integration (Greenhouse, Lever) | P1 | HR, Recruiter | Large |
| REQ-I.2 | Slack notifications | P1 | Recruiter | Small |
| REQ-I.3 | Zapier/Make integration | P1 | HR | Medium |

### Compliance & Security

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-C.1 | GDPR compliance (data deletion, consent) | P0 | HR, Legal | Medium |
| REQ-C.2 | Audit trail | P1 | HR | Medium |
| REQ-C.3 | SSO / SAML integration | P1 | HR, IT | Large |

### Candidate Experience

| ID | Requirement | Priority | Stakeholder | Effort |
|----|-------------|----------|-------------|--------|
| REQ-X.1 | Branded application acknowledgment emails | P1 | Candidate, Recruiter | Small |
| REQ-X.2 | Application status tracker (candidate-facing) | P2 | Candidate | Medium |
| REQ-X.3 | Rejection feedback | P2 | Candidate | Small |

---

## The Value Equation — Why Each Stakeholder Pays

### Recruiter
```
BEFORE: 250 apps per role, 23 sec per resume, 96 min per role
AFTER: 250 apps auto-screened in 5 min, top 20 ranked
VALUE: 81 min saved per role × 20 roles/year = 27 hours/year
27 hours × $35/hr = $945/year per recruiter
```

### Hiring Manager
```
BEFORE: Receives 15 resumes, interviews 8, 4 unqualified (50% waste)
AFTER: Receives top 5 ranked candidates, 80% hit rate
VALUE: 6 hours saved per role × 10 hires/year = 20 hours/year
20 hours × $75/hr = $1,500/year per hiring manager
```

### HR / People Ops
```
BEFORE: Manual diversity reporting 4 hours/month, no pipeline visibility
AFTER: Auto-generated reports 5 min/month, real-time pipeline health
VALUE: 47 hours saved/year + better decisions = $5,000+/year
```

### Leadership
```
BEFORE: "How is hiring going?" → "Fine" (no data)
AFTER: Real-time dashboard, quality indicators from day 1
VALUE: Better hires = $10,000-$50,000 per bad hire avoided
```

---

## Revenue Projection

### Assumptions
- Average company: 50 hires/year
- Average cost-per-hire: $4,700 (SHRM)
- MyTegami improves quality-of-hire by 20%
- 20% fewer bad hires = 10 bad hires avoided
- Each bad hire costs $50,000

### Value to Customer
```
10 bad hires avoided × $50,000 = $500,000 saved/year
MyTegami cost: $6,000/year (Pro plan)
ROI: 83x
```

### Revenue Model
```
Starter (100 customers × $99/mo)  = $118,800/year
Pro (50 customers × $499/mo)      = $299,400/year
Enterprise (10 × $2,000/mo)       = $240,000/year
Agency (5 × $999/mo)              = $59,940/year
────────────────────────────────────
Total ARR: $718,140/year
```

---

## MVP Roadmap — What to Build First

### Phase 1: Core Value (Weeks 1-4)
- [ ] Auto-screen all incoming applications
- [ ] Candidate ranking by fit score
- [ ] Shortlist sharing with hiring manager
- [ ] Hiring manager feedback (approve/reject)
- [ ] Pipeline funnel dashboard

### Phase 2: Workflow (Weeks 5-8)
- [ ] Candidate notes
- [ ] Bulk actions (reject, shortlist, email)
- [ ] Rejection email templates
- [ ] Screening SLA alerts
- [ ] Duplicate detection

### Phase 3: Intelligence (Weeks 9-12)
- [ ] Interview question generation
- [ ] Side-by-side candidate comparison
- [ ] Source effectiveness reporting
- [ ] Custom scoring weights

### Phase 4: Integration (Weeks 13-16)
- [ ] ATS integration (Greenhouse/Lever)
- [ ] Slack notifications
- [ ] Zapier/Make

### Phase 5: Enterprise (Weeks 17-20)
- [ ] SSO/SAML
- [ ] SOC 2 compliance
- [ ] Audit trail
- [ ] White-label reports
