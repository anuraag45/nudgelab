# Assumptions

| Assumption | How to check | If wrong |
|---|---|---|
| Activity events, topic tags and a risk flag already exist and can be read by a notification service | Ask engineering | Follow-ups and the safety hold cannot ship |
| Topic tags are accurate, including for sensitive subjects | Measure against human labels | A wrong subject is named, or a sensitive one missed |
| Enough people opt in to chat topics for follow-ups to matter | Opt-in rate in stage 1 | Drop topic follow-ups |
| Reminders repeat daily in the real product; here each is one-off | Product check | Spacing and reminder-day rules need review |
| The risk classifier is reliable enough to gate messaging | Clinical safety data on missed cases | A missed flag means an automated nudge after a risky conversation |
| Push is the channel | Usage data on permission rates | Many people are unreachable; design in-app surfaces |
| Users are adults | Age gate | Under-18 rules differ, and Wysa's [terms](https://legal.wysa.io/terms) restrict AI chat for ages 13 to 17 in the self-download app |
| The device knows the user's local time | Engineering | Quiet hours break. Time zone changes and daylight saving are not handled |
| Safety hold of at least 14 days that ends only after the person returns | Clinical review | Too short, needlessly long, or silent when human outreach was needed |
| Spacing 3 days; weekly ceiling 2 (lapsed 1) | Experiment | Too quiet or still too much |
| Daily means active on 5 of the previous 7 days; lapsed 14 to 30 quiet days; dormant over 30 | Retention curves from real data | Wrong segment, wrong message |
| Backoff after 2 and 3 unopened | Permission and dismissal data | Gives up too early or too late |
| "Ignored" means no interest | Interviews | People may read the lock screen and benefit without opening |
| Sleep, work and study are safe to mention after unlock | Interviews, clinical review | Remove topic follow-ups |
| English only | | Copy and patterns need localisation |
| Opening is a weak proxy, helpfulness can be asked in one tap | Response rate to the question | Need another outcome measure |
