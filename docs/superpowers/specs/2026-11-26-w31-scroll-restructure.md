# W31 Trend Report — scroll restructure (after team feedback)

**Date:** 2026-11-26
**Status:** Structure agreed with Jordana; narrative spine to follow (Jordana is supplying it). Not yet a build plan.
**Branch:** `jordana/w31-trend-report`
**Why:** Team review of the Vercel preview (Nick Borenstein, Jesse Feister, 2026-11-25). Design and UX liked; every critique was about setup: no thesis up front, the Meaning/Form field shown before it is explained, unclear what to click, takeaways not answering a stated question. Jesse: "somewhere in between" a vertical report and the map; frame it as problem → answer.

## The structure (agreed)

1. **Landing.** Keep the hero, the ticker and the memory box. They are the hook and ask readers the IMP question themselves.
2. **The question, full screen.** Candidates:
   - "On an Internet overwhelmed with similar content, what do we remember, and why?"
   - "On an Internet built to capture attention, what do we remember, and why?"
3. **How we answered (new).** 300+ people at 35 events, the Webby Judge survey, interviews, and how answers were sorted into themes. A strip of real answers lives here ("See What Stuck" pays off early).
4. **Part 1, the problem.** Sections 1–3: The Attention Trap, metrics, Optimization-Maxxing. Every section headline is the insight itself, e.g. "57% of judges no longer trust views as proof of quality."
5. **The turn.** Sections 4 and 5 combined: if metrics aren't the signal, what should we listen for? Answer: ways to encode memories, since memory is what makes attention matter. Include research or quotes on what memory gets you.
6. **Transition quote.** "Memorable work doesn't just hold my attention while I'm consuming it. I carry some part of it into my life afterward."
7. **Part 2, what sticks: the IMP reveal**, in three scroll beats:
   1. "Work that is remembered and lasting needs two things": **Meaning** (the human insight, emotion or point of view that makes work matter) and **Form** (a shape that helps people hold on to a meaningful idea). Just two big numbers with one-line definitions.
   2. **The field fills in**, with a clear hint: "Tap any shape to see why it sticks."
   3. **The theme drawer**: headline, copy on why this theme makes work stick, real answers that fit the theme (**every city represented at least once** across the drawers), case study slot. **All 18 themes** get a headline, one line of copy and 2–3 real answers. **Case studies only in the top 10 themes** (Jordana editorializes the picks).
8. **Takeaways.** Answer the thesis.

## What this replaces

- The ring of six stops, the center pop-ups and the bottom tour bar as the way through the report. Readers scroll; the field's themes are optional depth.
- 06 Meaning / 07 Form as separate stops (folded into beat 7.1 and the drawers).

## Carries over

Landing, top bar, sign-up gate, brand system, data modules (score scale, split stat, ranked bars), Lea Karam video (Sanity-hosted), quote and voice blocks, Memory Field + theme drawers, Takeaways finale styling, Vercel preview setup. All copy stays in `content.ts`.

## Open items to resolve before the build plan

- **City data:** answers carry event names only (35 events, `city` is blank in `w31-report-data-themes.json`). "Every city represented" needs an event → city mapping (Jordana or the events team).
- **Transition quote attribution:** the outline credits this line to Sherri Green, Sundance Institute; the plan credits a "Webby Judge". Judge answers are anonymous and need permission to be named.
- **Ticker in two places** (landing and section 3): decide whether section 3 reuses the ticker or shows a different treatment of the answers (e.g. a static wall).
- **Narrative spine** (thesis, problem beats, insights, takeaways): coming from Jordana.
