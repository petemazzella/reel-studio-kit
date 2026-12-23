---
name: setup-instagram
description: Set up posting trial reels - the user's own Meta developer app, token and Cloudflare R2 bucket - by driving their Chrome. Use when they want to post from the studio or connect Instagram.
---
Follow `docs/instagram-setup.md` step by step with Claude in Chrome. If the browser tools aren't available, tell the user to restart with `claude --chrome`, or read the steps out one at a time.

**You do:** open pages, find the right screens, fill in names, pick the use case, permissions and configuration, and say what each screen means.

**The user does, always:** logins, passwords, codes, accepting Meta's or Cloudflare's terms, any legal or data-handling form, adding a card, picking the business portfolio, accepting the tester invite, and copying the token and keys.

Rules:
- Ask before the clicks that create something: the app, the configuration, the invite, the bucket. Say exactly what will be created.
- **Never see the token or the R2 secret.** Before pressing Generate token or creating the R2 key, stop and hand over. Don't screenshot or read those pages, and don't open `.env` afterwards. The user pastes the values into `.env` in their own editor. If one lands in the chat, tell them to revoke it and make a new one.
- Check the profile picture and name of the account before inviting it.
- Don't start App Review or business verification. They aren't needed for the user's own account.
- Only add the permissions listed. No ads, messages or comments.

When they say the values are saved: `npm run instagram -- connect`, then `npm run instagram -- check`. Both only read. Don't post a test yourself: the first post is theirs, from the editor's button, and they confirm in the app that it says trial.
