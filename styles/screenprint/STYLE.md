# Screenprint

A printed picture book page with the speaker standing in it.

**The drawing is the star.** One hand-made scene fills the page and carries the idea. The speaker is cut out, given a plum edge and a hard shadow, and set inside the drawing with grass, water or people passing in front. Type is small and supports the picture.

| Ink | Hex | Use |
|---|---|---|
| Paper | `#F8E9CA` | The page |
| Card | `#FFF8EA` | Forms and cards, caption text |
| Plum | `#3A1840` | Type, outlines, the speaker's edge, caption box |
| Blue | `#1F5FA8` | Sky, water, far hills |
| Green | `#1E4A35` | Land, trees, "before" |
| Red-orange | `#E2482F` | The one thing to look at |

- **Hand:** carved strokes that swell and taper, dry brush, specks and streaks where the ink didn't take. No clean vector shapes, gradients, glows or soft shadows.
- **Tiny against huge:** one small red figure under a wheel the size of the moon, a number shown as a crowd.
- **A little funny:** the line taken literally. "Patience" is a man whose beard has grown into the lake.
- **Layout:** the scene lives in the top 43%, the caption sits just above the speaker's head, eyes at about 63%. The bottom is ground or water only, because the app covers it.
- **Type:** Barlow Condensed 800, capitals.
- **Motion:** redrawn 10 times a second, like stop motion. Things walk, grow, tick and climb. No slams, bounces or whole-page fades. The hook is readable on the first frame.
- **Real things stay real:** real screenshots go inside the drawing (Behemoth form, Easy quiz). Numbers come from what the speaker says.

## Making a new scene
Copy a file in `source/`, draw with the helpers in `source/ink-kit.js` (`land`, `ridge`, `pine`, `person`, `cut`, `dry`, `T`) in 1080 x 1920 units, then:
```
npm run build:screenprint
npm run stills -- styles/screenprint/effects/<name>.js --style screenprint --video <clip> --from 12
npm run add-effect -- styles/screenprint/effects/<name>.js screenprint --update
```
