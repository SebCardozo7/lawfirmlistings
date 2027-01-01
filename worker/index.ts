/**
 * The only server this site has.
 *
 * Everything else here is static: Astro builds `dist` and Cloudflare serves it. That is the right
 * shape for a directory whose pages are computed from committed data, and it left one thing
 * impossible, which was receiving anything. The list-your-firm form opened the visitor's mail
 * program with a pre-written message, and a mailto asks somebody to have a mail client, to
 * recognise what just happened, and to press send in a second application. Firms did not.
 *
 * So there is a Worker now, and it does exactly one thing besides handing back files: it accepts
 * a form submission and posts it to the inbox. No third party is involved. Cloudflare's own
 * `send_email` binding delivers to a destination address verified in the account, which means no
 * API key to leak, no vendor to sign up with, and no bill.
 *
 * The address is deliberately not in this file. It arrives as the SUBMISSIONS_TO secret, because
 * this repository is public and a working address in a public repo is a gift to a scraper.
 */
import { EmailMessage } from 'cloudflare:email';
import { mime, json, present } from './mail';
import { handlePanel } from './panel';
import {
  ackBody, answeredUrl, cancelReminderAnd, drainFollowUps, drainReminders, queueFollowUp,
  queueReminder, sendTo,
} from './outbound';
import { isFreeRequest } from '../src/data/listing';
import type { Enquiry } from './outbound';
import { advanceLead, newLeadId, recordLead, seenJustNow } from './ledger';
import { handleLeads } from './leadspage';
import { handleUnsubscribe } from './unsubscribe';
import { drainBatch, leadsToken, proposeBatch } from './batch';

interface Env {
  ASSETS: Fetcher;
  EMAIL: { send(message: EmailMessage): Promise<void> };
  /** Where submissions go. A Worker secret, never a file in this repository. */
  SUBMISSIONS_TO?: string;
  /** The address the message is sent from. Must be on a domain this account holds. */
  SUBMISSIONS_FROM?: string;
  /** Firm panel: accounts and pending change-sets. One namespace, two key prefixes. */
  PANEL?: KVNamespace;
  /** Firm panel: signs the session cookie and the one-click approval link. */
  PANEL_SECRET?: string;
  /** Delayed follow-up emails, keyed by the minute they are due. */
  FOLLOWUPS?: KVNamespace;
  /** Where a firm's reply should land, if not the sending address. */
  REPLY_TO?: string;
  LISTING_PRICE_USD?: string;
  PAYPAL_LINK?: string;
  FOLLOWUP_HOURS?: string;
  /**
   * The physical address CAN-SPAM requires in every commercial email, as a secret rather than
   * a var for the same reason SUBMISSIONS_TO is one. Without it worker/verifyletter.ts returns
   * an error instead of a letter and no prospecting mail can be built at all.
   */
  POSTAL_ADDRESS?: string;
}

/** What the form may send, and the longest each field may be. Anything else is dropped. */
const FIELDS: Record<string, number> = {
  firm: 120, website: 200, city: 80, practice: 80,
  contact: 120, role: 80, email: 160, phone: 40,
  request: 80, attorneys: 200, notes: 4000, understood: 20,
};

const LABELS: Record<string, string> = {
  firm: 'Firm', website: 'Website', city: 'City and state', practice: 'Primary practice area',
  contact: 'Contact', role: 'Role', email: 'Email', phone: 'Phone',
  request: 'What they are asking for', attorneys: 'Page naming their attorneys',
  notes: 'Anything else', understood: 'Confirmed the score is not for sale',
};



