// Share images (Open Graph / Twitter cards), drawn at build time.
// satori lays out the card and turns it into SVG, sharp turns that into a 1200 × 630 PNG.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export type Card =
  | { kind: 'home' }
  | { kind: 'blog'; count: number }
  | { kind: 'post'; title: string; description: string; tag: string; readTime: string }
  | { kind: 'calc'; cost: number; yearly: number; people: number; duration: number; rate: number; roleKind?: string; roleWho?: string };

// The calculator's heat levels: same thresholds, names and colours as public/calculator.html.
const HEAT = [
  { name: 'Cheap', max: 50, base: '#032019', c1: '#00e88f', c2: '#12c9b4' },
  { name: 'Adds up', max: 200, base: '#06200f', c1: '#a5e83c', c2: '#3ee87a' },
  { name: 'Pricey', max: 500, base: '#241c04', c1: '#ffc23d', c2: '#d9e23a' },
  { name: 'Burning cash', max: 1000, base: '#2a1004', c1: '#ff9933', c2: '#ff6a1a' },
  { name: 'Meltdown', max: 5000, base: '#33060f', c1: '#ff4466', c2: '#ff7a1a' },
];
const SITE = { base: '#050d09', c1: '#00e88f', c2: '#12c9b4' };
const INK = '#f3fbf6';
const DIM = '#a3b8ad';
const ON = '#03140c';

export function heatLevel(cost: number): number {
  return [50, 200, 500, 1000].filter((t) => cost >= t).length;
}

// Where a cost sits on the five-part heat bar, from 0 to 1.
function heatPosition(cost: number): number {
  const level = heatLevel(cost);
  const lo = level === 0 ? 0 : HEAT[level - 1].max;
  const hi = HEAT[level].max;
  const within = Math.min(0.9, Math.max(0.1, (cost - lo) / (hi - lo)));
  return (level + within) / HEAT.length;
}

const font = (file: string) => readFileSync(join(process.cwd(), 'src/og/fonts', file));
const fonts = [
  { name: 'Anybody', data: font('Anybody-SemiExpanded-ExtraBold.ttf'), weight: 800 as const, style: 'normal' as const },
  { name: 'Outfit', data: font('Outfit-Medium.ttf'), weight: 500 as const, style: 'normal' as const },
  { name: 'Outfit', data: font('Outfit-SemiBold.ttf'), weight: 600 as const, style: 'normal' as const },
];
const sealSvg = readFileSync(join(process.cwd(), 'public/seal.svg'), 'utf8');
const seal = (colour: string) =>
  'data:image/svg+xml;base64,' + Buffer.from(sealSvg.replace('stroke="#000"', `stroke="${colour}"`)).toString('base64');

type Style = Record<string, string | number>;
type Node = { type: string; props: { style?: Style; src?: string; width?: number; height?: number; children?: unknown } };
const el = (type: string, style: Style, ...children: unknown[]): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children: children.length === 1 ? children[0] : children },
});

const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
const durWords = (min: number) => (min >= 60 ? `${min / 60} hour${min > 60 ? 's' : ''}` : `${min} minutes`);
const durAdj = (min: number) => (min >= 60 ? `${min / 60}-hour` : `${min}-minute`);

