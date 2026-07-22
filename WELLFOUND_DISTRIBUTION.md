# MyTegami + Wellfound — Distribution Strategy

## The Channel

**Wellfound** (formerly AngelList Talent) — startup job board with 2M+ developers and 134K new monthly users. Startups post jobs, candidates apply, Wellfound provides a free ATS.

## Why Wellfound Startups Are Our Buyer

| Signal | What It Means |
|--------|--------------|
| 134K new users/month | Startups are actively hiring |
| Free ATS included | They're already tracking candidates |
| Developer-focused | They need technical screening |
| Startup stage | Can't afford HireVue ($50K/yr) |
| Growth mode | Hiring fast, need efficiency |

## The Integration Flow

```
┌─────────────────────────────────────────────────────┐
│  WELLFOUND                                           │
│  Startup posts job → Candidates apply               │
│  Wellfound ATS tracks applicants                    │
└─────────────────────┬───────────────────────────────┘
                      │ Webhook / Email forwarding
                      ▼
┌─────────────────────────────────────────────────────┐
│  MYTEGAMI                                            │
│  1. Receives application                            │
│  2. Auto-screens resume (5-step Gemini pipeline)    │
│  3. Sends video interview link to candidate         │
│  4. Candidate records video answers                 │
│  5. AI analyzes video (communication, confidence)   │
│  6. Creates composite score: Resume + Video         │
│  7. Ranks candidate in pipeline                     │
│  8. Notifies recruiter: "Top candidate ready"       │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│  RECRUITER                                           │
│  Sees ranked candidates with:                       │
│  ✅ Resume analysis scores                          │
│  ✅ Video profile (watchable answers)               │
│  ✅ AI-generated interview questions                │
│  ✅ Communication/confidence scores                 │
│  ✅ Red flags                                       │
│  → Shortlists top 5 → Shares with hiring manager   │
└─────────────────────────────────────────────────────┘
```

## How to Distribute Through Wellfound

### Option 1: Wellfound Integration (If Available)
- Check if Wellfound has a tools/integrations marketplace
- List MyTegami as a screening/video interview tool
- Startups connect Wellfound → MyTegami via webhook

### Option 2: Direct Outreach to Wellfound Users
- Scrape/list startups actively hiring on Wellfound
- Cold outreach: "You're hiring on Wellfound. We auto-screen your applicants + add video profiles. Free trial."
- Target: startups with 10+ active job posts (they're hiring aggressively)

### Option 3: Content Marketing on Wellfound
- Publish articles on Wellfound's blog about "hire quality"
- Post about "why resume screening fails" and "video interview ROI"
- Link back to MyTegami's free trial

### Option 4: Wellfound API Integration
- If Wellfound has an API, build a native integration
- One-click: "Connect Wellfound" → auto-import candidates
- Even without API, email forwarding works

## The Pitch to Wellfound Startups

```
SUBJECT: Stop wasting hours on resume screening

Hi [Name],

I see you're hiring [Role] on Wellfound. Quick question:

How many hours does your team spend reviewing applicants per role?

Most startups spend 8-12 hours per role just screening resumes.
MyTegami auto-screens every applicant in 5 minutes and adds
a video interview profile — so you only interview people who
will actually succeed.

Companies using MyTegami:
✅ Screen 100 candidates in 2 hours (vs. 8 hours)
✅ Prevent bad hires that cost $300K+ each
✅ See video answers before scheduling interviews

Free trial: 20 analyses/month, no credit card.

Try it: [link]

— Nikhil, MyTegami
```

## Revenue from Wellfound Channel

```
Assumptions:
- 134K new Wellfound users/month
- 5% are actively hiring = 6,700 startups/month
- 1% convert to free trial = 67 trials/month
- 30% convert to paid = 20 paid customers/month
- Average plan: $499/mo

Revenue from Wellfound channel:
20 customers × $499 = $9,980 MRR = $119,760 ARR
```

## Competitive Advantage on Wellfound

| Tool | What They Offer | Price | MyTegami Advantage |
|------|----------------|-------|-------------------|
| Wellfound ATS | Basic applicant tracking | Free | We add AI screening + video |
| HireVue | Enterprise video interviews | $50K+/yr | We charge $499/mo |
| Spark Hire | Video screening | $299/mo | We add resume AI + outcomes |
| Greenhouse | Full ATS | $6K+/yr | We're focused on screening quality |

**MyTegami's edge**: We're the only tool that combines resume AI + video interviews + outcome tracking at startup pricing.

## Implementation Tasks

### Week 1-2: Build the Bridge
- [ ] Webhook endpoint that accepts Wellfound applications
- [ ] Email forwarding setup (forward Wellfound notifications → MyTegami)
- [ ] Auto-screening trigger for inbound applications
- [ ] Video interview link generation

### Week 3-4: Build the Video Module
- [ ] VideoInterviewPage.tsx (candidate-facing)
- [ ] MediaRecorder API integration
- [ ] Cloudflare R2 storage
- [ ] Gemini video analysis

### Week 5-6: Launch on Wellfound
- [ ] Cold outreach to 100 Wellfound startups
- [ ] Free trial setup (20 analyses/month)
- [ ] Landing page: "MyTegami for Wellfound"
- [ ] Case study from first customer
