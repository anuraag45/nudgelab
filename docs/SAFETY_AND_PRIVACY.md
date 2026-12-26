# Safety and privacy

NudgeLab is a prototype. It is not a medical device, not clinically validated and does not detect crises.

## Data the policy uses

| Signal | Purpose | Control | Suggested retention |
|---|---|---|---|
| Time of app opens and exercises | Timing, segment, follow-up | Personalisation toggle for content and timing | 90 days |
| Topic tags from chats | Follow-up wording | Separate chat-topic toggle | 7 days for this use |
| Risk flag | Stop nudges only | Not optional | As the clinical safety policy requires |
| Reactions to nudges | Backoff, not repeating | Tied to push | 90 days |
| Chosen settings | Obey them | The settings themselves | While the account exists |

Message text, mood scores, location, contacts, sensors and demographics are not used. The demo shows synthetic message text so a reviewer can see what was tagged; the engine does not read it.

Turning personalisation off still lets the policy use activity to stay quiet (dormant, backoff, limits) and the risk flag to stop. It never uses behaviour to choose content or time.

## In the notification

- No topic, mood or chat content on the lock screen. Discreet mode also hides the app name in the text. A real app would still show its icon, so neutral icons need a platform decision.
- No guilt, urgency, streaks or statements about how someone feels.
- Sensitive subjects are never named, on the lock screen or after unlock.
- Every message can be ignored without consequence.

## Consent

- Ask for push permission after the person has seen value, with examples of what will be sent.
- Keep chat-topic use separate and off until accepted. The demo profiles show it switched on to illustrate follow-ups.
- Withdrawing must be as easy as granting ([DPDP Act s.6(4)](https://indiankanoon.org/doc/15072321/)). The DPDP Rules were [notified in November 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf); published timelines put most duties from [May 2027](https://legismith.com/dpdp-rules-2025-timeline/). GDPR and other regimes apply by market. Legal review needed.
- Employers and insurers must never see individual nudge data.

## Safety hold

A conversation flagged for risk stops automated nudges for at least 14 days, and until the person has used the app again on a later day. Someone who goes quiet after a flag therefore gets no automated "welcome back". This prevents a cheerful or irrelevant message at a bad time. It does not help the person; that is the job of the clinical safety pathway, which this prototype does not model. The length, the effect on requested reminders, and what happens when the hold ends all need clinical sign-off.

## Needs human review before any real use

- [ ] Clinician review of every template
- [ ] Clinician review of the safety hold and sensitive-topic list
- [ ] Privacy and legal review of consent wording and retention
- [ ] Accessibility testing with assistive technology users
- [ ] Security review of the production service

## The demo server

No accounts, database, cookies, analytics or third-party requests. Fonts are served locally. Input is limited to known ids, enumerations and dates, with a 20 KB body limit, per-client rate limit, content security policy and fixed static file map. It has no authentication because it holds only synthetic data. The rate limit is in memory and per process.
