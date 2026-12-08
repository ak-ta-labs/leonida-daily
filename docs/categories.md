# Category Taxonomy (C-02)

Defines the content categories, classification rules, and
visual tag styles for Leonida Buzz v1.

Category identifiers follow `docs/data-contract.md`.

## 1. Categories

| ID | Display label | Text color | Background | CSS class |
|---|---|---|---|---|
| `clips` | Clips | `#25E5EF` | `#10363B` | `tag-clips` |
| `meta_tips` | Meta/Tips | `#FF7585` | `#3E202B` | `tag-meta` |
| `patch_news` | Patch/News | `#60A5FA` | `#172E49` | `tag-news` |
| `community` | Community | `#C084FC` | `#2B1D3A` | `tag-community` |

## 2. Classification rules

### Clips (`clips`)

Content primarily intended to showcase video footage.

Examples:
- Gameplay clips and highlights
- Trailers and cinematic sequences
- Video compilations

### Meta/Tips (`meta_tips`)

Educational or analytical content about the game.

Examples:
- Gameplay guides and tutorials
- Strategies and recommendations
- Game mechanics breakdowns
- Technical analysis

### Patch/News (`patch_news`)

Content primarily reporting factual developments.

Examples:
- Official announcements
- Release date updates
- Patch notes
- Confirmed game news

### Community (`community`)

Content primarily driven by community participation.

Examples:
- Fan discussions and theories
- Memes and fan art
- Community reactions
- Fan-created projects

## 3. LLM classification rules

- Assign exactly one primary category per item.
- Assign 1–3 unique category tags.
- Tags must include the primary category.
- Use only the four identifiers defined above.
- Classify by primary purpose, not source platform.
- Do not introduce new categories.
- Do not classify satire as Buzz content.
- Reject irrelevant content rather than assigning
  Community as a fallback.

## 4. Ambiguous cases

| Content | Primary category |
|---|---|
| Official announcement containing a trailer | `patch_news` |
| Trailer compilation | `clips` |
| Trailer mechanics breakdown | `meta_tips` |
| Community reactions to a trailer | `community` |
| Tutorial containing gameplay footage | `meta_tips` |
| Unconfirmed fan theory | `community` |

## 5. Frontend rules

- Display human-readable category labels.
- Use the primary category for category filtering.
- Render tags using their corresponding CSS classes.
- Do not rely on color alone to identify categories.
- Keep category identifiers unchanged in feed.json.

## 6. Dependencies

- C-01: Data Contract
- N-07: LLM Classification
- N-12: Golden Test Set
- W-03: Rank Card
- W-04: Category Filters
