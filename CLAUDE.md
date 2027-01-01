# After every change to the games

When a change is complete, do both of these and report the results:

1. Run `/review` to check the code. If that command isn't available in the session, use `/code-review`.
2. Run the review below, following it exactly.

"Previous version" means the last commit before the change.

## Reward-loop review

Review this version of zoe_games for Zoe (a young preschooler, still learning Hebrew).
Main question: has the reward loop become more aggressive?
Report only. Don't change any code.

Read the code, play every game to the end, and make mistakes on purpose.
Compare with the previous version AND with the baseline commit fe6486c.
Small steps add up, so judge the total drift.

### A. HARD RULES (any break = FAIL)

1. No points, stars, coins, streaks, levels, collections or unlock screens.
2. No random or surprise rewards. The same action gets the same response.
3. No autoplay or "one more?". A game ends with good night, and the only button leads home.
4. No timers, countdowns or speed bonuses.
5. No guilt or pull to return: no sad animals when she leaves, no notifications, no daily rewards.
6. Leaving is always one tap, with no penalty.
7. Wrong answers are never more fun than right ones.

### B. MEASURE (table: baseline / previous / now)

- Seconds of celebration per right answer, and at the end
- Sounds and simultaneous animations per right answer
- Loudest effect, and the fastest or brightest motion
- Rounds and approximate minutes per game
- Seconds of calm between rounds

Flag anything that went up, even slightly, and say what learning it buys.
If the answer is only "more fun" or "more engaging", recommend reverting it.

### C. STILL RIGHT FOR HER AGE?

- Can she succeed without reading or adult help?
- Does difficulty follow her mistakes, not the number of games played?
- Is a mistake kind, informative and cheap to fix?
- Is the fun in the task itself (feeding, listening, pretending)? Would it still work with the praise removed?

### D. OUTPUT (one screen)

- Verdict: PASS / PASS WITH CHANGES / FAIL
- The table
- Up to 3 problems, each with file, line and the smallest fix
- One thing to remove or calm down, or "nothing"

Mark what you measured and what you estimated. You can't see how she reacts, so don't claim to.
Don't suggest new features. If nothing is wrong, say so.
