# Communicator Property Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add The Communicator Awards as the 5th report property, served at `reports.communicatorawards.com`, with a Communicator-only copy of the horizontal layout for Vanessa to redesign.

**Architecture:** A pure `pickLayout()` function routes `property: 'communicator'` reports to a copied, rebranded horizontal layout in `src/components/communicator/`; Webby keeps the original. Shared plumbing (sign-up gate, analytics, scroll, mobile nav) gains a `communicator` entry. AWS gets a 5-name cert, a CloudFront alias, a DNS record and a CORS origin.

**Tech Stack:** Next.js 16 static export, React 19, Sanity v5 (project `za6m18kc`), `node --test` (Node 26 runs `.ts` imports directly), AWS CLI (ACM, CloudFront, Route 53, API Gateway v2).

**Spec:** `docs/superpowers/specs/2026-12-16-communicator-property-design.md`

## Global Constraints

- Property value: `communicator`. Display name: `Communicator Awards`. Host: `reports.communicatorawards.com`. Landing route: `/communicator`.
- No visible change to the live Webby, Anthem, Lovie or Telly reports. Files under `src/components/horizontal/` and the root components it imports are NOT edited.
- No `isCommunicator` branches inside Webby's horizontal layout files.
- Brand (from `communicatorawards.com` theme `Communicator-2023`): near-black `#121212`, off-white `#fefefe`, blue `#6e91d6`; fonts Poppins (Regular/Medium/SemiBold) and Avenir (Book/Medium/Black), self-hosted woff2 in `public/communicator/fonts/`. Logo = the inline `<svg viewBox="0 0 189 50">` in the site header.
- Links: site `https://www.communicatorawards.com`, privacy `https://www.communicatorawards.com/contact-us/privacy/`, judging academy AIVA `https://www.aiva.org`, entry `http://entries.communicatorawards.com`.
- AWS: cert + CloudFront in legacy account `495412489254` (profile `default`); Route 53 zone `Z20163ANB0CXL4` in rm-prod `031247613276` (profile `rm-prod`); CloudFront `E120I5KFQNYFYO` → `d395arvdot1rhr.cloudfront.net`; API Gateway `ay30bonstf`. Old 4-name cert `470c9475-…` is left in place (delete only on Steve's OK).
- Branch: `feat/recutQi3Bak9dT3lv-communicator-report-setup`. Git pushes use the work account (`stevemarcheseRM`). Tests run, read, then commit separately (never `test && commit`).
- Before calling any UI done: render at ~1000px wide and at 390px (no sideways scroll: `document.documentElement.scrollWidth <= 390`), screenshot, and show Steve.

## Review Focus

1. A Webby horizontal report (`property: 'webby'`, or no property) must still render the original layout → `pickLayout` tests in Task 2, plus the before/after Webby screenshot in Task 6.
2. A Communicator doc with no `template` set must still get the Communicator layout, not Webby's → `pickLayout` test in Task 2.
3. A Communicator doc set to `vertical` or `map` follows the editor's choice → `pickLayout` tests in Task 2.
4. The bare host with only a draft Communicator doc must show "coming soon", not redirect or 404 → Task 6 local check of `/communicator`; Task 8 live check.
5. Sign-ups from the new host must be accepted by BOTH the Lambda and API Gateway CORS, and reach Customer.io as "Communicator Awards" → Task 1 tests, Task 7 preflight `curl`.

---

### Task 1: Sign-up Lambda accepts Communicator

**Files:**
- Modify: `lambda/signup-handler/index.mjs` (`ALLOWED_ORIGINS`, `PROPERTY_DISPLAY_NAMES`)
- Test: `lambda/signup-handler/index.test.mjs`

**Interfaces:** Produces nothing new; existing `corsHeaders(origin)` and `buildEventPayload(...)`.

- [ ] **Step 1: Write the failing tests.** Rename `corsHeaders allows all four report origins` to `... all five ...` and add `'https://reports.communicatorawards.com'` to its list. Add a test `buildEventPayload names the Communicator Awards` that calls `buildEventPayload` with `property: 'communicator'` (other fields as in the Telly test) and asserts `payload.attributes.propertyName === 'Communicator Awards'`.
- [ ] **Step 2: Run** `node --test lambda/signup-handler/` → both new assertions FAIL.
- [ ] **Step 3: Implement.** Add the origin after the Telly origin, and `communicator: 'Communicator Awards'` to `PROPERTY_DISPLAY_NAMES`.
- [ ] **Step 4: Run** `node --test lambda/signup-handler/` → all PASS.
- [ ] **Step 5: Commit** `feat(signup): accept sign-ups from reports.communicatorawards.com`.

### Task 2: Layout router and host routing as tested pure functions

**Files:**
- Create: `src/lib/pickLayout.ts`, `src/lib/pickLayout.test.mjs`
- Create: `src/lib/hostRouting.ts`, `src/lib/hostRouting.test.mjs`
- Modify: `src/components/ReportView.tsx` (use `pickLayout`; Communicator branch renders a placeholder import added in Task 4, so leave the `communicator` case falling through to horizontal until then)
- Modify: `src/app/page.tsx` (import `HOST_TO_PROPERTY` / `routeForHost` instead of the inline map)

**Interfaces:**
- Produces: `export type Layout = 'horizontal' | 'vertical' | 'map' | 'communicator'`; `export function pickLayout(report: { template?: string; property?: string }): Layout`.
- Produces: `export const HOST_TO_PROPERTY: Record<string, string>`; `export function routeForHost(hostname: string): string` (falls back to `'/anthem'`, unchanged behaviour).

- [ ] **Step 1: Write failing tests** in `pickLayout.test.mjs`:
  - `{property:'webby', template:'horizontal'}` → `'horizontal'`
  - `{template:'horizontal'}` (no property) → `'horizontal'`
  - `{property:'communicator', template:'horizontal'}` → `'communicator'`
  - `{property:'communicator'}` (no template) → `'communicator'`
  - `{property:'communicator', template:'vertical'}` → `'vertical'`; `{property:'communicator', template:'map'}` → `'map'`
  - `{property:'anthem'}` → `'vertical'`; `{property:'telly', template:'vertical'}` → `'vertical'`; `{property:'webby', template:'map'}` → `'map'`

  In `hostRouting.test.mjs`: `routeForHost('reports.communicatorawards.com') === '/communicator'`; the four existing hosts map as today; `routeForHost('localhost') === '/anthem'`.
- [ ] **Step 2: Run** `node --test src/lib/` → FAIL (modules missing).
- [ ] **Step 3: Implement** both modules. Rule for `pickLayout`: `template === 'map'` → map; `template === 'vertical'` → vertical; otherwise if `property === 'communicator'` → communicator; otherwise `template ?? (property === 'anthem' ? 'vertical' : 'horizontal')` as today. Wire `ReportView.tsx` and `page.tsx` to them.
- [ ] **Step 4: Run** `node --test src/lib/` → PASS; `npx tsc --noEmit` → no new errors.
- [ ] **Step 5: Commit** `refactor: route layouts and hosts through tested helpers; add Communicator`.

### Task 3: Communicator as a property everywhere it is listed

**Files:**
- Modify: `src/sanity/types.ts:314` (property union + `'communicator'`)
- Modify: `src/sanity/schemas/report.ts` (property options: `{ title: 'Communicator', value: 'communicator' }`)
- Modify: `src/components/SignupGate.tsx` (`PRIVACY_BY_PROPERTY.communicator = { url: 'https://www.communicatorawards.com/contact-us/privacy/', name: 'Communicator Awards' }`)
- Modify: `src/components/MobileNav.tsx` (prop type union only; Webby id pool is reused)
- Create: `src/app/communicator/page.tsx` (copy of `src/app/telly/page.tsx`: property `'communicator'`, eyebrow "The Communicator Awards", heading "Trend Report", "Coming soon.", background `#121212`, text `#fefefe`)
- Check: any other `'webby' | 'anthem' | 'telly' | 'lovie'` unions or property maps (`grep -rn "'telly'" src lib`), e.g. `src/lib/analytics.ts`, `AnalyticsScripts.tsx`; add `communicator` where a map is keyed by property.

- [ ] **Step 1: Run** `grep -rn "telly" src --include=*.ts --include=*.tsx -l` and list every property-keyed map/union to update (record the list in the commit message).
- [ ] **Step 2: Implement** the edits above.
- [ ] **Step 3: Verify** `npx tsc --noEmit` and `npm run lint` → no new errors; `npm run dev`, open `/studio`, confirm "Communicator" appears in the Property dropdown (screenshot).
- [ ] **Step 4: Commit** `feat: add Communicator as a report property and /communicator landing`.

### Task 4: Communicator copy of the horizontal layout

**Files:**
- Create `src/components/communicator/` with copies of: `src/components/horizontal/ReportView.tsx` → `communicator/ReportView.tsx`; and `HeroSection`, `IntroLetter`, `TrendSection`, `TrendContainer`, `TrendIntro`, `EntryStats`, `IadasSection` → `AivaSection`, `ReportFooter`, `AnimatedBg`, `IdleArrows` (all `.tsx`, from `src/components/`). Copy any local helper they import from a sibling root file only if it is Webby-styled; brand-neutral helpers stay imported from root.
- Create: `src/components/communicator/isolation.test.mjs`
- Modify: `src/components/ReportView.tsx` (`'communicator'` → `CommunicatorReportView`)

**Interfaces:**
- Consumes: `pickLayout` (Task 2).
- Produces: `export function ReportView({ report }: { report: Report })` in `communicator/ReportView.tsx`; it adds `communicator-template` to `document.body.classList` on mount and removes it on unmount (same pattern as `vertical/ReportView.tsx:464`).

- [ ] **Step 1: Write the failing isolation test.** Reads every `.tsx` in `src/components/communicator/` and asserts none imports `../HeroSection`, `../IntroLetter`, `../TrendSection`, `../TrendContainer`, `../TrendIntro`, `../EntryStats`, `../IadasSection`, `../ReportFooter`, `../AnimatedBg`, `../IdleArrows` or `../horizontal/`. Second test: `git diff --name-only origin/main -- src/components/horizontal src/components/HeroSection.tsx …(the 10 root files)` output is empty.
- [ ] **Step 2: Run** `node --test src/components/communicator/` → FAIL (folder empty).
- [ ] **Step 3: Copy files**, rename `IadasSection` → `AivaSection` (component + file), fix imports to `./`, add the body-class effect, wire the router.
- [ ] **Step 4: Run** `node --test src/components/communicator/ src/lib/` → PASS; `npx tsc --noEmit` clean.
- [ ] **Step 5: Commit** `feat(communicator): own copy of the horizontal layout`.

### Task 5: Communicator branding in the copy

**Files:**
- Create: `public/communicator/fonts/{Poppins-Regular,Poppins-Medium,Poppins-SemiBold,Avenir-Book-01,Avenir-Medium-09,Avenir-Black-03}.woff2` (from `https://www.communicatorawards.com/wp-content/themes/Communicator-2023/assets/fonts/`)
- Create: `public/communicator/communicator-logo.svg` (the header's inline `<svg viewBox="0 0 189 50">` from the homepage, saved as-is) and `communicator-logo-white.svg` if the header SVG uses a fixed fill.
- Modify: `src/app/globals.css` — `@font-face` for the six files; a `body.communicator-template { … }` block at the end overriding the Webby palette variables and font family. Nothing outside that selector.
- Modify: the copied files only — every Webby default string, asset and link:
  - `HeroSection`: drop `/webby-spiral.png` and `/webby-trophy.png`, use the Communicator logo; default headline `'Human or Tech:\nThe Biggest Creative Decision of 2027'`, default subtitle `'Experts uncover when they make the call to use or lose AI and generative tools in their creative work.'`
  - `IntroLetter`: remove the hardcoded "Welcome to the 30th Annual Webby Awards Report." fallback (CMS letter only).
  - `AivaSection`: heading "How the Communicator Awards Are Judged"; card fallback "The Academy of Interactive & Visual Arts (AIVA) evaluates all Communicator Awards entries."; link `https://www.aiva.org`; remove the KPMG auditor card.
  - `EntryStats`: eyebrow fallback `'Communicator 33: By the Numbers'`.
  - `ReportFooter`: Communicator logo, alt "Communicator Awards", copyright "Communicator Awards", links to communicatorawards.com.
  - `ReportView` thank-you fallbacks: learn-more `https://www.communicatorawards.com/about/categories/`, CTA `http://entries.communicatorawards.com`.
- [ ] **Step 1: Verify no Webby leftovers:** `grep -rniE "webby|kpmg|iadas|webby-(spiral|trophy)" src/components/communicator/` → only comments. Add this as a test in `isolation.test.mjs` (`no Webby strings outside comments`), run it, see it fail before the edits.
- [ ] **Step 2: Make the edits** above; run `node --test src/components/communicator/` → PASS.
- [ ] **Step 3: Commit** `feat(communicator): brand fonts, logo, palette and copy`.

### Task 6: Local render check (Webby unchanged, Communicator branded)

**Files:** none in the repo; screenshots in the scratchpad.

- [ ] **Step 1: Before shots.** On `origin/main`, `npm run dev`, screenshot `/2026-awards-report` at 1000×800 (hero, after entering, one trend slide) with Playwright from `~/claude-code/account-intelligence/node_modules`.
- [ ] **Step 2: Test doc.** Create a Sanity doc `report-communicator-2027-dev`, `status: draft`, `property: communicator`, `template: horizontal`, slug `communicator-dev-preview`, by cloning the Webby `2026-awards-report` content through the mutate API (as for Telly). Drafts never build to prod. Tell Steve it exists; Vanessa can reuse or delete it (delete only with Steve's OK).
- [ ] **Step 3: After shots.** On the branch: the same Webby shots (must match before), `/communicator-dev-preview` at 1000px and at 390px with `scrollWidth <= 390` asserted, and `/communicator` showing "Coming soon".
- [ ] **Step 4: Build** `npm run build` → succeeds; `out/communicator/index.html` exists.
- [ ] **Step 5: Show Steve** the screenshots (open in Chrome tabs); fix and re-shoot anything he flags before Task 7.

### Task 7: AWS — certificate, CloudFront alias, DNS, CORS (needs Steve's go-ahead first)

All commands are recorded with their output in the scratchpad. Back up configs before each change.

- [ ] **Step 1: Ask Steve** to approve the four AWS changes by name. Stop until he does.
- [ ] **Step 2: Request cert** (profile `default`, us-east-1): `aws acm request-certificate --domain-name reports.webbyawards.com --subject-alternative-names reports.anthemawards.com reports.lovieawards.com reports.tellyawards.com reports.communicatorawards.com --validation-method DNS`. Read the validation records with `describe-certificate`.
- [ ] **Step 3: Validation CNAME** for `reports.communicatorawards.com` into zone `Z20163ANB0CXL4` (profile `rm-prod`, `UPSERT`). The other four names reuse their existing validation records; add any that `describe-certificate` shows as missing in their own zones. Wait until `Status == ISSUED`.
- [ ] **Step 4: CloudFront.** Back up `aws cloudfront get-distribution-config --id E120I5KFQNYFYO` to the scratchpad; add `reports.communicatorawards.com` to `Aliases`, set `ViewerCertificate.ACMCertificateArn` to the new cert; `update-distribution` with the ETag. Wait for `Deployed`.
- [ ] **Step 5: DNS.** `UPSERT` `reports.communicatorawards.com CNAME d395arvdot1rhr.cloudfront.net` (TTL 300) in `Z20163ANB0CXL4`. Verify `dig +short reports.communicatorawards.com @1.1.1.1` → the CloudFront name.
- [ ] **Step 6: API Gateway CORS.** Back up `aws apigatewayv2 get-api --api-id ay30bonstf`; `update-api --cors-configuration` with the existing `AllowOrigins` plus `https://reports.communicatorawards.com` (all other CORS fields unchanged).
- [ ] **Step 7: Verify.** `curl -sI https://reports.communicatorawards.com/` → 200 from CloudFront with a valid cert; the four other hosts still 200; preflight `curl -si -X OPTIONS <signup URL> -H 'Origin: https://reports.communicatorawards.com' -H 'Access-Control-Request-Method: POST'` → `access-control-allow-origin: https://reports.communicatorawards.com`.

### Task 8: Ship and hand off

- [ ] **Step 1: Push** the branch and open a PR (body ends with the Claude Code line); merge to `main` after Steve's OK. Confirm the "Build and Deploy" run succeeds (`gh run list --repo Recognition-Media/rm-online-reports -L 3`), including the Lambda test-and-deploy step.
- [ ] **Step 2: Live checks.** `https://reports.communicatorawards.com/` → coming-soon page; `https://reports.webbyawards.com/2026-awards-report`, the Anthem, Lovie and Telly reports → 200 and visually unchanged (screenshot at 1000px).
- [ ] **Step 3: Handoff note** `docs/communicator-handoff.md` for Vanessa: edit only `src/components/communicator/` and the `body.communicator-template` CSS block; Studio set-up (Property Communicator, Layout Horizontal, sign-up fields first*/last*/email*/title/org*/terms checkbox* each with its Customer.io field mapped, Segment write key, Status Live to publish); the shared files she must not change without a Webby check. Commit with the ship.
- [ ] **Step 4: Steve's checklist** in chat: create Segment source `Communicator - Reports` and paste the write key on the report doc before launch; share the handoff note with Vanessa; update the Airtable ticket.
- [ ] **Step 5: Memory.** Update `rm-online-reports-communicator-property.md` (RESUME state, cert ARN) and `webby-annual-report.md` (5th property, 5-name cert, Route 53 zone).
