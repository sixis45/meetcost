# Daily blog post: how it is written

One post a day, written by Claude, checked and published automatically. The owner reads them on meetcost.co and on the
"Blog research" page in SitePilot, which logs every lookup.

## Rules (all of them, every time)

1. **Exactly one post per run**, dated today, even if another post already has today's date. Take the first `todo` topic in `docs/blog-topics.md`. Skip a topic an existing post already
   answers and mark it `skipped: <reason>`. **Overlap check, every time:** read the title and `<h2>` headings of every
   post in `src/pages/blog/`, and look at the `pages` list from `opportunities`: if an existing post already covers the
   main question or already gets impressions for the topic's main search, don't write a new post (two posts on one
   question compete with each other in Google). Skip it, or write it only for the part no post covers, and link
   both ways.
2. **Research first** with the SitePilot research tool (`https://analytics.matejdoljak.com/api/research/…`,
   guide in `docs/research-api.md`; the key is added automatically by the network proxy, so use plain curl): `topic` for what people search, `opportunities` for
   MeetCost's own searches. Use the questions people type as headings and in a "Common questions" section.
3. **Never invent numbers.** Every statistic must come from a named source, confirmed by at least two independent
   reports or by the original page, and listed under "Sources" with a link. If a number can't be confirmed, leave it out.
   Our own worked examples are fine when clearly labelled (use the calculator's default of $50 an hour).
   Opinions and rules of thumb must be marked as ours.
   **Before publishing, check every number on its own:** search for that exact figure and note where it was confirmed.
   List each number with the confirming source in the commit message. A figure you can't confirm this way gets removed,
   even if it sounds right or appears on another blog.
4. **Useful, not filler.** 900–1,400 words. Answer the question in the first paragraph. Plain English, short paragraphs,
   no "in today's fast-paced world". Link 2–4 related MeetCost posts and the calculator (`/`). Add one link from an
   older related post to the new one.
5. **Format** exactly like the existing posts: `src/pages/blog/<slug>.astro` using `BlogPost` with title, description
   (under 160 characters), `date` = today, `readTime`, `canonical="/blog/<slug>"`. Add the post at the **top** of
   `src/data/posts.ts` (short title under 45 characters, tag). Tables use `<div class="table-wrap"><table class="stack">`
   with `data-label` on every `<td>`. Optional big figure: `<div class="stat-callout">`.
6. **Checks must pass** before publishing: `npm run build && npm run check:build && npx playwright test --trace off`.
   If anything fails and can't be fixed, publish nothing and leave the work on a branch `claude/blog-<slug>`.
7. **Publish** by committing to `main` and pushing (Netlify builds `main`). Confirm the Netlify deploy is `ready`.
   Mark the topic `done <date>` in `docs/blog-topics.md` in the same commit.
8. When fewer than 10 `todo` topics are left, research and add 10 more at the bottom, with evidence.
