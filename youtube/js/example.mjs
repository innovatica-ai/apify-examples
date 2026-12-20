// Run Innovatica's YouTube Channel Monitor on Apify and print the rows.
//
// Store page: https://apify.com/innovatica-ai/youtube-channel-monitor
//
//   npm install apify-client
//   export APIFY_TOKEN=your-token   # Apify Console > Settings > API & Integrations
//   node example.mjs

import { ApifyClient } from 'apify-client';

const ACTOR_ID = 'innovatica-ai/youtube-channel-monitor';

// The same JSON you would paste into the Actor's input form on Apify.
const input = {
    channels: ['@NASA'],
    mode: 'both',
    maxItemsPerChannel: 5,
    maxResults: 20,
};

// Printed for each row type. Every row has more fields; see ../README.md.
const FIELDS = {
    channel: ['authorUsername', 'subscribers', 'isLive', 'liveNowCount', 'viewers', 'streamTitle'],
    video: ['authorName', 'title', 'isShort', 'postedAt', 'views', 'likes'],
};

const token = process.env.APIFY_TOKEN;
if (!token) {
    console.error('Set APIFY_TOKEN to your Apify API token first.');
    process.exit(1);
}

const client = new ApifyClient({ token });
// call() starts the run and waits until it has finished.
const run = await client.actor(ACTOR_ID).call(input);
if (run.status !== 'SUCCEEDED') {
    console.error(`Run finished with status ${run.status}`);
}

const { items } = await client.dataset(run.defaultDatasetId).listItems();
for (const item of items) {
    const fields = FIELDS[item.rowType] ?? [];
    const row = { rowType: item.rowType, ...Object.fromEntries(fields.map((field) => [field, item[field] ?? null])) };
    console.log(JSON.stringify(row));
}
console.log(`${items.length} rows. All fields: https://console.apify.com/storage/datasets/${run.defaultDatasetId}`);
