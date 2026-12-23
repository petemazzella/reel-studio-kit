---
name: suggest-lessons
description: After the user finishes or posts a studio video, turn what they changed into suggested rules with evidence, for them to approve or reject. Use when a video is approved, exported as final or posted, or when the user asks what we learned.
---

# Suggest lessons

1. Collect what actually happened on this video: the user's notes in the conversation, `review_notes`, the project's edit versions (`~/Movies/Reel Studio/projects/<id>/edit*.json`), passed ideas and removed placements.
2. Run `npm run lessons` to see what is waiting or approved. The add command refuses a repeat, including rejected ones.
3. Suggest at most three. Each is one plain sentence someone could follow on the next video, with proof for each: the video and what the user said or changed. If it happened on one video only, say so. If it conflicts with a rule in CLAUDE.md, say which.
   `npm run lessons -- add "<rule>" [--style <slug>] --proof "<video>: <what happened>"`
4. Show the user the rules with their proof and ask yes or no on each. Run `approve` or `reject` only on their answer. Never approve one yourself.

Approved lessons go into the pitch, placement and direction prompts automatically. No lesson is fine: don't invent one.
