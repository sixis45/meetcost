# Research API (for Claude writing blog posts)

SitePilot answers research questions for writing: what people search about a topic, what your websites are already found for, what a page covers, and how a published post performs. It is read-only. Every lookup is listed for the owner under **Blog research** in the dashboard.

## Access

- Base address: `https://analytics.matejdoljak.com/api/research/`
- Key: made under **Blog research → Key for Claude**. It is shown once. Send it as `Authorization: Bearer spk_...`.
- In a cloud session, ask for it with the secure key form for host `analytics.matejdoljak.com` (never in chat); the proxy then adds the header by itself.
- At most 30 requests a minute per key. Answers are JSON. Errors are `{ "error": "..." }` with status 400, 401, 404, 422, 429 or 500.

```bash
curl -s -H "Authorization: Bearer $SITEPILOT_KEY" "https://analytics.matejdoljak.com/api/research/sites"
```

## Endpoints

| Address | What it answers |
|---|---|
| `GET sites` | Your websites (`id`, `domain`) and the last day Google (`google_through`) and Bing have reported. |
| `GET topic?q=<topic>&lang=sl\|en` | Google autocomplete suggestions for the topic and for question starters (`kako…`, `how much…`): `all`, `questions`, and per seed `suggestions`. `bing.counts`: real Bing searches over the last 4 weeks (`exact`, `broad`) where Bing has them. Cached for 7 days. |
| `GET opportunities?site=<id>&days=90` | Per source (`google`, `bing`): `queries` the site is found for, `near_page_one` (average position 7.5–20.5, best page included), `questions` among the queries, top `pages`. The period ends on the last reported day. |
| `GET page?url=<public url>` | One public page: `title`, `description`, `canonical`, `lang`, `headings` (h1–h3 in order), `words`, links, images without alt, `structured_data` types, and `problems` in plain words. Only public addresses; up to 5 redirects and 2 MB. |
| `GET results?url=<url of your post>&days=90` | How a page of your websites does: Google and Bing `totals`, `weeks`, and (Google) the `queries` it is found for. `www` and a final slash do not matter. |

`days` is 7 to 480. `position` is the average place in results (1 is first), weighted by impressions as Google does.

## What the numbers are, and are not

- Google suggestions show **what** people type, not **how many**. Never present them as search volumes.
- Bing counts are real but only Bing's (much smaller than Google). Name them as Bing figures.
- Search Console data is days late and only covers searches where the site was shown.
- There is no competitor traffic and no backlink index. Use `page` to read what ranking pages cover instead.

## Writing a post with it

1. `sites` → pick the website. `opportunities` → find searches near page 1 and questions the site is already shown for: these are the quickest wins.
2. `topic` for the chosen subject in the site's language → collect the questions and wording people use.
3. Read the 3–5 pages that rank for it (search the web) with `page` → note their headings, length and what they miss.
4. Write a post that answers the questions directly, in the site's own voice, with one h1, clear h2 questions, internal links to the site's related pages, and a title under ~60 characters and description under ~155.
5. Show the owner the draft and the change before anything is published.
6. After 2–4 weeks: `results?url=` for the post. Improve the parts that are found but not clicked.
