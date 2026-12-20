# EU Tenders (TED) Scraper examples

[EU Tenders (TED) Scraper on the Apify Store](https://apify.com/innovatica-ai/ted-tenders) ·
[Overview](https://innovatica.ai/apify/ted-tenders-api/)

EU public tenders from TED (Tenders Electronic Daily), the EU's official journal of public
procurement, through its official public search API. Filter by buyer country, CPV code or
prefix, keyword, notice kind and publication date. One row per notice: title, buyer, country,
CPV codes, estimated value, bid deadline, publication date and links to the notice and its PDF.
$1.50 per 1,000 notices on every Apify plan.

## Use cases

- **Daily lead list.** Open calls in your countries and sector, scheduled each morning; only
  calls whose bid deadline has not passed (`onlyOpenForBids`, on by default).
- **Sector watch by CPV prefix.** `72` covers all IT services, `45` all construction work, `79`
  business services.
- **Market sizing.** `noticeKinds: ["awarded"]` with a date range returns contract award
  notices for a country and sector.
- **Keyword search.** `keyword` searches the full text of the notices.

## Example input

The scripts in `python/` and `js/` send this input ([input.json](input.json)): open IT-services
tenders from Croatia and Slovenia, as in the Actor's input form prefill.

```json
{
  "countries": ["HR", "SI"],
  "cpvCodes": ["72"],
  "noticeKinds": ["open"],
  "maxResults": 20
}
```

Notice kinds: `open` (calls for tender), `awarded` (contract awards), `prior` (prior information).
Dates: `publishedFrom` and `publishedTo` as `YYYY-MM-DD`.

## Example output

One row per notice. Values below are invented; field names are as the Actor returns them.

```json
{
  "noticeId": "000001-2026",
  "title": "Croatia – IT services – Sample software maintenance contract",
  "buyer": "Example Public Authority",
  "country": "HRV",
  "noticeType": "cn-standard",
  "cpvCodes": ["72000000", "72267000"],
  "mainCpv": "72000000",
  "estimatedValue": 250000,
  "currency": "EUR",
  "publishedAt": "2026-12-15",
  "deadline": "2027-01-20",
  "url": "https://ted.europa.eu/en/notice/-/detail/000001-2026",
  "pdfUrl": "https://ted.europa.eu/en/notice/000001-2026/pdf",
  "source": "TED (Tenders Electronic Daily), Publications Office of the EU"
}
```

Data © European Union, from TED, reused under Commission Decision 2011/833/EU. The Actor is not
affiliated with or endorsed by the Publications Office of the European Union.

## Run it

```bash
export APIFY_TOKEN=your-token
pip install apify-client && python python/example.py
npm install apify-client && node js/example.mjs
```

Questions or a missing field: the **Issues** tab on the
[Store page](https://apify.com/innovatica-ai/ted-tenders).
