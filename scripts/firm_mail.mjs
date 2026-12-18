#!/usr/bin/env node
/**
 * One place that knows who wrote to us and whether they were answered.
 *
 * The form writes its own rows to the ledger (worker/ledger.ts). Mail sent straight to hello@
 * never did: it sat in a mailbox, the reply went out from a terminal, and three weeks later
 * nobody could say whether a firm had been answered without reading two inboxes and a shell
 * history. Twice that ended in telling the owner the wrong thing.
 *
 * So direct mail goes in the same ledger, and a reply is sent from here or not at all: `reply`
 * sends the message and writes the event in one step, and writes nothing if the send failed.
 * The desk at /api/leads then shows every firm, whichever door it came through.
 *
 *   node scripts/firm_mail.mjs list                 every row, newest first
 *   node scripts/firm_mail.mjs list --open          only the ones waiting on us
 *   node scripts/firm_mail.mjs in    --firm F --contact C --email E --subject S [--at ISO]
 *                                    [--website W] [--city "Town, ST"] [--request R]
 *   node scripts/firm_mail.mjs said  --id ID --what "asks for a lower price" [--at ISO]
 *   node scripts/firm_mail.mjs reply --id ID --subject "Re: ..." --text body.txt [--status closed]
 *   node scripts/firm_mail.mjs sent  --id ID --what "Re: ..." [--at ISO] [--status closed]
 *   node scripts/firm_mail.mjs status --id ID --to closed [--reason "duplicate"]
 *
 * `sent` records a message that already left by another road and sends nothing. Addresses and
 * names live in KV only; nothing here is written to the repository, which is public.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const BIN = join(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const FROM = 'hello@lawfirmlistings.com';
const STATUSES = ['arrived', 'quoted', 'chased', 'closed', 'won', 'lost'];
const DONE = ['closed', 'won', 'lost'];
const WROTE = 'firm wrote: ';

const [cmd, ...rest] = process.argv.slice(2);
const opt = name => {
  const i = rest.indexOf(`--${name}`);
  return i < 0 ? undefined : rest[i + 1];
};
const need = name => {
  const v = opt(name);
  if (!v) { console.error(`missing --${name}`); process.exit(2); }
  return v;
};

function wrangler(args) {
  if (!existsSync(BIN)) throw new Error('wrangler not found in node_modules');
  return execFileSync(process.execPath, [BIN, ...args],
    { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}
const kv = args => wrangler(['kv', ...args, '--binding', 'FOLLOWUPS', '--remote']);

function keys() {
  const out = kv(['key', 'list', '--prefix', 'lead:']);
  return JSON.parse(out.slice(out.indexOf('['))).map(k => k.name);
}
/**
 * What this machine wrote in the last two minutes, by key.
 *
 * KV answers a read that follows a write with the old value for up to a minute. The first run
 * of this script recorded three events on one row in a row, each read the row as it stood
 * before the last write, and two of the three were lost without an error. So a write is
 * remembered here and a read prefers it while it is fresh.
 */
const CACHE = join(ROOT, '.crawl', 'ledger-recent.json');
const FRESH = 2 * 60 * 1000;
function recent() {
  try {
    const all = JSON.parse(readFileSync(CACHE, 'utf8'));
    return Object.fromEntries(Object.entries(all).filter(([, v]) => Date.now() - v.at < FRESH));
  } catch { return {}; }
}
function read(key) {
  const mine = recent()[key];
  if (mine) return mine.lead;
  const out = kv(['key', 'get', key]);
  return JSON.parse(out.slice(out.indexOf('{')));
}
function write(key, lead) {
  const dir = join(ROOT, '.crawl');
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `lead-${lead.id}.json`);
  writeFileSync(tmp, JSON.stringify(lead), 'utf8');
  try { kv(['key', 'put', key, '--path', tmp]); } finally { rmSync(tmp, { force: true }); }
  writeFileSync(CACHE, JSON.stringify({ ...recent(), [key]: { at: Date.now(), lead } }), 'utf8');
}
function find(id) {
  const key = keys().find(k => k.endsWith(`:${id}`));
  if (!key) { console.error(`no lead with id ${id}`); process.exit(2); }
  return { key, lead: read(key) };
}
const stamp = (lead, at, kind, detail, by) => {
  // Recording the same thing twice is a no-op, so a command can be run again after a failure.
  const had = (lead.events || []).some(e => e.at === at && e.kind === kind && e.detail === detail);
  const events = had ? [...lead.events] : [...(lead.events || []), { at, kind, detail, by }];
  events.sort((a, b) => a.at.localeCompare(b.at));
  return { ...lead, events };
};
const when = () => {
  const at = opt('at') ? new Date(opt('at')) : new Date();
  if (Number.isNaN(at.getTime())) { console.error('--at is not a date'); process.exit(2); }
  return at;
};
const setStatus = (lead, to, at) => {
  if (!to) return lead;
  if (!STATUSES.includes(to)) { console.error(`status must be one of ${STATUSES.join(', ')}`); process.exit(2); }
  const moved = { ...lead, status: to };
  if (to === 'quoted' && !moved.quoted_at) moved.quoted_at = at;
  if (DONE.includes(to)) moved.closed_at = at;
  return moved;
};

