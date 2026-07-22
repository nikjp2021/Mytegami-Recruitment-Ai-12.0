# CLAUDE.md — Rules for This Repository

## CRITICAL RULES — Never Break These

### 1. NEVER DELETE FILES WITHOUT EXPLICIT USER PERMISSION
- Do NOT run `rm`, `git rm`, `rm -rf` on any source file
- Do NOT use the Write tool to overwrite files with empty/stub content
- Do NOT close GitHub issues without the user saying "close issue #X"
- If you think a file should be deleted, ASK FIRST: "Should I delete [file]?"

### 2. NEVER CLOSE GITHUB ISSUES WITHOUT ASKING
- Do NOT run `gh issue close` unless the user explicitly says "close issue #N"
- Do NOT mark issues as "not planned" without permission
- You may CREATE issues, but closing requires user approval

### 3. NEVER OVERWRITE EXISTING DOCUMENTATION WITHOUT ASKING
- Do NOT rewrite PRODUCT.md, GOVERNANCE.md, IMPLEMENTATION.md, etc.
- You may APPEND to docs or CREATE new docs
- If a doc needs major changes, ask: "Should I update [file]?"

### 4. PRESERVE ALL EXISTING WORK
- Every file in this repo was created by the user or a previous session
- Treat every file as important — it may contain context you don't see
- Before modifying any file, READ it first to understand what it does

## What You MAY Do Freely

- Create NEW files (docs, components, routes, etc.)
- Add new code to existing files (append, don't replace)
- Run non-destructive commands: `npm install`, `npm run dev`, `npm run build`
- Read any file to understand the codebase
- Create GitHub issues (but not close them)
- Run `git status`, `git diff`, `git log`

## What Requires Permission

- Deleting any file → ask first
- Closing GitHub issues → ask first
- Rewriting existing documentation → ask first
- Running `rm`, `git rm`, `git checkout --` on user files → ask first
- Modifying package.json dependencies → ask first
- Changing database schema → ask first

## Git Safety

- NEVER use `git reset --hard`
- NEVER use `git push --force`
- NEVER use `git clean -fd` (deletes untracked files)
- ALWAYS create new commits, never amend
- Stage specific files, never `git add -A`

## Code Style

- TypeScript strict mode
- No `any` types in new code
- React functional components only
- Express middleware: requireAuth → requireOrg → requireRole
- All DB queries scoped by orgId
- Error responses: { error: string }
