# Communicator as the 5th report property — design

Date: 2026-12-16. Requested by Steve; design approval: Josh (Steve consulting).
Report content and redesign: Vanessa (builds with Claude Code per the brief).
Ticket: Airtable request `recutQi3Bak9dT3lv` — "Communicator Report Microsite - Human or
Tech: The Biggest Creative Decision of 2027", Tier 2, launch **Wed 2027-01-06 10:00am**.
Brief: https://docs.google.com/document/d/1i3mFyNj07JOuIDLQnp8yfAqE-4X11j7y21A2NG7aQ7U
Content outline: https://docs.google.com/document/d/18A2OUX9dnN1Tt2-1sbQWDpei0DDoF8ibBTOIhtFVneA

**Base layout decision (Steve, 2026-12-16):** the horizontal layout used by "The 30th
Annual Webby Awards Report" (`2026-awards-report`). Note for Josh: the ticket text
names "By Popular Demand", which is the Interactive Map layout; Steve chose the
horizontal one. Outline features that the horizontal layout lacks today (bottom-centre
"01 / 07" section menu, media-type chart with side drawer, survey charts) are
Vanessa's to build inside the Communicator copy.

## Intent
Add The Communicator Awards to RM Online Reports, the way Telly was added for Ann.
The report is a trend report that starts from the Webby horizontal (side-scroll)
layout; Vanessa will redesign it. It is served at `reports.communicatorawards.com`
and edited in the existing Studio at `reports.webbyawards.com/studio`, where
"Communicator" becomes a selectable property.

## Goals
- `reports.communicatorawards.com` serves the reports site over HTTPS.
- Studio: `property: communicator` is selectable; a Communicator report doc renders
  with Communicator branding (logo, palette, fonts from communicatorawards.com's
  `Communicator-2023` WP theme, as Telly's came from its theme).
- Bare host shows a branded "coming soon" page until a live Communicator report
  exists, then redirects to the latest one (same as `/telly`).
- Sign-up gate works from the new host (Lambda + API Gateway CORS) and syncs to
  Customer.io with property name "Communicator Awards".
- Vanessa has a Communicator-only copy of the horizontal layout to redesign freely.

## Non-goals
- Vanessa's redesign itself, the report's content, charts and section nav.
- Re-unifying Communicator and Webby layouts later.

## Anti-goals
- Any visible change to the live Webby, Anthem, Lovie or Telly reports.
- `isCommunicator` branches inside Webby's horizontal layout files.

## Approaches (Steve picked A)
- **A. Separate Communicator copy of the horizontal layout.** Copy the horizontal
  `ReportView` and the visual components it uses into `src/components/communicator/`,
  rebrand. Vanessa edits only that folder. Cost: later Webby fixes don't flow across.
- B. Communicator branches inside the shared horizontal layout. Less code up front,
  but every redesign edit touches files the live Webby report depends on (how the
  vertical layout grew to ~2,500 lines of Telly branches).
- C. Start from scratch: rejected, Steve wants the Webby structure.

## Design
**Routing.** New template value `communicator` is NOT added; instead the template
router sends `template: 'horizontal'` + `property: 'communicator'` to the
Communicator copy, so editors pick "Horizontal" as usual. (Builder's call if a
cleaner rule appears, as long as Webby docs are unaffected.)

**Copied into `src/components/communicator/`** (start identical, then rebrand):
horizontal `ReportView`, `HeroSection`, `IntroLetter`, `TrendSection`,
`TrendContainer`, `TrendIntro`, `EntryStats`, `IadasSection` (becomes the AIVA
judging-academy section, Communicator's equivalent), `ReportFooter`, `AnimatedBg`,
`IdleArrows`. Webby defaults inside them (logo, webbyawards.com links, palette)
become Communicator ones.

**Stays shared** (plumbing, already property-aware or brand-neutral):
`SignupGate` (add a Communicator theme), `AnalyticsScripts`, `SmoothScroll`,
`ScrollReveal`, `MobileNav`, `lib/analytics`.

**Styling.** Communicator CSS scoped under `body.communicator-template` (set on
mount by the Communicator ReportView), fonts self-hosted in `public/communicator/`.

**Plumbing (same list as Telly, 2026-09-08):**
- Sanity schema: add `{ title: 'Communicator', value: 'communicator' }` to `property`.
- `src/app/page.tsx` HOST_TO_PROPERTY + `src/app/communicator/page.tsx` landing.
- Lambda `ALLOWED_ORIGINS` + `PROPERTY_DISPLAY_NAMES`; API Gateway `ay30bonstf` CORS.
- AWS: new 5-SAN ACM cert (legacy acct 495412489254), DNS validation + CNAME
  `reports.communicatorawards.com → d395arvdot1rhr.cloudfront.net` in Route 53
  zone `Z20163ANB0CXL4` (rm-prod 031247613276); add alias on CloudFront
  `E120I5KFQNYFYO`, swap cert. Old 4-SAN cert left in place (delete only on Steve's OK).
- Today the host falls through to the `*.communicatorawards.com` WP Engine wildcard;
  the explicit CNAME overrides it for this one name only.

## Steve's steps (account-side)
- Create Segment source `Communicator - Reports`; paste its write key on the report
  doc before launch.
- Approve push to `main` (deploys) and the AWS changes (cert/DNS/CloudFront/CORS).

## Left to the builder
Gate form fields per the brief (first*, last*, email*, title, org*, terms checkbox*)
are set per report in Studio with each field's Customer.io mapping, not in code.
Exact palette/type tokens from the Communicator theme; coming-soon page copy;
whether any Webby-only component (e.g. IADAS stats) is dropped rather than rebranded.
