// Which share image each page gets. The /og/[...slug].png endpoint draws one PNG per entry,
// and pages look up their image and its alt text here with ogFor().
import { posts } from '../data/posts';
import { calculatePages, DEFAULT_RATE } from '../data/calculate';
import { cardAlt, type Card } from './card';

function buildCards(): Map<string, Card> {
  const cards = new Map<string, Card>();
  cards.set('default', { kind: 'home' });
  cards.set('blog', { kind: 'blog', count: posts.length });
  for (const p of posts) {
    cards.set(`blog/${p.slug}`, { kind: 'post', title: p.title, description: p.description, tag: p.tag, readTime: p.readTime });
  }
  for (const { slug, props } of calculatePages) {
    const rate = props.rate ?? DEFAULT_RATE;
    const cost = props.costExact ?? (props.people * rate * props.duration) / 60;
    cards.set(`calculate/${slug}`, {
      kind: 'calc',
      cost,
      yearly: props.yearlyExact ?? cost * 5 * 48,
      people: props.people,
      duration: props.duration,
      rate,
      roleKind: props.roleKind,
      roleWho: props.roleWho,
    });
  }
  return cards;
}

export const cards = buildCards();

export interface OgImage {
  image: string;
  alt: string;
}

/** The share image for a key such as "blog/meeting-roi" or "calculate/engineers", or the default one. */
export function ogFor(key: string): OgImage {
  const found = cards.has(key) ? key : 'default';
  return { image: `/og/${found}.png`, alt: cardAlt(cards.get(found)!) };
}
