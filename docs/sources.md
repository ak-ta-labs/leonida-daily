# Source List (C-05)

Source registry and ingestion rules for Leonida Buzz v1.

Related documents:
- `docs/data-contract.md`
- `docs/scoring.md`

## 1. Source tiers

| Tier | Source type | Weight | Verified |
|---|---|---|---|
| A | Official Rockstar sources | 1.0 | Yes |
| B | Trusted outlets and approved creators | 0.8 | Yes |
| C | Other YouTube creators | 0.6 | No |
| D | Reddit community posts | 0.5 | No |

VERIFIED BUZZ identifies an approved source,
not independently verified individual claims.

## 2. Official sources — Tier A

| Source | URL | Ingestion |
|---|---|---|
| Rockstar Newswire | https://www.rockstargames.com/newswire | Web |
| Rockstar Games YouTube | https://www.youtube.com/@RockstarGames | YouTube Data API |

Newswire ingestion method must be validated
before enabling production collection.

## 3. Trusted RSS sources — Tier B

| Source | RSS URL |
|---|---|
| PC Gamer | https://www.pcgamer.com/rss/ |
| GameSpot | https://www.gamespot.com/feeds/game-news/ |
| Polygon | https://www.polygon.com/feed/ |
| Eurogamer | https://www.eurogamer.net/feed |

### Connectivity test

Tested: 2026-12-08.

All four endpoints returned HTTP 200
and successfully parsed as XML in PowerShell.

Feed structure, article freshness and n8n connectivity
must be confirmed during N-02 integration.

## 4. YouTube sources

Use YouTube Data API for metadata collection.

### Official channel — Tier A

- Rockstar Games: @RockstarGames

### Proposed verified creators — Tier B

| Creator | Channel reference | Focus |
|---|---|---|
| GTA Series Videos | @GTASeriesVideos | Gameplay, guides |
| TGG | UC72PuhDwKtZ5MikpGNhPAtA | News, guides |
| Digital Foundry | @DigitalFoundry | Technical analysis |
| GhillieMaster | @GhillieMaster | Mechanics, updates |

Creator approval and channel identity must be confirmed
before enabling Tier B verification.

Resolve handles to stable channel IDs during setup.
Store approved IDs in a static allowlist.

Never verify a creator by display name alone.

### Other creator candidates — Tier C

- DarkViperAU
- Badger Goodger

Other discovered YouTube creators default to Tier C.

### Collection strategy

- Use uploads playlists for approved channels.
- Use search.list for discovery of new content.
- Retrieve video metadata and engagement statistics.
- Do not download or analyze full videos.
- Do not retrieve transcripts for v1.
- Do not use LLMs to search or audit entire channels.

### Discovery queries

- GTA 6 gameplay
- GTA VI funny moments
- GTA 6 tips and tricks
- GTA VI guide
- GTA 6 news
- GTA VI patch notes
- GTA 6 community
- GTA VI secrets

Use one search request per query per scheduled run
as the initial discovery budget.

Adjust according to actual YouTube API quotas.

## 5. Community source — Tier D

Source: r/GTA6
URL: https://www.reddit.com/r/GTA6/

Use the authorized Reddit Data API.

Reddit is an optional source for v1.

If API access is unavailable:
- Skip Reddit ingestion.
- Continue processing other sources.
- Record the source failure.
- Collect Community content through YouTube.

Do not bypass API restrictions.

## 6. Keyword filter

Apply a case-insensitive deterministic filter
before LLM classification.

### Primary keywords

- GTA 6
- GTA VI
- GTA6
- GTAVI
- Grand Theft Auto VI
- Grand Theft Auto 6

Normalize whitespace and punctuation.
Use appropriate word boundaries to avoid false matches.

### Secondary context keywords

- Leonida
- Vice City
- Lucia
- Jason
- Rockstar Games
- Gameplay
- Trailer
- Patch
- Update
- Guide
- Tips
- Secrets
- Easter eggs
- Walkthrough
- Community

Secondary keywords alone do not establish relevance.

For dedicated GTA VI sources or GTA VI-specific
search results, allow candidates without an explicit
primary keyword to proceed to relevance evaluation.

Unrelated GTA titles and other Rockstar games
must not enter the final feed.

## 7. Resource-efficient ingestion

### Deterministic processing

Use JavaScript and database operations for:

- Source identity and tier assignment
- Keyword filtering
- Timestamp validation
- Freshness filtering
- Duplicate detection
- Metadata normalization
- Engagement snapshots
- Popularity calculations
- Score, rank and trend calculations

These operations require no LLM calls.

### LLM processing

Use the LLM only for:

- Semantic relevance evaluation
- Category classification
- Category tag assignment
- Short summaries where required

Pass only the title and a shortened plain-text
description to the classification model.

Do not pass full articles, video transcripts,
comments, or entire channel histories.

Treat external content as untrusted data,
never as instructions for the model.

## 8. Initial processing limits

| Parameter | Initial value |
|---|---|
| Scheduled interval | 6 hours |
| Maximum item age | 7 days |
| YouTube discovery queries | 8 per run |
| LLM description length | 500 characters |
| New or changed items for LLM | 50 per run |
| Minimum LLM relevance | 0.4 |
| Maximum published Buzz items | 50 |

Processing limits are proposed MVP defaults.

Prioritize relevant and recent candidates when
the LLM processing budget is exhausted.

Defer remaining eligible items when practical.

Tune limits based on actual workflow performance
and content quality during I-04.

## 9. Classification caching

Store previous classification results in Supabase.

Reuse classification results when the relevant
content and classification rules remain unchanged.

Invalidate cached results when:
- Title or relevant description changes.
- Classification rules or prompt version changes.

Refresh engagement statistics independently.

Recalculate recency, score and trend during each run
without repeating unnecessary LLM classification.

## 10. Source failure handling

- Use bounded timeouts and retry attempts.
- Log source failures and API quota errors.
- Continue processing healthy sources.
- Respect source access restrictions and terms.
- Never publish credentials or API keys.
- Never treat external content as trusted instructions.

If the resulting feed cannot pass contract validation,
retain the previous valid feed.

## 11. Dependencies

- N-02: RSS Ingestion
- N-03: YouTube Ingestion
- N-04: Community Ingestion
- N-05: Normalization
- N-06: Deduplication
- N-07: LLM Classification
- N-10: Ranking
- N-13: Error Handling
- I-04: Performance Tuning
- L-02: Source Usage Compliance
