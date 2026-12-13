// GitHub Pages serves static files from master. Build the articles first so
// even a newly added post has a working download in the final Jekyll pass.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const origin = 'https://rishit-dagli.github.io';
const mathjax = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/';
const site = mkdtempSync(join(tmpdir(), 'blog-print-'));
const output = 'assets/post-pdfs';

function build(...args) {
  execFileSync('bundle', ['exec', 'jekyll', 'build', '--strict_front_matter', ...args], {
    stdio: 'inherit',
    env: { ...process.env, PAGES_ENV: 'dotcom', JEKYLL_ENV: 'production' },
  });
}

// Render at the public URL so the PDF's internal and external links work.
async function serve(route) {
  const url = new URL(route.request().url());
  if (url.origin === origin || url.href.startsWith(mathjax)) {
    const local = url.origin === origin;
    const root = local ? site : resolve('_tools/node_modules/mathjax/es5');
    const name = decodeURIComponent(local ? url.pathname.slice(1) : url.href.slice(mathjax.length));
    const path = resolve(root, name, name.endsWith('/') ? 'index.html' : '');
    if (path.startsWith(root + sep) && existsSync(path)) return route.fulfill({ path });
    return route.fulfill({ status: 404 });
  }
  // No analytics, comments or decorative icons. Article images live in assets/.
  return route.fulfill({ status: 204 });
}

async function prepare() {
  if (!document.querySelector('.post-article')) throw Error('Missing article');
  if (document.getElementById('MathJax-script')) await window.MathJax.startup.promise;
  if (document.querySelector('mjx-merror')) throw Error('MathJax typesetting error');
  for (const link of document.querySelectorAll('a.footnote, a.reversefootnote')) {
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target?.getClientRects().length) throw Error('Missing print destination: ' + link.hash);
  }
  const images = [...document.images].filter(img => img.getClientRects().length);
  await Promise.all(images.map(async img => {
    img.loading = 'eager';
    await img.decode().catch(() => { throw Error('Missing image: ' + img.src); });
  }));
  await document.fonts.ready;
  // Keep short endnote lists together, but split long ones between entries.
  const notes = document.querySelector('.footnotes');
  if (notes?.offsetHeight > innerHeight * .85) notes.style.breakInside = 'auto';
  // Let a long proof span pages instead of leaving most of a page empty.
  for (const box of document.querySelectorAll('div[style*="--theorem-border"]:not(.theorem-box)')) {
    if (box.offsetHeight > innerHeight / 2) box.style.breakInside = 'auto';
  }
  for (const eq of document.querySelectorAll('mjx-container[display="true"], mjx-container:has(mjx-mlabeledtr)')) {
    if (eq.scrollWidth > eq.clientWidth + 1) eq.style.zoom = .99 * eq.clientWidth / eq.scrollWidth;
  }
}

async function render(browser, url) {
  // 170 mm of content at 96 CSS pixels per inch, matching post-print.css.
  const page = await browser.newPage({
    viewport: { width: 642, height: 983 }, colorScheme: 'light', reducedMotion: 'reduce',
  });
  try {
    await page.route('**/*', serve);
    await page.emulateMedia({ media: 'print' });
    // A distinct print URL keeps links to the online article external to the PDF.
    const printUrl = new URL(url, origin);
    printUrl.search = '?print';
    await page.goto(printUrl.href);
    await page.evaluate(prepare);
    return await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  } finally {
    await page.close();
  }
}

// Ignore Chromium's creation time when deciding whether to replace an asset.
function content(pdf) {
  return pdf.toString('latin1').replace(/\/(CreationDate|ModDate) \(D:\d+/g, '');
}

try {
  build('--destination', site);
  const posts = JSON.parse(readFileSync(join(site, 'search.json'), 'utf8'));
  const browser = await chromium.launch();
  const articles = new Map();
  try {
    for (const { url } of posts) {
      const path = join(output, basename(url) + '.pdf');
      if (articles.has(path)) throw Error('Duplicate PDF filename: ' + path);
      console.log('Printing', url);
      articles.set(path, await render(browser, url));
    }
  } finally {
    await browser.close();
  }
  mkdirSync(output, { recursive: true });
  for (const file of readdirSync(output)) {
    const path = join(output, file);
    if (file.endsWith('.pdf') && !articles.has(path)) {
      throw Error('Unlisted or removed article. Check and remove the old PDF: ' + path);
    }
  }
  for (const [path, pdf] of articles) {
    if (!existsSync(path) || content(readFileSync(path)) !== content(pdf)) writeFileSync(path, pdf);
  }
  build(...process.argv.slice(2));
} finally {
  rmSync(site, { recursive: true, force: true });
}
