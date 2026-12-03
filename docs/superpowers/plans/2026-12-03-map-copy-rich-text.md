# Interactive Map Copy — Rich Text Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Formatted copy fields in the "Interactive Map" tab become one rich text box each (Paragraph/Kicker, bold, italic, underline, strikethrough, lists, link, brand Color), rendered in the W31 style; code fallback stays strings.

**Architecture:** One pure module (`copy/rich.ts`) defines an internal model `RichBlock[]` and converts both ways: code marker strings → model, Sanity Portable Text → model, model → Portable Text (import). One React renderer (`sections/Rich.tsx`) draws the model. Content types widen formatted fields to `RichText = string | RichBlock[]` / `RichParas = (string | RichBlock)[]`; `applyMapCopy`/`applyThemeCopy` swap in the CMS model when the CMS box has text.

**Tech Stack:** as before (Next 16 static export, React 19, Sanity v5 Portable Text, node --test).

**Spec:** `docs/superpowers/specs/2026-12-03-map-copy-in-cms-design.md` (Addendum: rich text editor)

## Global Constraints

- Everything in the previous plan's Global Constraints (W31/map-only, allowlist push gate, node-testable pure modules with type-only imports, push only on "push to github", Sanity writes only as drafts with Jordana's go-ahead).
- The page must look the same as today with the CMS empty AND after the re-import (screenshots of: opener, Section 1 incl. kicker, Section 2 copy with link + bold + Terminal numbers, Section 3 headline color, Method, map intro, About, Humor + Meaning drawers).
- Field modes for today's `{{ }}`: **color** (colored text) in section headlines and opening-question copy; **underline** (accent underline) in section body copy. Color option `section` = the section's color (`var(--sec)`), opening question uses its `copyAccent`.
- Brand colors (Studio value → CSS): section → `var(--sec)`, pink → `var(--w31-pink)`, orange → `var(--w31-orange)`, yellow → `var(--w31-yellow)`, watermelon → `var(--w31-watermelon)`, blue → `var(--w31-blue)`, lightBlue → `var(--w31-blue-light)`, green → `var(--w31-green)`, forest → `var(--w31-forest)`.

## Review Focus

1. A CMS rich box with only empty paragraphs (editor cleared it) → code fallback.
2. Marks crossing link boundaries / nested marks (bold+underline+color, link+bold) render once, correctly nested.
3. Lists: consecutive list items of the same type group into one `<ul>/<ol>`; a list between paragraphs doesn't swallow them.
4. Section 1's kicker keeps its look and spacing after moving from its own module into the body box.
5. Copy containing characters PT treats specially (curly quotes, em dashes, `&`) survives string → PT → model unchanged.

---

### Task 1: `copy/rich.ts` — the model and converters

**Files:** Create `src/components/map/copy/rich.ts`; Test `src/components/map/copy/rich.test.mjs`

**Produces:**
```ts
export type BrandColor = 'section' | 'pink' | 'orange' | 'yellow' | 'watermelon' | 'blue' | 'lightBlue' | 'green' | 'forest'
export type Mark = 'strong' | 'em' | 'underline' | 'strike'
export interface RichSpan { text: string; marks: Mark[]; href?: string; color?: BrandColor }
export interface RichBlock { style: 'normal' | 'kicker'; list?: 'bullet' | 'number'; spans: RichSpan[] }
export type RichText = string | RichBlock[]
export type RichParas = (string | RichBlock)[] | RichBlock[]
export type AccentMode = 'color' | 'underline'
export const BRAND_COLORS: { title: string; value: BrandColor }[]
export function richFromString(s: string, mode: AccentMode): RichBlock   // one paragraph; ** → strong, {{x}} → color 'section' (color mode) or underline (underline mode), [t](u) → href
export function toBlocks(v: RichText | RichParas | undefined, mode: AccentMode): RichBlock[]   // normalizer the renderer uses
export function richFromPortable(pt: PortableBlock[] | undefined | null): RichBlock[]          // drops empty blocks; [] when nothing has text
export function portableFromRich(blocks: RichBlock[], keyPrefix: string): PortableBlock[]      // for the import (_type/_key/markDefs/children)
export function colorVar(c: BrandColor): string
```
(`PortableBlock` = minimal local type: `{ _type: 'block'; _key: string; style?: string; listItem?: string; level?: number; markDefs?: {_key: string; _type: string; href?: string; value?: string}[]; children: {_type: 'span'; _key: string; text: string; marks?: string[]}[] }`. Decorators: `strong`, `em`, `underline`, `strike-through`; annotations `link` (href) and `color` (value).)

