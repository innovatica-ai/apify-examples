// Post to a Discord channel when a Kick streamer goes live.
//
// Uses the live monitor of Innovatica's Kick Scraper: each run returns a row
// only for channels whose live status changed since the previous run.
// Run this script on a schedule (cron, every 5 or 10 minutes).
//
// Store page: https://apify.com/innovatica-ai/kick-scraper
//
//   npm install apify-client
//   export APIFY_TOKEN=your-token
//   export DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
//   node notify_discord.mjs        (Node.js 18 or newer)

import { ApifyClient } from 'apify-client';

const ACTOR_ID = 'innovatica-ai/kick-scraper';

const input = {
    channels: ['kick'],
    onlyLiveChanges: true,
    // Runs with the same name share one memory of live statuses.
    monitorName: 'discord-go-live',
};

// Text for one changed channel, or null to stay quiet.
function messageFor(row) {
    const name = row.authorName ?? row.authorUsername;
    if (row.change === 'went_live' || row.change === 'new_stream') {
        const category = row.category ?? 'no category';
        return `${name} is live: ${row.streamTitle ?? ''} (${category}) ${row.authorProfileUrl}`;
    }
    if (row.change === 'went_offline') {
        return `${name} went offline. Peak viewers seen: ${row.peakViewersSeen}.`;
    }
    // "first_seen" on the very first run, and title or category changes
    // when they are switched on: not posted in this example.
    return null;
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

for (const row of items) {
    const text = messageFor(row);
    if (!text) continue;
    await postToDiscord(webhookUrl, text);
    console.log(text);
    // Stay well inside Discord's webhook rate limit.
    await new Promise((resolve) => setTimeout(resolve, 1000));
}
