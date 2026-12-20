# Kwai Scraper examples

[Kwai Scraper on the Apify Store](https://apify.com/innovatica-ai/kwai-scraper) ·
[Overview](https://innovatica.ai/apify/kwai-api/)

Kwai videos, creator profiles and keyword search from kwai.com: views, likes, comments, shares,
engagement rate, captions, hashtags, music, MP4 and cover links, plus each creator's followers,
video count and total likes. No login and no proxy. $2.50 per 1,000 results on the Apify Free
plan, less on paid plans.

## Use cases

- **Find creators for a topic.** Search a keyword with `includeAuthorStats: true` to get follower
  counts on every search result, then sort by followers or engagement.
- **Track a creator's new videos.** Put the creator in `profiles` and schedule the run with
  `onlyNewResults: true`; each run returns every video posted since the last one, once.
- **Campaign reporting.** Put the sponsored video links in `videoUrls` and run the list daily to
  follow views, likes and engagement rate.
- **Recent videos only.** `publishedAfter: "7 days"` stops reading a profile once it reaches
  older videos.

## Example input

The scripts in `python/` and `js/` send this input ([input.json](input.json)): the top 20 videos
Kwai ranks for one keyword, with the creator's stats on each row.

```json
{
  "searchQueries": ["futebol"],
  "maxVideosPerSearch": 20,
  "includeAuthorStats": true,
  "maxResults": 20
}
```

For creators use `"profiles": ["cnnbrasil"]` (the handle the Actor's input form is prefilled
with). Handles are case-sensitive.

## Example output

One row per video, the same shape for every input. Values below are invented; field names are as
the Actor returns them (shortened).

```json
{
  "videoId": "5200000000000000001",
  "url": "https://www.kwai.com/@example_creator/video/5200000000000000001",
  "caption": "Sample caption #futebol",
  "hashtags": ["futebol"],
  "views": 48000,
  "likes": 3100,
  "comments": 95,
  "shares": 140,
  "engagementRate": 6.9479,
  "postedAt": "2026-12-15T18:30:00+00:00",
  "postedAtTimestamp": 1797359400,
  "durationSeconds": 22.5,
  "videoUrl": "https://example.kwai.net/sample.mp4",
  "thumbnailUrl": "https://example.kwai.net/sample.webp",
  "videoWidth": 720,
  "videoHeight": 1280,
  "isPinned": false,
  "authorId": "150000000000001",
  "authorUsername": "example_creator",
  "authorName": "Example Creator",
  "authorProfileUrl": "https://www.kwai.com/@example_creator",
  "authorVerified": false,
  "authorFollowers": 125000,
  "authorVideoCount": 640,
  "authorTotalLikes": 2400000,
  "source": "search",
  "searchQuery": "futebol",
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

Comments (the text) are not available to logged-out visitors and are not collected; every row
has the comment count.

## Run it

```bash
export APIFY_TOKEN=your-token
pip install apify-client && python python/example.py
npm install apify-client && node js/example.mjs
```

Questions or a missing field: the **Issues** tab on the
[Store page](https://apify.com/innovatica-ai/kwai-scraper).
