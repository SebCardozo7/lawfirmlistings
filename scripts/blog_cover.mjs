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
 * A cover is put together from parts, and an article says which parts it takes:
 *
 *   glyph   one huge number or sign, set in the serif          "20", "2027", "★"
 *   rows    one to five white cards, each a label and a tag
 *   shots   screenshots: one in a browser frame, two or three fanned, eight or more as a collage
 *   pills   two to four loose labels
 *   bubbles two or three speech bubbles, each a star rating and a line of text
 *
 * and stands them on a ground: `gradient`, `light`, `dark` or `solid`, one flat colour. The topic
 * alone decides the colour. Not every part has to turn up everywhere: a part used once is fine.
 *
 * What never moves: the topic label, the headline, the site's mark bottom left, the two dots.
 * That is what makes six of them on the blog index one family.
 *
 * What may not repeat is the rule, and this script enforces it. Reading covers.json in order,
 * which is the order the articles were published in: no cover has the same parts on the same
 * ground as any of the five before it, and no cover stands on the ground of the one before.
 * So the six a reader sees together are six different pictures.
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

/**
 * c1 to c3 run the gradient, tint is the light ground, accent the colour on it, pop the big dot,
 * solid the flat ground and solidFg what is written on it.
 */
const PALETTES = {
  'Directories': { c1: '#5B34D6', c2: '#3B6FF0', c3: '#35C9B4', tint: '#F3EFFF', accent: '#5B4BE0', pop: '#5EEAD4', solid: '#5B4BE0', solidFg: '#fff' },
  'Reviews':     { c1: '#E2A100', c2: '#F7C325', c3: '#FFE27A', tint: '#FFF7DA', accent: '#A86400', pop: '#FF6B4A', solid: '#FFD23F', solidFg: '#0A0A0C' },
  'AI search':   { c1: '#0B7F78', c2: '#17B39B', c3: '#B6E84B', tint: '#E4F8F1', accent: '#0B8479', pop: '#C8F25A', solid: '#C8F25A', solidFg: '#0A0A0C' },
  'Websites':    { c1: '#1E40C9', c2: '#2C8FE6', c3: '#7DD3FC', tint: '#E8F1FF', accent: '#1F49D1', pop: '#FDB66B', solid: '#1F49D1', solidFg: '#fff' },
  'Marketing':   { c1: '#B81F74', c2: '#E64868', c3: '#F8A766', tint: '#FFECF2', accent: '#BE2370', pop: '#FFD166', solid: '#E8386F', solidFg: '#fff' },
};
const GROUNDS = ['gradient', 'light', 'dark', 'solid'];
const TONES = ['good', 'warn', 'mute', 'bad'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** How the screenshots are laid out follows from how many there are. */
const shotsAs = (c) => !c.shots ? null : c.shots.length === 1 ? 'one' : c.shots.length <= 3 ? 'fan' : 'grid';
/** The parts a cover takes, in a fixed order: `glyph-rows`, `grid-rows`, `fan-rows`, `glyph-pills`... */
const partsOf = (c) => [c.glyph && 'glyph', shotsAs(c), c.rows && 'rows', c.pills && 'pills', c.bubbles && 'bubbles'].filter(Boolean).join('-');

function check(slug, c) {
  const fail = (m) => { throw new Error(`${slug}: ${m}`); };
  if (!PALETTES[c.topic]) fail(`no palette for topic "${c.topic}"`);
  if (!GROUNDS.includes(c.ground)) fail(`ground must be one of ${GROUNDS.join(', ')}`);
  if (!c.headline || c.headline.length > 46) fail('headline is missing or over 46 characters');
  if (JSON.stringify(c).includes('\u2014')) fail('no em dashes in site copy');
  if (!partsOf(c)) fail('a cover takes at least one of glyph, rows, shots, pills, bubbles');
  if (c.glyph && [...c.glyph].length > 4) fail('a glyph is 1 to 4 characters');
  if (c.rows) {
    if (!Array.isArray(c.rows) || c.rows.length < 1 || c.rows.length > 5) fail('rows are 1 to 5');
    if (c.rows.length === 5 && (c.glyph || c.shots || c.pills)) fail('five rows fill the cover: take fewer to add another part');
    for (const r of c.rows) if (!r.label || !r.tag || !TONES.includes(r.tone)) fail(`bad row ${JSON.stringify(r)}`);
  }
  if (c.shots) {
    if (!Array.isArray(c.shots) || (c.shots.length > 3 && c.shots.length < 8)) fail('shots are 1 (framed), 2 or 3 (fanned), or 8 and more (collage)');
    for (const s of c.shots) if (!existsSync(join(ROOT, 'public', s))) fail(`no such image: public/${s}`);
  }
  if (c.pills && (!Array.isArray(c.pills) || c.pills.length < 2 || c.pills.length > 4)) fail('pills are 2 to 4');
  if (c.bubbles) {
    if (!Array.isArray(c.bubbles) || c.bubbles.length < 2 || c.bubbles.length > 3) fail('bubbles are 2 or 3');
    if (c.rows || c.shots || c.pills) fail('bubbles fill the cover: they go alone or over a glyph');
    for (const b of c.bubbles) if (!b.text || !(b.stars >= 1 && b.stars <= 5)) fail(`bad bubble ${JSON.stringify(b)}`);
  }
}

/** The rule: nothing repeats within the six a reader sees together. */
function checkRotation() {
  const all = Object.entries(spec);
  all.forEach(([slug, c], i) => {
    const sig = `${partsOf(c)} on ${c.ground}`;
    if (i > 0 && all[i - 1][1].ground === c.ground)
      throw new Error(`${slug}: stands on ${c.ground}, and so does ${all[i - 1][0]}, the one before it`);
    for (const [other, o] of all.slice(Math.max(0, i - 5), i))
      if (`${partsOf(o)} on ${o.ground}` === sig) throw new Error(`${slug}: ${sig} is what ${other} already is, within the last six`);
  });
}

const frame = (src) => `<div class="frame"><div class="bar"><i></i><i></i><i></i></div><img src="${pathToFileURL(join(ROOT, 'public', src)).href}" alt=""></div>`;

function parts(c) {
  const out = [];
  if (c.glyph) out.push(`<div class="glyph n${[...c.glyph].length}">${esc(c.glyph)}</div>`);
  const as = shotsAs(c);
  if (as === 'grid') out.push(`<div class="grid">${c.shots.slice(0, 10).map(s => `<img src="${pathToFileURL(join(ROOT, 'public', s)).href}" alt="">`).join('')}</div>`);
  else if (as) out.push(`<div class="${as}">${c.shots.map(frame).join('')}</div>`);
  if (c.rows) {
    const dots = ['var(--c1)', '#F59E0B', 'var(--c2)', '#14B8A6', '#EC4899'];
    out.push(`<div class="stack${c.rows.length < 5 ? ' few' : ''}">${c.rows.map((r, i) =>
      `<div class="row"><span class="sq" style="background:${dots[i]}"></span><b>${esc(r.label)}</b>` +
      `${r.meta ? `<span class="meta">${esc(r.meta)}</span>` : ''}<span class="tag ${r.tone}">${esc(r.tag)}</span></div>`).join('')}</div>`);
  }
  if (c.bubbles) out.push(`<div class="bubbles">${c.bubbles.map(b =>
    `<div class="bubble"><span class="stars">${'<b>★</b>'.repeat(b.stars)}${'<i>★</i>'.repeat(5 - b.stars)}</span><p>${esc(b.text)}</p></div>`).join('')}</div>`);
  if (c.pills) out.push(`<div class="pills">${c.pills.map(p => `<span class="pill"><i></i>${esc(p)}</span>`).join('')}</div>`);
  if (c.rule ?? (c.glyph && !c.rows && !c.shots && !c.bubbles)) out.push('<div class="rule"></div>');
  return out.join('\n  ');
}

function page(c) {
  const p = PALETTES[c.topic];
  // A glyph with nothing in front of it takes the right half and more, so the headline is set a step smaller.
  const bare = c.glyph && !c.rows && !c.shots && !c.bubbles;
  const step = (c.headline.length <= 30 ? 0 : c.headline.length <= 40 ? 1 : 2) + (bare ? 1 : 0);
  const size = [84, 72, 64, 58][step];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>cover</title>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,600&family=Urbanist:wght@600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
.cover{--solid:${p.solid};--solid-fg:${p.solidFg};--c1:${p.c1};--c2:${p.c2};--c3:${p.c3};--tint:${p.tint};--accent:${p.accent};--pop:${p.pop};--ink:#0A0A0C;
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

.solid{--bg:var(--solid);--fg:var(--solid-fg);--label-bg:color-mix(in srgb,var(--solid-fg) 12%,transparent);--label-fg:var(--solid-fg);
  --mark:var(--solid-fg);--glyph:color-mix(in srgb,var(--solid) 80%,var(--solid-fg));--dot:var(--solid-fg);--card-line:transparent;--shade:rgba(20,10,0,.45)}

/* What never moves. */
.copy{position:absolute;left:64px;top:74px;width:500px;z-index:6}
.topic{display:inline-block;font-weight:800;font-size:17px;letter-spacing:.14em;text-transform:uppercase;padding:9px 16px;border-radius:999px;background:var(--label-bg);color:var(--label-fg)}
h1{font-size:${size}px;line-height:1;margin-top:28px;text-wrap:balance}
.brand{position:absolute;left:64px;bottom:52px;z-index:6;display:flex;align-items:center;gap:12px;font-weight:700;font-size:22px;letter-spacing:-.02em}
.brand i{width:30px;height:30px;border-radius:9px;background:var(--mark);display:block}
.pop,.dot{position:absolute;border-radius:50%;z-index:3}
.pop{width:150px;height:150px;background:var(--pop);left:520px;bottom:34px}
.dot{width:58px;height:58px;background:var(--dot);right:30px;bottom:30px}

/* glyph: the backdrop, whatever stands in front of it */
.glyph{position:absolute;right:40px;line-height:1;color:var(--glyph);z-index:1;font-family:'Newsreader','Segoe UI Symbol',Georgia,serif;font-weight:600;letter-spacing:-.03em}
.glyph.n1{font-size:640px;top:-96px;right:90px}.glyph.n2{font-size:600px;top:-62px;right:30px}.glyph.n3{font-size:390px;top:52px}.glyph.n4{font-size:262px;top:128px;right:56px}
.rule{position:absolute;left:64px;right:64px;bottom:112px;height:3px;background:var(--fg);z-index:2}

/* rows */
.stack{position:absolute;right:50px;top:80px;width:520px;transform:rotate(-6deg);z-index:4}
.stack.few{top:auto;bottom:70px;width:450px;right:44px}
.tilt-right .stack{transform:rotate(5deg)}
.row{background:#fff;color:var(--ink);border:1px solid var(--card-line);border-radius:18px;padding:20px 24px;margin-bottom:16px;display:flex;align-items:center;gap:18px;box-shadow:0 26px 50px -24px var(--shade)}
.row:last-child{margin-bottom:0}
.row .sq{width:44px;height:44px;border-radius:12px;flex:none}
.row b{font-size:24px;font-weight:700;letter-spacing:-.02em;flex:1;white-space:nowrap}
.row .meta{font-size:18px;font-weight:600;color:#6F7079;white-space:nowrap}
.tag{font-size:16px;font-weight:800;padding:8px 14px;border-radius:999px;letter-spacing:.02em;white-space:nowrap}
.tag.good{background:#DDF7E8;color:#11703F}.tag.warn{background:#FDECC8;color:#8A5300}.tag.mute{background:#ECECF0;color:#4A4B55}.tag.bad{background:#FDE1E1;color:#A61B1B}
.row:nth-child(2){margin-left:44px}.row:nth-child(3){margin-left:-22px}.row:nth-child(4){margin-left:30px}.row:nth-child(5){margin-left:-6px}
.stack.few .row:nth-child(2){margin-left:34px;margin-right:-34px}.stack.few .row:nth-child(3){margin-left:-14px;margin-right:14px}

/* shots */
.grid{position:absolute;right:-90px;top:-44px;width:720px;display:grid;grid-template-columns:repeat(2,1fr);gap:18px;transform:rotate(-7deg);z-index:2}
.grid img{width:100%;height:150px;object-fit:cover;object-position:top left;border-radius:14px;display:block;box-shadow:0 24px 50px -20px var(--shade);border:1px solid rgba(255,255,255,.18)}
.grid img:nth-child(odd){transform:translateY(-46px)}
.frame{position:absolute;z-index:2;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 30px 60px -26px var(--shade);border:1px solid var(--card-line)}
.frame .bar{height:34px;background:#F1F1F5;display:flex;align-items:center;gap:8px;padding-left:16px}
.frame .bar i{width:11px;height:11px;border-radius:50%;background:#CFCFD8}
.frame img{display:block;width:100%;object-fit:cover;object-position:top left}
.one .frame{width:470px;right:-44px;top:286px;transform:rotate(-5deg)}
.one .frame img{height:300px}
.fan .frame{width:400px}
.fan .frame img{height:210px}
.fan .frame:nth-child(1){right:214px;top:34px;transform:rotate(-6deg)}
.fan .frame:nth-child(2){right:-46px;top:92px;transform:rotate(5deg);z-index:3}
.fan .frame:nth-child(3){right:120px;top:300px;transform:rotate(-3deg);z-index:3}

/* pills */
.pill{position:absolute;z-index:5;display:flex;align-items:center;gap:11px;background:#fff;color:var(--ink);font-weight:800;font-size:23px;letter-spacing:-.01em;padding:14px 24px 14px 20px;border-radius:999px;border:1px solid var(--card-line);box-shadow:0 22px 40px -22px var(--shade);white-space:nowrap}
.pill i{width:14px;height:14px;border-radius:50%;background:var(--accent)}
.pill:nth-child(1){right:392px;top:56px;transform:rotate(-5deg)}
.pill:nth-child(2){right:64px;top:62px;transform:rotate(4deg)}.pill:nth-child(2) i{background:#F59E0B}
.pill:nth-child(3){right:232px;top:408px;transform:rotate(3deg)}.pill:nth-child(3) i{background:#14B8A6}
.pill:nth-child(4){right:52px;top:330px;transform:rotate(-4deg)}.pill:nth-child(4) i{background:#EC4899}

/* bubbles */
.bubble{position:absolute;z-index:4;width:400px;background:#fff;color:var(--ink);border-radius:28px;padding:24px 28px 26px;box-shadow:0 30px 56px -26px var(--shade);border:1px solid var(--card-line)}
.bubble::after{content:"";position:absolute;bottom:-17px;left:44px;width:36px;height:36px;background:#fff;border-radius:0 0 8px 0;transform:rotate(45deg) skew(12deg,12deg)}
.bubble .stars{display:block;font-size:30px;letter-spacing:3px;line-height:1;font-family:'Segoe UI Symbol',sans-serif}
.bubble .stars b{color:#F5B301;font-weight:400}.bubble .stars i{color:#DADAE2;font-style:normal}
.bubble p{font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.15;margin-top:12px}
.bubble:nth-child(1){right:196px;top:52px;transform:rotate(-4deg)}
.bubble:nth-child(2){right:36px;top:236px;transform:rotate(3deg)}.bubble:nth-child(2)::after{left:auto;right:44px}
.bubble:nth-child(3){right:210px;top:426px;transform:rotate(-2deg)}

/* Where the two dots sit depends on what they sit beside. */
.p-glyph .pop,.p-glyph-pills .pop{left:580px;bottom:150px}
.p-glyph .dot,.p-glyph-pills .dot{right:86px;bottom:150px}
.p-grid .pop,.p-grid-rows .pop{left:452px;bottom:44px;z-index:1}
.p-grid .dot,.p-grid-rows .dot{left:384px;right:auto;bottom:52px}
.p-grid-rows .stack.few{right:92px;bottom:92px;width:420px}
.p-glyph-rows .pop{left:566px;bottom:210px}
.p-glyph-rows .dot{right:52px;top:44px;bottom:auto}
.p-glyph-one .pop{left:612px;bottom:36px;z-index:4}
.p-glyph-one .dot{left:548px;right:auto;bottom:150px}
.p-fan-rows .pop{left:548px;bottom:150px;z-index:1}
.p-fan-rows .dot{right:28px;bottom:24px}
.p-bubbles .pop,.p-glyph-bubbles .pop{left:auto;right:24px;bottom:34px;z-index:2}
.p-bubbles .dot,.p-glyph-bubbles .dot{right:64px;top:60px;bottom:auto}
.solid .pop{background:color-mix(in srgb,var(--solid-fg) 0%,#fff)}
</style></head><body>
<div class="cover ${c.ground} p-${partsOf(c)}${c.tilt === 'right' ? ' tilt-right' : ''}">
  <div class="copy"><span class="topic">${esc(c.topic)}</span><h1 class="serif">${esc(c.headline)}</h1></div>
  <i class="pop"></i><i class="dot"></i>
  ${parts(c)}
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

for (const [slug, c] of Object.entries(spec)) check(slug, c);
checkRotation();

const exe = browser();
const work = mkdtempSync(join(tmpdir(), 'lfl-cover-'));
mkdirSync(outDir, { recursive: true });
const drawn = [];
try {
  for (const slug of slugs) {
    const c = spec[slug];
    if (!c) throw new Error(`${slug}: not in ${specFile}`);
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
    console.log(`${slug}: ${partsOf(c)} on ${c.ground}, ${c.topic}`);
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
