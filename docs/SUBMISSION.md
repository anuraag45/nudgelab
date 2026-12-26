# Application summary

I chose Problem 2, Personalised Nudges. NudgeLab is a working simulator that shows when a wellbeing app should send, postpone or suppress a notification, what the person sees, and why. It uses app activity, user settings and synthetic pre-tagged chat topics. Topic follow-ups are opt-in, lock-screen copy is neutral, and the policy backs off when people repeatedly ignore suggestions.

My recommendation is to start with the rules that control when the app stays quiet. Test exercise and chat follow-ups against a capped neutral reminder and measure helpful sessions and annoyance alongside opens. On 40 synthetic holdout situations, the policy matched 27 of the 30 clear AI-authored labels. The capped neutral reminder matched 23. The gap came from rules that withhold sends, and real-world helpfulness remains unmeasured.

I provided the project brief and used Kiro and Codex for research, prototyping, testing and drafting. I personally checked the Drink Less citation and made five blinded send decisions. The frozen policy matched three. I chose send in the two cases it held under the spacing or weekly cap. In one case where we agreed, I specified a neutral reminder at 21:00 without mentioning sensitive chat history. AI-assisted review dropped live LLM copy and added spacing after consecutive-day sends were observed.

## Reviewer links

- [Live NudgeLab demo](https://nudgelab.onrender.com/). The free Render instance may take about a minute to start after inactivity.
- [Public GitHub repository and local run instructions](https://github.com/anuraag45/nudgelab)
- [Two-page case study PDF](https://github.com/anuraag45/nudgelab/blob/main/docs/CASE_STUDY.pdf)
- [AI usage disclosure](https://github.com/anuraag45/nudgelab/blob/main/docs/AI_USAGE.md)
- [Two-minute demo script](https://github.com/anuraag45/nudgelab/blob/main/docs/DEMO_SCRIPT.md)
