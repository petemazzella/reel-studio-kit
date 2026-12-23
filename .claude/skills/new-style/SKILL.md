---
name: new-style
description: Turn reference images or reels (Pinterest pins, Instagram links, screenshots) into the user's own video style, shown as stills over their footage before anything is built. Use when they share references or want a look that isn't generic.
---
The goal is a look nobody else has. The mistake to avoid is a tidy layout of cards and type: it looks like everyone else's.

1. **Collect.** Ask for 3 to 6 references and what they like about each. Save them in `references/` (never committed). Pins: open them with Claude in Chrome and take a screenshot. Reels: `yt-dlp`, then a contact sheet with ffmpeg. If a site blocks it, ask for a screenshot.
2. **Look properly** at every image. Write down line, texture, inks, scale, humour, how type is used, how the person is framed. Then find what the references have in common.
3. **Take the look, not the subject.** Never copy a creator's characters, scenes, words or logo. Say in one line per reference what you take and what you leave.
4. **Write the style:** copy `styles/screenprint/` to `styles/<slug>/` and rewrite `STYLE.md`, `style.json`, `editor-style.json` and `rules.md`. Set its own `placement.category`.
5. **Draw 4 to 6 real scenes** for lines from one of their recordings, as effects in `effects/`. The picture carries the idea; take the line literally. Try the speaker cut out inside the drawing (`fx.person()`, see `styles/screenprint/source/ink-kit.js`). Effects are one self-contained file: no imports, network, clock or Math.random.
6. **Show stills over their own footage:** `npm run stills -- styles/<slug>/effects/*.js --style <slug> --video <clip> --from <seconds>`. Look at them yourself first, at phone size. Fix what's weak. Then show them and stop.
7. **Wait for a yes.** Change it as many times as they want. Nothing goes in a video before that.
8. **Approved:** `npm run add-effect -- <file> <slug>` for each, copy `editor-style.json` in with `npm run setup`, and set `default_style` in `brand/me/tokens.json`. After later changes to `editor-style.json`, copy it to the editor's `styles/<slug>.json` yourself.

For a movement they like in a clip, use the `reanimate` skill: it rebuilds one move frame by frame. Take the motion, not the art.
