# MyTegami — Pricing Model & Legal Compliance

## Pricing Philosophy

**Charge based on usage, not flat fee.** The customer pays for what they consume. The system eliminates bad candidates cheaply to control costs.

---

## The Smart Screening Pipeline

Not every candidate needs expensive analysis. The system uses a 3-tier approach:

```
TIER 1: Pre-Screen (Cheap, Fast)
  Cost: $0.01 per candidate
  Time: <1 second
  What: Basic keyword matching, experience check, location filter
  Result: Obviously bad candidates eliminated (60-70% of applicants)

TIER 2: Full Analysis (Moderate)
  Cost: $0.10 per candidate
  Time: 5-10 seconds
  What: Gemini 5-step analysis pipeline
  Result: Detailed scores, recommendation, red flags

TIER 3: Deep Validation (Expensive)
  Cost: $0.50 per candidate
  Time: 30-60 seconds
  What: Full analysis + video interview + skills assessment
  Result: Complete candidate profile with video
```

### Cost Model per 100 Candidates

```
Typical distribution:
  60% fail pre-screen (Tier 1 only)  → 60 × $0.01 = $0.60
  30% pass to full analysis (Tier 2) → 30 × $0.10 = $3.00
  10% get deep validation (Tier 3)   → 10 × $0.50 = $5.00
  ─────────────────────────────────────────────────
  Total cost for 100 candidates: $8.60
  Average cost per candidate: $0.086
```

---

## Pricing Tiers

### Pay-As-You-Go (No Commitment)
| Item | Price | Notes |
|------|-------|-------|
| Pre-screen | $0.01/candidate | Tier 1 only |
| Full analysis | $0.10/candidate | Tier 1 + 2 |
| Deep validation | $0.50/candidate | Tier 1 + 2 + 3 |
| Video interview | $0.25/interview | Storage + analysis |
| Skills assessment | $0.15/assessment | Gemini generation + scoring |
| Storage | $0.02/GB/month | Candidate files, videos |

### Starter Pack ($49/month)
- 500 pre-screens included
- 100 full analyses included
- 20 deep validations included
- Overages at pay-as-you-go rates
- Email support

### Professional ($199/month)
- 2,000 pre-screens included
- 500 full analyses included
- 100 deep validations included
- 50 video interviews included
- Priority support

### Business ($499/month)
- 10,000 pre-screens included
- 2,000 full analyses included
- 500 deep validations included
- 200 video interviews included
- Dedicated support

### Enterprise (Custom)
- Volume discounts
- SLA guarantees
- Custom integrations
- Dedicated account manager

---

## Why This Works for the Customer

### Scenario 1: Small Startup (10 hires/year)
```
Expected applicants: 500/year (50 per role)
Cost: 500 × $0.08 avg = $43/year
Pay-as-you-go: $43/year
Or Starter Pack: $49/month = $588/year (overkill)

Best option: Pay-as-you-go
```

### Scenario 2: Growing Company (50 hires/year)
```
Expected applicants: 5,000/year (100 per role)
Cost: 5,000 × $0.08 avg = $400/year
Pay-as-you-go: $400/year
Or Professional: $199/month = $2,388/year

Best option: Professional (includes support + features)
```

### Scenario 3: Agency (200 hires/year for clients)
```
Expected applicants: 20,000/year
Cost: 20,000 × $0.08 avg = $1,600/year
Pay-as-you-go: $1,600/year
Or Business: $499/month = $5,988/year

Best option: Business (includes all features + volume pricing)
```

---

## Cost Protection for Us

### How We Don't Lose Money

```
Revenue per candidate (average): $0.08-0.50
Cost per candidate (Gemini + storage): $0.05-0.15
Gross margin: 70-85%

Even worst case (100% deep validation):
  Revenue: $0.50/candidate
  Cost: $0.15/candidate
  Margin: $0.35/candidate (70%)
```

### The Elimination Savings

```
Without smart screening:
  100 candidates × $0.10 (full analysis) = $10.00 cost

With smart screening:
  60 × $0.01 (pre-screen) = $0.60
  30 × $0.10 (full) = $3.00
  10 × $0.50 (deep) = $5.00
  Total: $8.60 cost

Savings: $1.40 per 100 candidates (14%)
```

### Volume Discounts (We Still Win)

