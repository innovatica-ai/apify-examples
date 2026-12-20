"""Run Innovatica's YouTube Channel Monitor on Apify and print the rows.

Store page: https://apify.com/innovatica-ai/youtube-channel-monitor

    pip install apify-client
    export APIFY_TOKEN=your-token   # Apify Console > Settings > API & Integrations
    python example.py
"""

import json
import os
import sys

from apify_client import ApifyClient

ACTOR_ID = "innovatica-ai/youtube-channel-monitor"

# The same JSON you would paste into the Actor's input form on Apify.
RUN_INPUT = {
    "channels": ["@NASA"],
    "mode": "both",
    "maxItemsPerChannel": 5,
    "maxResults": 20,
}

# Printed for each row type. Every row has more fields; see ../README.md.
FIELDS = {
    "channel": ["authorUsername", "subscribers", "isLive", "liveNowCount", "viewers", "streamTitle"],
    "video": ["authorName", "title", "isShort", "postedAt", "views", "likes"],
}


def run_value(run, key, attr):
    """apify-client 1.x/2.x return the run as a dict, 3.x as an object."""
    if isinstance(run, dict):
        return run[key]
    value = getattr(run, attr)
    return getattr(value, "value", value)


def main():
    token = os.environ.get("APIFY_TOKEN")
    if not token:
        sys.exit("Set APIFY_TOKEN to your Apify API token first.")

    client = ApifyClient(token)
    # call() starts the run and waits until it has finished.
    run = client.actor(ACTOR_ID).call(run_input=RUN_INPUT)
    if run is None:
        sys.exit("The run could not be started.")

    status = run_value(run, "status", "status")
    if status != "SUCCEEDED":
        print(f"Run finished with status {status}", file=sys.stderr)

    dataset_id = run_value(run, "defaultDatasetId", "default_dataset_id")
    count = 0
    for item in client.dataset(dataset_id).iterate_items():
        count += 1
        row_type = item.get("rowType")
        fields = FIELDS.get(row_type, [])
        print(json.dumps({"rowType": row_type, **{f: item.get(f) for f in fields}}, ensure_ascii=False))
    print(f"{count} rows. All fields: https://console.apify.com/storage/datasets/{dataset_id}")


if __name__ == "__main__":
    main()
