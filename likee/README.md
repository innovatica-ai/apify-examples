# Likee Scraper examples

[Likee Scraper on the Apify Store](https://apify.com/innovatica-ai/likee-scraper) ·
[Overview](https://innovatica.ai/apify/likee-api/)

Likee videos and whole creator feeds: views, likes, comments, shares, engagement rate, captions,
hashtags and music, plus direct MP4 links for video links. Start from an `@handle`, a profile link, a video link or a
numeric creator ID. Optional creator profile rows and Likee's trending hashtags per country.
$9.90 per 1,000 results on the Apify Free plan, less on paid plans.

## Use cases

- **Size a creator before a campaign.** Pull the last 50 videos of a creator with
  `creatorData: "videosAndProfile"` and compare followers with real views and engagement rate.
- **Daily report on new videos.** Schedule a run with `onlyNewResults: true`; each run returns,
  and charges, only videos it has not returned before.
- **Hashtag research by country.** `discover: "trendingHashtags"` with `discoverCountry` returns
  the hashtags Likee promotes there, with view and video counts.
- **Filter for what performs.** `minViews`, `minEngagementRate` and `publishedAfter` drop rows
  before they are saved, so they are not charged.

## Example input

The scripts in `python/` and `js/` send this input ([input.json](input.json)). `30007` is the
creator ID of the official Likee US account (`@Likee_USA`); put your own creators in `uids`, or use
`profiles` for `@handles` and profile links.

```json
{
  "uids": ["30007"],
  "maxVideosPerProfile": 20,
  "maxResults": 20
}
```

Creator feeds need no proxy. Video links (`videoUrls`) load Likee's video pages, which need the
Apify residential proxy; it is the Actor's default.

## Example output

One row per video. Values below are invented; field names are as the Actor returns them
(shortened; see the Store page for every field). This row comes from a video link
(`source: "html"`). Rows from a creator feed (`source: "api"`) have the same fields, with
`videoUrl`, `videoWatermarkedUrl` and `durationSeconds` set to `null`.

```json
{
  "postId": "7000000000000000001",
  "url": "https://likee.video/@example_creator/video/7000000000000000001",
  "caption": "Sample caption #example",
  "hashtags": ["example"],
  "views": 12500,
  "likes": 840,
  "comments": 31,
  "shares": 12,
  "engagementRate": 7.064,
  "postedAt": "2026-12-01T10:00:00+00:00",
  "durationSeconds": 15,
  "videoUrl": "https://video.like.video/example/sample.mp4",
  "thumbnailUrl": "https://videosnap.like.video/example/sample.jpg",
  "country": "US",
  "musicTitle": "original sound - Example Creator",
  "authorUid": "1000000001",
  "authorUsername": "example_creator",
  "authorNickname": "Example Creator",
  "authorProfileUrl": "https://likee.video/@example_creator",
  "source": "html",
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

With `discover: "trendingHashtags"` the rows look like this instead:

```json
{
  "rowType": "hashtag",
  "hashtag": "examplechallenge",
  "hashtagViews": 4200000,
  "hashtagVideoCount": 1800,
  "discoverCountry": "US",
  "discoverRank": 1
}
```

## n8n workflow

[n8n/likee-creator-tracker.json](n8n/likee-creator-tracker.json) is a ready-to-import n8n workflow
that tracks a list of Likee creators every morning:

```mermaid
flowchart LR
  T["Every day 07:00"] --> S["Settings"] --> A["Likee Scraper<br/>on Apify"] --> P{"Profile row?"}
  P -->|yes| C["Creators tab:<br/>followers per day"]
  P -->|no| V["Score new videos:<br/>views per day, breakout"]
  V --> G["Videos tab"]
  V --> F["Breakouts only"] --> M["One Slack message"]
```

- One dated row per creator (followers, total likes, video count) in a **Creators** tab, so you
  build a follower-growth history.
- Only the videos that are new since the last run in a **Videos** tab, with views, likes,
  comments, shares, engagement rate and views per day (`onlyNewResults: true`, so no video is
  charged twice).
- One Slack message listing the videos above your view and engagement thresholds; nothing on a
  quiet day.

Setup, about 5 minutes:

1. In n8n, **Import from file** and pick the JSON.
2. Create a **Header Auth** credential: name `Authorization`, value `Bearer YOUR_APIFY_TOKEN`, and
   select it in *Run Likee Scraper on Apify*.
3. Create a spreadsheet with two tabs, `Creators` and `Videos`; put its ID in both Google Sheets
   nodes (replace `REPLACE_WITH_YOUR_SPREADSHEET_ID`) and sign in with Google.
4. In *Send Slack alert*, sign in to Slack and pick a channel, or delete the last two nodes.
5. Edit **Settings** (creators, videos per creator, `maxResults`, the breakout thresholds), run it
   once by hand, check both tabs, then activate it.

Every node has a note on the canvas. Each run is capped by `maxResults`; see the Store page for the
price per 1,000 results.

## Run it

```bash
export APIFY_TOKEN=your-token
pip install apify-client && python python/example.py
npm install apify-client && node js/example.mjs
```

Questions or a missing field: the **Issues** tab on the
[Store page](https://apify.com/innovatica-ai/likee-scraper).
