# Examples for Innovatica's Apify Actors

Working examples for the data APIs that [Innovatica](https://innovatica.ai) publishes on the
[Apify Store](https://apify.com/innovatica-ai). Each Actor reads public pages or public APIs of
one platform, needs no login and no account with the platform, and returns clean rows as JSON,
CSV or Excel. You run it on Apify with your own Apify account and pay per result: rows that are
filtered out and inputs that fail are not charged.

Each folder has a short README with use cases, an example input, a sample output and two
scripts that run the Actor: `python/example.py` and `js/example.mjs`.

## The Actors

| Actor | What it returns | Price per 1,000 results | Links |
|---|---|---|---|
| [Kick Scraper](kick/) | Kick channel stats and live status; a row only when a streamer goes live or offline; clips, past streams, live directory | $2.90 | [Store](https://apify.com/innovatica-ai/kick-scraper) · [Overview](https://innovatica.ai/apify/kick-live-status-api/) |
| [YouTube Channel Monitor](youtube/) | Whether YouTube channels are live, with viewers and every live or scheduled stream; new uploads with views and likes; a row only when something changed | $2.50 | [Store](https://apify.com/innovatica-ai/youtube-channel-monitor) · [Overview](https://innovatica.ai/apify/youtube-channel-monitor-api/) |
| [Snapchat Scraper](snapchat/) | Public Snapchat profiles (subscribers, bio, category) and their Spotlight videos with views, likes, comments, shares | $2.50 | [Store](https://apify.com/innovatica-ai/snapchat-scraper) · [Overview](https://innovatica.ai/apify/snapchat-spotlight-stats-api/) |
| [Likee Scraper](likee/) | Likee videos and whole creator feeds: views, likes, comments, shares, engagement rate, hashtags, MP4 links | $9.90 | [Store](https://apify.com/innovatica-ai/likee-scraper) · [Overview](https://innovatica.ai/apify/likee-api/) |
| [Kwai Scraper](kwai/) | Kwai videos, creator profiles and keyword search, with creator follower counts | $2.50 | [Store](https://apify.com/innovatica-ai/kwai-scraper) · [Overview](https://innovatica.ai/apify/kwai-api/) |
| [Bilibili Scraper](bilibili/) | Stats for your list of Bilibili videos; popular and ranking charts; creator follower counts | $2.50 | [Store](https://apify.com/innovatica-ai/bilibili-scraper) · [Overview](https://innovatica.ai/apify/bilibili-video-stats-api/) |
| [VK Posts Scraper](vk/) | New posts of public VK communities since your last run: text, likes, reposts, views, photos, videos | $2.90 | [Store](https://apify.com/innovatica-ai/vk-community-posts-scraper) · [Overview](https://innovatica.ai/apify/vk-community-posts-api/) |
| [Telegram Channel Scraper](telegram/) | Posts of public Telegram channels: new since your last run, keyword search, full history; views and reactions | $2.90 | [Store](https://apify.com/innovatica-ai/telegram-channel-scraper) · [Overview](https://innovatica.ai/apify/telegram-channel-posts-api/) |
| [EU Tenders (TED) Scraper](ted/) | EU public tenders from TED by country, CPV code, keyword and date: buyer, value, deadline, links | $1.50 | [Store](https://apify.com/innovatica-ai/ted-tenders) · [Overview](https://innovatica.ai/apify/ted-tenders-api/) |

Prices are the Apify Free plan price per 1,000 results, as listed on the Store in December 2026.
Paid Apify plans (Bronze, Silver, Gold) pay less on every Actor except TED. The Kick, VK and
YouTube monitors also charge $1.00 per 1,000 checks that found nothing new, and Likee and Telegram a
start fee of $0.00005 per run. The Store page always has
the current price.

## Quick start

Create a free account at [apify.com](https://apify.com) and copy your API token from
**Apify Console > Settings > API & Integrations**. Put it in an environment variable; never
commit it.

```bash
export APIFY_TOKEN=your-token
```

Then run an Actor in one of three ways.

### curl

The `run-sync-get-dataset-items` endpoint starts a run, waits for it and returns the rows. In the
URL the Actor name is written with `~` instead of `/`.

```bash
curl -X POST \
  "https://api.apify.com/v2/acts/innovatica-ai~telegram-channel-scraper/run-sync-get-dataset-items" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d @telegram/input.json
```

Every folder has an `input.json` you can send this way. A run that takes longer than 300 seconds
returns HTTP 408; for long runs use the clients below, which wait for as long as the run takes.

### Python

```bash
pip install apify-client
python telegram/python/example.py
```

```python
import os
from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])
run = client.actor("innovatica-ai/telegram-channel-scraper").call(
    run_input={"channels": ["@telegram"], "lookbackHours": 168, "maxResults": 20}
)
for item in client.dataset(run.default_dataset_id).iterate_items():
    print(item["url"], item["views"])
```

The snippet is written for apify-client 3.x. Versions 1.x and 2.x return the run as a dict, so
there it is `run["defaultDatasetId"]`; the scripts in the folders handle both.

### JavaScript (Node.js 18 or newer)

```bash
npm install apify-client
node telegram/js/example.mjs
```

```js
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });
const run = await client.actor('innovatica-ai/telegram-channel-scraper').call({
    channels: ['@telegram'],
    lookbackHours: 168,
    maxResults: 20,
});
const { items } = await client.dataset(run.defaultDatasetId).listItems();
for (const item of items) console.log(item.url, item.views);
```

Every Actor takes `maxResults`, a hard cap on the rows (and so the cost) of one run. Start small.

## Use from AI agents (MCP)

Apify runs a hosted [MCP server](https://docs.apify.com/platform/integrations/mcp) at
`https://mcp.apify.com`. Select one or more Actors with the `tools` parameter, and each becomes a
tool your agent can call (named `innovatica-ai--<actor-name>`):

```
https://mcp.apify.com?tools=innovatica-ai/kick-scraper,innovatica-ai/telegram-channel-scraper
```

Add it to an MCP client. On first connection the browser opens so you can sign in to Apify;
alternatively send your token as a header:

```json
{
  "mcpServers": {
    "apify": {
      "url": "https://mcp.apify.com?tools=innovatica-ai/kick-scraper",
      "headers": { "Authorization": "Bearer <APIFY_TOKEN>" }
    }
  }
}
```

Clients that cannot connect to a remote server can run it locally with
`npx -y @apify/actors-mcp-server --tools innovatica-ai/kick-scraper` and `APIFY_TOKEN` set in
the environment. The older `actors=` parameter still works and means the same as `tools=`.
Runs started by an agent are charged like any other run.

## Support

Found a bug or need a field? Open an issue on the Actor's Store page (the **Issues** tab), for
example [Kick Scraper issues](https://apify.com/innovatica-ai/kick-scraper/issues). Issues about
the examples themselves are welcome in this repository.

## License

The examples are under the [MIT License](LICENSE). The data the Actors return comes from the
platforms; you are responsible for using it lawfully, including data-protection law and each
platform's terms.
