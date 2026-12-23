# Split board: graphic rules

Learned from the user's 👍/👎 on the templates. Whatever makes or fills a split-board graphic (directions, placement, props) follows these. Add a rule each time a 👎 reason repeats.

## Logos and icons
- **Real logos only.** Never a letter in a coloured box, never emoji as a stand-in for a brand or product (round 1: Logo lockup 👎 "too basic", Receipt math note).
- Look them up with `npm run icon -- <brand or icon name>`. Brands come from Simple Icons (CC0, ~3,000 brands) and plain icons from Lucide (ISC). Paste the result into the prop (`{kind, color, path}`), and every effect draws it with `drawIcon`.
- If a brand isn't in Simple Icons, use a logo image in `images[]` instead. Don't fake it.
- Emoji are fine only where the reference uses them as content, like Ben's use-case chips.
- **Never an icon inside a box or disc.** No gradient tile with a line icon, no glyph on a coloured circle (round 2: CTA 👎 "generic logo, box with icons, dead giveaway of AI content"). Use the real thing: a photo (profile picture, cover, screenshot via `images[]`), or a brand logo drawn bare in its own colours. Lucide line icons are only UI chrome (search glass, check mark, a flag on a map pin), never the subject of a card. Notification app icons are the real app's logo, bare (round 4: an emoji in a tinted tile looked like exactly this).

## Density
- A graphic with more than ~8 items doesn't fit the top panel. Make it full page (`top: 0, bottom: 1`), keep the caption line clear, and fade back to the face (round 1: Chip wall).

## Readability
- Text has to read at phone size at a glance. On a 1080-wide frame, front-layer body text is at least ~32px, with up to 3 lines per chip/card instead of shrinking to fit. Before showing the user, compare text size against the reference frame at the same scale (round 2: Chip wall 👎 "hard to read, notice the size difference").

## Detail
- Matching the reference's layout isn't enough. Each template needs a second layer of detail and one moment of motion that pays off (round 1: CTA and Map were "too basic"). Examples:
  - **CTA:** a tap, then "Sent to your DMs".
  - **Map:** buildings, park, water, street names, places, a moving arrow and an ETA count-up.
  - **Logo lockup:** the stamp lands with a flinch.
- Still no clutter: one idea per graphic, and the face stays the brightest thing on screen.

## Motion and pacing
- **The hook is ready on frame 0.** Viewers decide in the first 1–1.5 s, often before anything could animate in. The hook graphic is already on screen and readable at t = 0: no pop-in, no word-by-word build. Motion goes on top (a settle, the key word punching in on cue, a jolt). It is the most eye-catching graphic in the video: a big real logo or a real screenshot behind the line, not a bare card.
- **No slam or slap-on entrances.** Things rise, slide or draw into place with an ease-out. No overshoot drops, impact rings or shakes, except one jolt on the hook's key word (round 4: the logo stamp "slaps on, I don't really love that").
- **One template per video, once.** Two moments that would use the same template get different ones. If nothing else fits, pitch a new template (round 4: the REBUILD stamp looked like a copy of the OUTDATED one).
- **Face ↔ graphic is a move, never a jump.** The editor eases the card to full face and back over `layout.transition` (0.4 s), with the panel sliding with it (round 4: transitions felt choppy). Effects don't need their own exit.
- **Vary the kind of graphic, not just the template.** Text-plus-logos (Accent word, Logo + logo, a bare hook card) all read as the same thing. A video mixes kinds: something that *does* something (Migrate's prompt typing and the line running through the tool, the CTA's search typing and the DM arriving), numbers (Revenue card, Receipt math), a crowd (App wall, Chip wall), a place (Map route), a UI moment (Notification stack). At most one "logos + words" graphic per video. The user liked Migrate and the CTA most: they show a process happening (round 4).
- Time a graphic's beats to the words: the prompt types while they say it, the payoff lands on the payoff word.

## Layout (the base style)
- A top-panel template declares `layout: 'split'` in its meta; the editor then draws paper + face card while it's on screen. Full-page graphics (Chip wall) and face overlays (Comment CTA) don't.
- Gaps under 3 s between split graphics stay split; longer gaps are full face, eased in and out. Open with Hook pill (split from frame 0, no transition in), end full face.
- A graphic that needs the caption somewhere else says so with a `captionY` prop (Chip wall: its gap at 0.46; CTA: 0.685, above its COMMENT label).
- Panel graphics draw their grid snapped to the page's 30px grid (`Math.ceil(top / s) * s`), or the lines double up.
- **Eyeline and caption height.** Split: eyes at 62.5% of the frame height, face 33% of the width, caption at 46%. Full face: eyes at 34%, face 40% wide, caption at 56%, just under the chin. Measured on Ben Broch's reel (62% / 36% / 45%, and 33% / 43% / 52%). Set in `editor-style.json` as `eyeY` / `faceW`, so any filming distance lands there. Keep words and the eyes between 14% and 65% of the height and 6% in from the sides (Meta's Reels ad margins; it publishes none for organic). Never put captions at 0.78 again. For top-panel graphics try `top: 0.09` (0.06 for Repo link) and check the caption pill doesn't touch them.

## Checks before showing the user
- Render over real footage of the speaker with `npm run stills` at a mid-animation frame and the finished frame, and look at both.
- Check for: overlapping labels, text cut off at the edges, anything covering the face or chin, the caption pill sitting on a graphic element, and placeholder art.
- Effects pass `checkEffectCode` (no randomness, clock, network or page access). Use `fx.canvas()` for heavy blurs: one blur per graphic, not one per element.

