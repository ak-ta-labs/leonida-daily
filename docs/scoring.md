# Scoring Spec (C-03)

How the pipeline decides `score`, `rank`, `trend_pct` and `verified` for each buzz item in `feed.json`.
Field shapes are defined in [`data-contract.md`](data-contract.md). Satire (dispatch) items are never scored.

All weights and thresholds below live in **one place** in the n8n workflow (a single Code node with constants), so they can be tuned in I-04 without touching the rest of the pipeline.

---

## 1. Inputs per item

| Input | Range | How it's calculated |
|---|---|---|
| **Relevance** `L` | 0–1 | From the LLM step (N-07): how much the item is about GTA VI and worth showing. Items with `L < 0.4` are dropped and never ranked |
| **Recency** `R` | 0–1 | `R = 0.5 ^ (age_hours / 24)` — halves every 24 hours. `age_hours` = run time − `published_at` |
| **Popularity** `P` | 0–1 | Engagement per hour, log-scaled, capped at 1 (see below) |
| **Source weight** `W` | 0–1 | Fixed per source tier (see below) |

### Popularity `P`

```
engagement = max(0, engagement)          # clamp: never negative, missing → 0
per_hour   = engagement / max(age_hours, 1)
P = min(1, log10(1 + per_hour) / log10(1 + REF))
```

**Clamping:** a Reddit post's score (upvotes − downvotes) can be negative, and `log10` of a number ≤ 0 is undefined (it would give `NaN` or an error). So engagement is clamped to **0** before the formula. A missing or hidden counter (e.g. YouTube views disabled) also counts as 0. With engagement 0, `P = 0`: the item can still rank on relevance, recency and source weight, it just gets no popularity boost.

| Platform | `engagement` | `REF` (per hour that counts as "max hype") |
|---|---|---|
| YouTube | views (`statistics.viewCount`) | 2000 |
| Reddit | upvotes (post `score`) | 100 |
| Web / RSS | — | `P = 0.5` (neutral; articles have no public counter) |

Log scale means a video with 10× the views doesn't get 10× the score — big channels don't drown out everyone else.

Reddit upvotes are stored in Supabase for scoring but are not part of `feed.json` (`views` stays `null` for Reddit).

### Source weight `W`

| Tier | Examples | `W` |
|---|---|---|
| A — official | Rockstar Newswire, official Rockstar accounts | 1.0 |
| B — trusted outlets & verified creators | PC Gamer, GameSpot, Polygon, Eurogamer; creators on the verified list | 0.8 |
| C — other creators | Any other YouTube channel | 0.6 |
| D — community | Reddit posts | 0.5 |

The actual source and creator lists (with their tier) live in `docs/sources.md` (C-05).

---

## 2. Score

```
score = 100 × (0.35·L + 0.25·R + 0.25·P + 0.15·W)
```

Rounded to 1 decimal, always between 0 and 100.

| Weight | Input | Why |
|---|---|---|
| 0.35 | Relevance | Being on-topic matters most |
| 0.25 | Recency | It's a "what's hot now" board |
| 0.25 | Popularity | Real community interest |
| 0.15 | Source weight | Small push for trustworthy sources |

---

## 3. Rank

1. Drop items with `L < 0.4` and items older than 7 days.
2. Sort by `score` descending. Ties: newer `published_at` first, then `id` alphabetically.
3. Variety rule: at most **2 items from the same creator in the top 10**. Extra items move down below the top 10, keeping their order.
4. Keep the top **50**. Number them `rank` 1…N with no gaps.

---

## 4. Trend % (`trend_pct`)

Measures whether interest in an item is **growing**, based on engagement between this run and the previous run (~6 h earlier):

```
trend_pct = round((engagement_now − engagement_prev) / engagement_prev × 100)
```

| Case | `trend_pct` |
|---|---|
| Item seen for the first time | `null` |
| Previous engagement was 0 or less (after clamping) | `null` |
| Web / RSS items (no engagement counter) | `null` |
| Otherwise | whole number, can be negative |

Engagement snapshots are stored per run in Supabase (`leonida-prod`).

*Why not change in score?* Recency drops every run, so almost every item's score would fall and show a negative trend. Engagement growth matches what "+14% Trend" means to a visitor.

Engagement used for trend is clamped the same way (`max(0, …)`), so a Reddit post going from −5 to +10 upvotes shows `null` (previous was 0 after clamping), not a misleading percentage.

`data-contract.md` (C-01) describes `trend_pct` the same way.

---

## 5. Verified (`verified`)

`verified = true` if **any** of these is true:

1. The source is tier **A** (official Rockstar).
2. The source is a tier **B** trusted outlet.
3. The creator is on the **verified creators** list in `docs/sources.md`.

Otherwise `false`.

The LLM **never** decides `verified`. It's a fixed rule based on the source lists, so it can be explained and checked.

---

## 6. Worked example

Item: "The Malibu Club Heist: A Definitive Breakdown" — YouTube, verified creator (tier B), published `2026-11-30T18:20:00Z`, run at `2026-12-01T06:00:00Z`, 48,200 views, LLM relevance 0.95. Previous run: 42,300 views.

| Step | Value |
|---|---|
| `age_hours` | 11.67 |
| `R = 0.5 ^ (11.67 / 24)` | 0.714 |
| `per_hour = 48200 / 11.67` | 4131 |
| `P = min(1, log10(4132) / log10(2001))` | 1.0 (capped) |
| `W` | 0.8 |
| `score = 100 × (0.35·0.95 + 0.25·0.714 + 0.25·1.0 + 0.15·0.8)` | **88.1** |
| `trend_pct = (48200 − 42300) / 42300 × 100` | **14** |
| `verified` | **true** (creator on verified list) |

(The numbers in `web/data/feed.sample.json` are illustrative and don't have to match this formula.)

---

## 7. Tuning (I-04)

After the first real runs, check against the golden set (N-12) and the live board:
- Board full of old items → raise the recency weight or shorten the 24 h half-life.
- One big channel dominates → lower `REF` for YouTube or tighten the variety rule.
- Off-topic items appear → raise the relevance cut-off above 0.4.

Change the constants in the n8n Code node and note the change here.
