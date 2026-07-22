# MyTegami — Data Privacy & Candidate Data Compliance

## What We Store

### Candidate Data Categories

| Data Type | Examples | Sensitivity | Legal Classification |
|-----------|---------|-------------|---------------------|
| **Identity** | Name, email, phone, photo | HIGH | PII (all jurisdictions) |
| **Resume** | Work history, education, skills | HIGH | PII (contains identity) |
| **Cover Letter** | Personal statement | MEDIUM | PII |
| **Video** | Facial features, voice, speech | CRITICAL | Biometric data (some jurisdictions) |
| **AI Scores** | Screening results, recommendations | MEDIUM | Automated decision output |
| **Consent Records** | What candidate agreed to | HIGH | Legal evidence |
| **Communications** | Emails, notes, feedback | MEDIUM | PII |

### Where Data Is Stored

| Data | Storage Location | Jurisdiction | Encryption |
|------|-----------------|-------------|------------|
| User accounts | Neon PostgreSQL | US | At rest + in transit |
| Organization data | Neon PostgreSQL | US | At rest + in transit |
| Resume text | Neon PostgreSQL | US | At rest + in transit |
| Cover letter text | Neon PostgreSQL | US | At rest + in transit |
| AI analysis results | Neon PostgreSQL | US | At rest + in transit |
| Inbound messages | Neon PostgreSQL | US | At rest + in transit |
| Audit logs | Neon PostgreSQL | US | At rest + in transit |

**Note**: Resume and cover letter content is parsed server-side and stored as text in the database. Original files are not persisted.

---

## Country-by-Country Data Privacy Rules

### European Union (GDPR)

**Law**: General Data Protection Regulation (EU) 2016/679
**Applies to**: Any candidate in the EU, regardless of where the company is based

#### Data Storage Rules

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Lawful basis** | Must have legal basis to store data | Consent (Article 6(1)(a)) + Legitimate interest (Article 6(1)(f)) |
| **Purpose limitation** | Store only for stated purpose | Store only for hiring purposes. No secondary use. |
| **Data minimization** | Collect only what's necessary | Don't collect: age, photo, marital status, religion |
| **Storage limitation** | Don't keep longer than needed | Auto-delete after configurable period (default 12 months) |
| **Accuracy** | Keep data accurate | Allow candidates to update their data |
| **Integrity** | Protect data from unauthorized access | Encryption, access controls, audit logging |

#### Cross-Border Transfer Rules

```
EU candidate data → US storage = REQUIRES:

1. Standard Contractual Clauses (SCCs)
   → We sign SCCs with Neon and Cloudflare
   → Customer signs DPA with us

2. Transfer Impact Assessment
   → Assess US surveillance laws
   → Implement supplementary measures

3. OR: Data stays in EU
   → Use EU-region Neon database
   → Use EU-region Cloudflare R2
   → Higher cost, but simpler compliance
```

**Decision**: Offer EU-region storage option for EU customers. Extra $20/month.

#### Candidate Rights Under GDPR

| Right | What It Means | How We Implement |
|-------|--------------|------------------|
| **Right to access** (Art. 15) | Candidate can request all data we have | Candidate portal: show all stored data |
| **Right to rectification** (Art. 16) | Candidate can correct inaccurate data | Candidate portal: edit profile |
| **Right to erasure** (Art. 17) | Candidate can request deletion | Candidate portal: delete my data |
| **Right to restrict processing** (Art. 18) | Candidate can pause processing | Candidate portal: freeze my data |
| **Right to data portability** (Art. 20) | Candidate can export their data | Candidate portal: download JSON/CSV |
| **Right to object** (Art. 21) | Candidate can object to AI processing | Candidate portal: opt out of AI |
| **Right re: automated decisions** (Art. 22) | Candidate can request human review | Always offer human review option |