function wordmark(accent: string) {
  const coin = el(
    'div',
    { width: 40, height: 40, borderRadius: 40, background: accent, alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 26px ${accent}88` },
    el('div', { width: 28, height: 28, borderRadius: 28, border: `3px solid ${ON}`, alignItems: 'center', justifyContent: 'center' },
      el('div', { width: 9, height: 9, borderRadius: 9, background: ON })),
  );
  return el('div', { alignItems: 'center', gap: 14 }, coin,
    el('div', { fontFamily: 'Anybody', fontSize: 34, letterSpacing: -0.4, color: INK }, 'MeetCost'));
}

function pill(text: string, bg: string, fg: string) {
  return el('div', { padding: '8px 20px', borderRadius: 999, background: bg, color: fg, fontSize: 24, fontWeight: 600 }, text);
}

// Five-part heat bar. With a cost it gets a marker; without one, each part is labelled.
function heatBar(cost?: number) {
  const parts = el('div', { gap: 8, width: '100%' },
    ...HEAT.map((h) => el('div', { flexGrow: 1, height: 12, borderRadius: 12, background: h.c1 })));
  if (cost === undefined) {
    const labels = el('div', { gap: 8, width: '100%', marginTop: 12 },
      ...HEAT.map((h) => el('div', { flexGrow: 1, flexBasis: 0, fontSize: 20, fontWeight: 500, color: DIM }, h.name)));
    return el('div', { flexDirection: 'column', width: '100%' }, parts, labels);
  }
  const left = `${(heatPosition(cost) * 100).toFixed(2)}%`;
  const marker = el('div', { position: 'absolute', left, top: -9, width: 30, height: 30, marginLeft: -15, borderRadius: 30, background: INK, border: `6px solid ${HEAT[heatLevel(cost)].c1}`, boxShadow: '0 4px 18px rgba(0,0,0,.45)' });
  return el('div', { position: 'relative', width: '100%', paddingTop: 0 }, parts, marker);
}

function frame(theme: { base: string; c1: string; c2: string }, top: Node, body: Node, bottom: Node) {
  return el(
    'div',
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      position: 'relative',
      backgroundColor: theme.base,
      backgroundImage: `radial-gradient(circle at 8% 0%, ${theme.c1}55 0%, ${theme.c1}00 52%), radial-gradient(circle at 100% 100%, ${theme.c2}33 0%, ${theme.c2}00 48%)`,
      color: INK,
      fontFamily: 'Outfit',
      overflow: 'hidden',
    },
    { type: 'img', props: { src: seal(theme.c1), width: 660, height: 660, style: { position: 'absolute', top: -260, right: -250, opacity: 0.24 } } },
    // Satori adds padding outside a fixed width, so the content sits in an inset box instead.
    el('div', { position: 'absolute', top: 56, right: 72, bottom: 60, left: 72, flexDirection: 'column' },
      top,
      el('div', { flexGrow: 1, flexDirection: 'column', justifyContent: 'center' }, body),
      bottom),
  );
}

function header(theme: { c1: string }, right?: Node) {
  return el('div', { justifyContent: 'space-between', alignItems: 'center' }, wordmark(theme.c1),
    right ?? el('div', { fontSize: 24, fontWeight: 500, color: DIM }, 'meetcost.co'));
}

// Each word is its own box so lines only break at spaces, never after the hyphen in "One-on-One".
const title = (text: string, size: number) =>
  el('div', { flexWrap: 'wrap', columnGap: Math.round(size * 0.26), fontFamily: 'Anybody', fontSize: size, lineHeight: 1.04, letterSpacing: -0.8, maxWidth: 1056 },
    ...text.split(' ').map((word) => el('div', {}, word)));
const deck = (text: string) =>
  el('div', { fontSize: 30, fontWeight: 500, lineHeight: 1.35, color: DIM, marginTop: 22, maxWidth: 940 }, text);

function layout(card: Card): Node {
  switch (card.kind) {
    case 'home':
      return frame(SITE, header(SITE),
        el('div', { flexDirection: 'column' },
          el('div', { fontSize: 28, fontWeight: 600, color: SITE.c1, marginBottom: 18 }, 'Free meeting cost calculator'),
          title('What is this meeting really costing you?', 72),
          deck('Who is in the room, what they earn, how long it runs. No signup.')),
        heatBar());
    case 'blog':
      return frame(SITE, header(SITE, pill('Insights', SITE.c1, ON)),
        el('div', { flexDirection: 'column' },
          title('The data behind your most expensive habit.', 72),
          deck(`${card.count} articles on what meetings cost, and how to spend less.`)),
        heatBar());
    case 'post':
      return frame(SITE, header(SITE, el('div', { alignItems: 'center', gap: 18 },
          el('div', { fontSize: 24, fontWeight: 500, color: DIM }, `${card.readTime} read`),
          pill(card.tag, SITE.c1, ON))),
        el('div', { flexDirection: 'column' }, title(card.title, card.title.length > 30 ? 72 : 80), deck(card.description)),
        el('div', { fontSize: 24, fontWeight: 600, color: SITE.c1 }, 'meetcost.co/blog'));
    case 'calc': {
      const level = heatLevel(card.cost);
      const theme = HEAT[level];
      const lead = card.roleKind
        ? `A typical ${card.roleKind} meeting`
        : `A ${durAdj(card.duration)} meeting with ${card.people} people`;
      const detail = card.roleKind
        ? `${card.people} ${card.roleWho} · ${durWords(card.duration)} · $${card.rate}/hr each`
        : `At $${card.rate}/hr each · ${money(card.yearly)} a year if it runs daily`;
      return frame(theme, header(theme, pill(theme.name, theme.c1, ON)),
        el('div', { flexDirection: 'column' },
          el('div', { fontSize: 34, fontWeight: 600, color: INK }, lead),
          el('div', { alignItems: 'flex-end', gap: 24, marginTop: 4 },
            el('div', { fontFamily: 'Anybody', fontSize: 188, lineHeight: 1, letterSpacing: -4, color: theme.c1 }, money(card.cost)),
            // Lifted so it sits on the big number's baseline rather than the bottom of its box.
            el('div', { fontSize: 32, fontWeight: 500, color: DIM, paddingBottom: 36 }, 'per meeting')),
          el('div', { fontSize: 28, fontWeight: 500, color: DIM, marginTop: 14 }, detail)),
        heatBar(card.cost));
    }
  }
}

export function cardAlt(card: Card): string {
  switch (card.kind) {
    case 'home': return 'MeetCost: what is this meeting really costing you? Free meeting cost calculator.';
    case 'blog': return 'MeetCost Insights: the data behind your most expensive habit.';
    case 'post': return `${card.title} (MeetCost Insights, ${card.readTime} read)`;
    case 'calc': return card.roleKind
      ? `A typical ${card.roleKind} meeting costs ${money(card.cost)}: ${card.people} ${card.roleWho}, ${durWords(card.duration)}, $${card.rate} an hour each.`
      : `A ${durAdj(card.duration)} meeting with ${card.people} people costs ${money(card.cost)} at $${card.rate} an hour each.`;
  }
}

export async function renderCard(card: Card): Promise<Buffer> {
  const svg = await satori(layout(card) as Parameters<typeof satori>[0], { width: OG_WIDTH, height: OG_HEIGHT, fonts });
  // A 256-colour palette keeps each card around 90 KB instead of 200 KB with no visible change.
  return sharp(Buffer.from(svg)).png({ palette: true, quality: 90, compressionLevel: 9, dither: 1 }).toBuffer();
}
