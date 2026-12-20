# Bilibili Scraper examples

[Bilibili Scraper on the Apify Store](https://apify.com/innovatica-ai/bilibili-scraper) ·
[Overview](https://innovatica.ai/apify/bilibili-video-stats-api/)

Stats for your list of Bilibili (哔哩哔哩) videos: views, likes, coins, favorites, shares,
danmaku count and comment count, with title, creator, publish time, duration, category and tags.
Also Bilibili's "popular now" and category ranking charts with each entry's rank, and creator
rows with follower counts. No login and no proxy. $2.50 per 1,000 results on the Apify Free plan,
less on paid plans.

## Use cases

- **Track your videos over time.** Save your video links as a task and schedule it daily; each
  run's dataset is a snapshot with `scrapedAt`, and the runs together give a time series.
- **Sponsorship reporting.** Views, likes, coins and favorites of the videos you paid for.
- **Trend research.** The top 100 of a category ranking, or the "popular now" list, with rank.
- **Creator vetting.** Followers, video count, total likes and verified status for a list of
  creator IDs.

## Example input

The scripts in `python/` and `js/` send this input ([input.json](input.json)): the top 20 of the
Knowledge ranking (category `36`). Tags are switched off to make the run faster.

```json
{
  "charts": "ranking",
  "rankingCategory": "36",
  "includeTags": false,
  "maxResults": 20
}
```

For your own videos, use `"videos": [...]` with video links, BV ids, `av` ids or `b23.tv` short
links; for creators, `"creators": [...]` with creator ids (mid) or space links. Keyword search,
comment text and creators' video lists are not part of this Actor.

## Example output

Values below are invented; field names are as the Actor returns them (shortened).

A video row from the ranking:

```json
{
  "rowType": "video",
  "videoId": "BV1xx000Exmpl",
  "bvid": "BV1xx000Exmpl",
  "aid": 100000000000001,
  "url": "https://www.bilibili.com/video/BV1xx000Exmpl",
  "title": "Sample video title",
  "authorId": 10000001,
  "authorName": "Example Channel",
  "postedAt": "2026-12-18T04:00:00+00:00",
  "durationSeconds": 612,
  "views": 830000,
  "likes": 61000,
  "coins": 24000,
  "favorites": 33000,
  "shares": 4100,
  "danmakuCount": 5200,
  "comments": 2900,
  "tags": [],
  "category": "科学科普",
  "categoryId": 201,
  "chart": "ranking",
  "chartRank": 1,
  "chartCategory": "Knowledge",
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

A creator row:

```json
{
  "rowType": "creator",
  "authorId": 10000001,
  "authorName": "Example Channel",
  "authorProfileUrl": "https://space.bilibili.com/10000001",
  "isVerified": true,
  "followers": 1200000,
  "videoCount": 480,
  "totalLikes": 35000000,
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
[Store page](https://apify.com/innovatica-ai/bilibili-scraper).
