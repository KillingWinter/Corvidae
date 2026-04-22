# Nocturne — AI Essay Checker

## Original Problem Statement
> "I have the code already so make it into a app"

User provided a React component (essay checker with three tabs: Analyze, Rewrite & Spin, Grammar Fix) calling Anthropic directly from the frontend. Requested turn it into a real web app with a **dark theme featuring a small crow and moons**.

## Architecture
- **Frontend**: React (CRA + craco), single `App.js` containing the full essay UI + decorative SVG crow and moons. Calls backend via `REACT_APP_BACKEND_URL`.
- **Backend**: FastAPI, single endpoint `POST /api/llm/claude` that wraps `emergentintegrations.LlmChat` with `anthropic / claude-4-sonnet-20250514` using `EMERGENT_LLM_KEY`. Strips code fences before returning.
- **DB**: MongoDB available but currently unused (no persistence required for MVP).
- **LLM Key**: Emergent Universal Key (in `/app/backend/.env` as `EMERGENT_LLM_KEY`).

## User Personas
1. Students drafting essays — need grade + category feedback.
2. Writers / bloggers — want rewrites in different tones.
3. Anyone needing a quick grammar/spell/punctuation check.

## Core Requirements (Static)
- Three tabs: Analyze, Rewrite & Spin, Grammar Fix.
- Analyze → overall score, grade, reading level, 5 category scores, strengths, areas to improve, best line.
- Rewrite → 7 modes (standard, formal, casual, creative, concise, expand, fluency) with side-by-side diff + stats.
- Grammar Fix → corrected text + error-by-error diff (type-tagged: grammar/spelling/punctuation/style).
- Dark theme with crow + moons decorative aesthetic.

## Implemented (2026-01)
- [x] Backend Claude proxy endpoint `/api/llm/claude`
- [x] Frontend updated to call backend (API key no longer exposed)
- [x] Dark theme with ambient gradients + starfield
- [x] Decorative crow SVG (perched, gentle drift animation)
- [x] 4 moons (full, crescent, gibbous, crescent) with floating animation
- [x] All three tabs fully wired, results render correctly
- [x] Word/char counters, copy buttons, reset, "use rewritten/corrected" shortcuts
- [x] All interactive + key display elements have `data-testid`
- [x] Automated tests passed: backend pytest (5/5), frontend E2E (all tabs + decor)

## Backlog / Future
- **P1**: Persist essay history to MongoDB + "Recent essays" sidebar.
- **P1**: Export analysis as PDF / shareable image.
- **P2**: File upload (.docx/.txt) instead of paste-only.
- **P2**: Compare two essays side-by-side.
- **P2**: Multiple languages (currently English only).
- **P3**: Teacher mode (batch grade multiple essays, export CSV).

## Enhancement Idea
Add a **"Share my grade" card** (downloadable PNG with score + grade + crow-and-moon art) — students love sharing results, and each share is a free ad for the app 🪶
