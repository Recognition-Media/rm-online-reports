# Interactive Map copy in the CMS — design

Date: 2026-12-03 · Report: W31 "By Popular Demand" (first Interactive Map report) · Branch: `jordana/w31-trend-report`

## Goal

Every piece of reader-facing text in an Interactive Map report (and its quote headshots) can be edited in Sanity Studio, so W31 can go live at reports.webbyawards.com/by-popular-demand and later map reports can reuse the same fields. Layout and data stay in code.

## Decisions (agreed with Jordana)

- **Scope = all text (option A).** Headlines, paragraphs, quotes, names, roles, button labels, links, theme drawer copy (line, Why It Works, memories, case study text), takeaways, About, credits, ticker, gate copy.
- **Headshots are editable** (Sanity image on each quote); empty → the photo in code.
- **Stays in code:** module order/types, chart numbers, colors, shapes and positions, videos (hardcoded for now), case-study stills/posters, memory images.
- **Empty field → code fallback**, field by field. A half-filled CMS never breaks the page.
- **Tab name: "Interactive Map"** (template-generic, not W31-specific). Shown only when the document's layout template is `map`; Anthem/Telly/Lovie documents are unchanged.
- **Import via Jordana's own Sanity login** (`npx sanity login`, then a one-time script run with her user token). No write token is created or stored. The import writes a **draft**; nothing is public until she presses Publish.
- Copy keeps today's inline marks: `**bold**`, `[text](url)`, `{{accent}}`.

## Studio: the "Interactive Map" tab

One object field `mapCopy` on `report`, in a new group `interactiveMap` (title "Interactive Map"), `hidden` unless `template === 'map'`. Inside, collapsible objects in reading order:

| Box | Editable fields |
|---|---|
| Landing | headline lines, subtitle, button label, ticker label, ticker items (text) |
| Sign-up gate | title, subhead, submit fallback |
| Opening question | question lines (text + accent word), subhead, paragraphs |
| Collective Memories | headline lines / open / circled word, intro paragraphs, stats (value, label, detail, city list), outro paragraphs, memory image captions/alt |
| Sections | one item per section (fixed list): pill, headline, and per module the text it shows — copy paragraphs; stat big number, unit, question, caption, row/part/bar labels and details, meter end labels; quotes (text, name, role, link, button label + link, **headshot image**); video quote, name, role, link, length; case title + line |
| Map intro | headline, explainer paragraphs, explore lines, pill |
| Meaning / Form drawers | name, headline, copy, list label, quote |
| Theme drawers | one item per theme (fixed list, keyed by theme id): line, Why It Works, memories (quote, project, by, link), case study (title, award, award link, line, button label, link, credit) |
| Takeaways | title, lead, items (headline, line) |
| About | heading, paragraphs, deadline, button label + link |
| Credits | heading, groups (label, people: name, title, LinkedIn) — people can be added/removed/reordered |
| UI labels | small labels (close, play, watch, etc.) |

Structural lists (sections, modules, themes, stats, rows, takeaways) are **fixed length**: `options.disableActions` removes add/remove/duplicate/move, and each item shows a read-only label (e.g. "Section 3 · Quote pair") so editors know which slot they're in. Paragraph lists and credits people are free lists.

## Page: how the copy is used

- `reportBySlugQuery` gains one line: `mapCopy`. (Shared file outside the W31 allowlist — approved exception. Other reports have no `mapCopy`, so their query result is unchanged; verified by building their pages before/after.)
- New pure function `applyMapCopy(codeContent, codeThemes, mapCopy)` in `src/components/map/copy/` returns content + themes with CMS text laid over code:
  - string: CMS wins when non-empty after trim;
  - list of paragraphs (string[]): CMS list wins when it has at least one non-empty entry;
  - fixed structural lists: merged item by item, matched by `key` (section id, theme id, module index); unknown keys are ignored;
  - credits people: CMS list wins when non-empty;
  - headshot: CMS image → Sanity CDN URL (`urlFor(...).width(416)`), else code `photo`;
  - fields the schema doesn't have (numbers, colors, srcs) can never be overwritten.
