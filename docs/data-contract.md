# Data Contract — `feed.json` (v1)

The n8n pipeline publishes one file, `feed.json`, on every run (every 6 hours).
The website reads only this file. If a field is not in this document, the website must not depend on it.

Sample: [`web/data/feed.sample.json`](../web/data/feed.sample.json) — hand-written, realistic fake data. The website is built against it until the pipeline publishes real data.

Changing this contract needs a PR approved by both the web owner and the pipeline owner.

---

## Feed root

| Field | Type | Required | Notes |
|---|---|---|---|
| `generated_at` | string (ISO 8601, UTC) | yes | When the run finished. Shown as "Last updated" |
| `buzz` | BuzzItem[] | yes | Sorted by `rank` ascending. Max 50. Only items that passed the ranking filters (relevant, not older than 7 days — see `docs/scoring.md` §3). May be empty |
| `dispatch` | DispatchItem[] | yes | Newest first. 3–5 items per run. May be empty |

---

## BuzzItem — real community content

| Field | Type | Nullable | Source | Shown as |
|---|---|---|---|---|
| `id` | string | no | Built by n8n: `yt:<videoId>`, `rd:<postId>`, `web:<hash of URL>`. Stable across runs | Not shown (key) |
| `rank` | integer ≥ 1 | no | Set by the ranking rules in `docs/scoring.md` §3: by `score`, with tie-breaks and a max of 2 items per creator in the top 10 — so `rank` is not always strict `score` order. 1 = hottest. Unique, no gaps | `#01` badge |
| `title` | string, max 140 chars | no | YouTube `snippet.title` · RSS `<title>` · Reddit `title` | Card title |
| `creator` | string | no | YouTube `snippet.channelTitle` · RSS outlet name · Reddit author / subreddit | Name above title |
| `category` | Category | no | LLM step (N-07), one value | Filter pills |
| `tags` | Category[] (1–3) | no | LLM step. Always contains `category` | Colored badges |
| `platform` | `"youtube"` \| `"reddit"` \| `"web"` | no | Fixed per source | "Watch on YouTube" / "View on Reddit" / "Read on web" |
| `url` | string (https) | no | Link to the original | "Source Link" (new tab) |
| `thumbnail` | string (https) | **yes** | YouTube `snippet.thumbnails.medium.url` · RSS image if present | Card image. `null` → fallback image |
| `duration` | string `"m:ss"` or `"h:mm:ss"` | **yes** | YouTube `contentDetails.duration` converted | Label on image. `null` → hidden |
| `views` | integer ≥ 0 | **yes** | YouTube `statistics.viewCount`. `null` for RSS and Reddit | "48.2k Views". `null` → hidden |
| `trend_pct` | number | **yes** | Change in engagement (YouTube views / Reddit upvotes) since the previous run, in %, rounded to a whole number — see `docs/scoring.md` §4. `null` on first sighting, when previous engagement was 0, and for web/RSS items | "+14% Trend" / "−3% Trend". `null` → "New" or hidden |
| `verified` | boolean | no | Rule defined in `docs/scoring.md` (C-03) | "VERIFIED BUZZ" badge when `true` |
| `score` | number 0–100 | no | Formula in `docs/scoring.md` (C-03) | Not shown |
| `published_at` | string (ISO 8601, UTC) | no | YouTube `snippet.publishedAt` · RSS `pubDate` · Reddit `created_utc` | Optional "2h ago" |

### Category

| Key | Filter pill |
|---|---|
| `clips` | Clips |
| `meta_tips` | Meta/Tips |
| `patch_news` | Patch/News |
| `community` | Community |

Keys are fixed by this contract. Badge text and colors are defined by the web side (C-02).

---

## DispatchItem — satire, always fictional

| Field | Type | Nullable | Source |
|---|---|---|---|
| `id` | string | no | Built by n8n: `dsp-<YYYYMMDDHH>-<n>` |
| `headline` | string, max 120 chars | no | LLM satire step (N-09) |
| `blurb` | string, max 240 chars | no | LLM satire step, 1–2 sentences |
| `label` | string | no | Always exactly `"SATIRICAL PARODY"`. Fixed text, never generated |
| `created_at` | string (ISO 8601, UTC) | no | Run time |

Dispatch items never link to real news, so satire and real buzz stay clearly separate. Writing rules: `docs/satire-guidelines.md` (C-04).

---

## Rules for the pipeline (n8n)

- Output must match this document before publishing. If it doesn't, keep the previous `feed.json`.
- All timestamps in UTC with a `Z` suffix, e.g. `2026-12-01T06:00:00Z`.
- Send raw values, not formatted text: `48200` not `"48.2k"`, `14` not `"+14%"`.
- No HTML in any string.

## Rules for the website

- Treat every nullable field as possibly `null`.
- Ignore unknown extra fields instead of breaking.
- If `feed.json` can't be loaded, show the error state.
- Never show dispatch items in the buzz list, or buzz items in the dispatch panel.
- Only render a dispatch item if `label` is exactly `"SATIRICAL PARODY"`.
