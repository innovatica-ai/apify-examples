// Post to a Discord channel when a YouTube channel goes live or uploads a video.
//
// Uses the monitor of Innovatica's YouTube Channel Monitor: each run returns a
// channel row only when its live status changed since the previous run, and a
// video row once for each new upload. Run this script on a schedule (cron,
// every 5 or 10 minutes).
//
// Store page: https://apify.com/innovatica-ai/youtube-channel-monitor
//
//   npm install apify-client
//   export APIFY_TOKEN=your-token
//   export DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
//   node notify_discord.mjs        (Node.js 18 or newer)

import { ApifyClient } from 'apify-client';

const ACTOR_ID = 'innovatica-ai/youtube-channel-monitor';

const input = {
    channels: ['@NASA'],
    mode: 'both',
    onlyNewResults: true,
    // Runs with the same name share one memory of live statuses and returned videos.
    monitorName: 'discord-alerts',
};

// One text per row worth posting. The first run of a monitor returns each
// channel once (change "first_seen") and its newest uploads: that only sets
// the starting point, so those channels' videos are not posted. Ended
// streams, scheduled streams and uploads that are scheduled streams are left
// out of this example.
function messagesFor(rows) {
    const firstRun = new Set(rows
        .filter((r) => r.rowType === 'channel' && r.change === 'first_seen')
        .map((r) => r.authorId));
    const out = [];
    for (const row of rows) {
        const name = row.authorName ?? row.authorUsername;
        if (row.rowType === 'channel' && (row.change === 'went_live' || row.change === 'new_stream')) {
            out.push(`${name} is live: ${row.streamTitle ?? ''} (${row.viewersText ?? 'live'}) ${row.liveVideoUrl}`);
        } else if (row.rowType === 'video' && !firstRun.has(row.authorId) && row.liveStatus !== 'upcoming') {
            const kind = row.isShort ? 'a new Short' : 'a new video';
            out.push(`${name} posted ${kind}: ${row.title} ${row.url}`);
        }
    }
    return out;
}

async function postToDiscord(webhookUrl, text) {
    const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text.slice(0, 2000) }),
    });
    if (!response.ok) throw new Error(`Discord answered ${response.status}`);
}

const token = process.env.APIFY_TOKEN;
const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
if (!token || !webhookUrl) {
    console.error('Set APIFY_TOKEN and DISCORD_WEBHOOK_URL first.');
    process.exit(1);
}

const client = new ApifyClient({ token });
const run = await client.actor(ACTOR_ID).call(input);
const { items } = await client.dataset(run.defaultDatasetId).listItems();

for (const text of messagesFor(items)) {
    await postToDiscord(webhookUrl, text);
    console.log(text);
    // Stay well inside Discord's webhook rate limit.
    await new Promise((resolve) => setTimeout(resolve, 1000));
}