async function submit(request: Request, env: Env): Promise<Response> {
  // Say which half is missing rather than "not connected". The first version said only that,
  // and the two halves fail for different reasons and are fixed in different places: the
  // destination is a secret plus a verified address in Email Routing, the sender is a line in
  // wrangler.jsonc. Naming them reveals no value and no address, only whether a setting exists,
  // and it is the difference between a diagnosis and a guess.
  if (!env.SUBMISSIONS_TO) {
    return json(503, {
      error: 'No destination is configured. SUBMISSIONS_TO is missing from this Worker, '
        + 'or the deploy has not picked it up yet.',
    });
  }
  if (!env.SUBMISSIONS_FROM) {
    return json(503, {
      error: 'No sender is configured. SUBMISSIONS_FROM is missing from this Worker.',
    });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json(400, { error: 'That submission could not be read.' });
  }

  // A field no human can see and a bot fills in anyway. Silent success: telling a bot it failed
  // is telling it how to succeed.
  if (String(form.get('company') ?? '').trim()) return json(200, { ok: true });

  const values: Record<string, string> = {};
  for (const [name, limit] of Object.entries(FIELDS)) {
    const raw = String(form.get(name) ?? '').trim();
    if (raw) values[name] = raw.slice(0, limit);
  }

  const missing = ['firm', 'contact', 'email'].filter(k => !values[k]);
  if (missing.length) {
    return json(400, { error: `Missing: ${missing.join(', ')}.` });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) {
    return json(400, { error: 'That email address does not look right.' });
  }

  // The same form sent again inside ten minutes is a second press of the button, not a second
  // enquiry. It is answered as a success and goes no further. A failure of the check must not
  // cost us the enquiry, so it is logged and the submission carries on.
  try {
    if (await seenJustNow(env, values.email, values.firm, values.request)) {
      return json(200, { ok: true });
    }
  } catch (err) {
    console.error('duplicate check failed', err);
  }

  const enquiry: Enquiry = {
    firm: values.firm, contact: values.contact, email: values.email,
    website: values.website, city: values.city, practice: values.practice,
    // The form's first question, which was collected, emailed to us and then dropped here. The
    // follow-up is a quote with a payment link in it, and it was queued for everybody: a firm
    // writing in to say we had named one of its page titles as an attorney got a price six
    // hours later. Twenty-one firms had that to tell us.
    request: values.request,
    // Minted here and carried onto both queued records, so the cron that sends each message
    // hours from now can find the ledger row this enquiry opens below.
    leadId: newLeadId(),
  };

  // The ledger, written before anything is queued or sent. Wrapped like the reminder below and
  // for the same reason: a lead that reached us without a row is worth more than one that never
  // arrived because the ledger was down. Until this existed an enquiry left no durable trace at
  // all, so nobody could say how many there had been.
  try {
    await recordLead(env, enquiry, enquiry.leadId!, new URL(request.url).origin);
  } catch (err) {
    console.error('ledger write failed', err);
  }

  // Queued before the first email goes, so that email can carry the link that cancels it. It is
  // the only piece of this that runs before the notification, and it cannot be allowed to stop
  // one: an enquiry that reached us without a reminder is worth more than one that never
  // arrived at all.
  const origin = new URL(request.url).origin;
  try {
    const r = await queueReminder(env, enquiry, origin);
    if (r) {
      enquiry.reminderKey = r.key;
      enquiry.reminderToken = r.token;
    } else {
      console.warn('reminder not queued: no FOLLOWUPS namespace bound');
    }
  } catch (err) {
    console.error('reminder queue failed', err);
  }
  const cancel = answeredUrl(enquiry, origin);

  const body = [
    `${values.firm} has asked to be listed.`,
    '',
    ...Object.keys(FIELDS)
      .filter(k => values[k])
      .map(k => `${LABELS[k]}: ${values[k]}`),
    '',
    `Sent from ${origin}/list-your-firm/`,
    `Received ${new Date().toISOString()}`,
    request.headers.get('cf-connecting-ip') ? `From IP ${request.headers.get('cf-connecting-ip')}` : null,
    cancel ? '' : null,
    cancel ? 'They were promised a person within 12 working hours. If nobody has written by' : null,
    cancel ? 'then you will be reminded once. Say you have answered them and you will not be:' : null,
    cancel || null,
  ].filter(present).join('\n');

  try {
    await env.EMAIL.send(new EmailMessage(
      env.SUBMISSIONS_FROM,
      env.SUBMISSIONS_TO,
      mime(env.SUBMISSIONS_FROM, env.SUBMISSIONS_TO,
           `List your firm: ${values.firm}`, body),
    ));
  } catch (err) {
    console.error('send failed', err);
    return json(502, { error: 'We could not deliver that. Please email us directly.' });
  }

  // Everything from here is for the firm rather than for us, and none of it may turn a
  // successful submission into a failed one. A form that worked has worked, whatever happens to
  // the autoresponder, so each piece catches its own error and the response is still 200.
  // Each of these says what it did, because an automation nobody can watch is one nobody
  // trusts. The firm's name goes in the line and its email address does not: the log answers
  // "did the second email get scheduled, and for when", which needs neither.
  try {
    const ack = ackBody(enquiry);
    await sendTo(env, values.email, ack.subject, ack.text);
    console.log(`ack sent to ${values.firm}`);
  } catch (err) {
    // Sending to an address we have not onboarded a domain for fails here, which is exactly the
    // state of this Worker until lawfirmlistings.com is onboarded as a sending domain.
    console.error('ack failed', err);
  }
  try {
    if (isFreeRequest(values.request)) {
      // A correction and an appeal are the two things this directory does not charge for, so
      // the one automated message that names a price is not sent for them. A person answers
      // these, and the acknowledgement above has already said so.
      console.log(`follow-up skipped for ${values.firm}: ${values.request}`);
    } else {
      const key = await queueFollowUp(env, enquiry);
      if (key) console.log(`follow-up for ${values.firm} due ${key.split(':').slice(1, -1).join(':')}`);
      else console.warn('follow-up not queued: no FOLLOWUPS namespace bound');
    }
  } catch (err) {
    console.error('follow-up queue failed', err);
  }

  return json(200, { ok: true });
}

