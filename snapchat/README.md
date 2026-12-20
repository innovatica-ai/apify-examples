# Snapchat Scraper examples

[Snapchat Scraper on the Apify Store](https://apify.com/innovatica-ai/snapchat-scraper) ·
[Overview](https://innovatica.ai/apify/snapchat-spotlight-stats-api/)

Public Snapchat profiles and their Spotlight videos. Profile rows: subscribers, bio, category,
verified badge and Spotlight totals. Spotlight rows: views, likes, comments, shares, caption,
MP4 link, and on request duration, size and the spoken transcript. No login and no proxy.
$2.50 per 1,000 results on the Apify Free plan, less on paid plans.

## Use cases

- **Benchmark a list of accounts.** One profile row per account with subscribers, Spotlights
  shown, average Spotlight views and the date of the newest one.
- **Keep a Spotlight history.** Snapchat shows only a profile's newest Spotlights (up to 32).
  Schedule `resultType: "spotlights"` with `onlyNewResults: true` and every new Spotlight is
  returned once, so you build the history Snapchat does not keep.
- **Campaign reporting.** Put Spotlight links in `spotlightUrls` and run the list to follow their
  counters.
- **Content research.** `includeSpotlightDetails: true` adds duration, size, sound and the
  transcript as text.

## Example input

The scripts in `python/` and `js/` send this input ([input.json](input.json)): one profile row
and its 10 newest Spotlights. `nba` is the account the Actor's input form is prefilled with.

```json
{
  "profiles": ["nba"],
  "resultType": "profilesAndSpotlights",
  "maxSpotlightsPerProfile": 10,
  "maxResults": 11
}
```

## Example output

Every row starts with `rowType`. Values below are invented; field names are as the Actor returns
them (shortened).

A profile row:

```json
{
  "rowType": "profile",
  "authorUsername": "example_brand",
  "authorName": "Example Brand",
  "authorProfileUrl": "https://www.snapchat.com/@example_brand",
  "bio": "Sample bio text.",
  "website": "https://example.com",
  "category": "Sports League",
  "isVerified": true,
  "followers": 250000,
  "spotlightsShown": 10,
  "spotlightViewsTotal": 180000,
  "spotlightAvgViews": 18000,
  "latestSpotlightAt": "2026-12-18T15:00:00+00:00",
  "input": "example_brand",
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

A Spotlight row:

```json
{
  "rowType": "spotlight",
  "videoId": "W7_EXAMPLE0000000000000000000000",
  "url": "https://www.snapchat.com/@example_brand/spotlight/W7_EXAMPLE0000000000000000000000",
  "title": "Sample Spotlight title",
  "caption": null,
  "hashtags": [],
  "views": 20000,
  "likes": 1200,
  "comments": 40,
  "shares": 60,
  "engagementRate": 6.5,
  "postedAt": "2026-12-18T15:00:00+00:00",
  "videoUrl": "https://cf-st.sc-cdn.net/d/example.mp4",
  "thumbnailUrl": "https://cf-st.sc-cdn.net/d/example.jpg",
  "authorUsername": "example_brand",
  "authorName": "Example Brand",
  "authorFollowers": 250000,
  "source": "profile",
  "inputProfile": "example_brand",
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

## Run it

```bash
export APIFY_TOKEN=your-token
pip install apify-client && python python/example.py
npm install apify-client && node js/example.mjs
```

Questions or a missing field: the **Issues** tab on the
[Store page](https://apify.com/innovatica-ai/snapchat-scraper).
