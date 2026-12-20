"""Post to a Discord channel when a YouTube channel goes live or uploads a video.

Uses the monitor of Innovatica's YouTube Channel Monitor: each run returns a
channel row only when its live status changed since the previous run, and a
video row once for each new upload. Run this script on a schedule (cron,
every 5 or 10 minutes).

Store page: https://apify.com/innovatica-ai/youtube-channel-monitor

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

ACTOR_ID = "innovatica-ai/youtube-channel-monitor"

RUN_INPUT = {
    "channels": ["@NASA"],
    "mode": "both",
    "onlyNewResults": True,
    # Runs with the same name share one memory of live statuses and returned videos.
    "monitorName": "discord-alerts",
}


def run_value(run, key, attr):
    """apify-client 1.x/2.x return the run as a dict, 3.x as an object."""
    if isinstance(run, dict):
        return run[key]
    value = getattr(run, attr)
    return getattr(value, "value", value)


def messages_for(rows):
    """One text per row worth posting.

    The first run of a monitor returns each channel once (change "first_seen")
    and its newest uploads: that only sets the starting point, so those
    channels' videos are not posted. Ended streams, scheduled streams and
    uploads that are scheduled streams are left out of this example.
    """
    first_run = {r.get("authorId") for r in rows if r.get("rowType") == "channel" and r.get("change") == "first_seen"}
    out = []
    for row in rows:
        name = row.get("authorName") or row.get("authorUsername")
        if row.get("rowType") == "channel" and row.get("change") in ("went_live", "new_stream"):
            title = row.get("streamTitle") or ""
            viewers = row.get("viewersText") or "live"
            out.append(f"{name} is live: {title} ({viewers}) {row.get('liveVideoUrl')}")
        elif row.get("rowType") == "video" and row.get("authorId") not in first_run:
            if row.get("liveStatus") == "upcoming":
                continue
            kind = "a new Short" if row.get("isShort") else "a new video"
            out.append(f"{name} posted {kind}: {row.get('title')} {row.get('url')}")
    return out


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
    rows = list(client.dataset(dataset_id).iterate_items())
    for text in messages_for(rows):
        post_to_discord(webhook_url, text)
        print(text)
        time.sleep(1)  # stay well inside Discord's webhook rate limit


if __name__ == "__main__":
    main()
