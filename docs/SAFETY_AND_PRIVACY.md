# Safety and privacy

NudgeLab is a prototype. It is not a medical device, not clinically validated and does not detect crises.

## Data the policy uses

| Signal | Purpose | Control | Suggested retention |
|---|---|---|---|
| Time of app opens and exercises | Timing, segment, follow-up | Personalisation switch for content and timing | 90 days |
| Topic tags from chats | Follow-up wording | Opt-in switch, off by default | 7 days for this use |
| Risk flag | Stop nudges only | Not optional | As the clinical safety policy requires |
| Reactions to nudges | Backoff, not repeating | Tied to push | 90 days |
| Chosen settings | Obey them | The settings themselves | While the account exists |

Message text, mood scores, location, contacts, sensors and demographics are not used. The demo shows synthetic message text so a reviewer can see what was tagged. The engine does not read it, and **no classifier exists here**: topics arrive already tagged. A wrong tag could name the wrong subject, so tag accuracy must be measured before topic follow-ups ship.

With personalisation off, activity is still used to stay quiet (dormant, backoff, limits) and the risk flag to stop. Behaviour never chooses content or time.

## In the notification

- No topic, mood or chat content on the lock screen. Discreet mode also hides the app name in the text. A real app would still show its icon.
- No guilt, urgency, streaks or statements about how someone feels.
- Sensitive subjects are never named, on the lock screen or after unlock.

## Consent and control

- Ask after the first exercise, never at install, with nothing ticked. The [DPDP Act s.6(1)](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf) requires a clear affirmative action, and s.6(4) requires withdrawal to be as easy. Most duties start 18 months after the [Rules' publication](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) on 13 November 2025. Legal review needed; other markets have other laws.
- Every suggestion offers "Why am I seeing this?", "Stop using my chats" where relevant, and "Stop suggestions", which leaves their own reminders running.
- Employers and insurers must never see individual nudge data.

## Reminders people asked for, against the safety hold

Today a risk flag holds everything, including a reminder the person set, for at least 14 days and until they use the app again.

| Option | Protects | Costs |
|---|---|---|
| A. Hold everything, silently (built) | Nothing automated lands at a bad moment | Breaks what they asked for without saying. A wind-down reminder may be part of how they cope. Someone who never reopens stays unreminded indefinitely |
| B. Send requested reminders, hold everything else | Their choice; the copy is neutral and they know why it arrives | A routine ping could land in a crisis |
| C. Hold, say so in the app, let them switch it back on | Honest, keeps control with them | Wording is delicate; reaches only people who open the app |

**Product view:** B. The person chose the time and content, the message says nothing about them, and crisis response belongs to the clinical pathway either way. **Built:** A, because loosening a safety rule needs a clinician's sign-off and this project has none. To change it, run P4 before P3 and update two tests.

**Evidence that would settle it:** clinician review, how many flagged people have reminders set, and what they say in interviews.

## Needs human review before any real use

- [ ] Clinician review of every message, the safety hold and the sensitive-topic list
- [ ] Privacy and legal review of consent wording and retention
- [ ] Testing with assistive technology users
- [ ] Security review of a production service

## The demo server

No accounts, database, cookies, analytics or third-party requests. Fonts are served locally. Input is limited to known ids, enumerations and dates, with a 20 KB body limit, per-client rate limit, content security policy and fixed static file map. It has no authentication because it holds only synthetic data. The rate limit is in memory and per process.
