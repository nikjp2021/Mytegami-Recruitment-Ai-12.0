# Governance

## Rules
1. Ship working code, not perfect code
2. Every feature must prove ROI or it doesn't ship
3. No feature takes more than 3 days to build
4. If it doesn't make money, it waits
5. Security holes get fixed immediately

## Code Standards
- TypeScript strict mode
- No `any` types
- Express middleware: `requireAuth` → `requireOrg` → `requireRole`
- All queries scoped by `orgId`
- Error responses: `{ error: string }`
- Success responses: data object

## Branch Strategy
```
main → develop → feature/xxx → merge back
```
No long-lived branches. No force-push to main.

## Pre-Deploy Checklist
- [ ] `tsc --noEmit` passes
- [ ] `vite build` succeeds
- [ ] No secrets in code
- [ ] CORS configured
- [ ] Database migrations applied
- [ ] Gemini API key configured in `server/.env`

## What We Don't Do
- No premature optimization
- No features nobody asked for
- No frameworks we don't need
- No meetings that could be a Slack message
- No documentation that could be a code comment
