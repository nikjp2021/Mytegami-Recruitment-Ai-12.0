# MyTegami — Lean Product Plan

## One-Line Pitch
"MyTegami prevents bad hires. Every candidate is validated through AI analysis, skills assessment, and outcome tracking — so you only hire people who succeed."

## Who Pays
The CFO. Not the recruiter. The person who signs the check.

## What They Want to Know
"How much money did you save us last quarter?"

## The Answer We Give
"MyTegami prevented 15 bad hires this quarter. At $500K cost per bad hire, that's $7.5M saved. You paid us $15K. That's 500x ROI."

---

## What We Build — 3 Sprints, Then Sell

### Sprint 1: Make It Work (Week 1-2)
Ship the core loop that proves value.

| What | Why | Done When |
|------|-----|-----------|
| Auto-screen inbound applications | Recruiter can't manually paste 250 resumes | Every email/webhook/bulk upload triggers analysis automatically |
| Candidate ranked list | Recruiter needs to see who's best, not who applied first | Job post page shows candidates sorted by fit score |
| Shortlist + share | Hiring manager won't trust analysis without seeing it | Recruiter clicks "shortlist" → gets shareable link → hiring manager reviews |
| Fix security holes | Can't sell to enterprise with exposed API keys | No secrets in frontend, rate limiting on auth |

**Exit criteria**: A recruiter can sign up, create a job post, receive applications, see them ranked, and share with a hiring manager. All working. No manual steps.

### Sprint 2: Prove It Works (Week 3-4)
Track outcomes so we can prove ROI.

| What | Why | Done When |
|------|-----|-----------|
| Outcome tracking | CFO won't pay without proof | Every hire linked to screening score. 90-day check-in shows performance |
| Financial dashboard | CFO speaks money, not features | Dashboard shows: bad hires prevented, money saved, ROI multiple |
| Hiring templates | Recruiter shouldn't spend 4 hours configuring each job | 10 pre-built templates for common roles. Click → deploy → start receiving |
| Candidate communication | Candidates email "where is my application?" → wastes recruiter time | Auto-acknowledgment email on apply. Status page for candidates |

**Exit criteria**: We can show a CFO a dashboard that says "MyTegami saved you $X this quarter with Y% ROI."

### Sprint 3: Close the Deal (Week 5-6)
Make it easy to buy and impossible to leave.

| What | Why | Done When |
|------|-----|-----------|
| Pricing page | Can't sell without a price | 3 tiers: Starter ($99/mo), Pro ($499/mo), Enterprise (custom) |
| Onboarding flow | First-time user must see value in 5 minutes | Guided tour: create job post → see first analysis → understand score |
| PDF report export | Hiring managers want to share results with leadership | One-click PDF with analysis results, scores, recommendation |
| Skills assessment | Resume says one thing, candidate can do another | 5-question assessment per job post. Score combined with resume analysis |

**Exit criteria**: A stranger can sign up, run their first analysis, understand the value, and enter credit card info.

---

## What We DON'T Build (Yet)

| Feature | Why Not Now |
|---------|-------------|
| Video interview analysis | Too complex for MVP. Add after 10 paying customers prove the model |
| ATS integration | Nice-to-have, not need-to-have. Webhook is enough for now |
| SSO/SAML | Enterprise feature. Don't build until enterprise asks |
| Dark mode | Cosmetic. Ship without it |
| Mobile app | Web is fine for recruiters at desks |
| Custom report builder | PDF export is enough for now |
| SOC 2 compliance | Only needed for enterprise. Cross that bridge later |
| Multi-language | English only for MVP |

---

## The Numbers That Matter

### Unit Economics
```
Cost to serve 1 customer (Gemini API + Neon DB): ~$5/month
Price to customer: $99-$499/month
Gross margin: 95%+
```

### Revenue Targets
```
Month 1: 5 customers × $499 = $2,495 MRR
Month 3: 20 customers × $499 = $9,980 MRR
Month 6: 50 customers × $499 = $24,950 MRR
Month 12: 100 customers × $499 = $49,900 MRR
```

### Customer Acquisition
```
Channel 1: LinkedIn posts about "bad hire costs" (free)
Channel 2: Product Hunt launch (free)
Channel 3: Recruiter communities (free)
Channel 4: Cold outreach to HR leaders (free)
Target: 5 customers in first 30 days
```

---

## Success Criteria — When Do We Know It Works?

### Week 2: Product Works
- [ ] Auto-screening works end-to-end
- [ ] Candidate ranking works
- [ ] Shortlist sharing works
- [ ] Security holes fixed

### Week 4: Value Proven
- [ ] Outcome tracking works
- [ ] Financial dashboard shows ROI
- [ ] 3 beta customers using it daily
- [ ] 1 customer says "this saved me money"

### Week 6: Revenue Starts
- [ ] Pricing page live
- [ ] 5 paying customers
- [ ] $2,500 MRR
- [ ] 1 customer willing to be a case study

### Week 12: Product-Market Fit
- [ ] 20 paying customers
- [ ] $10,000 MRR
- [ ] Net revenue retention > 100% (customers upgrade)
- [ ] 3 customers refer others

---

## The Lean Tech Stack

Keep what works. Fix what's broken. Don't add anything new.

| Layer | Current | Keep? | Why |
|-------|---------|-------|-----|
| Frontend | React + Vite + Tailwind | Yes | Fast, works, no reason to change |
| Backend | Express + TypeScript | Yes | Simple, we know it |
| Auth | Better Auth | Yes | Works, session-based |
| DB | Neon PostgreSQL | Yes | Serverless, scales |
| AI | Gemini 3.5 Flash Lite | Yes | Fast, cheap, good enough |
| ORM | Drizzle | Yes | Type-safe, works |

### What We Add
| Addition | Why | Effort |
|----------|-----|--------|
| `hire_outcomes` table | Track what happens after hire | 1 day |
| `prediction_logs` table | Prove our predictions are correct | 1 day |
| Financial dashboard | Show CFO the money saved | 2 days |
| Shortlist feature | Recruiter → Hiring Manager workflow | 2 days |
| Auto-screening trigger | Run analysis on every inbound | 1 day |
| Pricing page | Actually sell the product | 1 day |
| Onboarding tour | First-time user experience | 1 day |
| Skills assessment | Validate what candidates can DO | 3 days |

---

## Weekly Standup — What Are We Doing This Week?

### Week 1: Security + Auto-Screening
- Remove exposed API key from frontend
- Add rate limiting to auth
- Wire inbound_messages → analysis pipeline (auto-trigger)
- Candidate list view with sorting by score

### Week 2: Shortlist + Hiring Manager
- Shortlist table (mark candidates as shortlisted/rejected)
- Shareable shortlist link (view-only, no auth needed)
- Hiring manager feedback (approve/reject with notes)
- Fix broken PDF parsing in InputPanel

### Week 3: Outcome Tracking
- hire_outcomes table + API
- prediction_logs table + API
- Financial dashboard page
- ROI calculation logic

### Week 4: Templates + Communication
- 10 hiring templates (pre-built for common roles)
- One-click template deployment
- Auto-acknowledgment emails to candidates
- Candidate status page (token-based)

### Week 5: Pricing + Onboarding
- Pricing page with 3 tiers
- Stripe integration (or manual for now)
- Onboarding tour (guided first experience)
- PDF report export

### Week 6: Skills Assessment + Polish
- Skills assessment module (5 questions per job)
- Combined scoring (resume + assessment)
- End-to-end testing
- Deploy to production
