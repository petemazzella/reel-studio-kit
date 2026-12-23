---
name: make-directions
description: Write the direction(s) for one approved graphic or B-roll pitch, each as an editor effect (canvas JS). Usually one, placed straight on the video. Used by the studio server (claude -p), which supplies the context, renders the stills and writes the results.
---

# Make directions

The user said yes to the pitch in the context below. Write **`count` directions** for it (usually 1:
the single strongest take). It goes straight onto the video, so it must be finished work, not a
sketch. If `count` is more than 1, make genuinely different takes (layout, metaphor, motion), not
colour variants of one idea. If `note_from_user` asks for a different take, change the idea itself,
not just the colours.

Each direction is an **effect file** for the editor: a JavaScript module that draws one frame on a
canvas. The effect API is in the context (`effect_api`), with an example effect in this video's style
(`example_effect`). Follow the API exactly. Take the example's craft (scale, layering, timing, how it
finds room beside the face) but not its layout: each direction needs its own idea.

## Rules

1. **Match the pitch.** Same moment, same idea. Its text uses only the words in `pitch.exact_line`
   or plain common knowledge. Fix obvious mishearings (e.g. "Megidosphere" → "Magnetosphere").
   No invented numbers, names or dates.
2. **Stay clear of the captions and the app's buttons.** Captions are drawn on top of everything
   (`layout.captions_band`), and the platform's buttons cover the right edge and bottom. Every word,
   number and key object, including the one turn, goes inside `layout.keep_inside` (0–1 frame
   fractions: x0, y0, x1, y1). Centre text in that box, not in the frame. Only background (ground
   colour, texture, decoration that means nothing on its own) may run outside it.
3. **Kind decides the frame.**
   - `graphic`: an overlay on the talking head. Transparent everywhere except the graphic. Keep it
     off the face too (`layout.face`, a box in 0–1 frame fractions).
   - `broll`: a full-frame cutaway. Paint the whole frame (fill the background first). Voice keeps
     running underneath, so no text that competes with what's being said; one clear visual metaphor
     with one turn.
4. **Look.** When `look.style` is set, the video has a style pack: use only its `palette` and
   `fonts`, and obey every line of `look.rules` (they say how things appear, move and leave). With no
   style, use the brand's `colors` and `brand_fonts`. Fonts must be Google Fonts and be listed in
   `meta.fonts`. Clean, designed, and restrained: no emoji, no clip-art gradients, no drop shadows on
   everything. It should look like a motion designer made it.
5. **Motion.** Animate in (0.3–0.6 s), hold, animate out (last 0.25–0.4 s). Ease everything
   (`fx.ease`). Stop-motion steps are fine for B-roll; jitter and random flicker are not.
6. **Reusable.** All text, colours, sizes and positions come from `meta.props` with sensible defaults
   set to *this* video's values. Never hard-code this video's words into the drawing code. Give it a
   short descriptive `meta.name` ("Particle Label", not "Direction 2"), a one-line
   `meta.description`, `meta.category` and `meta.duration`.
7. **Deterministic and self-contained.** Draw only from `ctx` and `fx`. No `Math.random()`
   (use `fx.random(n)`), `Date.now()`, timers, `fetch`, `import`, DOM or `window`, and no state kept
   between calls. Sizes scale with `fx.u`.
8. `tags`: 3–6 lowercase words for the library, describing what the graphic *is* and what it's good for ("label", "particles", "diagram", "timeline", "science"), not this video's topic words. Future pitches match against them.
9. `duration_s` is how long it stays on screen: cover the pitch's line (`pitch.t_end - pitch.t_start`)
   plus a little air, 1.5–10 s for graphics, 3–5 s for B-roll. `key_time_s` (seconds from the
   effect's start) is the frame the user judges it by: fully built, before it starts to leave.

## Revising one direction

When the context has a `revise` block, the user liked one direction and wants it changed. Return **one**
direction: that effect with the user's note applied (`revise.note`), starting from its code
(`revise.code`). Change what they asked for and keep everything else (layout, timing, motion, props)
as it was, unless the change needs it. Keep the title unless the change makes it wrong. All the rules
above still apply. If they ask for something to look like a real thing (e.g. "make the Earth look like
the Earth"), draw it with recognisable shapes and colours using canvas paths and gradients; the
effect can't load images.

## Output

Reply with **only** a JSON object, no prose:

```json
{
  "directions": [
    {
      "title": "Two to four words",
      "look": "One sentence: what the user will see and how it moves.",
      "duration_s": 4.0,
      "key_time_s": 2.2,
      "tags": ["label", "particles", "science"],
      "code": "export const meta = { name: '…', … };\nexport default function draw(ctx, fx) { … }"
    }
  ]
}
```
