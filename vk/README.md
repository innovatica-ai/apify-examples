# VK Posts Scraper examples

[VK Posts Scraper on the Apify Store](https://apify.com/innovatica-ai/vk-community-posts-scraper) ·
[Overview](https://innovatica.ai/apify/vk-community-posts-api/)

Posts of public VK (VKontakte) communities: text, likes, reposts, views, comment counts, photos
and videos. A monitor returns only the posts published since the last run; a community with
nothing new costs a small check fee instead of a result. You can also read a wall back in time
or fetch single posts by link. Works with vk.ru and vk.com links. No login, no VK account or API
token, no proxy. $2.90 per 1,000 results on the Apify Free plan, less on paid plans, plus $1.00
per 1,000 community checks in the monitor.

Communities only: personal profiles, comments, member lists and posts written by people are not
collected.

## Use cases

- **News and media monitoring.** Schedule `onlyNewResults: true` hourly on a list of
  communities and feed each new post into your pipeline once.
- **Brand and competitor tracking.** Posting frequency, formats and engagement of competing
  pages, with `includeCommunityInfo: true` for member counts.
- **A rolling window.** `postedAfter: "3 days"` reads each wall only back to that date, so you
  pay only for posts inside it.
- **Research and archiving.** A community's public wall back in time, with dates and counters.

## Example input

The scripts in `python/` and `js/` send this input ([input.json](input.json)): the newest 10 posts
of one community. `vk` is the community the Actor's input form is prefilled with.

```json
{
  "communities": ["vk"],
  "maxPostsPerCommunity": 10,
  "maxResults": 10
}
```

For the monitor, add `"onlyNewResults": true` and run it on a schedule; give each schedule its
own `monitorKey` if two of them watch the same communities.

## Example output

Values below are invented; field names are as the Actor returns them (shortened).

A post row:

```json
{
  "rowType": "post",
  "postId": "-100000001_5001",
  "url": "https://vk.ru/wall-100000001_5001",
  "authorId": 100000001,
  "authorUsername": "example_community",
  "authorName": "Example Community",
  "authorProfileUrl": "https://vk.ru/example_community",
  "text": "Sample post text.",
  "postedAt": "2026-12-19T09:00:00+00:00",
  "editedAt": null,
  "likes": 420,
  "reposts": 35,
  "views": 51000,
  "commentsCount": 18,
  "isPinned": false,
  "isAd": false,
  "isCrossPost": false,
  "postType": "post",
  "repostOf": null,
  "photos": [{ "url": "https://example.userapi.com/sample.jpg", "width": 1280, "height": 720 }],
  "videos": [],
  "links": [],
  "attachmentTypes": ["photo"],
  "sourceCommunity": "example_community",
  "inputCommunity": "example_community",
  "scrapedAt": "2026-12-20T08:00:00+00:00"
}
```

A community row (with `includeCommunityInfo: true`):

```json
{
  "rowType": "community",
  "authorId": 100000001,
  "authorUsername": "example_community",
  "authorName": "Example Community",
  "communityType": "page",
  "isVerified": true,
  "membersCount": 250000,
  "wallPostsCount": 5001,
  "website": "example.com"
}
```

## Run it

```bash
export APIFY_TOKEN=your-token
pip install apify-client && python python/example.py
npm install apify-client && node js/example.mjs
```

Questions or a missing field: the **Issues** tab on the
[Store page](https://apify.com/innovatica-ai/vk-community-posts-scraper).
