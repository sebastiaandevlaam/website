// Website screenshots for the Content Editor Guide and the Monthly Update
// Guide, taken from the live site (published content only).
//
//   node docs/content-guide/capture-website.cjs
//
// Renders each page in a tall viewport so a clip in document coordinates
// works without scrolling, then crops to the element in question.

const path = require('path');
const puppeteer = require(path.join(__dirname, '..', '..', 'node_modules', 'puppeteer-core'));

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SITE = process.env.SITE || 'https://hollistonpantryshelf.org';
const CG = path.join(__dirname, 'screens');
const MU = path.join(__dirname, '..', 'monthly-update-guide', 'screens');

const HL = '#FF6B1A';

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });

  async function open(url, { width = 1280, height = 5000 } = {}) {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1.5 });
    await page.goto(SITE + url, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('main section, main .not-found', { timeout: 30000 }).catch(() => {});
    await page.evaluate(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = r; i.onerror = r; }))));
    // The header is sticky; in a tall viewport it would sit over nothing, but
    // keep it static so clips further down never include it.
    await page.addStyleTag({ content: '.header{position:static!important}' });
    await new Promise(r => setTimeout(r, 1200));
    return page;
  }

  // Clip from the top of `fromSel` to the bottom of `toSel` (document coords).
  async function clipOf(page, fromSel, toSel = fromSel, { pad = 0, idx = 0 } = {}) {
    return page.evaluate((a, b, pad, idx) => {
      const A = document.querySelectorAll(a)[idx], B = document.querySelectorAll(b)[idx] || document.querySelectorAll(b)[0];
      if (!A || !B) return null;
      const ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect();
      const top = Math.max(0, ra.top + scrollY - pad);
      return { x: 0, y: Math.round(top), width: document.documentElement.clientWidth, height: Math.round(rb.bottom + scrollY + pad - top) };
    }, fromSel, toSel, pad, idx);
  }

  async function mark(page, sel, idx = 0) {
    await page.evaluate((sel, idx, HL) => {
      const el = document.querySelectorAll(sel)[idx]; if (!el) return;
      const r = el.getBoundingClientRect(); const m = document.createElement('div');
      Object.assign(m.style, { position: 'absolute', left: r.left + scrollX - 8 + 'px', top: r.top + scrollY - 8 + 'px', width: r.width + 16 + 'px', height: r.height + 16 + 'px', border: `3px solid ${HL}`, borderRadius: '12px', background: 'rgba(255,107,26,.06)', boxShadow: '0 0 0 4px rgba(255,107,26,.18)', zIndex: 99999, pointerEvents: 'none' });
      m.className = '__mark'; document.body.appendChild(m);
    }, sel, idx, HL);
  }
  const unmark = page => page.evaluate(() => document.querySelectorAll('.__mark').forEach(n => n.remove()));

  async function shot(page, file, clip) {
    if (!clip) { console.warn('✗', file); return; }
    await page.screenshot({ path: file, type: 'jpeg', quality: 85, clip });
    console.log('✓', path.basename(file));
  }

  // ── Content Editor Guide ────────────────────────────────────────────────
  let p = await open('/');
  await shot(p, `${CG}/01-announcement-and-header.jpg`, await clipOf(p, '.announcement-header', '.header'));
  await shot(p, `${CG}/02-hero.jpg`, await clipOf(p, '.hero-section'));
  await shot(p, `${CG}/03-text-with-image.jpg`, await clipOf(p, '.text-image-section'));
  await shot(p, `${CG}/04-icon-grid-get-help.jpg`, await clipOf(p, '.icon-grid-section', '.icon-grid-section', { idx: 0 }));
  await shot(p, `${CG}/05-icon-grid-support.jpg`, await clipOf(p, '.icon-grid-section', '.icon-grid-section', { idx: 1 }));
  await shot(p, `${CG}/06-contact.jpg`, await clipOf(p, '.contact-section'));
  await shot(p, `${CG}/07-footer.jpg`, await clipOf(p, '.footer'));
  await shot(p, `${CG}/08b-news-grid.jpg`, await clipOf(p, '.news-list-section'));
  // Monthly guide: the homepage "Latest News" grid, newest card outlined.
  await mark(p, '.news-grid-card', 0);
  await shot(p, `${MU}/w01-home-latest-news.jpg`, await clipOf(p, '.news-list-section', '.news-list-section', { pad: 0 }));
  await unmark(p);
  await p.close();

  p = await open('/news');
  await shot(p, `${CG}/08-news-list.jpg`, await clipOf(p, '.news-list-section'));
  await mark(p, '.news-list-item', 0);
  const c = await clipOf(p, '.news-list-section .section-title', '.news-list-item', { pad: 40 });
  await shot(p, `${MU}/w02-news-page-top.jpg`, c);
  await unmark(p);
  await mark(p, '.news-filter');
  await shot(p, `${MU}/w03-news-filter.jpg`, await clipOf(p, '.news-list-section .section-title', '.news-filter', { pad: 40 }));
  await p.close();

  p = await open('/news/september-at-the-pantry');
  await shot(p, `${CG}/09-news-post.jpg`, await clipOf(p, '.news-post-section'));
  await shot(p, `${MU}/w04-post-page.jpg`, await clipOf(p, '.news-post-section'));
  await p.close();

  p = await open('/news/this-address-does-not-exist-guide-check');
  await shot(p, `${MU}/w05-not-found.jpg`, await clipOf(p, 'main'));
  await p.close();

  p = await open('/donate');
  await shot(p, `${CG}/10-donation.jpg`, await clipOf(p, '.donation-section, main section:nth-of-type(2)'));
  await p.close();

  p = await open('/volunteer');
  const vol = await clipOf(p, 'main section:last-of-type');
  if (vol) vol.height = Math.min(vol.height, 1100);
  await shot(p, `${CG}/11-volunteer.jpg`, vol);
  await p.close();

  p = await open('/donate-food');
  await shot(p, `${CG}/12-text-with-video.jpg`, await clipOf(p, '.text-image-section'));
  await p.close();

  // Mobile view of the homepage news grid for the verification chapter.
  p = await open('/', { width: 390, height: 5000 });
  await shot(p, `${MU}/w06-mobile-latest-news.jpg`, await clipOf(p, '.news-list-section'));
  await p.close();

  await browser.close();
}

main().catch(e => { console.error(e); process.exit(1); });
