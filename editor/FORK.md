# Editor (Reel Room fork)

Forked from [eliColussi/reel-room](https://github.com/eliColussi/reel-room) at commit `05221bf` (v0.3.0), MIT (see `LICENSE`). It runs with the rest of the studio (`npm run studio`) at http://localhost:3741.

## Changes from upstream

- `server.js`: data lives in `~/Movies/Reel Studio/` (`EDITOR_DATA` to move it), outside the repo.
- `server.js`: port 3741 (`EDITOR_PORT`), because `PORT` belongs to the studio API. The ping answers `studio-editor`, so it never hands off to a stock Reel Room.
- `server.js`: `/api/studio/*` is passed through to the studio API's `/api/*`. The page's content security policy only allows its own origin.
- `public/js/ui/ideas-panel.js` (new), wired in as the "💡 Ideas" tab in `public/js/editor.js`, with its styles at the end of `public/app.css`: the studio's pitch cards (Approve / Pass / Undo, play the line, Suggest ideas), read from `/api/studio/jobs/:id/pitches`. Approved ideas show 2–3 directions as stills drawn by the editor's own `Engine` (the real frame + the direction's effect), with Preview, Pick this and New directions. Picking adds the layer through `patchSpec`, so it's in the undo history.

Studio jobs show up here because `server/editorBridge.ts` writes a project folder for each job after the cut step.
- `public/js/home.js`: the home screen's drop sends the recording to the studio (`/api/studio/upload`, with brand and style pickers; brand remembered per browser). Jobs still being processed are listed under "In the studio" until their editor project exists. "Edit without the studio" keeps upstream's plain project for one file, and the drop falls back to it when the studio isn't running. Styles at the end of `public/app.css`.
- `public/js/ui/ideas-panel.js`: new ideas are cards with the frame at their line and Yes / No. Yes makes one direction, which is placed automatically once its still is drawn (polling continues while the editor is open). Placed ideas get Try another / Remove (`/pitches/:id/another`, `/pitches/:id/remove`), and passed ideas are folded behind "Show passed". Older 2–3-direction ideas keep the pick-a-look row.
- `public/js/ui/effects-panel.js`: no "Made for this video" list, My effects first, built-ins folded under "More effects" (shown while searching), one-line descriptions, presets behind "N looks".
- Split-board layout: `spec.layout` in `public/js/spec.js` (defaults, normalizing, carried by styles with the video's `ranges` kept), `Engine.isSplit` / `splitAmount` / `cardBox` / `drawPaper` in `public/js/render/engine.js` (paper + face card while a `meta.layout: 'split'` effect is on screen, short gaps bridged, eased in and out over `layout.transition` with the panel sliding with the card, caption moved to `layout.captionY` or a visible split-board graphic's `captionY`), `Captions.draw(…, yAt)` in `render/captions.js`, `frame.faceY` in `render/camera.js`. Documented for the chat in `lib/agent-guide.md` ("layout"). Mode `full` (the default) draws exactly as upstream. Tests: `tests/splitLayout.test.ts`.
- `render/captions.js`: a caption also breaks after a single word that ends in a comma ("CONSOLE GOOGLE" → "CONSOLE" / "GOOGLE ANALYTICS"), unless that word is too quick to read.
- `render/captions.js`: a caption replacement that merges several words ("data for SEO" → "DataForSEO") stays up until the last of them ends, not the first.
- `audio.js`: `limitPeaks` on the finished mix, so exports pass the −1 dBTP QC check.
- Eyeline framing: `frame.eyeY` / `faceW` and `layout.card.eyeY` / `faceW` (`spec.js`), `eyeFrame` and the face track's `recentre` in `render/camera.js`, `Engine.eyeAim` / `medianFaceH` in `render/engine.js`. Null (the default) keeps upstream framing. Tests: `tests/splitLayout.test.ts`.
- `public/js/ui/post-reel.js` (new) and `export-modal.js`: "Post as trial reel" on an exported file.
- Printed card: `layout.texture` (paper specks), `layout.card.border` and `layout.card.offset` (hard offset shadow) in `spec.js` and `render/engine.js`, for the Screenprint style. Off by default.
- `render/engine.js`: a split graphic no longer flashes over the face on the exact frame its panel starts sliding in.