```
Customer sends 10,000 candidates/month
  Revenue: 10,000 × $0.08 = $800/month
  Cost: 10,000 × $0.05 = $500/month
  Margin: $300/month (37.5%)

At scale, our Gemini costs decrease (volume pricing)
Customer gets better rates (loyalty)
Both win.
```

---

## Legal Compliance — By Geography

### European Union (GDPR + AI Act)

#### What Applies
- **GDPR** (General Data Protection Regulation) — Data privacy
- **EU AI Act** — AI in hiring is classified as "HIGH RISK"

#### Requirements

| Requirement | What It Means | How We Comply |
|-------------|--------------|---------------|
| **Transparency** | Candidates must know AI is used | Clear disclosure on application form: "We use AI to analyze applications" |
| **Right to explanation** | Candidates can ask why they were rejected | Provide explanation: "Your application scored below threshold because..." |
| **Human oversight** | Final hiring decision must be human | System recommends, human decides. Never auto-reject without human review |
| **Bias testing** | AI must not discriminate | Regular bias audits across gender, race, age, disability |
| **Data minimization** | Only collect what's necessary | Don't collect unnecessary personal data |
| **Consent** | Must have lawful basis for processing | Explicit consent for AI analysis at application time |
| **Data retention** | Don't keep data longer than needed | Auto-delete after 12 months (configurable) |
| **DPIA** | Data Protection Impact Assessment | Required before deploying AI in hiring |
| **Right to object** | Candidate can opt out of AI analysis | Allow manual review request |

#### EU AI Act Specific (High-Risk AI)
```
Article 14: Human oversight
  → Must have human review capability
  → Candidate can request human review

Article 13: Transparency
  → Must inform candidates about AI use
  → Must explain how AI makes decisions

Article 11: Record-keeping
  → Must log all AI decisions
  → Must keep audit trail

Article 9: Risk management
  → Must test for bias regularly
  → Must document risk mitigation
```

#### Penalty for Non-Compliance
- Up to €35 million or 7% of global annual turnover
- **This is not optional. We MUST comply.**

---

### United States (EEOC + State Laws)

#### Federal Level

| Law | What It Says | How We Comply |
|-----|-------------|---------------|
| **Title VII** | No discrimination based on race, color, religion, sex, national origin | Bias testing, disparate impact analysis |
| **ADA** | No discrimination based on disability | Accessibility, reasonable accommodations |
| **ADEA** | No discrimination based on age (40+) | Age bias testing |
| **EEOC Guidance** | AI tools must not have disparate impact | Regular audits, document fairness |

#### State Laws (Critical)

| State | Law | Requirement |
|-------|-----|-------------|
| **Illinois** | AI Video Interview Act | Must get consent before AI analyzes video interviews. Must tell candidate AI is being used. |
| **Maryland** | HB 1202 | Must get consent before using facial recognition in hiring |
| **New York City** | Local Law 144 | Must audit automated employment tools for bias annually. Must notify candidates. |
| **California** | CCPA/CPRA | Candidates can request data deletion. Must disclose data collection. |
| **Colorado** | SB 21-169 | Must disclose AI use in hiring decisions |
| **Connecticut** | HB 6534 | Must notify candidates of AI use in hiring |
| **Texas** | HB 4390 | Must disclose AI use, provide alternative process |

#### NYC Local Law 144 (Most Stringent)
```
Requirements:
1. Annual bias audit by independent auditor
2. Publish audit results on website
3. Notify candidates that automated decision tool is used
4. Allow candidates to request alternative process
5. Keep audit records for 4 years

Penalty: $500 per violation per candidate
```

#### EEOC Enforcement
```
If AI tool has disparate impact:
1. EEOC can investigate
2. Company must prove tool is job-related and consistent with business necessity
3. If can't prove → discrimination lawsuit
4. Average settlement: $300K-$1M+
```

---

### United Kingdom (Equality Act + UK GDPR)

| Requirement | How We Comply |
|-------------|---------------|
| **Equality Act 2010** | No discrimination. Justify any indirect discrimination. |
| **UK GDPR** | Same as EU GDPR (data protection) |
| **ICO Guidance** | Transparency about AI use, human oversight |
| **EHRC Guidance** | Regular bias testing, document fairness |

---

### India (DPDP Act + IT Act)

