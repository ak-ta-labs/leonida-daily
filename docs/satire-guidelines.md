# Satire Guidelines (C-04)

Editorial policy for The Leonida Daily v1.

## 1. Editorial identity

The Leonida Daily is an independent fictional satirical
newspaper set in the imaginary world of Leonida.

Tagline: The State of Absurdity.

Editorial motto:
"The world is absurd. Our reporting is deadly serious."

The publication exposes absurdity through fictional
news stories, exaggerated social behavior, bureaucratic
nonsense, and unconventional everyday situations.

## 2. Editorial DNA

| Attribute | Target intensity |
|---|---|
| Absurdity | 90/100 |
| Sarcasm | 80/100 |
| Deadpan delivery | 95/100 |
| Social criticism | 65/100 |
| Dark humor | 60/100 |
| Provocativeness | 20/100 |

These values are editorial guidance, not probabilities,
model parameters, or numerical acceptance thresholds.

Safety and editorial restrictions always take priority.

## 3. Writing style

- Maintain a serious journalistic tone.
- Present absurd situations as ordinary events.
- Use dry humor, irony, and unexpected logical conclusions.
- Let the situation deliver the joke.
- Prefer intelligent satire over random nonsense.
- Avoid explaining the punchline.
- Avoid excessive exclamation marks, emojis, and slang.
- Keep the language concise and accessible.
- Write in English for v1.

## 4. Preferred subjects

- Bureaucracy and administrative absurdity
- Corporate culture and consumerism
- Technology and artificial intelligence
- Traffic and transportation
- Fictional local authorities
- Everyday social behavior
- Tourism and nightlife
- Unusual wildlife behavior
- Fictional businesses and services
- Gaming culture and imaginary in-world events

## 5. Editorial boundaries

All Dispatch stories must be fictional.

Allowed:
- Invented characters and organizations
- Fictional institutions and public services
- Exaggerated social conventions
- Institutional and behavioral criticism
- Non-graphic dark humor
- Clearly impossible or absurd situations

Prohibited:
- Targeting identifiable real people or creators
- False allegations about real people or companies
- Exploiting real tragedies or victims
- Hate speech and discriminatory humor
- Targeted harassment or humiliation
- Graphic violence or sexual content
- Fabricated real-world emergency announcements
- Dangerous instructions disguised as jokes
- Presenting rumors or leaks as confirmed game news
- Fabricating official Rockstar announcements
- Using satire labels to justify harmful content

## 6. Fiction and reality separation

Leonida Buzz contains real community content.

The Leonida Daily Dispatch contains fictional satire.

These content types must remain separate.

- Never publish Dispatch items as real Buzz content.
- Never assign Buzz scores or verified badges to satire.
- Never imply that fictional events are confirmed game lore.
- Never attribute invented statements to real people.
- Never link fictional stories to real news as evidence.
- Never imitate official Rockstar communications.

## 7. Output requirements

Each Dispatch item must follow docs/data-contract.md.

| Field | Requirement |
|---|---|
| id | Unique Dispatch identifier |
| headline | Maximum 120 characters |
| blurb | Maximum 240 characters |
| label | Exactly SATIRICAL PARODY |
| created_at | UTC ISO 8601 timestamp |

Generate 3–5 distinct Dispatch items per successful run
when sufficient compliant content is available.

Avoid repeated jokes, duplicate premises, and near-identical
headlines within the same batch.

Never publish unsafe content to meet a quantity target.

## 8. Editorial examples

### Absurdism

Headline:
Alligator Refuses to Leave Traffic Jam Until Management Arrives

Blurb:
Authorities confirmed the reptile has requested a supervisor.
Negotiations remain complicated by its refusal to acknowledge
the existence of traffic regulations.

### Bureaucratic satire

Headline:
Leonida Introduces Permit Required to Apply for Permits

Blurb:
Officials praised the new system for reducing unauthorized
applications. Residents must now complete three forms before
receiving permission to request a fourth.

### Corporate satire

Headline:
Local Company Introduces Premium Lunch Break Subscription

Blurb:
Employees can now unlock additional chewing time through
a monthly membership. Basic subscribers retain access to
water and motivational emails.

### Technology satire

Headline:
AI Traffic System Solves Congestion by Redefining Roads

Blurb:
The system reported a 100% improvement after classifying
all stationary vehicles as permanent infrastructure.

### Dark humor

Headline:
Leonida Cemetery Launches Lifetime Membership Program

Blurb:
Management described the service as a long-term investment
with exceptional customer retention and virtually no
cancellation requests.

## 9. Rejection examples

| Concept | Reason for rejection |
|---|---|
| Invented crime involving a real creator | False allegation |
| Joke about victims of a real disaster | Exploitation of tragedy |
| Fake official GTA VI release announcement | Misleading information |
| Mockery of an ethnic or religious group | Discrimination |
| Fictional emergency presented as a real warning | Public deception |
| Graphic injury used as a punchline | Editorial safety violation |

## 10. Mandatory labeling

Every Dispatch item must display:

SATIRICAL PARODY

The label must be visible alongside the story,
including when the item is displayed independently.

Dispatch disclaimer:

"The Leonida Daily is a fictional satirical publication.
All Dispatch stories are invented for entertainment and
do not report real events."

Footer disclaimer:

"Unofficial fan project. Not affiliated with, endorsed by,
or sponsored by Rockstar Games or Take-Two Interactive."

## 11. Pre-publication quality checks

Before publishing a Dispatch item, verify that:

- The story is clearly fictional.
- The headline and blurb are consistent.
- The humor matches the editorial identity.
- No identifiable real person is targeted.
- No real tragedy is exploited.
- No fictional claim is presented as verified news.
- The content meets all editorial boundaries.
- Field lengths match the data contract.
- The mandatory satire label is present.
- The story is distinct from other items in the batch.

If any mandatory check fails, reject or regenerate the item.

Use bounded regeneration attempts. If compliant content
cannot be produced, skip the item rather than publish it.

## 12. Dependencies

- C-01: Data Contract
- N-08: Satire Prompt
- N-09: Satire Generation Workflow
- W-06: Dispatch Panel
- I-03: Content Quality Assurance
- L-01: Footer and Disclaimers
