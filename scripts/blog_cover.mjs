#!/usr/bin/env node
/**
 * Draws the cover of a blog article: the image at the top of the piece, on its card in the blog
 * index, and in the preview a link gets when it is shared.
 *
 *   node scripts/blog_cover.mjs legal-directories        one cover, written to public/blog/covers/
 *   node scripts/blog_cover.mjs                          every cover in src/data/blog/covers.json
 *   node scripts/blog_cover.mjs --spec x.json --out dir  covers from another file, somewhere else
 *   node scripts/blog_cover.mjs --sheet all.jpg          also one sheet with every cover drawn
 *
 * Every cover is the same page with three things chosen, so no two need look alike and none
 * looks like it came from somewhere else:
 *
 *   topic    decides the colour. One palette per topic, and nothing else sets a colour.
 *   figure   what stands on the right: `cards` (a stack of rows), `numeral` (one huge number or
 *            sign) or `collage` (screenshots the article already carries).
 *   ground   what it stands on: `gradient`, `light` or `dark`.
 *
 * What never moves: the topic label, the headline in the serif the blog is set in, the site's
 * mark bottom left, and the two dots. A new article takes a figure and a ground the one before
 * it did not have, which is the whole rule for rotating them.
 *
 * It runs here and not in the build. A cover is a picture of a web page, taken with the browser
 * already installed on this machine (set COVER_BROWSER to use another), and Cloudflare's build
 * has no browser. The two files it writes are committed like any other image.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const W = 1200, H = 630;

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const specFile = resolve(opt('--spec') ?? join(ROOT, 'src/data/blog/covers.json'));
const outDir = resolve(opt('--out') ?? join(ROOT, 'public/blog/covers'));
const sheet = opt('--sheet');
const spec = JSON.parse(readFileSync(specFile, 'utf8'));
const slugs = args.length ? args : Object.keys(spec);

/** c1 to c3 run the gradient, tint is the light ground, accent the colour on it, pop the big dot. */
const PALETTES = {
  'Directories': { c1: '#5B34D6', c2: '#3B6FF0', c3: '#35C9B4', tint: '#F3EFFF', accent: '#5B4BE0', pop: '#5EEAD4' },
  'Reviews':     { c1: '#DD5A26', c2: '#E9973A', c3: '#F4D35E', tint: '#FFF1DC', accent: '#D4561C', pop: '#F6C945' },
  'AI search':   { c1: '#0B7F78', c2: '#17B39B', c3: '#B6E84B', tint: '#E4F8F1', accent: '#0B8479', pop: '#C8F25A' },
  'Websites':    { c1: '#1E40C9', c2: '#2C8FE6', c3: '#7DD3FC', tint: '#E8F1FF', accent: '#1F49D1', pop: '#FDB66B' },
  'Marketing':   { c1: '#B81F74', c2: '#E64868', c3: '#F8A766', tint: '#FFECF2', accent: '#BE2370', pop: '#FFD166' },
};
const FIGURES = ['cards', 'numeral', 'collage'];
const GROUNDS = ['gradient', 'light', 'dark'];
const TONES = ['good', 'warn', 'mute', 'bad'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function check(slug, c) {
  const fail = (m) => { throw new Error(`${slug}: ${m}`); };
  if (!PALETTES[c.topic]) fail(`no palette for topic "${c.topic}"`);
  if (!FIGURES.includes(c.figure)) fail(`figure must be one of ${FIGURES.join(', ')}`);
  if (!GROUNDS.includes(c.ground)) fail(`ground must be one of ${GROUNDS.join(', ')}`);
  if (!c.headline || c.headline.length > 46) fail('headline is missing or over 46 characters');
  if (c.headline.includes('\u2014')) fail('no em dashes in site copy');
  if (c.figure === 'cards') {
    if (!Array.isArray(c.rows) || c.rows.length !== 5) fail('cards take exactly 5 rows');
    for (const r of c.rows) if (!r.label || !r.tag || !TONES.includes(r.tone)) fail(`bad row ${JSON.stringify(r)}`);
  }
  if (c.figure === 'numeral' && !(c.glyph && [...c.glyph].length <= 4)) fail('numeral takes a glyph of 1 to 4 characters');
  if (c.figure === 'collage') {
    if (!Array.isArray(c.shots) || c.shots.length < 8) fail('collage takes at least 8 screenshots');
    for (const s of c.shots) if (!existsSync(join(ROOT, 'public', s))) fail(`no such image: public/${s}`);
  }
}

function figure(c) {
  if (c.figure === 'cards') {
    const dots = ['var(--c1)', '#F59E0B', 'var(--c2)', '#14B8A6', '#EC4899'];
    return `<div class="stack">${c.rows.map((r, i) =>
      `<div class="row"><span class="sq" style="background:${dots[i]}"></span><b>${esc(r.label)}</b>` +
      `${r.meta ? `<span class="meta">${esc(r.meta)}</span>` : ''}<span class="tag ${r.tone}">${esc(r.tag)}</span></div>`).join('')}</div>`;
  }
  if (c.figure === 'numeral') {
    return `<div class="glyph n${[...c.glyph].length}">${esc(c.glyph)}</div><div class="rule"></div>`;
  }
  return `<div class="grid">${c.shots.slice(0, 10).map(s =>
    `<img src="${pathToFileURL(join(ROOT, 'public', s)).href}" alt="">`).join('')}</div>`;
}

function page(c) {
  const p = PALETTES[c.topic];
  // A numeral takes the right half and more, so the headline beside it is set a step smaller.
  const step = (c.headline.length <= 30 ? 0 : c.headline.length <= 40 ? 1 : 2) + (c.figure === 'numeral' ? 1 : 0);
  const size = [84, 72, 64, 58][step];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>cover</title>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,600&family=Urbanist:wght@600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
.cover{--c1:${p.c1};--c2:${p.c2};--c3:${p.c3};--tint:${p.tint};--accent:${p.accent};--pop:${p.pop};--ink:#0A0A0C;
  position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:'Urbanist',system-ui,sans-serif;color:var(--fg);background:var(--bg)}
.serif{font-family:'Newsreader',Georgia,serif;font-weight:600;letter-spacing:-.02em}

.gradient{--bg:linear-gradient(118deg,var(--c1),var(--c2) 52%,var(--c3));--fg:#fff;--label-bg:rgba(255,255,255,.2);--label-fg:#fff;
  --mark:#fff;--glyph:color-mix(in srgb,var(--c1) 38%,#0A0A0C);--dot:#fff;--card-line:transparent;--shade:rgba(10,10,40,.55)}
.gradient::before{content:"";position:absolute;inset:0;background:radial-gradient(900px 500px at 85% 8%,rgba(255,255,255,.22),transparent 60%)}
.light{--bg:var(--tint);--fg:var(--ink);--label-bg:color-mix(in srgb,var(--accent) 13%,transparent);--label-fg:var(--accent);
  --mark:linear-gradient(90deg,#8B5CF6,#3B82F6 55%,#5EEAD4);--glyph:var(--accent);--dot:var(--ink);
  --card-line:color-mix(in srgb,var(--accent) 16%,transparent);--shade:color-mix(in srgb,var(--accent) 45%,transparent)}
.dark{--bg:var(--ink);--fg:#fff;--label-bg:rgba(255,255,255,.1);--label-fg:var(--pop);
  --mark:linear-gradient(90deg,#8B5CF6,#3B82F6 55%,#5EEAD4);--glyph:var(--c2);--dot:#fff;--card-line:transparent;--shade:rgba(0,0,0,.8)}
.dark::before{content:"";position:absolute;inset:0;background:radial-gradient(720px 480px at 78% 28%,color-mix(in srgb,var(--c1) 62%,transparent),transparent 66%),radial-gradient(520px 420px at 100% 100%,color-mix(in srgb,var(--c3) 40%,transparent),transparent 60%)}

/* What never moves. */
.copy{position:absolute;left:64px;top:74px;width:500px;z-index:3}
.topic{display:inline-block;font-weight:800;font-size:17px;letter-spacing:.14em;text-transform:uppercase;padding:9px 16px;border-radius:999px;background:var(--label-bg);color:var(--label-fg)}
h1{font-size:${size}px;line-height:1;margin-top:28px;text-wrap:balance}
.brand{position:absolute;left:64px;bottom:52px;z-index:3;display:flex;align-items:center;gap:12px;font-weight:700;font-size:22px;letter-spacing:-.02em}
.brand i{width:30px;height:30px;border-radius:9px;background:var(--mark);display:block}
.pop,.dot{position:absolute;border-radius:50%;z-index:1}
.pop{width:150px;height:150px;background:var(--pop)}
.dot{width:58px;height:58px;background:var(--dot)}

/* cards */
.is-cards .pop{left:520px;bottom:34px}
.is-cards .dot{right:30px;bottom:30px}
.stack{position:absolute;right:50px;top:80px;width:520px;transform:rotate(-6deg);z-index:2}
.row{background:#fff;color:var(--ink);border:1px solid var(--card-line);border-radius:18px;padding:20px 24px;margin-bottom:16px;display:flex;align-items:center;gap:18px;box-shadow:0 26px 50px -24px var(--shade)}
.row .sq{width:44px;height:44px;border-radius:12px;flex:none}
.row b{font-size:24px;font-weight:700;letter-spacing:-.02em;flex:1;white-space:nowrap}
.row .meta{font-size:18px;font-weight:600;color:#6F7079;white-space:nowrap}
.tag{font-size:16px;font-weight:800;padding:8px 14px;border-radius:999px;letter-spacing:.02em;white-space:nowrap}
.tag.good{background:#DDF7E8;color:#11703F}.tag.warn{background:#FDECC8;color:#8A5300}.tag.mute{background:#ECECF0;color:#4A4B55}.tag.bad{background:#FDE1E1;color:#A61B1B}
.row:nth-child(2){margin-left:44px}.row:nth-child(3){margin-left:-22px}.row:nth-child(4){margin-left:30px}.row:nth-child(5){margin-left:-6px}

/* numeral */
.glyph{position:absolute;right:40px;line-height:1;color:var(--glyph);z-index:2;font-family:'Newsreader',Georgia,serif;font-weight:600;letter-spacing:-.03em}
.glyph.n1{font-size:640px;top:-96px;right:90px}.glyph.n2{font-size:600px;top:-62px;right:30px}.glyph.n3{font-size:390px;top:52px}.glyph.n4{font-size:262px;top:128px;right:56px}
.is-numeral .copy{width:440px}
.is-numeral .pop{left:580px;bottom:150px;z-index:3}
.is-numeral .dot{right:86px;bottom:150px;z-index:3}
.rule{position:absolute;left:64px;right:64px;bottom:112px;height:3px;background:var(--fg);z-index:2}

/* collage */
.is-collage .pop{left:452px;bottom:44px}
.is-collage .dot{left:384px;bottom:52px}
.grid{position:absolute;right:-90px;top:-44px;width:720px;display:grid;grid-template-columns:repeat(2,1fr);gap:18px;transform:rotate(-7deg);z-index:2}
.grid img{width:100%;height:150px;object-fit:cover;object-position:top left;border-radius:14px;display:block;box-shadow:0 24px 50px -20px var(--shade);border:1px solid rgba(255,255,255,.18)}
.grid img:nth-child(odd){transform:translateY(-46px)}
</style></head><body>
<div class="cover ${c.ground} is-${c.figure}">
  <div class="copy"><span class="topic">${esc(c.topic)}</span><h1 class="serif">${esc(c.headline)}</h1></div>
  <i class="pop"></i><i class="dot"></i>
  ${figure(c)}
  <div class="brand"><i></i>Law Firm Listings</div>
</div></body></html>`;
}

function browser() {
  const tries = [process.env.COVER_BROWSER,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium', '/usr/bin/google-chrome'].filter(Boolean);
  const found = tries.find(p => existsSync(p));
  if (!found) throw new Error('No browser to draw with. Set COVER_BROWSER to a Chromium or Edge binary.');
  return found;
}

const exe = browser();
const work = mkdtempSync(join(tmpdir(), 'lfl-cover-'));
mkdirSync(outDir, { recursive: true });
const drawn = [];
try {
  for (const slug of slugs) {
    const c = spec[slug];
    if (!c) throw new Error(`${slug}: not in ${specFile}`);
    check(slug, c);
    const html = join(work, `${slug}.html`), png = join(work, `${slug}.png`);
    writeFileSync(html, page(c), 'utf8');
    spawnSync(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      `--user-data-dir=${join(work, 'profile')}`, '--force-device-scale-factor=2',
      `--window-size=${W},${H}`, '--virtual-time-budget=9000', `--screenshot=${png}`,
      pathToFileURL(html).href], { stdio: 'ignore', timeout: 90_000 });
    if (!existsSync(png)) throw new Error(`${slug}: the browser wrote no picture`);
    const img = sharp(png).resize(W, H);
    // The JPEG is for link previews, which do not all read WebP. The WebP is what the pages show.
    await img.clone().jpeg({ quality: 86, mozjpeg: true }).toFile(join(outDir, `${slug}.jpg`));
    await img.clone().webp({ quality: 84 }).toFile(join(outDir, `${slug}.webp`));
    drawn.push(slug);
    console.log(`${slug}: ${c.figure} on ${c.ground}, ${c.topic}`);
  }
  if (sheet) {
    const cols = 2, gap = 24, tw = 900, th = Math.round(tw * H / W);
    const rows = Math.ceil(drawn.length / cols);
    const tiles = await Promise.all(drawn.map(async (s, i) => ({
      input: await sharp(join(outDir, `${s}.jpg`)).resize(tw, th).toBuffer(),
      left: gap + (i % cols) * (tw + gap), top: gap + Math.floor(i / cols) * (th + gap),
    })));
    await sharp({ create: { width: gap + cols * (tw + gap), height: gap + rows * (th + gap), channels: 3, background: '#FFFFFF' } })
      .composite(tiles).jpeg({ quality: 88 }).toFile(resolve(sheet));
  }
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 });
}
console.log(`${drawn.length} cover(s) in ${outDir}`);
