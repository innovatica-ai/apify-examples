"""Post to a Discord channel when a Kick streamer goes live.

Uses the live monitor of Innovatica's Kick Scraper: each run returns a row
only for channels whose live status changed since the previous run.
Run this script on a schedule (cron, every 5 or 10 minutes).

Store page: https://apify.com/innovatica-ai/kick-scraper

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

ACTOR_ID = "innovatica-ai/kick-scraper"

RUN_INPUT = {
    "channels": ["kick"],
    "onlyLiveChanges": True,
    # Runs with the same name share one memory of live statuses.
    "monitorName": "discord-go-live",
}


def run_value(run, key, attr):
    """apify-client 1.x/2.x return the run as a dict, 3.x as an object."""
    if isinstance(run, dict):
        return run[key]
    value = getattr(run, attr)
    return getattr(value, "value", value)


def message_for(row):
    """Text for one changed channel, or None to stay quiet."""
    name = row.get("authorName") or row.get("authorUsername")
    link = row.get("authorProfileUrl")
    change = row.get("change")
    if change in ("went_live", "new_stream"):
        title = row.get("streamTitle") or ""
        category = row.get("category") or "no category"
        return f"{name} is live: {title} ({category}) {link}"
    if change == "went_offline":
        peak = row.get("peakViewersSeen")
        return f"{name} went offline. Peak viewers seen: {peak}."
    # "first_seen" on the very first run, and title or category changes
    # when they are switched on: not posted in this example.
    return None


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
        text = message_for(row)
        if text:
            post_to_discord(webhook_url, text)
            print(text)
            time.sleep(1)  # stay well inside Discord's webhook rate limit


if __name__ == "__main__":
    main()