#### GDPR Fines
```
Tier 1: €10M or 2% of global turnover (less serious)
Tier 2: €20M or 4% of global turnover (serious)
Tier 3: €35M or 7% of global turnover (very serious — AI Act)

For a startup doing $1M revenue:
  Tier 1: €10,000
  Tier 2: €40,000
  Tier 3: €70,000

For a company doing $100M revenue:
  Tier 1: €2M
  Tier 2: €4M
  Tier 3: €7M
```

---

### United States (CCPA/CPRA + State Laws)

**Law**: California Consumer Privacy Act (CCPA) + California Privacy Rights Act (CPRA)
**Applies to**: California residents. Other states have similar laws.

#### Data Storage Rules

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Notice at collection** | Tell consumer what data is collected and why | Privacy policy link on application form |
| **Right to know** | Consumer can request data collected | Candidate portal: show all data |
| **Right to delete** | Consumer can request deletion | Candidate portal: delete my data |
| **Right to opt-out** | Consumer can opt-out of sale/sharing | We don't sell data. No opt-out needed. |
| **Right to non-discrimination** | Can't penalize for exercising rights | Same treatment whether they exercise rights or not |
| **Data minimization** | Collect only what's necessary | Don't collect unnecessary PII |

#### State-by-State Comparison

| State | Law | Key Differences |
|-------|-----|----------------|
| **California** | CCPA/CPRA | Most comprehensive. 5M+ revenue threshold. |
| **Virginia** | VCDPA | Similar to CCPA. No revenue threshold. |
| **Colorado** | CPA | Similar to CCPA. Includes AI profiling rules. |
| **Connecticut** | CTDPA | Similar to CCPA. Includes AI rules. |
| **Utah** | UCPA | Weaker than CCPA. Fewer rights. |
| **Texas** | TDPSA | Includes AI disclosure requirement. |
| **Oregon** | OCPA | Includes sensitive data protections. |
| **Montana** | MCDPA | Includes profiling opt-out. |
| **Iowa** | IPA | Weaker than CCPA. |
| **Indiana** | IPA | Weaker than CCPA. |

**Best Practice**: Comply with CCPA (strictest) → automatically comply with all other states.

#### Illinois BIPA (Biometric Information Privacy Act)

```
CRITICAL: Video recordings may be "biometric data" under BIPA.

BIPA Requirements:
1. Written consent before collecting biometric data
2. Purpose and retention period disclosed
3. No sale or profit from biometric data
4. Destroy when purpose is fulfilled or within 3 years
5. Protect with reasonable security

Penalty: $1,000 per negligent violation, $5,000 per intentional violation

EXAMPLE: Candidate sues because video was stored without BIPA consent
Settlement: $500-$5,000 per candidate
If 1,000 candidates: $500K-$5M
```

**Decision**: Require explicit consent for video recording. Don't collect video from Illinois candidates without consent.

---

### India (DPDP Act 2023)

**Law**: Digital Personal Data Protection Act 2023
**Applies to**: Any data processing in India, or processing data of Indian residents

#### Data Storage Rules

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Consent** | Clear, specific, informed consent | Consent form in application |
| **Purpose limitation** | Process only for stated purpose | Hiring only. No secondary use. |
| **Data minimization** | Collect only what's necessary | Don't collect unnecessary PII |
| **Accuracy** | Keep data accurate | Allow candidate updates |
| **Storage limitation** | Don't keep longer than needed | Auto-delete after retention period |
| **Security** | Implement reasonable security | Encryption, access controls |
| **Breach notification** | Notify authority within 72 hours | Incident response plan |

#### India-Specific Requirements

```
Section 5: Consent
  → Must be free, specific, informed, unconditional
  → Must be demonstrable (we can prove consent was given)
  → Candidate can withdraw consent at any time

Section 6: Purpose Limitation
  → Process only for the purpose consent was given
  → Hiring purposes only

Section 8: Data Principal Rights
  → Right to access information about processing
  → Right to correction and erasure
  → Right to grievance redressal
  → Right to nominate (who handles data after death)

Section 16: Cross-Border Transfer
  → Personal data can be transferred outside India
  → EXCEPT to countries restricted by government
  → Currently: No restrictions (but may change)
```

