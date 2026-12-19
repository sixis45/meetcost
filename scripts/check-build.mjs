// Checks the built site in dist/ without a browser:
// every page has a title, description, canonical URL, one h1 and a share image that exists,
// every link and asset on the site points at a file that exists, and the sitemap only lists real pages.
// Run after `npm run build`: `npm run check:build`.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const SITE = 'https://meetcost.co';
// Files in dist that are not site pages: the calculator is embedded in an iframe, the other is Google's ownership check.
const NOT_PAGES = new Set(['calculator.html', 'google60e50a5e97a0e302.html']);

if (!existsSync(DIST)) {
  console.error('dist/ is missing. Run `npm run build` first.');
  process.exit(1);
}

const problems = [];
const fail = (file, message) => problems.push({ file, message });

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));

// Paths Netlify answers with a redirect or rewrite (netlify.toml), so links to them are fine.
const redirects = new Set(
  [...readFileSync('netlify.toml', 'utf8').matchAll(/^\s*from\s*=\s*"([^"]+)"/gm)].map((m) => m[1]),
);

// Turns a site path such as /blog/meeting-roi or /og/default.png into the dist file that serves it.
function fileFor(path) {
  const clean = decodeURIComponent(path.split(/[?#]/)[0]);
  const candidates = clean.endsWith('/')
    ? [join(DIST, clean, 'index.html')]
    : [join(DIST, clean), join(DIST, clean, 'index.html'), join(DIST, clean + '.html')];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile());
}

const attr = (html, pattern) => html.match(pattern)?.[1]?.trim() ?? '';
const titles = new Map();
const descriptions = new Map();
const checkedImages = new Map();

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const rel = relative(DIST, file);

  // Links and assets on every HTML file, the calculator included.
  const seen = new Set();
  for (const [, url] of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    if (url.startsWith('//') || seen.has(url)) continue;
    seen.add(url);
    const path = url.split(/[?#]/)[0];
    if (path && !redirects.has(path) && !fileFor(path)) fail(rel, `links to ${url}, which does not exist`);
  }

  if (NOT_PAGES.has(rel)) continue;

  const title = attr(html, /<title>([^<]*)<\/title>/);
  if (!title) fail(rel, 'has no <title>');
  else titles.set(title, [...(titles.get(title) ?? []), rel]);

  const description = attr(html, /<meta name="description" content="([^"]*)"/);
  if (!description) fail(rel, 'has no meta description');
  else descriptions.set(description, [...(descriptions.get(description) ?? []), rel]);

  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  if (!canonical.startsWith(SITE + '/')) fail(rel, `canonical URL is "${canonical}", expected one on ${SITE}`);

  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) fail(rel, `has ${h1s} <h1> headings, expected exactly 1`);

  const ogImage = attr(html, /<meta property="og:image" content="([^"]*)"/);
  const ogAlt = attr(html, /<meta property="og:image:alt" content="([^"]*)"/);
  if (!ogImage.startsWith(SITE + '/')) {
    fail(rel, `share image (og:image) is "${ogImage}", expected a URL on ${SITE}`);
  } else {
    const imagePath = ogImage.slice(SITE.length);
    if (!checkedImages.has(imagePath)) {
      const imageFile = fileFor(imagePath);
      let issue = '';
      if (!imageFile) issue = 'does not exist';
      else {
        // A PNG keeps its width and height at bytes 16-23.
        const head = readFileSync(imageFile).subarray(0, 24);
        const isPng = head.subarray(1, 4).toString() === 'PNG';
        const [w, h] = isPng ? [head.readUInt32BE(16), head.readUInt32BE(20)] : [0, 0];
        if (!isPng) issue = 'is not a PNG';
        else if (w !== 1200 || h !== 630) issue = `is ${w}×${h}, expected 1200×630`;
      }
      checkedImages.set(imagePath, issue);
    }
    const issue = checkedImages.get(imagePath);
    if (issue) fail(rel, `share image ${imagePath} ${issue}`);
  }
  if (!ogAlt) fail(rel, 'share image has no alt text (og:image:alt)');
}

for (const [title, files] of titles) {
  if (files.length > 1) fail(files[0], `shares its title "${title}" with ${files.slice(1).join(', ')}`);
}
for (const [description, files] of descriptions) {
  if (files.length > 1) fail(files[0], `shares its meta description with ${files.slice(1).join(', ')}`);
}

// Sitemap: every URL listed must be a page that exists.
const sitemaps = readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f));
if (!sitemaps.length) fail('sitemap-index.xml', 'no sitemap was built');
let sitemapUrls = 0;
for (const name of sitemaps) {
  for (const [, url] of readFileSync(join(DIST, name), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    sitemapUrls++;
    if (!url.startsWith(SITE + '/')) fail(name, `lists ${url}, which is not on ${SITE}`);
    else if (!fileFor(url.slice(SITE.length))) fail(name, `lists ${url}, which does not exist`);
  }
}

const pages = htmlFiles.length - [...NOT_PAGES].filter((n) => existsSync(join(DIST, n))).length;
if (problems.length) {
  for (const { file, message } of problems) {
    console.error(`✗ ${file}: ${message}`);
    if (process.env.GITHUB_ACTIONS) console.log(`::error title=Site check::${file}: ${message}`);
  }
  console.error(`\n${problems.length} problem(s) found in ${pages} pages.`);
  process.exit(1);
}
console.log(`✓ ${pages} pages: titles, descriptions, canonical URLs, headings and share images are fine.`);
console.log(`✓ ${checkedImages.size} share images are 1200×630 PNGs.`);
console.log(`✓ Every link and asset points at a file that exists. The sitemap lists ${sitemapUrls} pages, all real.`);
