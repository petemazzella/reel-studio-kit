# Posting trial reels from the studio

A trial reel is shown only to people who don't follow you. Nothing reaches your followers until you share it from the Instagram app. The editor's **Post as trial reel** button uses Meta's official API with your own free app, so there's no monthly posting tool.

The easy way: open Claude Code in this folder with `claude --chrome`, then type `/setup-instagram`. Claude clicks through the pages below in your Chrome. You do the logins, the codes, the terms and the token.

## Before you start
- A **professional** Instagram account (creator or business). Settings > Account type.
- Start a reel in the Instagram phone app and look for the **Trial** option. If it isn't there, stop: trial posting probably won't work for that account yet.
- A personal Facebook account. It will own the app.

## Part 1: the Meta app
Meta moves buttons around. If something isn't where this says, look for the closest match.

1. Go to [developers.facebook.com](https://developers.facebook.com), log in and register as a developer if asked.
2. **Create app.** Any name without "Instagram" in it, for example "My Studio Publisher". Use case: **Manage messaging & content on Instagram**.
3. Connect a **business portfolio** when asked. Meta's Unified login needs one, and it's free. A Facebook Page isn't needed.
4. Open **Use cases > Manage messaging & content on Instagram > Customize**. Under permissions, add only:
   - `instagram_basic`
   - `instagram_content_publish`
   - `instagram_manage_insights` (optional, for `npm run instagram -- stats`)
5. Open **API setup with Unified login** and create a configuration:
   - Name: Reel posting
   - Token: **System-user access token**, never expires
   - Assets: Instagram accounts only
   - Permissions: the ones above. Do this after step 4, or the list is empty.
6. In **Generate access tokens**, choose **Add account** and invite your Instagram account as an **Instagram Tester**.
7. Accept it on instagram.com: **Settings > Website permissions > Apps and websites > Tester invites**.
8. Back in the app, press **Generate token** next to your account and pick only that account. Meta shows the token **once**. Paste it straight into `.env` after `INSTAGRAM_ACCESS_TOKEN=`.

You can skip:
- **App Review and business verification.** They're for apps that post to other people's accounts. Yours works while it says Unpublished.
- **Redirect URL and webhooks.** Leave them empty. If Generate token insists on a redirect URL, use a site you own.

The token can post to your account until you revoke it. Don't paste it in a chat, a screenshot or a commit.

## Part 2: the bucket
Instagram downloads the video from a link, so it needs to sit online for a few minutes. The studio puts it in a private Cloudflare R2 bucket and gives Instagram a link that dies after an hour.

1. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **R2** and turn it on. It has a free allowance, but Cloudflare may ask for a card.
2. Create a bucket called `studio-media`. Leave public access off.
3. **Manage API tokens > Create API token**: Object Read & Write, for that bucket only.
4. Put the account ID, access key ID and secret in `.env` as the `R2_` values.

## Part 3: connect and post
```
npm run instagram -- connect     # finds your account ID and saves it in .env
npm run instagram -- check       # reads only: shows the account and today's limit
```
Restart the studio. Export a video in the editor, then press **Post as trial reel**, check the video and caption, and confirm. Open the first one in the Instagram app and make sure it says it's a trial.

If `connect` finds nothing, look up the ID of your Instagram account in Meta Business Settings > Accounts > Instagram accounts and type it into `.env` with your username.

- The same file is never sent twice.
- Meta allows 100 API posts in 24 hours.
- Meta also has a direct upload that skips the bucket, but its docs don't list trial reels for it. A video sent that way could go to your followers, so the studio doesn't use it.
