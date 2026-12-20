"""Forward new posts of public Telegram channels to a Discord channel.

Uses "Only return posts not seen before" of Innovatica's Telegram Channel
Scraper: each run returns only the posts that appeared since the previous
run, oldest first. Run this script on a schedule (cron, e.g. hourly).

Store page: https://apify.com/innovatica-ai/telegram-channel-scraper

    pip install apify-client
    export APIFY_TOKEN=your-token
    export DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
    python notify_discord.py
"""

import json
import os
import sys
import time
import urllib.request

from apify_client import ApifyClient

ACTOR_ID = "innovatica-ai/telegram-channel-scraper"

RUN_INPUT = {
    "channels": ["@telegram"],
    "onlyNewResults": True,
    # Its own memory, so other schedules on the same channels are not affected.
    "monitorKey": "discord-forward",
    # At most 10 posts per channel per run; the next run continues where this
    # one stopped, so nothing is skipped.
    "maxPostsPerChannel": 10,
}


def run_value(run, key, attr):
    """apify-client 1.x/2.x return the run as a dict, 3.x as an object."""
    if isinstance(run, dict):
        return run[key]
    value = getattr(run, attr)
    return getattr(value, "value", value)


def message_for(row):
    text = (row.get("text") or "").strip()
    if len(text) > 300:
        text = text[:300] + "..."
    return f"New post in @{row.get('channelUsername')}:\n{text}\n{row.get('url')}"


def post_to_discord(webhook_url, text):
    body = json.dumps({"content": text[:2000]}).encode("utf-8")
    request = urllib.request.Request(
        webhook_url,
        data=body,
        headers={"Content-Type": "application/json", "User-Agent": "apify-examples"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=30):
        pass


def main():
    token = os.environ.get("APIFY_TOKEN")
    webhook_url = os.environ.get("DISCORD_WEBHOOK_URL")
    if not token or not webhook_url:
        sys.exit("Set APIFY_TOKEN and DISCORD_WEBHOOK_URL first.")

    client = ApifyClient(token)
    run = client.actor(ACTOR_ID).call(run_input=RUN_INPUT)
    if run is None:
        sys.exit("The run could not be started.")

    dataset_id = run_value(run, "defaultDatasetId", "default_dataset_id")
    for row in client.dataset(dataset_id).iterate_items():
        if row.get("type") == "channel":
            continue  # a channel summary row, only present with includeChannelInfo
        text = message_for(row)
        post_to_discord(webhook_url, text)
        print(text)
        time.sleep(1)  # stay well inside Discord's webhook rate limit


if __name__ == "__main__":
    main()
