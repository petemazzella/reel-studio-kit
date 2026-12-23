# Reel Studio

Talk to your phone, drop the recording in, and get back an edited reel with motion graphics in a look you made yourself. Then post it as a trial reel.

![Six drawn scenes with a speaker cut out inside them](docs/previews/screenprint.jpg)

*These are drawn by code, live, over your footage. The person here is a stand-in: in your videos it's you. No AI video generator is used.*

## How it goes

1. **Find a look.** Collect a few Pinterest pins, posters or reels you love. `/new-style` works out what they share, then shows you stills in that look over your own footage. Nothing gets built until you like one.
2. **Drop in the raw recording.** It's transcribed on your Mac, and silences, "um"s and restarts are cut.
3. **Edit.** Captions, framing and graphics are already placed. Change anything by hand, or tell the chat what you want.
4. **Say yes to ideas.** Claude reads what you said and suggests graphics for specific lines. Yes makes it and places it. Try another, or Remove.
5. **Export and post.** Press **Post as trial reel** and only non-followers see it until you share it.

## What you need

- A Mac with an Apple chip. Transcribing needs one.
- [Claude Code](https://claude.com/claude-code), logged in. Ideas, new graphics and the chat use your plan.
- Google Chrome, Node 22.18 or newer, and ffmpeg.

## Start

```
git clone <this repo>
cd reel-studio-kit
claude
```
Then type `/setup`. It installs what's missing and opens the studio.

By hand: `npm install`, `npm run setup`, `npm run studio`, then open http://localhost:3741.

## Things to type in Claude Code

| | |
|---|---|
| `/setup` | Install and check everything |
| `/new-style` | Turn references into your own look |
| `/edit-video` | Take a recording to a finished reel |
| `/setup-instagram` | Connect Instagram, with Claude clicking through Meta's site for you |
| `/reanimate` | Rebuild one movement you like from a clip |

## Posting trial reels

You make your own free Meta developer app, so there's no posting subscription. Start Claude with `claude --chrome` and type `/setup-instagram`. Claude finds the right pages and fills in the forms. You do the logins, the terms and the token. The full steps are in [docs/instagram-setup.md](docs/instagram-setup.md). You don't need Meta's App Review for your own account.

It also needs a small private Cloudflare bucket, because Instagram downloads the video from a link.

## The looks included

- **Screenprint:** the one above. Carved scenes, four inks, you inside the drawing.
- **Split board:** graph paper on top, your face in a card below. Based on [Ben Broch](https://www.instagram.com/brochbuilds/)'s layout, so use it to learn from.
- **Drawn on the World, Woodcut, Stained Glass:** full-screen cutaways.

Screenprint is the default so you can see it work. Please make your own with `/new-style`. That's the point.

## Good to know

- Recordings, exports and keys stay on your Mac. Claude gets the transcript, and frames when it's working on a look. The editor downloads its cut-out and face models from public CDNs, and fonts from Google.
- The cut-out works best with a plain background and light on your face.
- [HyperFrames](docs/hyperframes.md) is an optional extra for longer animated pieces.

## Credits

The editor is a fork of [Reel Room](https://github.com/eliColussi/reel-room) by Eli Colussi (MIT, `editor/LICENSE`). [Reanimate](https://github.com/NiazMorshed2007/reanimate) is MIT. Fonts are under the Open Font License. Music is CC0 ([sources](library/SOURCES.md)). Icons come from Simple Icons and Lucide.