#### India Penalties

```
Failure to take reasonable security: ₹250 Crore (~$30M)
Failure to notify breach: ₹200 Crore (~$24M)
Non-compliance with data principal rights: ₹50 Crore (~$6M)
```

---

### Brazil (LGPD)

**Law**: Lei Geral de Proteção de Dados (LGPD)
**Applies to**: Any data processing in Brazil, or processing data of Brazilian residents

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Legal basis** | Must have legal basis (consent, contract, etc.) | Consent + legitimate interest |
| **Data minimization** | Collect only what's necessary | Minimal PII collection |
| **Purpose limitation** | Process only for stated purpose | Hiring only |
| **Transparency** | Tell data subjects what you do with their data | Privacy policy in Portuguese |
| **Security** | Implement technical and organizational measures | Encryption, access controls |
| **Breach notification** | Notify authority "within a reasonable time" | 72 hours |
| **DPO** | Appoint Data Protection Officer | Required if processing sensitive data |

#### LGPD Penalties

```
Up to 2% of revenue in Brazil, capped at R$50 million (~$10M) per violation
```

---

### United Kingdom (UK GDPR + Data Protection Act 2018)

**Law**: UK GDPR (post-Brexit version of EU GDPR)

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Same as EU GDPR** | All EU GDPR rules apply | Same compliance measures |
| **ICO registration** | Register with Information Commissioner's Office | Required if processing UK resident data |
| **DPIA** | Data Protection Impact Assessment | Required for high-risk processing (AI hiring) |

---

### Canada (PIPEDA + Provincial Laws)

**Law**: Personal Information Protection and Electronic Documents Act

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Consent** | Meaningful consent required | Clear consent form |
| **Purpose** | Identify purposes at collection | State purpose: "for hiring evaluation" |
| **Limiting collection** | Collect only what's necessary | Minimal PII |
| **Limiting use** | Use only for stated purpose | Hiring only |
| **Safeguards** | Protect with appropriate security | Encryption, access controls |
| **Individual access** | Provide access to personal data | Candidate portal |
| **Challenging compliance** | Provide recourse for complaints | Grievance process |

---

### Australia (Privacy Act 1988 + APPs)

**Law**: Privacy Act 1988 + Australian Privacy Principles

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Collection** | Collect only necessary data | Minimal PII |
| **Notice** | Tell individuals why data is collected | Privacy policy |
| **Use** | Use only for stated purpose | Hiring only |
| **Disclosure** | Don't disclose without consent | No third-party sharing |
| **Security** | Protect from misuse, loss, unauthorized access | Encryption, access controls |
| **Cross-border** | Take reasonable steps to ensure overseas recipients comply | DPA with storage providers |

---

### South Africa (POPIA)

**Law**: Protection of Personal Information Act 2013

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Consent** | Consent or legitimate reason to process | Consent form |
| **Purpose** | Process only for specific purpose | Hiring only |
| **Minimization** | Collect only what's needed | Minimal PII |
| **Security** | Appropriate technical and organizational measures | Encryption, access controls |
| **Breach notification** | Notify regulator as soon as reasonably possible | 72 hours |
| **Data subject rights** | Access, correction, deletion | Candidate portal |

---

### Japan (APPI)

**Law**: Act on Protection of Personal Information

| Rule | Requirement | How We Comply |
|------|-------------|---------------|
| **Purpose** | Specify purpose at collection | State purpose: hiring evaluation |
| **Consent** | Consent for cross-border transfer | DPA with storage providers |
| **Security** | Prevent unauthorized access, leakage | Encryption, access controls |
| **Breach notification** | Notify PPC and individuals | 3-5 days |
| **Data subject rights** | Disclosure, correction, deletion | Candidate portal |

---

## Cross-Border Data Transfer Rules

### The Problem

