# YouTube Channel Monitor examples

[YouTube Channel Monitor on the Apify Store](https://apify.com/innovatica-ai/youtube-channel-monitor) ·
[Overview](https://innovatica.ai/apify/youtube-channel-monitor-api/)

Public YouTube channels: whether each one is live right now, how many people are watching, every
stream it has running or scheduled, and its newest uploads (up to 15) with views and likes, Shorts
marked. A monitor returns a row only when a channel goes live, goes offline, schedules a stream or
posts a new video. No API key, no Google account, no quota. $2.50 per 1,000 results on the Apify
Free plan, less on paid plans; with the monitor on, a channel with nothing new costs a check at
$1.00 per 1,000 instead.

## Use cases

- **Go-live alerts.** Run the monitor every 5 or 10 minutes and post each channel that went live to
  Discord or a team chat (see `notify_discord` below).
- **New-video alerts.** The same run posts every new upload once, with Shorts marked so you can
  leave them out (`includeShorts: false`, not charged).
- **Sponsorship and brand tracking.** Which channels streamed, when, and the peak audience the
  monitor saw.
- **Content pipelines.** Feed each new upload of a channel list into a sheet, a CMS or a summary.

## Example input

The scripts `python/example.py` and `js/example.mjs` send this input ([input.json](input.json)):
the channel's live status and its 5 newest uploads. `@NASA` is the channel the Actor's input form
is prefilled with.

```json
{
  "channels": ["@NASA"],
  "mode": "both",
  "maxItemsPerChannel": 5,
  "maxResults": 20
}
```

`mode` is `live` (one row per channel), `uploads` (one row per video) or `both`. Channels can be
given as `@handle`, a bare handle, a `UC…` channel ID or a channel link.

## Example output

Values below are invented; field names are as the Actor returns them (shortened).

A channel that is live:

```json
{
  "rowType": "channel",
  "authorId": "UCaaaaaaaaaaaaaaaaaaaaaa",
  "authorUsername": "ExampleChannel",
  "authorName": "Example Channel",
  "authorProfileUrl": "https://www.youtube.com/@ExampleChannel",
  "subscribers": 1200000,
  "videoCount": 850,
  "isLive": true,
  "liveNowCount": 1,
  "upcomingCount": 1,
  "videoId": "AAAAAAAAAA1",
  "streamTitle": "Sample live stream title",
  "viewers": 3400,
  "viewersText": "3.4K watching",
  "liveVideoUrl": "https://www.youtube.com/watch?v=AAAAAAAAAA1",
  "liveStreams": [
    {
      "videoId": "AAAAAAAAAA1",
      "title": "Sample live stream title",
      "status": "live",
      "viewers": 3400,
      "viewersText": "3.4K watching",
      "waiting": null,
      "scheduledStartText": null,
      "url": "https://www.youtube.com/watch?v=AAAAAAAAAA1"
    }
  ],
  "change": null,
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

A new upload (a Short):

```json
{
  "rowType": "video",
  "videoId": "AAAAAAAAAA2",
  "url": "https://www.youtube.com/shorts/AAAAAAAAAA2",
  "title": "Sample Short title",
  "isShort": true,
  "liveStatus": null,
  "postedAt": "2026-12-19T17:30:00+00:00",
  "views": 15400,
  "likes": 720,
  "authorId": "UCaaaaaaaaaaaaaaaaaaaaaa",
  "authorName": "Example Channel",
  "authorUsername": "ExampleChannel",
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

With the monitor on (`onlyNewResults: true`), a channel row has `change`: `first_seen` on the first
run, then `went_live`, `went_offline`, `new_stream`, `stream_ended` or `scheduled`. A video row
comes once per upload. A channel with nothing new returns no row.

## Notify on change: Discord alerts for go-live and new uploads

`python/notify_discord.py` and `js/notify_discord.mjs` run the Actor with the monitor on and post
a message to a Discord webhook for each channel that went live or started another stream, and for
each new upload. The first run only sets the starting point: it posts nothing. Run them on a
schedule:

```bash
export APIFY_TOKEN=your-token
export DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...   # channel settings > Integrations > Webhooks
# every 10 minutes, from crontab -e:
# */10 * * * * cd /path/to/apify-examples/youtube && python python/notify_discord.py
```

The monitor input they send:

```json
{
  "channels": ["@NASA"],
  "mode": "both",
  "onlyNewResults": true,
  "monitorName": "discord-alerts"
}
```

The monitor's memory lives in your Apify account, so the script itself keeps no state. Give each
schedule its own `monitorName` if two of them watch the same channels. New uploads can arrive up
to about 15 minutes late, because YouTube caches the channel feed. You can also skip the script:
schedule the Actor in Apify Console and connect its dataset to a webhook or an integration.

## Run it

```bash
export APIFY_TOKEN=your-token
pip install apify-client && python python/example.py
npm install apify-client && node js/example.mjs
```

Questions or a missing field: the **Issues** tab on the
[Store page](https://apify.com/innovatica-ai/youtube-channel-monitor).
