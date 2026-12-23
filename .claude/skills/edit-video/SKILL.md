---
name: edit-video
description: Take a raw recording to a finished reel in the studio. Use when the user has footage to edit.
---
1. Check the studio runs (`npm run studio`, http://localhost:3741). Restart it only if it's down.
2. Put a **copy** of the recording in `inbox/me/`, or let the user drop it on the home screen. Never move, change or delete their original.
3. The studio transcribes it, cuts silences, filler words and restarts, adds captions, places the style's graphics and suggests new ones. Watch the terminal for errors and say plainly if a step fails.
4. In the editor the user checks the transcript, fixes captions and tweaks in chat. In **Ideas**, each card is a line plus an idea. **Yes** makes one graphic and places it. **Try another** swaps it. **Remove** takes it off.
5. Never build a new graphic without a Yes. Never invent numbers or results.
6. Music: one quiet track from the library, well under the voice.
7. The user exports in the editor and watches the whole thing. Post only from the button they press (`docs/instagram-setup.md`).
8. After a finished video, offer `suggest-lessons`: it turns their changes into rules for next time.
