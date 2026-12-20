# Kick Scraper examples

[Kick Scraper on the Apify Store](https://apify.com/innovatica-ai/kick-scraper) ·
[Overview](https://innovatica.ai/apify/kick-live-status-api/)

Public Kick.com channels: followers, bio, social links, badges, and whether the channel is live
right now with stream title, viewers, category and start time. A live monitor returns a row only
when a channel goes live, goes offline or starts a new stream. Clips, past streams and the live
directory too. No login and no proxy. $2.90 per 1,000 results on the Apify Free plan, less on
paid plans; in the live monitor, a channel that did not change costs a check at $1.00 per 1,000
instead.

## Use cases

- **Go-live alerts.** Run the live monitor every 5 or 10 minutes and post each change to Discord
  or a team chat (see `notify_discord` below).
- **Streamer and esports tracking.** Who streamed, when, for how long, and the peak audience seen.
- **Sponsorship research.** Followers, verified and affiliate status, social links and recent
  categories for a list of channels.
- **Market snapshots.** The most-watched live streams per category and language
  (`liveCategories`, `liveLanguages`, `minViewers`).

## Example input

The scripts `python/example.py` and `js/example.mjs` send this input ([input.json](input.json)):
one row per channel with its current live status. `kick` is the channel the Actor's input form is
prefilled with.

```json
{
  "channels": ["kick"],
  "resultType": "channels",
  "maxResults": 10
}
```

## Example output

Values below are invented; field names are as the Actor returns them (shortened).

A channel that is live:

```json
{
  "rowType": "channel",
  "authorId": 10000001,
  "authorUsername": "example_channel",
  "authorName": "Example Channel",
  "authorProfileUrl": "https://kick.com/example_channel",
  "followers": 52000,
  "isVerified": true,
  "isLive": true,
  "livestreamId": 140000001,
  "streamTitle": "Sample stream title",
  "viewers": 1830,
  "startedAt": "2026-12-20T06:00:00+00:00",
  "uptimeSeconds": 7200,
  "category": "Just Chatting",
  "categorySlug": "just-chatting",
  "language": "English",
  "languageCode": "en",
  "change": null,
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

A live-monitor row for a stream that ended:

```json
{
  "rowType": "channel",
  "authorUsername": "example_channel",
  "isLive": false,
  "change": "went_offline",
  "previousLivestreamId": 140000001,
  "previousStreamTitle": "Sample stream title",
  "previousStartedAt": "2026-12-20T06:00:00+00:00",
  "lastSeenLiveAt": "2026-12-20T09:55:00+00:00",
  "peakViewersSeen": 2410,
  "scrapedAt": "2026-12-20T10:00:00+00:00"
}
```

`change` is `first_seen` on the first monitor run, then `went_live`, `went_offline` or
`new_stream` (and `title_changed` or `category_changed` with
`includeTitleAndCategoryChanges: true`).

## Notify on change: Discord go-live alerts

`python/notify_discord.py` and `js/notify_discord.mjs` run the Actor with the live monitor on and
post a message to a Discord webhook for each channel that went live, started a new stream or went
offline. Run them on a schedule:

```bash
export APIFY_TOKEN=your-token
export DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...   # channel settings > Integrations > Webhooks
# every 10 minutes, from crontab -e:
# */10 * * * * cd /path/to/apify-examples/kick && python python/notify_discord.py
```

The monitor input they send:

```json
{
  "channels": ["kick"],
  "onlyLiveChanges": true,
  "monitorName": "discord-go-live"
}
```

The monitor's memory lives in your Apify account, so the script itself keeps no state. Give each
schedule its own `monitorName` if two of them watch the same channels. You can also skip the
script: schedule the Actor in Apify Console and connect its dataset to a webhook or an
integration.

## Run it

```bash
export APIFY_TOKEN=your-token
pip install apify-client && python python/example.py
npm install apify-client && node js/example.mjs
```

Questions or a missing field: the **Issues** tab on the
[Store page](https://apify.com/innovatica-ai/kick-scraper).