/**
 * One site, one hostname.
 *
 * Both lawfirmlistings.com and www.lawfirmlistings.com were routed here and both answered 200
 * with the whole site, so every page existed at two addresses. Cloudflare counted 17.01k requests
 * on the apex and 6.51k on the www over thirty days, which is a quarter of the crawling spent on
 * copies.
 *
 * Every page already declares the apex as its canonical, so a crawler reaching the www copy is
 * handed a page telling it to go somewhere else. Search Console files that as "alternate page
 * with proper canonical tag", which is not indexed, and a property verified on the www prefix
 * reports the whole site as one page.
 *
 * A canonical tag is a hint. A 301 is not.
 */
const CANONICAL_HOST = 'lawfirmlistings.com';

function canonicalRedirect(url: URL, method: string): Response | null {
  if (url.hostname !== `www.${CANONICAL_HOST}`) return null;
  const to = new URL(url.toString());
  to.hostname = CANONICAL_HOST;
  // 301 for a read, because a crawler only drops the old address from its index for a permanent
  // one. 308 for anything else, because a 301 is where a form submission goes to die: the fetch
  // standard tells the browser to change POST to GET and throw the body away on a 301, so the
  // listing form on the www copy of the page reached /api/list-your-firm as a GET and was told
  // 405, which the visitor reads as "that did not send". A firm wrote to us by email to say the
  // form was broken, and it was, for everybody who arrived on the www address. 308 is the same
  // permanent redirect with the method and the body kept.
  const permanent = method === 'GET' || method === 'HEAD' ? 301 : 308;
  return new Response(null, { status: permanent, headers: { Location: to.toString() } });
}

/**
 * Pages that were published and then retired, and where a reader should land instead.
 *
 * /guides/best-personal-injury-law-firms-nyc/ ranked the 38 certified personal injury firms in
 * New York. /cities/new-york-ny/personal-injury/ ranks all 77 we have measured, which is a
 * superset of the same firms in the same order, so the two competed for one query and Search
 * Console had the guide winning it: 71 impressions against 45 over 28 days. The guide is the
 * version that leaves 39 firms out, among them one we work for.
 *
 * A 404 would throw away what the address has earned, so it is a permanent redirect to the
 * ranking that includes everybody.
 *
 * The whole of /guides/ is retired here too, on 1 January 2027. In the last quarter of 2026 the
 * thirty-odd guides drew no clicks from Search Console; the one that drew impressions, the
 * measured list of law firm websites, moved to the blog. Every other address goes to the blog
 * index, except the two that explain the scoring, which go to the methodology page.
 */
