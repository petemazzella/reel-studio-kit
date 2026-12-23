---
name: setup
description: First-time setup of the reel studio. Use when someone has just cloned this repo, or something is missing.
---
Get the studio running with as little typing for the user as possible.

1. `npm install`, then `npm run setup`. It prints what's missing and the command for each.
2. Offer to run the install commands. Ask before installing anything. mlx-whisper goes in `.venv` (`python3 -m venv .venv && .venv/bin/pip install mlx-whisper`). If the newest Python can't install it, use python3.12.
3. Run `npm run setup` again until it says Ready.
4. Start `npm run studio` in the background and open http://localhost:3741.
5. Say what to do next: drop a recording on the home screen (`/edit-video`), or find a look first (`/new-style`). Posting is separate: `/setup-instagram`.
