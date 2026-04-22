# Corvidae Suite — Essay Checker + OriginScan

## Problem Statement
User provided two separate React apps ("essay checker" + "OriginScan AI detector") and wanted BOTH deployed as one site with a shared gothic bone/floral aesthetic. Both scripts originally called Anthropic directly from the frontend (exposed API key) — routed through a secure backend.

## Architecture
- **Frontend**: React + react-router-dom
  - `/` → `pages/EssayChecker.jsx` (Corvidae)
  - `/scan` → `pages/OriginScan.jsx`
  - Fixed `TopNav` component to switch between them
- **Backend**: FastAPI single endpoint `POST /api/llm/claude` wrapping `emergentintegrations.LlmChat` with `anthropic/claude-4-sonnet-20250514` via `EMERGENT_LLM_KEY`.
- **DB**: MongoDB available, unused (no persistence requirement yet).

## Features — Corvidae Essay Checker (`/`)
- 3 tabs: Analyze, Rewrite & Spin, Grammar Fix
- Analyze: overall score, grade, 5 category scores, strengths, areas-to-improve, best line
- Rewrite: 7 modes + side-by-side + stats + use-rewritten shortcut
- Grammar Fix: corrected text + typed diff list
- Decor: bone crow skulls (4 corners), floral sprigs, ash/ember particles, wine+bone ambient glows

## Features — OriginScan AI Detector (`/scan`)
- Paste text → forensic scan (min 25 words)
- Verdict card (HUMAN → AI with color-graded probability + confidence)
- Signal matrix (6 signals) + human-trait radar chart
- Sentence-level heatmap with per-sentence probability on hover
- Red flags + human signals + detected AI patterns
- Writing fingerprint + humanization tips
- Decor: 6 crow skulls scattered around viewport + **Rose + thorny-vine corner ornaments** (5-petal wine roses, dark leaves, ink thorns) wrapping all result boxes via `<FramedBox>`
- Cyber grid background + animated teal/red glows

## Implemented (2026-01)
- [x] `/api/llm/claude` backend endpoint (secure Claude proxy)
- [x] EssayChecker with Corvidae bone/floral theme
- [x] OriginScan code integrated via backend proxy
- [x] Rose + thorny-vine corner SVGs on every result box
- [x] BrowserRouter with TopNav nav between both apps
- [x] Tests: backend 6/6 (incl. large 2200-token prompt), frontend Playwright end-to-end both routes

## Backlog
- **P1**: Persist OriginScan reports + history to MongoDB
- **P1**: "Scan again on improved draft" — feed essay checker's rewritten output straight into OriginScan
- **P2**: Export OriginScan report as PDF with decorative frame
- **P2**: Batch scan mode (upload multiple `.txt`/`.docx` at once)
- **P3**: Share-card PNG download (with decor) for either app
- **P3**: Split OriginScan.jsx into per-component files (~730 lines right now)

## Enhancement Idea
Cross-link the two tools: after a Grammar-Fix or Rewrite in Corvidae, add a subtle "→ Verify Origin" button that sends the corrected text straight to OriginScan — users get a compelling one-two punch (improve + prove authenticity) which dramatically increases session time and shareability. 🪶🌹