const RETIRED: Record<string, string> = {
  '/guides/best-personal-injury-law-firms-nyc': '/cities/new-york-ny/personal-injury/',
  '/guides': '/blog/',
  '/guides/are-google-reviews-reliable': '/blog/',
  '/guides/att-data-breach-settlement': '/blog/',
  '/guides/attorney-advertising-disclaimers': '/blog/',
  '/guides/average-lawyer-hourly-rate': '/blog/',
  '/guides/average-settlement-for-back-and-neck-injury': '/blog/',
  '/guides/best-law-firm-websites': '/blog/best-law-firm-websites/',
  '/guides/california-statute-of-limitations': '/blog/',
  '/guides/core-web-vitals-new-york-injury-firms': '/blog/',
  '/guides/do-lawyers-have-malpractice-insurance': '/blog/',
  '/guides/do-lawyers-offer-free-consultations': '/blog/',
  '/guides/does-a-medical-malpractice-page-mean-anything': '/blog/',
  '/guides/does-law-firm-size-matter': '/methodology/',
  '/guides/florida-statute-of-limitations': '/blog/',
  '/guides/google-reviews-new-york-injury-firms': '/blog/',
  '/guides/green-card-lottery': '/blog/',
  '/guides/green-card-renewal': '/blog/',
  '/guides/how-law-firm-ratings-are-calculated': '/methodology/',
  '/guides/how-many-lawyers-in-new-york': '/blog/',
  '/guides/how-much-does-a-divorce-cost-in-new-york': '/blog/',
  '/guides/how-to-choose-a-criminal-defense-lawyer': '/blog/',
  '/guides/indiana-statute-of-limitations': '/blog/',
  '/guides/law-firm-hierarchy': '/blog/',
  '/guides/law-firm-statistics-new-york': '/blog/',
  '/guides/maryland-statute-of-limitations': '/blog/',
  '/guides/massachusetts-statute-of-limitations': '/blog/',
  '/guides/new-york-statute-of-limitations': '/blog/',
  '/guides/oregon-statute-of-limitations': '/blog/',
  '/guides/statute-of-limitations-by-state': '/blog/',
  '/guides/texas-statute-of-limitations': '/blog/',
  '/guides/types-of-personal-injury-case-firms-advertise': '/blog/',
  '/guides/what-injury-firms-publish-about-fees-by-state': '/blog/',
  '/guides/what-law-firm-websites-publish': '/blog/',
  '/guides/what-law-firms-publish-in-spanish': '/blog/',
  '/guides/what-new-york-injury-firms-publish-about-fees': '/blog/',
  '/guides/what-search-traffic-says-about-a-law-firm': '/blog/',
  '/guides/what-you-can-check-about-a-lawyer-by-state': '/blog/',
};

/**
 * "I have answered them", which cancels the reminder queued when the enquiry arrived.
 *
 * The GET shows a button and changes nothing. That is not politeness about HTTP verbs: this
 * address arrives by email, and a link in an email is followed by things that are not the
 * recipient. Outlook's Safe Links fetches every URL in a message to scan it, antivirus gateways
 * do the same, and a GET that deleted the reminder would be cancelled by the scanner before the
 * person ever saw it. The one thing this feature exists to prevent is a reminder that silently
 * does not arrive.
 *
 * The POST does the work, and says which of the three things happened rather than pretending
 * they are the same: cancelled, already gone, or the token does not match.
 */
