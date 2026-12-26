# Pre-submission audit

Audited against the Problem 2 brief. Findings were written before any fix; see git history. Severity: **Critical** would sink the application or harm a person, **High** a reviewer would notice and mark down, **Medium** and **Low** are smaller.

## Findings

| # | Severity | Weakness | Evidence | Plan |
|---|---|---|---|---|
| 1 | Critical | Nothing has been checked by the applicant, and the brief asks what you checked and rejected | Case study ends "to be completed" | Owner only |
| 2 | Critical | The evaluation is circular. One author wrote the rules, the labels, both comparisons and the scorer | 72 of 73 passes by construction | Frozen rules, random holdout, blinded sheets |
| 3 | Critical | The comparisons are straw men. Both send daily; one puts topics, streaks and "we miss you" on the lock screen, and the scorer's patterns were written to catch that copy | 27 against 4 mostly measures "sends every day" | Add a sensible reminder with the same caps and consent |
| 4 | Critical | There is no experience for the person receiving nudges: no consent ask, no "why am I getting this", no controls on the message | The app is a reviewer's debugger | Build the in-app card and the consent ask |
| 5 | High | A sleep or wind-down follow-up can arrive at 09:00 | Reproduced for a morning-only user | Fix |
| 6 | High | "Turn nudges back on" is followed by silence (scenario f10) | Three routine messages, all used within 21 days; turning back on did not clear that | Fix |
| 7 | High | Chat-topic use is on in the demo and code defaults, while the safety document says off until accepted | DPDP s.6(1) requires a clear affirmative action | Present as opt-in everywhere |
| 8 | High | A risk flag silently cancels reminders the person set, for as long as they stay away | P3 runs before P4 | Owner and clinician decide |
| 9 | High | "Based on chats" is assumed. Topics are hand-tagged and there is no classifier | A misread sensitive topic would be named | State it up front |
| 10 | High | Citations: one trial result overstated, one paper cited through a blog, one date from a secondary site | See the table below | Fix |
| 11 | High | No user has been spoken to | | Owner only |
| 12 | High | The case study reads like a specification and hides the product decisions | | Rewrite |
| 13 | Medium | Weak copy: "A short note for you" sounds like a person wrote; "there is a short exercise for it" overclaims; two neutral reminders read oddly | `src/engine/templates.ts` | Rewrite |
| 14 | Medium | Daily users get a push at the hour they would probably open anyway | P7 uses their usual hour | Owner decides |
| 15 | Medium | On a phone, a changed setting's result is two screens away; 14-day detail exists only as hover text; 25px sideways scroll at 320px | Measured | Fix |
| 16 | Medium | Pass and fail shown by colour alone; 20px targets; table not reachable by keyboard; heading order wrong | axe and manual check | Fix |
| 17 | Medium | Rule-removal machinery adds 12 test switches to the live decision function and a panel nobody asked for | `decide(..., off)` | Delete |
| 18 | Medium | "Pause for 7 days" also cancels reminders the person set, without saying so | | Say so |
| 19 | Low | Fifteen messages is too small a bank and none is clinically reviewed | | Owner and clinician |
| 20 | Low | Local times only, no time zones or daylight saving | | State it |
| 21 | Low | Not deployed; container never built | Docker was not running | Owner |