- [ ] **Step 1: failing tests** — cover: marker parsing in both modes; PT with nested marks (bold+underline+color, link+bold), list items, kicker style, empty blocks dropped; `richFromPortable(portableFromRich(x)) ⟶ x` for every formatted string in `content.ts`/`themes.ts`/`poleCopy` (iterate the real content, both modes as used); `toBlocks` on mixed arrays (strings + kicker block); curly quotes/em dash/`&` unchanged.
- [ ] **Step 2: run → FAIL (module missing).**
- [ ] **Step 3: implement** (pure, no runtime imports). Adjacent spans with identical marks/href/color merge.
- [ ] **Step 4: PASS + full suite.**
- [ ] **Step 5: commit** `feat(map): rich text model + converters (marker strings, Portable Text)`

### Task 2: Renderer + all formatted fields go through it (CMS untouched)

**Files:** Create `src/components/map/sections/Rich.tsx`; Modify `types.ts` (widen fields), `ReportSections.tsx`, `Question.tsx`, `Method.tsx`, `FieldFraming.tsx`, `AboutAwards.tsx`, `reports/w31/ThemePanel.tsx`, `reports/w31/themeMath.ts` (`copy?: RichText`), `reports/w31/content.ts` (Section 1: kicker block replaces the emphasis module; `poleCopy` copy/quote typed `RichText`), `reports/w31/brand.css` (kicker, lists, color spans), affected tests.

**Produces:** `<RichParas value mode numbers? accent? />` (renders `<p>`/`<ul>`/`<ol>`), `<RichLine value mode numbers? accent? />` (inline, for headlines/quotes/single lines). Span rendering: strong → `<strong>`, em → `<em>`, strike → `<s>`, href → `<a target=_blank rel=noopener noreferrer>`, underline → `<span class="w31-sec-accent" style={color ? {'--sec': colorVar(color)} : undefined}>`, color w/o underline → `<span style={{color: colorVar(color)}}>` (headline `section` color keeps class `w31-sec-accent` so today's CSS applies), `numbers` wraps plain text through today's `Numbers` (Terminal digits). Kicker → `<p class="is-kicker">`.

- [ ] **Step 1: failing tests** — `content.test.mjs`: Section 1 has one copy module whose last paragraph is a kicker block "And yet, it is harder than ever…"; no module has `emphasis`. `brand.test.mjs`: body-copy emphasis rule lists `.w31-sec-copy p.is-kicker` (replaces `.w31-sec-copy.is-emphasis p`); lists have a rule (`.w31-rich-list`).
- [ ] **Step 2: FAIL.**
- [ ] **Step 3: implement**; kicker spacing: `.w31-sec-copy p.is-kicker` gets the same weight/size as today's emphasis and the vertical gap today's separate module had (measure with the dev server: top of "And yet" minus bottom of the paragraph above, before vs after).
- [ ] **Step 4: PASS, tsc, eslint; screenshots** of every view in Global Constraints vs today's — identical (kicker gap within 2px).
- [ ] **Step 5: commit** `refactor(map): one rich text renderer for all formatted copy; Section 1 kicker joins its body copy`

### Task 3: CMS rich fields + merge + import builder

**Files:** Modify `src/sanity/schemas/mapCopy.ts` (`richBody`, `richLine` field builders; the fields listed in the spec addendum switch to them; Section copy modules: the kicker lives inside the box), `copy/types.ts` (those fields become `PortableBlock[]`), `copy/applyMapCopy.ts`, `copy/buildContentCopy.ts`, `reports/w31/themeCopy.ts`, `copy/schema.test.mjs` (accept `block` arrays: style ∈ declared styles, decorators/annotations declared), round-trip tests (compare through `toBlocks` normalization: `toBlocks(apply(build(code))) == toBlocks(code)` per formatted field; plain fields deep-equal as before).

- [ ] **Step 1: failing tests** — round-trip (normalized), "CMS rich box with only empty paragraphs falls back", "CMS rich headline with color pink renders pink span model", schema check of PT payload.
- [ ] **Step 2: FAIL.** **Step 3: implement.** **Step 4: PASS + suite + Sanity `validateSchema` (0 errors) + temporary injected CMS rich value renders (bold/italic/underline+color/list) then revert.**
- [ ] **Step 5: commit** `feat(map): Interactive Map rich text fields (one box per text area, brand colors)`

### Task 4: Carry Jordana's published edits into code

**Files:** `reports/w31/content.ts` (+ tests that pin those strings): ticker "Jacquemus x Simon's grandmother", Section 1 meter right label "Harder", and ticker item 1 only if she confirms "Punch the monkey" (else keep "'Punch' the Monkey").
- [ ] test first (content.test pins the new strings) → FAIL → edit → PASS → commit `content(map/w31): carry Studio edits into code (ticker, meter label)`.

### Finish

Final whole-branch review (fresh reviewer). Then, with Jordana: push → dry run → import (draft; replaces the whole tab in the new format) → she reviews in the preview Studio and publishes → screenshots identical.