async function answered(request: Request, env: Env, url: URL): Promise<Response> {
  const key = url.searchParams.get('k') ?? '';
  const token = url.searchParams.get('t') ?? '';
  const page = (title: string, note: string, form: boolean) => new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<meta name="robots" content="noindex">`
    + `<title>${title}</title>`
    + '<style>body{font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;'
    + 'background:#EFEFEA;color:#0A0A0C;margin:0;display:grid;place-items:center;'
    + 'min-height:100vh;padding:24px}main{background:#fff;border:1px solid #E7E7E2;'
    + 'border-radius:14px;padding:28px;max-width:46ch}h1{font-size:1.25rem;margin:0 0 10px}'
    + 'p{margin:0 0 18px;color:#3B3C43}button{font:inherit;font-weight:600;background:#0A0A0C;'
    + 'color:#fff;border:0;border-radius:999px;padding:10px 20px;cursor:pointer}</style>'
    + `<main><h1>${title}</h1><p>${note}</p>`
    + (form ? '<form method="POST"><button type="submit">Yes, I answered them</button></form>' : '')
    + '</main>',
    { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } },
  );

  if (request.method === 'GET') {
    if (!key || !token) return page('Nothing to cancel', 'That link is missing part of itself.', false);
    return page('Mark this enquiry as answered?',
                'The reminder will not be sent. Nothing else changes.', true);
  }
  if (request.method !== 'POST') return json(405, { error: 'GET or POST only.' });

  const { result, leadId } = await cancelReminderAnd(env, key, token);
  if (result === 'cancelled') {
    // The same click closes the ledger row. This link is only in the owner's own notice, and
    // he clicks it when a firm has paid or he has dealt with it, so it is the one signal the
    // system gets about an outcome. Swallowed on failure: the reminder is already cancelled
    // and refusing to say so because a bookkeeping write failed helps nobody.
    if (leadId) await advanceLead(env, leadId, 'closed', 'paid or handled, from the owner link')
      .catch(() => {});
    return page('Noted', 'The reminder has been cancelled and the lead is closed.', false);
  }
  if (result === 'gone') {
    return page('Already done',
                'There is no reminder under that link: it was cancelled earlier, or it has '
                + 'already been sent.', false);
  }
  return page('That link did not check out',
              'The reminder is still queued. Use the link from the email as it was sent.', false);
}

function retiredRedirect(url: URL): Response | null {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const to = RETIRED[path];
  if (!to) return null;
  return Response.redirect(new URL(to, url.origin).toString(), 301);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const redirect = canonicalRedirect(url, request.method);
    if (redirect) return redirect;
    const retired = retiredRedirect(url);
    if (retired) return retired;
    // The firm panel, which is the only part of this site that is not a file.
    if (url.pathname === '/claim' || url.pathname.startsWith('/claim/')) {
      return handlePanel(request, env);
    }
    if (url.pathname === '/api/list-your-firm') {
      if (request.method !== 'POST') {
        return json(405, { error: 'POST only.' });
      }
      return submit(request, env);
    }
    // The owner's own view of the ledger, behind a signed token rather than behind the firm
    // panel: /claim/ accounts belong to law firms, and no firm should be one URL away from a
    // list of other firms' enquiries. See worker/leadspage.ts.
    if (url.pathname === '/api/leads' || url.pathname.startsWith('/api/leads/')) {
      return handleLeads(request, env, url);
    }
    // The firms index is a build artefact for the lead desk, not a page. It is one file
    // carrying every published firm's score and weakest pillar, and while each of those
    // numbers is already on a public profile, handing over the whole directory in a single
    // download is a different thing from publishing 1,388 pages that each hand over one.
    // Nothing outside may ask for it, and the desk does not go through this router to read
    // it: env.ASSETS.fetch reaches the asset store directly, so worker/dossier.ts still gets
    // the file while the open web gets a 404.
    if (url.pathname === '/api/firms-index.json' || url.pathname === '/api/firm-pages.json') {
      return new Response('Not found', {
        status: 404,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' },
      });
    }
    // The opt-out from every outbound letter. Not behind anything, cached by nobody, and the
    // first route a reader of those letters is entitled to reach. See worker/unsubscribe.ts.
    if (url.pathname === '/api/unsubscribe') {
      return handleUnsubscribe(request, env, url);
    }
    if (url.pathname === '/api/answered') {
      return answered(request, env, url);
    }
    // Everything else is a file. The assets binding keeps the 404 page and the trailing-slash
    // handling the site was already configured for.
    return env.ASSETS.fetch(request);
  },

  /**
   * The cron trigger, which exists because a Worker cannot wait six hours.
   *
   * Follow-ups are stored under a key that sorts by the minute they are due, so "everything due"
   * is every key at or before now and no record has to be read to know whether it is time. A send
   * that throws leaves its key in place and the next run retries it, because a lost follow-up is
   * a lost lead.
   */
  async scheduled(_event: ScheduledController, env: Env, _ctx: ExecutionContext): Promise<void> {
    const { sent, failed } = await drainFollowUps(env);
    if (sent || failed) console.log(`follow-ups sent ${sent}, failed ${failed}`);
    // Separately, because the two have nothing to do with each other beyond sharing a store and
    // a clock: one is a quote to a firm and one is a note to us saying the firm is still waiting.
    const r = await drainReminders(env);
    if (r.sent || r.failed) console.log(`reminders sent ${r.sent}, failed ${r.failed}`);

    // The prospecting batch, which is the only thing on this clock that writes to a firm that
    // never wrote to us. It proposes in the afternoon, emails the list, and sends the next day
    // only what a person ticked: see worker/batch.ts. Wrapped, because a prospecting run that
    // throws must not stop the follow-ups and reminders above from draining tomorrow.
    try {
      const b = await proposeBatch(env, await leadsToken(env));
      if (b.built) console.log(`batch proposed: ${b.built} letters`);
      if (b.notified) console.log('batch notice sent');
      const d = await drainBatch(env);
      if (d.sent || d.failed || d.skipped) {
        console.log(`batch sent ${d.sent}, failed ${d.failed}, skipped ${d.skipped}`);
      }
    } catch (err) {
      console.error('batch run failed', err);
    }
  },
};