| Requirement | How We Comply |
|-------------|---------------|
| **Digital Personal Data Protection Act 2023** | Consent required, data minimization, purpose limitation |
| **Information Technology Act** | Reasonable security practices |
| **Section 43A** | Compensation for negligence in data protection |
| **No specific AI hiring law** | But general anti-discrimination applies |

---

### Australia (Privacy Act + Anti-Discrimination)

| Requirement | How We Comply |
|-------------|---------------|
| **Privacy Act 1988** | Collect only necessary data, tell candidates why |
| **Australian Human Rights Commission** | No discrimination |
| **AI Ethics Framework** | Voluntary but recommended: transparency, fairness, accountability |

---

## Legal Compliance Checklist

### Before Launch (Must Complete)

- [ ] **Privacy Policy** — Updated to disclose AI use in hiring
- [ ] **Terms of Service** — Updated to cover AI analysis
- [ ] **Candidate Consent** — Explicit consent form for AI analysis
- [ ] **AI Disclosure Notice** — "We use AI to analyze applications" on every application form
- [ ] **Right to Human Review** — Candidates can request human review instead of AI
- [ ] **Data Retention Policy** — Auto-delete after configurable period (default 12 months)
- [ ] **Audit Trail** — Log all AI decisions with timestamps
- [ ] **Bias Testing Framework** — Regular testing across demographics
- [ ] **DPIA Template** — For EU customers
- [ ] **Cookie Policy** — If using tracking

### Ongoing (Quarterly)

- [ ] Bias audit (NYC LL144 requires annual)
- [ ] Data retention cleanup
- [ ] Consent records audit
- [ ] Security review

### Per Customer (Onboarding)

- [ ] Confirm customer has legal basis for AI hiring
- [ ] Confirm customer will notify candidates
- [ ] Confirm customer will provide human review option
- [ ] Sign Data Processing Agreement (DPA) for EU customers

---

## What We Build for Legal Compliance

### 1. Consent Management
```sql
CREATE TABLE candidate_consents (
  id UUID PRIMARY KEY,
  candidate_id UUID REFERENCES candidates(id),
  consent_type TEXT NOT NULL, -- "ai_analysis", "video_recording", "data_retention"
  granted BOOLEAN NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Audit Trail
```sql
CREATE TABLE ai_audit_log (
  id UUID PRIMARY KEY,
  org_id UUID REFERENCES organizations(id),
  candidate_id UUID REFERENCES candidates(id),
  action TEXT NOT NULL, -- "pre_screen", "full_analysis", "video_analysis", "recommendation"
  input_hash TEXT, -- hash of input data
  output_summary JSONB, -- scores, recommendation
  model_version TEXT, -- "gemini-3.5-flash-lite"
  tokens_used INT,
  cost_usd DECIMAL(10,4),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 3. Bias Monitoring
```sql
CREATE TABLE bias_audit (
  id UUID PRIMARY KEY,
  org_id UUID REFERENCES organizations(id),
  audit_date DATE,
  total_candidates INT,
  demographic_breakdown JSONB, -- gender, race, age groups
  pass_rates_by_group JSONB, -- pass rates per demographic
  disparate_impact_ratio DECIMAL(5,4), -- 0.8-1.25 is acceptable
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 4. Candidate Rights Portal
- Public page where candidates can:
  - Request explanation of AI decision
  - Request human review
  - Request data deletion
  - View what data we have about them

---

## Pricing Model Summary

```
PAY-AS-YOU-GO:
  Pre-screen:     $0.01/candidate
  Full analysis:  $0.10/candidate
  Deep validation: $0.50/candidate
  Video interview: $0.25/interview
  Skills assessment: $0.15/assessment

BUNDLED PACKS:
  Starter ($49/mo):   500 pre + 100 full + 20 deep
  Pro ($199/mo):      2K pre + 500 full + 100 deep + 50 video
  Business ($499/mo): 10K pre + 2K full + 500 deep + 200 video

COST PROTECTION:
  Smart screening eliminates 60-70% of candidates cheaply
  Average cost per candidate: $0.08
  Average revenue per candidate: $0.15-0.50
  Gross margin: 70-85%
```

---

## Next Steps

1. Legal review by employment lawyer (per jurisdiction)
2. Build consent management module
3. Build audit trail module
4. Build bias testing framework
5. Build candidate rights portal
6. Update privacy policy and ToS
7. Launch with pay-as-you-go pricing