- `map/ReportView` calls `applyMapCopy` once with `report.mapCopy`; the W31 theme data passed to the map and drawers comes from the merged result. Copy is in the static HTML at build time — no client fetch, no flash.

## Import (one time)

- `scripts/map-copy-import.ts` builds the `mapCopy` object from today's `content.ts` + `themes.ts` (same shape the schema defines, `_key`s = ids) and writes it to the draft `drafts.<reportId>` with `client.patch(...).set({ mapCopy })` (creating the draft from the published doc if needed).
- Run: `npx sanity exec scripts/map-copy-import.ts --with-user-token` after `npx sanity login`. Dry-run flag prints the object without writing.
- Headshots are not uploaded by the import (code fallback covers them); Jordana can upload replacements in Studio later.

## Files

- Shared, allowlisted: `src/sanity/schemas/report.ts` (group + field), `src/sanity/types.ts` (`MapCopy` type, `mapCopy?` on Report).
- Shared, exception: `src/sanity/queries.ts` (one projection line).
- New: `src/sanity/schemas/mapCopy*.ts` (object types; registered where the other schema types are registered), `src/components/map/copy/applyMapCopy.ts` + test, `scripts/map-copy-import.ts`.
- Map template: `src/components/map/ReportView.tsx`, W31 wiring so themes come from the merged copy.

## Testing

- `applyMapCopy` unit tests: empty CMS → output deep-equals code content; each field type overrides; whitespace-only ignored; unknown keys ignored; numbers/colors untouched; headshot URL vs fallback; credits list replace.
- Round-trip test: `buildMapCopy(content, themes)` (the import's builder) fed back through `applyMapCopy` reproduces the code content exactly — proves the import covers every text field and the page looks identical after import.
- Schema test: every field name the builder emits exists in the schema (no orphan data the Studio can't show).
- Build check: `npm run build` page HTML for a non-map report is byte-identical with and without the query change.

## Going live (after this ships to the preview)

1. Push branch → Vercel preview rebuilds (Studio at w31-trend-report.vercel.app/studio shows the new tab).
2. Jordana: `! npx sanity login`; Claude runs the import (draft).
3. Jordana reviews in the preview Studio, publishes; preview looks the same.
4. Merge `origin/main` (rename commit) into the branch, open a PR to `main`; merge (heads-up to Steve — Amplify admin).
5. Amplify builds; Jordana sets status → Live; page at reports.webbyawards.com/by-popular-demand.

## Out of scope

Video/poster/image management in the CMS, chart numbers, contributors list (150+), the "share your memory" ending, Novelty case study.

## Addendum (2026-12-03, after first publish): rich text editor

Jordana's review of the published tab: body copy should be ONE box per text area (not a box per paragraph, not a separate "Copy" module for the Section 1 kicker), and formatting should come from a normal editor toolbar instead of `**`, `{{ }}`, `[ ](url)` markers.

- **Rich fields** (Sanity Portable Text) replace the marker strings for: section headlines; section body copy; opening-question copy; Collective Memories intro/outro; map intro explainer and instruction line; About paragraphs and deadline; each theme's Why It Works; Meaning/Form copy and quote. Plain fields (names, roles, labels, links, captions) stay plain.
- **Toolbar:** style menu Paragraph / Kicker; bold, italic, underline, strikethrough; bullet list, numbered list; link; Color (Section color, Pink, Orange, Yellow, Watermelon, Blue, Light Blue, Green, Forest). Headline fields: one line, no style menu or lists.
- **On the page:** bold/italic/strikethrough/links as usual; **underline = the report's accent underline** (Medium weight, thick underline in the section color; a picked Color recolors the underline); **Color without underline = colored text** (how headline phrases work today, "Section color" = today's `{{ }}`); **Kicker = the bold lead-in paragraph** (Section 1's "And yet…", which moves from its own Copy module into the body box); lists render in the report's type with brand bullets.
- **Code fallback stays strings** (with today's markers); one renderer turns both code strings and CMS rich text into the same internal model, so empty CMS fields still fall back.
- **Re-import:** the published tab's three edits (ticker "grandmother", meter "Harder", and — if Jordana confirms — "Punch the monkey") are carried into code first; the import rebuilds the tab in the new format as a draft; Jordana reviews and publishes.
