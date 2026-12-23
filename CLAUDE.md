# Reel Studio

Raw recording in, finished vertical video out, in the user's own look. Read `README.md` for the flow.

## Rules
1. **Ideas first.** Never build or place a new graphic before the user says yes to the idea or the still.
2. **Never touch recordings.** Work on copies. Never delete or overwrite a source.
3. **Post only what the user posts.** Trial reels only, from the editor's button or `npm run instagram -- post … --yes` after they approve that exact video and caption. Never on a schedule, never as a normal reel.
4. **Ask before spending.** Nothing in this kit needs a paid AI image or video tool. Graphics are code.
5. **Not generic.** The drawing carries the idea. No stock card layouts, icons in boxes, emoji or gradients. Look at `docs/previews/`.
6. **Take the look, not the subject** of a reference.
7. **Numbers and claims come from the recording.** Never invent them.
8. **Secrets stay in `.env`.** Never print, read out or commit it.

## Map
- `editor/`: the editor, a fork of Reel Room (`editor/FORK.md`). Port 3741. `editor/lib/agent-guide.md` documents effects and layouts.
- `server/`: inbox, transcribing, cuts, ideas, placement, posting. Port 8790. SQLite in `data/`.
- `styles/<slug>/`: one look each. `screenprint` is the one to learn from.
- `.claude/skills/`: `setup`, `new-style`, `edit-video`, `setup-instagram`, `reanimate`, plus the ones the server calls.
- Projects, effects and music live outside the repo in `~/Movies/Reel Studio/`.

Check changes with `npm run typecheck` and `npm test`. Check graphics by looking at `npm run stills`.
