// The pre-built /calculate/ pages: every people × duration combination at $50/hr,
// plus one page per role. Used by the pages themselves and by their share images.

export interface CalculateProps {
  people: number;
  duration: number;
  title: string;
  description: string;
  rate?: number;
  roleLabel?: string;
  roleKind?: string;
  roleWho?: string;
  costExact?: number;
  yearlyExact?: number;
}

export interface CalculatePage {
  slug: string;
  props: CalculateProps;
}

export const DEFAULT_RATE = 50;

const people = [2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 50];
const durations = [15, 30, 45, 60, 90, 120];

const roles = [
  { slug: 'engineers', label: 'Engineers', kind: 'engineering', who: 'engineers', rate: 65, people: 6, duration: 60 },
  { slug: 'designers', label: 'Designers', kind: 'design', who: 'designers', rate: 55, people: 5, duration: 45 },
  { slug: 'managers', label: 'Managers', kind: 'management', who: 'managers', rate: 70, people: 8, duration: 60 },
  { slug: 'executives', label: 'Executives', kind: 'executive', who: 'executives', rate: 100, people: 5, duration: 60 },
  { slug: 'sales-team', label: 'Sales Teams', kind: 'sales team', who: 'salespeople', rate: 50, people: 8, duration: 30 },
  { slug: 'startup-team', label: 'Startup Teams', kind: 'startup team', who: 'people', rate: 40, people: 5, duration: 30 },
  { slug: 'remote-team', label: 'Remote Teams', kind: 'remote team', who: 'people', rate: 50, people: 7, duration: 45 },
  { slug: 'product-team', label: 'Product Teams', kind: 'product team', who: 'people', rate: 60, people: 6, duration: 60 },
];

function buildPages(): CalculatePage[] {
  const pages: CalculatePage[] = [];

  for (const p of people) {
    for (const d of durations) {
      const cost50 = (p * DEFAULT_RATE * d / 60);
      const durLabel = d >= 60 ? (d/60) + '-hour' : d + '-minute';
      const durSlug = d >= 60 ? (d/60) + 'h' : d + 'min';
      pages.push({
        slug: p + '-people-' + durSlug,
        props: { people: p, duration: d, title: 'How Much Does a ' + durLabel + ' Meeting With ' + p + ' People Cost?', description: 'A ' + durLabel + ' meeting with ' + p + ' people costs around $' + cost50.toFixed(0) + ' at $50/hr average. Calculate the exact cost for your team.' }
      });
    }
  }

  for (const role of roles) {
    const cost = (role.people * role.rate * role.duration / 60);
    const yearly = cost * 5 * 48;
    pages.push({
      slug: role.slug,
      props: { people: role.people, duration: role.duration, rate: role.rate, roleLabel: role.label, roleKind: role.kind, roleWho: role.who, title: 'Meeting Cost Calculator for ' + role.label, description: 'A typical ' + role.kind + ' meeting costs $' + cost.toFixed(0) + ' per session. That is $' + yearly.toLocaleString() + '/year if daily.', costExact: cost, yearlyExact: yearly }
    });
  }

  return pages;
}

export const calculatePages = buildPages();