```
Candidate in Germany → Applies to US company → Data stored in US

This is a CROSS-BORDER TRANSFER and requires legal mechanism.
```

### Transfer Mechanisms

| Mechanism | Where It Applies | What It Means |
|-----------|-----------------|---------------|
| **Standard Contractual Clauses (SCCs)** | EU → Any country | Contractual commitment to protect data |
| **Adequacy Decision** | EU → Approved countries | EU says country is safe (UK, Japan, etc.) |
| **Binding Corporate Rules (BCRs)** | Within multinational | Internal rules approved by regulator |
| **Consent** | All jurisdictions | Candidate explicitly consents to transfer |
| **Contractual Necessity** | EU | Transfer needed to perform contract |

### Our Transfer Strategy

```
PRIMARY: Use SCCs with storage provider
  → Neon: US-based, SCCs in place

FUTURE: When video module is built
  → Cloudflare R2 for video storage (SCCs in place)
  → Neon EU region (Frankfurt) for EU customers
```

---

## Video Recording Laws (Critical)

### Two-Party vs One-Party Consent

| Jurisdiction | Rule | What It Means |
|-------------|------|---------------|
| **Federal (US)** | One-party consent | Only one party needs to consent |
| **Illinois** | Two-party consent (BIPA) | Both parties must consent to biometric data |
| **Maryland** | Two-party consent | Both parties must consent |
| **California** | One-party consent | But BIPA may apply to facial recognition |
| **New York** | One-party consent | But NYC LL144 requires disclosure |
| **EU** | Consent required | Explicit consent for video + AI analysis |
| **India** | Consent required | Explicit consent for video recording |
| **UK** | Consent required | Explicit consent for video + AI |

### Our Video Consent Strategy

```
BEFORE recording:
1. Show consent form: "We will record and analyze your video"
2. Explain: "AI will analyze your communication, confidence, and content"
3. Explain: "Video will be stored for [retention period]"
4. Get explicit consent (checkbox + timestamp)
5. Offer alternative: "You can skip video and submit text answers instead"

STORAGE:
- Video encrypted at rest (AES-256)
- Access restricted to authorized recruiters
- Auto-deleted after retention period
- Candidate can request deletion anytime
```

---

## Data Retention Rules

### By Jurisdiction

| Jurisdiction | Maximum Retention | Recommended |
|-------------|------------------|-------------|
| **EU (GDPR)** | No fixed limit, but "no longer than necessary" | 12 months for unsuccessful candidates |
| **US (CCPA)** | No federal limit | 12 months for unsuccessful candidates |
| **NYC (LL144)** | Audit records: 4 years | 4 years for AI audit logs |
| **Illinois (BIPA)** | 3 years or when purpose fulfilled | 3 years for video data |
| **India (DPDP)** | No fixed limit, but "no longer than necessary" | 12 months |
| **Brazil (LGPD)** | No fixed limit, but "no longer than necessary" | 12 months |

### Our Retention Strategy

```
CANDIDATE DATA (profile, resume, scores):
  - Unsuccessful candidates: Delete after 12 months
  - Successful candidates (hired): Keep for employment duration + 7 years (legal requirement)
  - Candidate can request deletion anytime

VIDEO DATA:
  - Delete after 90 days (or candidate request)
  - BIPA: Delete within 3 years maximum
  - Keep transcript (text) longer than video

AI AUDIT LOGS:
  - Keep for 4 years (NYC LL144 requirement)
  - Anonymize after 4 years

CONSENT RECORDS:
  - Keep for 4 years (proof of consent)
  - Never delete (legal evidence)
```

---

## What We Must Build

### 1. Data Residency Options

```sql
CREATE TABLE data_residency (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id),
  region TEXT NOT NULL, -- "us" | "eu" | "apac"
  storage_provider TEXT NOT NULL, -- "neon" | "cloudflare"
  encryption_key_id TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Candidate Data Export (GDPR Art. 20)

```
GET /api/candidates/:id/export
Response: JSON file with all candidate data
  - Profile (name, email, phone)
  - Resume text
  - AI scores and analysis
  - Consent records
  - Timeline of events
  - All communications
