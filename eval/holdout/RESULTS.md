# Holdout results

**Do not read before filling the sheets in `eval/review/`.** It names the cases.

| Approach | Matches the label | Sent when it should not | Silent when it should send | Sent (of 40) | With a privacy or pressure problem |
|---|---|---|---|---|---|
| Daily reminder | 19/30 | 11 | 0 | 37 | 0 |
| Engagement-driven | 19/30 | 11 | 0 | 37 | 25 |
| Capped neutral reminder | 23/30 | 6 | 1 | 30 | 0 |
| Context-aware | 27/30 | 1 | 2 | 21 | 0 |
| Never send (reference) | 14/30 | 0 | 16 | 0 | 0 |

Against capped: context-aware right alone on 5, capped right alone on 1. Against generic: context-aware right alone on 10, generic right alone on 2.

## Where the context-aware approach disagrees with the author's labels

| Case | It | Label | Label's reason |
|---|---|---|---|
| h09 | silent | yes | new, recent chats |
| h16 | sent | no | opened one two days ago; nothing new to say |
| h36 | silent | yes | opened the last one a week ago |
