# Presentation A/B Site — Locked Specification

## Source decks (to be dropped into `source/`)

1. Deck 1 — A and B version of each slide (audience choice candidates)
2. Deck 2 — B variant of one slide (changed background); that slide's B candidate comes from here
3. Deck 3 — Author's choices with explanations (reveal deck)
4. Deck 4 — Presentation instructions

## Decisions (confirmed by requester)

- **Faithful to the author:** slides are rendered as PowerPoint exports (PNG), never rebuilt or paraphrased.
- **Attribution exact:** author name/credentials reproduced verbatim as on-slide — spelling, punctuation, and line breaks preserved. No added or altered wording in site chrome near attribution.
- **A/B randomised:** left/right position shuffled per slide per visitor (stored in localStorage so it stays consistent on revisit). Card labels A/B always refer to the true underlying version, so reveal comparisons stay unambiguous.
- **Local reflection only:** no accounts, no server, no vote collection, no analytics. Choices live in the visitor's browser (localStorage) only.
- **Everything from on-slide text:** justifications (Deck 3) and instructions (Deck 4) are transcribed from visible slide text exactly — no rewriting, summarising, or sourcing from speaker notes.

## Flow

1. **Pass 1 — Blind choice:** A vs B side by side, pick one per slide, can go back and change.
2. **Pass 2 — Reveal:** same slides with author's choice badged, justification from Deck 3 shown on-slide-verbatim, your pick vs author's, agreement tally.
3. **Pass 3 — Present:** author's assembled final deck full-screen with Deck 4 instructions alongside.

## Build pipeline (once files arrive)

1. Inventory all 4 decks via PowerPoint COM + python-pptx: slide counts, A/B pairing, on-slide text.
2. Diff Deck 1 vs Deck 2 to identify the changed-background slide.
3. Export every candidate slide to PNG (1920px) via PowerPoint 16.
4. `slides.json`: per-slot {candidateA, candidateB, authorChoice, justification, instructions} — mapping presented for requester confirmation before building the site.
5. Static site (HTML/CSS/JS), deployable anywhere static hosting works.
