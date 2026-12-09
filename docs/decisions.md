# Decisions

A short log of project decisions. Newest at the bottom. Each entry: what we chose, why, and what would make us revisit it.

---

## D-01 — Web hosting (S-03)

See [`hosting.md`](hosting.md). GitHub Pages, public repo, deployed from `web/` on every merge to `main`.

---

## D-02 — n8n hosting (S-04)

**Decision:** Self-hosted **n8n Community Edition** in Docker.

| Instance | Where | Purpose |
|---|---|---|
| Self-hosted server (live) | One always-on server (small VPS, 4–8 GB RAM) running n8n in Docker | Runs the 6-hourly schedule and publishes `feed.json` |
| Self-hosted local (dev) | Docker on each developer's machine | Building and testing workflows |

Setup files: [`n8n/docker-compose.yml`](../n8n/docker-compose.yml), [`n8n/.env.example`](../n8n/.env.example).

**Why**
- Free, with unlimited executions.
- n8n Cloud has no free plan (14-day trial only); Starter is about €20/month.
- At our volume (4 runs/day), a small server is enough.

**Known limits of Community Edition and how we work around them**
- Workflows and credentials can't be shared between users on one instance.
  → Each of us runs n8n locally. Workflows are shared through the repo as JSON exports in `n8n/workflows/`.
- Only one person edits a given workflow at a time (workflow JSON doesn't merge well).
  → Pipeline workflows are edited by their tracker owner; the reviewer imports the PR's JSON locally to test.
- Credentials are never exported. Each environment creates its own (see D-05).

**Workflow change process**
1. Edit locally → export workflow JSON → commit to `n8n/workflows/` → PR.
2. Reviewer imports the JSON into their local n8n and test-runs it.
3. After merge, the owner imports it into the self-hosted server.

**Revisit if:** we both need to edit workflows at the same time often, or server upkeep becomes a burden → n8n Cloud Starter.

---

## D-03 — Storage (S-04)

**Decision:** **Supabase Free**, two projects.

| Project | Used by |
|---|---|
| `leonida-prod` | Self-hosted server (live) n8n only |
| `leonida-test` | Self-hosted local (dev) n8n |

Stores: seen items (dedup by canonical URL / source ID), per-run view/score snapshots (for `trend_pct`), and generated dispatch items.

**Why**
- Free plan: 500 MB per project, up to 2 active projects. Our data is far below that.
- Dedup lookups and trend calculations are simple SQL queries; a Google Sheet would get slow and hit API rate limits as history grows.
- n8n has built-in Supabase and Postgres nodes.

**Known limit:** free projects pause after about a week of low activity. The live server writes every 6h, so this should not happen. A paused project keeps its data and is restored from the dashboard.

**Revisit if:** we approach 500 MB, or need backups / no-pause guarantees → Supabase Pro.

---

## D-04 — LLM (S-04)

**Decision:** **Ollama + Llama 3.2 3B**, running next to n8n in the same Docker setup.

Used for: relevance, category, short summary, score inputs (N-07) and satire (N-09), all with JSON-schema structured output.

**Why**
- Free model, no per-call cost.
- Small enough (~2–3 GB RAM) to run on a normal server CPU without a GPU.

**Known risk:** a 3B model is fine for categorizing and summarizing, but may be weak at writing satire.

**Revisit after** testing against the golden set (N-12) and a few satire runs. If satire quality is poor, switch only the satire step to a stronger hosted model (one or two calls per run).

---

## D-05 — Credentials (S-05)

Credentials live **only** inside n8n (encrypted with `N8N_ENCRYPTION_KEY`) and in local `.env` files that are git-ignored. Never in workflow exports, docs or commits.

| Credential | n8n credential type | Used by | Notes |
|---|---|---|---|
| Ollama | Ollama | N-07, N-09 | No key. Base URL `http://ollama:11434` inside Docker |
| Supabase | Supabase API | N-06, N-10 | Project URL + service role key. Separate values for `leonida-prod` (server) and `leonida-test` (local) |
| YouTube Data API v3 | Query auth / API key | N-03 | Google Cloud project with YouTube Data API v3 enabled; key restricted to that API |
| GitHub | GitHub API | N-11 | Fine-grained token, **only** this repo, **Contents: read & write**. Only needed if we publish `feed.json` by committing it (decided in N-11) |
| Notifications | Telegram / email (TBD) | N-13 | Added with the error workflow |

Each developer creates their own keys for local use. Keys for the self-hosted server are created by the pipeline owner and are not shared in chat or email.

---

## D-06 — Newspaper demo content (W-01)

**Decision:** Keep `web/data/articles.demo.json` as a
frontend-only demo content source for the newspaper.

**Why:** Preserve the approved newspaper design and
demonstrate dynamic rendering of full-length articles
without changing the existing data contract.

**Scope:** This file contains fictional demonstration
content and is not produced by the n8n pipeline.
The agreed production feed contract remains unchanged.

**Revisit if:** Full-length newspaper articles are
approved for backend integration through a separate
data contract PR.
