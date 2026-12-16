# Communicator report: handoff for Vanessa

Set up 2026-12-16 (Airtable request `recutQi3Bak9dT3lv`, "Human or Tech", launch Wed 2027-01-06 10am).

## What's ready

- **Address:** https://reports.communicatorawards.com shows "Coming soon" until a Communicator report is set to Live, then it goes straight to that report.
- **Studio:** https://reports.webbyawards.com/studio (the same Studio every brand uses). "Communicator" is now a choice under Settings → Property (brand).
- **Your own layout:** a copy of the 30th Annual Webby Awards Report's side-scroll layout, already in Communicator's logo, blue, Poppins/Avenir fonts and AIVA judging card. It is yours to redesign; nothing in it is shared with the Webby report.
- **Preview draft:** "[DEV PREVIEW] Communicator layout check" (slug `communicator-dev-preview`) is a hidden draft copied from the Webby report, so the layout has something to show. Drafts only appear when you run the site locally (`npm run dev`). Reuse it or make a new report and ask Steve to delete this one.

## Where to work in the code

- **Edit freely:** `src/components/communicator/` (every visual part of the report) and the `body.communicator-template { … }` block at the end of `src/app/globals.css` (Communicator-only styles). Brand files live in `public/communicator/`.
- **Shared with every other report, so check the Webby, Anthem, Lovie and Telly reports if you change these:** `src/components/SignupGate.tsx` (the sign-up popup), `MobileNav.tsx`, `SmoothScroll.tsx`, `ScrollReveal.tsx`, `ImageCarousel.tsx`, `AnalyticsScripts.tsx`, anything in `src/sanity/` (the Studio's fields).
- A safety test fails if any Communicator file starts importing Webby's components, or if Webby's files change: `node --test src/components/communicator/`.
- To add something new (for example the "01 / 07" section menu or the media-type chart with its side drawer), build it as a new file inside `src/components/communicator/`.

## Seeing your work in progress

- **On your computer:** `npm run dev`, then open `http://localhost:3000/<your-slug>/?access=direct`. Shows drafts and Studio edits right away.
- **A link to share (Steve, Josh):** push your work to a branch (any branch except `main`). A few minutes later it's at `https://reports.webbyawards.com/preview/<branch-name>/<your-slug>/?access=direct`, and draft reports are included. Watch progress under the repo's Actions tab ("Preview Deploy"). These links aren't password-protected, so only share them internally.
- `?access=direct` skips the sign-up popup. Leave it off to test the popup.
- **Nothing reaches the live site until it's merged to `main` AND the report's Status is Live.**

## Setting up the report in the Studio

1. **Settings tab:** Property (brand) = Communicator, Layout Template = Horizontal (Webby-style). Pick a slug, e.g. `human-or-tech`; the live address becomes `reports.communicatorawards.com/human-or-tech`.
2. **How We Judge tab:** the fields are labelled "IADAS …" because they're shared with the Webby report. For Communicator they fill the **AIVA** card: put the AIVA wording, link and any stats there. Leave the auditor fields empty (there's no KPMG card).
3. **Signup Form tab** (fields per the brief): first name\*, last name\*, email\*, title, organization\*. The required terms checkbox is already built into the popup and links to the Communicator privacy policy, so don't add it as a field. Set every field's **CIO Field** (Customer.io) mapping, otherwise sign-ups don't reach Customer.io.
4. **Fill every section you use.** The Communicator layout has no built-in fallback text or numbers, so an empty field shows nothing (never another brand's copy). In "By the Numbers" type the sign into the value, e.g. `13,000+` or `11%`; the number counts up and keeps the sign.
5. **Analytics tab:** paste the write key from the Segment source **"Communicator - Reports"** (Steve creates it) **before launch**. Nothing is tracked without it, and nothing is filled in afterwards.
6. **Going live:** set Status = Live and Publish. The site rebuilds itself in a few minutes; check the address once the "Build and Deploy" run finishes.

## Ask Steve or Claude before

- Changing any shared file listed above.
- Anything in AWS (domains, certificates, the sign-up service).
