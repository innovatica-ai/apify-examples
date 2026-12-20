# Telegram Channel Scraper examples

[Telegram Channel Scraper on the Apify Store](https://apify.com/innovatica-ai/telegram-channel-scraper) ·
[Overview](https://innovatica.ai/apify/telegram-channel-posts-api/)

Posts of public Telegram channels: the last N hours, only what is new since your last run,
keyword search inside channels, or a channel's full history. Every post comes with views,
reactions (counts only), text, date, hashtags, media links, link previews and forwards. No login,
no API key and no proxy. $2.90 per 1,000 results on the Apify Free plan, less on paid plans.

## Use cases

- **News and market monitoring.** Schedule `onlyNewResults: true` on a list of channels and get
  each new post exactly once, oldest first.
- **Brand and keyword mentions.** `keywords` runs Telegram's own search inside each channel; a
  post found by several keywords comes once, with all of them in `matchedKeywords`.
- **Archive a channel.** Raise `maxPostsPerChannel` (and `maxResults`) to walk the channel's
  history back.
- **Daily digest.** `lookbackHours: 24` on a daily schedule; nothing is remembered between runs,
  so dedupe on `postId`.

## Example input

The scripts `python/example.py` and `js/example.mjs` send this input ([input.json](input.json)):
the posts of the last 7 days, at most 20. `@telegram` is the channel the Actor's input form is
prefilled with.

```json
{
  "channels": ["@telegram"],
  "lookbackHours": 168,
  "maxPostsPerChannel": 20,
  "maxResults": 20
}
```

## Example output

One row per post. Values below are invented; field names are as the Actor returns them
(shortened).

```json
{
  "postId": "example_channel/1234",
  "messageId": 1234,
  "channelUsername": "example_channel",
  "url": "https://t.me/example_channel/1234",
  "text": "Sample post text #update",
  "textLength": 24,
  "hashtags": ["update"],
  "views": 15300,
  "viewsLabel": "15.3K",
  "postedAt": "2026-12-19T12:00:00+00:00",
  "photoUrls": [],
  "videoUrl": null,
  "isForwarded": false,
  "linkPreviewTitle": null,
  "linkPreviewUrl": null,
  "channelTitle": "Example Channel",
  "channelSubscribers": 48000,
  "scrapedAt": "2026-12-20T08:00:00+00:00",
  "reactionsCount": 120,
  "reactions": [
    { "emoji": "\u2764", "count": 90 },
    { "emoji": "paid", "count": 30 }
  ],
  "matchedKeywords": []
}
```

`emoji` is the reaction emoji itself (shown escaped here), `"paid"` for Telegram Stars or
`"custom"` for a custom emoji. Only counts are collected, never who reacted.

With `includeChannelInfo: true` you also get one row per channel, marked `"type": "channel"`, with
`channelDescription`, `subscribers`, `photosCount`, `videosCount` and `linksCount`.

## Notify on change: forward new posts to Discord

`python/notify_discord.py` and `js/notify_discord.mjs` run the Actor with "Only return posts not
seen before" and post each new post (first 300 characters and the link) to a Discord webhook. Run
them on a schedule:

```bash
export APIFY_TOKEN=your-token
export DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...   # channel settings > Integrations > Webhooks
# every hour, from crontab -e:
# 0 * * * * cd /path/to/apify-examples/telegram && python python/notify_discord.py
```

The input they send:

```json
{
  "channels": ["@telegram"],
  "onlyNewResults": true,
  "monitorKey": "discord-forward",
  "maxPostsPerChannel": 10
}
```

The first run returns the newest 10 posts of each channel. Later runs return only posts that
appeared since; if more than 10 appeared, the next run continues where this one stopped. The
memory lives in your Apify account under `monitorKey`, so the script keeps no state.

## Run it

```bash
export APIFY_TOKEN=your-token
pip install apify-client && python python/example.py
npm install apify-client && node js/example.mjs
```

Questions or a missing field: the **Issues** tab on the
[Store page](https://apify.com/innovatica-ai/telegram-channel-scraper).
