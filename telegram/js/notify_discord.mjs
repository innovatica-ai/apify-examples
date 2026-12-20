// Forward new posts of public Telegram channels to a Discord channel.
//
// Uses "Only return posts not seen before" of Innovatica's Telegram Channel
// Scraper: each run returns only the posts that appeared since the previous
// run, oldest first. Run this script on a schedule (cron, e.g. hourly).
//
// Store page: https://apify.com/innovatica-ai/telegram-channel-scraper
//
//   npm install apify-client
//   export APIFY_TOKEN=your-token
//   export DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
//   node notify_discord.mjs        (Node.js 18 or newer)

import { ApifyClient } from 'apify-client';

const ACTOR_ID = 'innovatica-ai/telegram-channel-scraper';

const input = {
    channels: ['@telegram'],
    onlyNewResults: true,
    // Its own memory, so other schedules on the same channels are not affected.
    monitorKey: 'discord-forward',
    // At most 10 posts per channel per run; the next run continues where this
    // one stopped, so nothing is skipped.
    maxPostsPerChannel: 10,
};

function messageFor(row) {
    let text = (row.text ?? '').trim();
    if (text.length > 300) text = `${text.slice(0, 300)}...`;
    return `New post in @${row.channelUsername}:\n${text}\n${row.url}`;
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
    // A channel summary row, only present with includeChannelInfo.
    if (row.type === 'channel') continue;
    const text = messageFor(row);
    await postToDiscord(webhookUrl, text);
    console.log(text);
    // Stay well inside Discord's webhook rate limit.
    await new Promise((resolve) => setTimeout(resolve, 1000));
}
