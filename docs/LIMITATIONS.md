# Limitations

**Evidence**
- No users, clinicians or Wysa staff have seen this.
- Cited studies cover other apps, behaviours or populations. None tests this policy.
- One AI author wrote the policy, both sets of labels, the comparison approaches and the scorer.
- The holdout is 40 states with 30 clear labels. Its lead over the capped reminder could be chance.
- Nothing tests whether follow-ups help.
- All thresholds are guesses.

**Product**
- Fifteen message templates are too few for real use. The no-repeat rule then caps reach.
- The permission ask is a static preview, and the controls act only on the simulation.
- No topic classifier exists; chats arrive already tagged.
- Reminders are one-off, not recurring.
- "Ignored" is treated as disinterest, although someone may benefit from reading a lock screen.
- The segments are blunt. A person who visits only in bad weeks looks "lapsed" in good ones.
- Copy is English and has had no reading-level or cultural review.

**Technical**
- Times are naive local times. Travel and daylight saving are not handled.
- No real push delivery, so platform throttling, delays and Do Not Disturb are not modelled.
- Topic tags and risk flags are given in the data. Their error rates would dominate real behaviour.
- The server keeps nothing between requests. Reactions live in the browser tab.