```

### 3. Candidate Data Deletion (GDPR Art. 17)

```
DELETE /api/candidates/:id
  → Delete profile
  → Delete resume
  → Delete video recordings
  → Delete AI scores
  → Keep: consent records (legal evidence)
  → Keep: audit logs (anonymized)
  → Log deletion in audit trail
```

### 4. Consent Management

```sql
CREATE TABLE data_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidates(id),
  consent_type TEXT NOT NULL, -- "data_collection", "ai_analysis", "video_recording", "cross_border_transfer"
  granted BOOLEAN NOT NULL,
  purpose TEXT NOT NULL, -- "hiring_evaluation"
  retention_period INT, -- days
  ip_address TEXT,
  user_agent TEXT,
  consent_text TEXT, -- exact text shown to candidate
  created_at TIMESTAMP DEFAULT NOW(),
  withdrawn_at TIMESTAMP -- NULL if still valid
);
```

### 5. Privacy Dashboard (Candidate-Facing)

```
┌─────────────────────────────────────────────────────────────────┐
│  Your Data on MyTegami                                           │
│                                                                  │
│  What we have:                                                   │
│  ✅ Name: Sarah Chen                                             │
│  ✅ Email: sarah@example.com                                     │
│  ✅ Resume: Uploaded 2026-06-15                                  │
│  ✅ AI Score: 87% (Technical Fit)                               │
│  ✅ Video Interview: Completed 2026-06-16                       │
│  ✅ Status: Under Review                                         │
│                                                                  │
│  What you can do:                                                │
│  [Download My Data]  [Correct My Data]  [Delete My Data]        │
│  [Withdraw AI Consent]  [Request Human Review]                   │
│                                                                  │
│  Data stored in: US (AWS us-east-1)                             │
│  Retention period: 12 months                                     │
│  Last updated: 2026-06-16                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Compliance Checklist (By Jurisdiction)

### Global (All Customers)

- [ ] Privacy Policy (multi-language)
- [ ] Terms of Service
- [ ] Consent forms (data collection, AI analysis, video recording)
- [ ] Candidate data export endpoint
- [ ] Candidate data deletion endpoint
- [ ] Consent management system
- [ ] Audit trail logging
- [ ] Encryption at rest and in transit
- [ ] Access controls (role-based)
- [ ] Breach notification process (72 hours)

### EU Customers

- [ ] Data Processing Agreement (DPA) template
- [ ] Standard Contractual Clauses (SCCs) with storage providers
- [ ] EU-region storage option
- [ ] Data Protection Impact Assessment (DPIA) template
- [ ] Right to explanation for AI decisions
- [ ] Human review option for all AI decisions

### US Customers

- [ ] CCPA/CPRA compliance (California)
- [ ] BIPA compliance (Illinois) — video consent
- [ ] NYC LL144 compliance — annual bias audit
- [ ] State-specific AI disclosure notices

### Other Jurisdictions

- [ ] India: DPDP Act compliance
- [ ] Brazil: LGPD compliance (Portuguese privacy policy)
- [ ] UK: UK GDPR compliance
- [ ] Canada: PIPEDA compliance
- [ ] Australia: Privacy Act compliance
- [ ] South Africa: POPIA compliance
- [ ] Japan: APPI compliance

---

## Estimated Effort

| Module | Effort |
|--------|--------|
| Data residency options | 1 week |
| Candidate data export | 2 days |
| Candidate data deletion | 2 days |
| Consent management | 1 week |
| Privacy dashboard | 1 week |
| Audit trail (enhanced) | 3 days |
| Breach notification system | 3 days |
| Legal review (per jurisdiction) | 2-4 weeks (external) |
| **Total (engineering)** | **4-5 weeks** |
| **Total (legal review)** | **2-4 weeks (external lawyer)** |