/** Waiting on us: the firm spoke last, or it wrote by email and nothing has gone back. */
function waiting(lead) {
  const events = lead.events || [];
  const last = events[events.length - 1];
  if (last && last.kind === 'note' && last.detail.startsWith(WROTE)) return true;
  if (DONE.includes(lead.status)) return false;
  return lead.origin === 'email' && !events.some(e => e.kind === 'email');
}

if (cmd === 'list') {
  const rows = keys().map(read);
  const shown = rest.includes('--open') ? rows.filter(waiting) : rows;
  for (const l of shown) {
    const events = l.events || [];
    const last = events[events.length - 1];
    console.log([
      waiting(l) ? 'WAITING ON US' : '             ',
      l.arrived_at.slice(0, 10), l.id, l.status.padEnd(7),
      (l.firm || '').slice(0, 38).padEnd(38),
      last ? `${last.at.slice(0, 10)} ${last.detail.slice(0, 60)}` : (l.note || '').slice(0, 70),
    ].join('  '));
  }
  const open = rows.filter(waiting).length;
  console.log(`\n${rows.length} rows, ${open} waiting on us, ${rows.filter(l => l.status === 'won').length} paid`);
} else if (cmd === 'in') {
  const at = when();
  const id = randomUUID().slice(0, 8);
  const subject = need('subject');
  const lead = {
    firm: need('firm'), contact: need('contact'), email: need('email'),
    website: opt('website'), city: opt('city'), practice: opt('practice'),
    request: opt('request') || 'Wrote by email',
    id, status: 'arrived', arrived_at: at.toISOString(), origin: 'email',
    note: `wrote to ${FROM} rather than using the form: "${subject}"`,
    events: [{ at: at.toISOString(), kind: 'arrived', detail: `email received: ${subject}`, by: 'system' }],
  };
  write(`lead:${String(1e15 - at.getTime()).padStart(16, '0')}:${id}`, lead);
  console.log(id);
} else if (cmd === 'said') {
  const { key, lead } = find(need('id'));
  const at = when().toISOString();
  // A closed row that hears from the firm again is open again, and has to look it on the desk.
  const reopened = lead.status === 'closed' ? { ...lead, status: 'arrived' } : lead;
  write(key, stamp(reopened, at, 'note', WROTE + need('what'), 'system'));
  console.log(`recorded on ${lead.id}`);
} else if (cmd === 'sent' || cmd === 'reply') {
  const { key, lead } = find(need('id'));
  const at = when().toISOString();
  let what = opt('what');
  if (cmd === 'reply') {
    const subject = need('subject');
    const text = readFileSync(need('text'), 'utf8').replace(/\r\n/g, '\n').trim();
    const to = opt('to') || lead.email;
    const out = wrangler(['email', 'sending', 'send', '--from', FROM, '--from-name', 'Law Firm Listings',
      '--reply-to', FROM, '--to', to, '--subject', subject, '--text', text]);
    // Nothing is written unless the mail service said it took the message.
    if (!out.includes('Queued for')) { console.error(out); console.error('NOT SENT, nothing recorded'); process.exit(1); }
    console.log(`sent to ${to}`);
    what = `reply sent: ${subject}`;
  }
  if (!what) { console.error('missing --what'); process.exit(2); }
  try {
    write(key, setStatus(stamp(lead, at, 'email', what, 'owner'), opt('status'), at));
    console.log(`recorded on ${lead.id}`);
  } catch (err) {
    console.error(`THE MAIL WENT BUT THE LEDGER WAS NOT WRITTEN. Run: sent --id ${lead.id} --what "${what}"`);
    throw err;
  }
} else if (cmd === 'status') {
  const { key, lead } = find(need('id'));
  const at = new Date().toISOString();
  const to = need('to');
  const reason = opt('reason');
  const moved = setStatus(lead, to, at);
  if (reason) moved.reason = reason;
  write(key, stamp(moved, at, 'status', `${lead.status} to ${to}${reason ? `: ${reason}` : ''}`, 'owner'));
  console.log(`${lead.id} is ${to}`);
} else {
  console.error('usage: firm_mail.mjs list|in|said|reply|sent|status   (see the top of the file)');
  process.exit(2);
}
