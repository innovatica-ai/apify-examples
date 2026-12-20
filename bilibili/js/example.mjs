// Run Innovatica's Bilibili Scraper on Apify and print the rows.
//
// Store page: https://apify.com/innovatica-ai/bilibili-scraper
//
//   npm install apify-client
//   export APIFY_TOKEN=your-token   # Apify Console > Settings > API & Integrations
//   node example.mjs

import { ApifyClient } from 'apify-client';

const ACTOR_ID = 'innovatica-ai/bilibili-scraper';

// The same JSON you would paste into the Actor's input form on Apify.
const input = {
    charts: 'ranking',
    rankingCategory: '36',
    includeTags: false,
    maxResults: 20,
};

// Printed for each row. Every row has more fields; see ../README.md.
const FIELDS = ['chartRank', 'bvid', 'views', 'likes', 'coins', 'favorites', 'title'];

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
    const row = Object.fromEntries(FIELDS.map((field) => [field, item[field] ?? null]));
    console.log(JSON.stringify(row));
}
console.log(`${items.length} rows. All fields: https://console.apify.com/storage/datasets/${run.defaultDatasetId}`);
