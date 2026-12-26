# Requirements: NudgeLab

## Introduction

NudgeLab is a prototype for Problem 2 (personalised nudges) of the Wysa Product & Insights Internship brief. It decides whether a simulated user should get a notification, when, and what it says, and shows why. It is independent work, uses synthetic data only, and is not clinically validated.

## Requirements

### 1. Decide: send, postpone or suppress
User story: as a product reviewer, I want to see one decision per moment with its reasons, so that I can judge the policy.

1. WHEN a decision is requested THEN the system SHALL return exactly one of `send`, `postpone` or `suppress`.
2. WHEN the decision is `postpone` THEN the system SHALL give the time at which it will check again.
3. WHEN any decision is returned THEN the system SHALL list the checks it ran, in order, and which one settled the outcome.

### 2. Respect consent and control
1. IF push permission is off THEN the system SHALL send nothing.
2. IF personalisation is off THEN the system SHALL NOT use chats or behaviour to choose content or timing.
3. IF chat topic use is off THEN the system SHALL NOT refer to anything said in chat.
4. WHEN the user pauses, changes quiet hours or lowers the weekly limit THEN the next decision SHALL reflect it.
5. WHEN a suggestion is shown THEN the person SHALL be able to see why and stop it.

### 3. Protect privacy and safety
1. The system SHALL NOT put a topic, mood or anything from a chat in lock screen text.
2. The system SHALL NOT name a sensitive topic anywhere in a notification or in-app card.
3. IF a conversation is flagged for risk THEN the system SHALL send no automated nudge for at least 14 days, and not until the person has returned.
4. The system SHALL NOT use guilt, urgency, streak pressure or claims about how the user feels.

### 4. Limit burden
1. The system SHALL cap frequency per day and per week.
2. WHEN nudges go unopened repeatedly THEN the system SHALL back off and eventually stop.
3. IF every suitable message was sent recently THEN the system SHALL send nothing.

### 5. Simulate
1. The system SHALL provide profiles for new, daily, occasional, lapsed, repeatedly dismissing and personalisation-off users.
2. WHEN a reviewer changes the time, a setting or reacts to a nudge THEN the system SHALL recompute the decision.
3. The system SHALL show a multi-day run so that backoff and repetition are visible.

### 6. Evaluate
1. The system SHALL compare daily, engagement-driven, capped neutral and context-aware approaches on at least 50 synthetic scenarios, and on a random holdout drawn after the rules are frozen.
2. Scoring rules SHALL be written and committed before the context-aware engine.
3. `npm run eval` SHALL produce the same results on every run.
4. The report SHALL include failures and limitations.

### 7. Run anywhere, safely
1. The system SHALL work with no paid API and no database.
2. The API SHALL reject malformed or oversized input and SHALL rate limit clients.
3. The interface SHALL work on a 320px wide screen, with a keyboard, and with reduced motion.
