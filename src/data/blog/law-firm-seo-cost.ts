/**
 * What law firm SEO costs, read on the date below.
 *
 * Three kinds of fact live here and are kept apart. What an agency or tool prints: each read from
 * its own page in a browser on READ. What sellers say the market charges: surveys of SEO providers,
 * every one of them run by a business that sells SEO or sells to those who do, and each named with
 * its sample. And what rules and guidance say about buying SEO. No independent measure of what law
 * firms actually pay for SEO turned up, and the page says so instead of filling the gap.
 *
 * A price is printed only where the page printed it. "From" prices stay "from". Where a page gives
 * a band we print the band. Nothing is averaged across agencies, because eight self-selected
 * agencies that chose to print a price are not a sample of anything.
 *
 * Left out, and why, is in NOT_USED. To re-check: open `pricing`, compare each figure, and change
 * the row and READ together.
 */
export const READ = '2027-01-02';

export type Group = 'legal' | 'general';

export interface Agency {
  slug: string;
  name: string;
  group: Group;
  tagline: string;
  url: string;
  pricing: string;
  /** For the table: what the printed prices start at and stop at. */
  costShort: string;
  /** The yearly cost of the cheapest printed monthly plan, or null when the entry price is not monthly. */
  startMonthly: number | null;
  terms: string;
  shot: { w: number; h: number; caption: string };
  plans: string[];
  about: string[];
  bestFor: string;
  watch: string;
  sources: { label: string; url: string }[];
}

const SHOT = { w: 1200, h: 675 };
const shot = (what: string) => ({ ...SHOT, caption: `${what}, as it looked on 2 January 2027.` });

export const AGENCIES: Agency[] = [
  // ---- Built for law firms ---------------------------------------------------------------
  {
    slug: 'fwd-lawyer-marketing', name: 'FWD Lawyer Marketing', group: 'legal',
    tagline: 'Three SEO plans, with the number of keyphrases and articles printed.',
    url: 'https://fwd-lawyermarketing.com/', pricing: 'https://fwd-lawyermarketing.com/pricing/',
    costShort: 'From $1,995 to $4,795 a month', startMonthly: 1995,
    terms: 'Term not printed. Each plan includes a 12-month strategy.',
    shot: shot('The FWD Lawyer Marketing pricing page'),
    plans: [
      'Foundation: from $1,995 a month. A 12-month strategy, 50 keyphrases, ongoing link building, Google Business Profile optimization, citation management and call tracking.',
      'Growth: from $3,295 a month. Adds 100 keyphrases, 12 articles a month and a location page strategy.',
      'Accelerated Growth: from $4,795 a month. Adds 150 keyphrases and 20 articles a month.',
      'Paid search management is a separate sliding fee, 25% of ad budget up to $7,499 with a $650 monthly minimum, falling to 12.5% between $20,000 and $39,999.',
    ],
    about: [
      'FWD is one of the few agencies that prints how much work each plan contains. The article counts let you work out what a piece of content costs inside a plan, though the plan covers much more than writing.',
      'All three prices say "starting at", so the number on the page is the floor and not the bill.',
    ],
    bestFor: 'Its own page: Foundation for solo attorneys or smaller firms, Growth for mid-size firms, and Accelerated Growth for competitive practice areas and major metro areas.',
    watch: 'The contract term is not printed. The page gives a floor and not the price for your market, which it sets on a call.',
    sources: [{ label: 'Pricing page', url: 'https://fwd-lawyermarketing.com/pricing/' }],
  },
  {
    slug: 'webkey-digital', name: 'Webkey Digital', group: 'legal',
    tagline: 'Three packages printed as ranges, with a custom quote inside 48 hours.',
    url: 'https://webkeydigital.com/', pricing: 'https://webkeydigital.com/law-firm-seo-pricing/',
    costShort: '$2,500 to $15,000 a month', startMonthly: 2500,
    terms: 'Not printed on the pricing page.',
    shot: shot('The Webkey Digital law firm SEO pricing page'),
    plans: [
      'Starter: $2,500 to $3,800 a month, for solo lawyers and small practices.',
      'Growth, marked most popular: $4,000 to $7,500 a month, for most small and mid-sized firms.',
      'Dominance: $8,000 to $15,000 a month, for larger firms and multiple offices.',
      'The page says an exact price comes from a custom quote within 48 hours of a consultation, based on practice area, competition and how many offices and lawyers you have.',
    ],
    about: [
      'Webkey prints ranges and not floors, which is closer to what a firm pays. Its own market view on the same page is $2,500 to $4,000 for a solo, $4,000 to $8,000 for 3 to 15 attorneys and $8,000 to $15,000 or more for larger firms.',
      'The page also says most firms notice more traffic in 3 to 4 months and that new clients usually begin to appear between month 6 and month 9. That is the agency\'s own claim, and it is not measured against anything.',
    ],
    bestFor: 'Its own page, as listed above by package.',
    watch: 'Each range is wide, and Growth runs from $4,000 to $7,500. No contract term is printed, and the timing claim is the seller\'s.',
    sources: [{ label: 'Pricing page', url: 'https://webkeydigital.com/law-firm-seo-pricing/' }],
  },
  {
    slug: 'grow-law', name: 'Grow Law', group: 'legal',
    tagline: 'SEO and AI search plans from $3,600, on a six-month term.',
    url: 'https://growlaw.co/', pricing: 'https://growlaw.co/pricing',
    costShort: 'From $3,600 to $6,750 a month', startMonthly: 3600,
    terms: '6 months, then month to month.',
    shot: shot('The Grow Law pricing page'),
    plans: [
      'SEO & AI Visibility, first plan: from $3,600 a month. 6,000 or more words of new content and 2 or more authority backlinks a month.',
      'Second plan: from $4,600 a month. 9,000 or more words of content and 3 or more backlinks.',
      'Third plan: from $6,750 a month. 10,500 or more words of content and 4 or more backlinks a month.',
      'The "from" price is for a small site with one office, one practice area and one language. Each extra office is $1,100 a month. Paid search management starts at $1,150 a month plus ad budget.',
    ],
    about: [
      'Grow Law is the clearest about what a plan contains and what makes it dearer: offices, practice areas and languages. The website stays with the firm, its page says.',
      'The content is counted in words and links in units, which lets you compare a plan against another agency that counts articles.',
    ],
    bestFor: 'The page does not say which plan suits which firm.',
    watch: 'The six-month term is the longest here. Its own FAQ still asks "Why does a plan cost more than $1,500 a month?", which suggests the page was written for lower prices, so go by the plan table and not the FAQ.',
    sources: [{ label: 'Pricing page', url: 'https://growlaw.co/pricing' }],
  },
  {
    slug: 'webris', name: 'Webris', group: 'legal',
    tagline: 'The one agency that prints a personal injury premium.',
    url: 'https://webris.org/', pricing: 'https://webris.org/pricing',
    costShort: '$3,000 to $8,000 a month for SEO', startMonthly: 3000,
    terms: 'Month to month, no long-term contract.',
    shot: shot('The Webris pricing page'),
    plans: [
      'SEO plus AI search visibility: $4,000 to $8,000 a month for personal injury and $3,000 to $6,000 a month for other practice areas. No ad spend.',
      'All-in retainer: from $5,000 a month, search, maps, AI search and paid social under one fee. The page says most firms use this.',
      'Google Ads management: $2,500 a month per platform, with a starting ad spend of $10,000 a month for personal injury and $4,000 for other areas. Local Services Ads: $1,000 a month.',
      'Website design is a one-time project from $2,000 a page plus $2,000 for development.',
    ],
    about: [
      'Webris is the only agency here that says out loud that personal injury costs more, and by how much: about $1,000 to $2,000 a month at either end of the range. That is consistent with what sellers say about competition, and it is also the seller\'s view of its own price.',
      'The page separates the fee you pay the agency from the ad spend you pay Google and Meta, which is where many firms misjudge a budget.',
    ],
    bestFor: 'The page does not say which plan suits which firm.',
    watch: 'Ranges are wide, and the starting ad spend on paid plans is a large part of the real cost. Month-to-month terms mean you can leave, but SEO results take months.',
    sources: [{ label: 'Pricing page', url: 'https://webris.org/pricing' }],
  },
  {
    slug: 'juris-digital', name: 'Juris Digital', group: 'legal',
    tagline: 'Prices begin at $5,000 a month, and the page argues they should.',
    url: 'https://jurisdigital.com/', pricing: 'https://jurisdigital.com/guides/law-firm-seo-cost/',
    costShort: 'From $5,000 to $20,000+ a month', startMonthly: 5000,
    terms: 'Not printed on the page. It says the firm should own its assets.',
    shot: shot('The Juris Digital guide to law firm SEO cost'),
    plans: [
      'JurisPage, for solo attorneys and small firms: starts at $5,000 a month, within a band of $5,000 to $10,000.',
      'Juris Digital Core: $7,500 a month and up, for an established competitive metro market.',
      'JurisOS, for large and multi-office firms: starts at $20,000 a month.',
      'The page\'s own summary of the market is $5,000 to $20,000 or more a month for a competitive, accountable legal campaign.',
    ],
    about: [
      'Juris Digital prints its prices inside an article that argues for them. It says retainers under $5,000 a month rarely fund enough work to move the needle in a competitive market. That is an agency with a $5,000 floor telling you that $5,000 is the floor.',
      'Its list of things never to pay for is useful whoever you hire: guaranteed first-place rankings, websites or content you do not own, and vague "ongoing optimization" retainers.',
    ],
    bestFor: 'Its own page: JurisPage for solo attorneys, startup practices and small firms in focused local markets.',
    watch: 'It is the dearest entry point among the agencies that print a price. Six other agencies here print plans under $5,000, so its claim about cheaper packages is one view among several.',
    sources: [{ label: 'Guide to law firm SEO cost', url: 'https://jurisdigital.com/guides/law-firm-seo-cost/' }],
  },
  {
    slug: 'eseospace', name: 'eSEOspace', group: 'legal',
    tagline: 'A one-time audit, then a monthly ladder priced by hours.',
    url: 'https://eseospace.com/', pricing: 'https://eseospace.com/law-firm-website-packages/',
    costShort: '$500 once, or $500 to $4,000 a month', startMonthly: 500,
    terms: 'One-time phases, then monthly. Term not printed.',
    shot: shot('The eSEOspace law firm packages page'),
    plans: [
      'Quick Wins: $500 once, fixing critical problems. The $500 counts toward Phase 1 if you move on within 30 days.',
      'Phase 1, audit and fix: $2,000 once. Phase 2, lead generation content: $2,000 once, or $4,000 with Phase 1, with 3 months of on-site SEO included.',
      'Phase 3, monthly: Starter $500, Essential $750 (up to 5 hours), Growth $1,200 (up to 10 hours), Advanced $2,500 (up to 20 hours), Pro $3,000 (up to 25 hours), Concierge $4,000 (up to 30 hours).',
    ],
    about: [
      'eSEOspace is the only agency here that sells a fixed-price audit and a monthly ladder priced by hours of work. On the top five tiers, our arithmetic puts the hourly cost at $120 to $150 if every hour is used.',
      'That is the cheapest way in on this list, and it buys fewer things: there is no keyphrase or link count, and the Starter tier names no hours.',
    ],
    bestFor: 'The page does not say which tier suits which firm.',
    watch: 'Hours are "up to", so the effective rate is higher if you use fewer. With no printed term or link counts, it is hard to compare with the others.',
    sources: [{ label: 'Packages page', url: 'https://eseospace.com/law-firm-website-packages/' }],
  },
  // ---- General agencies ---------------------------------------------------------------------
  {
    slug: 'digitaleer', name: 'Digitaleer', group: 'general',
    tagline: 'Three fixed prices and no long contract.',
    url: 'https://www.digitaleer.com/', pricing: 'https://www.digitaleer.com/pricing-seo/',
    costShort: '$1,500 to $5,000 a month', startMonthly: 1500,
    terms: 'Month to month, cancel anytime.',
    shot: shot('The Digitaleer SEO pricing page'),
    plans: [
      'Starter: $1,500 a month. Growth, marked most popular: $2,500. Premium: $5,000.',
      'SEO consulting by the hour: $200.',
      'The page says the package price is the number you pay, with no setup fees over $1,000.',
    ],
    about: [
      'Digitaleer is not a legal specialist. It is here as the month-to-month counterexample to the six-month terms elsewhere, and as a price for an agency that does not know your practice area.',
    ],
    bestFor: 'The page does not say which plan suits which firm.',
    watch: 'It does not print what is in each plan in numbers of pages or links, and it has no legal focus, so attorney advertising rules are yours to watch.',
    sources: [{ label: 'Pricing page', url: 'https://www.digitaleer.com/pricing-seo/' }],
  },
  {
    slug: 'seo-co', name: 'SEO.co', group: 'general',
    tagline: 'Typical budgets by tier, from $750 to $75,000 a month.',
    url: 'https://seo.co/', pricing: 'https://seo.co/seo-pricing/',
    costShort: '$750 to $75,000+ a month, by tier', startMonthly: 750,
    terms: 'Typical 6 to 12 month contract.',
    shot: shot('The SEO.co pricing page'),
    plans: [
      'Starter, a local or single-location business: $750 to $2,500 a month.',
      'Growth, a small or regional business: $2,500 to $7,500. Scale, marked most common: $7,500 to $20,000. Enterprise: $20,000 to $75,000 or more.',
      'Hourly: $100 to $300. One-time projects such as audits, migrations and relaunches: $5,000 to $50,000.',
    ],
    about: [
      'These are "typical" budgets and not packages, so read them as a seller\'s view of the market. The page advises a minimum of $500 a month for local SEO and $2,500 to $5,000 for anything national.',
      'It is the only page here to compare a retainer with hiring, saying an in-house SEO costs more than $5,000 a month plus benefits.',
    ],
    bestFor: 'By tier, as listed: local, regional, mid-market and enterprise.',
    watch: 'Not a legal agency, and not a price list. Its top tiers are for national brands, not law firms.',
    sources: [{ label: 'Pricing page', url: 'https://seo.co/seo-pricing/' }],
  },
];

export const GROUPS: { id: Group; title: string; intro: string }[] = [
  { id: 'legal', title: 'Law firm SEO agencies that print a price',
    intro: 'Six agencies that work for lawyers say what they charge. They start between $500 and $5,000 a month, and the dearest end of their ranges is $15,000 to $20,000 or more.' },
  { id: 'general', title: 'General agencies that print a price',
    intro: 'Two agencies that sell SEO to every kind of business also print prices. They show what you pay if the agency does not specialise in lawyers.' },
];

import type { Stat } from './law-firm-marketing-statistics';

/** What the market charges, according to the people who sell it. Every one is a seller's own figure. */
export const SELLERS: Stat[] = [
  { figure: '$3,209 a month', what: 'The average retainer charged by agencies in a poll of 439 SEO providers, with $3,250 for consultancies and $1,348.63 for freelancers. 78.2% charge by the month, 34.8% by the hour and 48.9% by the project. Local SEO averaged $1,557 a month. Hourly averages were $98.90 for agencies, $171.18 for consultancies and $71.59 for freelancers. The page says it checked each provider\'s site, and it does not say when it collected the data. It counts what providers charge, not what buyers paid.',
    who: 'Ahrefs, updated August 2024, 439 SEO providers worldwide', interest: 'sells', url: 'https://ahrefs.com/blog/seo-pricing/' },
  { figure: '$1,000 to $2,500', what: 'The average monthly cost of SEO, and $50 to $100 an hour, from a survey of over 300 SEO professionals with 1 to 10 or more years of experience. Agencies charge about 30% more than freelancers. Recruitment and dates are not described.',
    who: 'Backlinko, updated December 2025', interest: 'sells', url: 'https://backlinko.com/seo-pricing' },
  { figure: '$3,199.19 a month', what: 'The average monthly cost of an SEO project, with an average project of $37,158.66, from Clutch reviews. The same page says most projects cost under $10,000 and that a typical one takes 12 months, so the project average is pulled up by a few large ones. Clutch says its data is backed by 65,550 SEO companies and their reviews, and does not say how many reviews sit behind each average.',
    who: 'Clutch, SEO Agency Pricing Guide, January 2027', interest: 'sells', url: 'https://clutch.co/seo-firms/pricing' },
  { figure: '$500 to $2,000', what: 'The most common range for a project fee, charged by about 66% of 260 agencies. 94% of them serve small or local businesses. The authors say the sample may be too small to be statistically significant.',
    who: 'SE Ranking with Duda, 170 survey answers and 90 catalogue listings', interest: 'sells', url: 'https://seranking.com/blog/seo-pricing/' },
];

/** How long it takes, from the one large study that measures it. */
export const TIME: Stat[] = [
  { figure: '6.11%', what: 'of new pages reached Google\'s top 10 within a year, in a sample of 2 million random URLs created in October 2023 with non-empty English content. A broader sample of 1 million URLs gave 1.74%, against 5.7% in 2017. This measures new pages on any site, not a campaign on an established firm site.',
    who: 'Ahrefs, how long it takes to rank', interest: 'sells', url: 'https://ahrefs.com/blog/how-long-does-it-take-to-rank/' },
];

export const TOOLS: { name: string; url: string; plans: { plan: string; monthly: string; annual?: string; note: string }[] }[] = [
  { name: 'Ahrefs', url: 'https://ahrefs.com/pricing', plans: [
    { plan: 'Lite', monthly: '$129', note: '5 projects, 1 user' },
    { plan: 'Standard', monthly: '$249', note: '20 projects, extra users $60 a month' },
    { plan: 'Advanced', monthly: '$449', note: '50 projects, extra users $80 a month' },
  ] },
  { name: 'Semrush', url: 'https://www.semrush.com/prices/', plans: [
    { plan: 'SEO', monthly: '$139', annual: '$117.33', note: '5 websites' },
    { plan: 'Starter', monthly: '$199', annual: '$165.17', note: '5 websites, AI tracking' },
    { plan: 'Pro+', monthly: '$299', annual: '$248.17', note: '15 websites' },
    { plan: 'Advanced', monthly: '$549', annual: '$455.67', note: '40 websites' },
  ] },
  { name: 'BrightLocal', url: 'https://www.brightlocal.com/pricing/', plans: [
    { plan: 'Track', monthly: '$41', annual: '$31', note: 'One location; rank tracking' },
    { plan: 'Manage', monthly: '$54', annual: '$40', note: 'One location' },
    { plan: 'Grow', monthly: '$65', annual: '$49', note: 'One location' },
  ] },
  { name: 'Clearscope', url: 'https://www.clearscope.io/pricing', plans: [
    { plan: 'Essentials', monthly: '$129', note: '50 pages, 50 tracked queries' },
    { plan: 'Business', monthly: '$399', note: '300 pages, 300 tracked queries' },
  ] },
];

/** What guidance and rules say about buying SEO, each read on the page named. */
export const GUIDANCE: { claim: string; who: string; date: string; url: string; note?: string }[] = [
  { claim: 'No one can guarantee a number 1 ranking. Beware of SEOs that claim to guarantee rankings, allege a "special relationship" with Google or advertise a "priority submit". If one guarantees first place, find someone else.',
    who: 'Google Search Central, "Do you need an SEO?"', date: 'Read 2 January 2027', url: 'https://developers.google.com/search/docs/fundamentals/do-i-need-seo' },
  { claim: 'A business that feels it was deceived by an SEO can complain to the Federal Trade Commission, which handles complaints about deceptive or unfair business practices.',
    who: 'Google Search Central, the same page', date: 'Read 2 January 2027', url: 'https://developers.google.com/search/docs/fundamentals/do-i-need-seo', note: 'We found no FTC business guidance page about SEO itself.' },
  { claim: 'A lawyer may not make a false or misleading communication, and a communication that contains an express guarantee or warranty of the result of a particular representation is false or misleading.',
    who: 'California Rule of Professional Conduct 7.1 and comment [2]', date: 'Read 2 January 2027', url: 'https://www.calbar.ca.gov/es/node/5120', note: 'California\'s version, not the ABA Model Rule, whose page refused our requests. Your own state\'s rule is the one that binds you, and it also applies to what a vendor writes for you.' },
  { claim: 'An agency selling "guaranteed first place rankings", a website or content you do not own, or a vague "ongoing optimization" retainer is on a list of things a law firm should never pay for.',
    who: 'Juris Digital, guide to law firm SEO cost', date: 'Read 2 January 2027', url: 'https://jurisdigital.com/guides/law-firm-seo-cost/', note: 'An agency\'s own advice, and a fair checklist.' },
];

export const NOT_USED: { claim: string; why: string }[] = [
  { claim: 'What law firms actually pay for SEO, from anyone who is not selling it.',
    why: 'We looked for a buyer-side survey from Clio, Lawyerist, the ABA, the Legal Marketing Association and Thomson Reuters and found only total marketing budgets, which are on our other articles, and vendor price pages. That absence is itself the finding.' },
  { claim: 'FirmGrowth.',
    why: 'It printed the most detailed price list of any site we read, but it sits on a free hosting subdomain with no named team or address, and we could not confirm it is a real business.' },
  { claim: 'WebFX.',
    why: 'Its pricing page once printed fixed packages. It now sends you to a general guide with ranges, so we could not verify the packages.' },
  { claim: 'Postali, Lexicon Legal Content, Rankings.io, Scorpion, FindLaw, On The Map and LAW.co.',
    why: 'They print no price for their own SEO on the pages we opened. Some give cost drivers or general industry ranges, which are not their prices. Two Hennessey Digital pricing pages returned errors and a search found no printed price.' },
  { claim: 'A $3,000 to $10,000 a month average for law firm SEO.',
    why: 'It appears on a legal software vendor\'s blog with no source we could identify.' },
  { claim: 'Moz, Screaming Frog, Surfer and Whitespark prices.',
    why: 'Moz and Screaming Frog blocked our requests, and we could not confirm which Surfer plan each printed price belongs to. We left out Whitespark because its tiers were not clear.' },
  { claim: 'Capterra-style ratings of agencies, and Upwork, Fiverr and GoodFirms rate pages.',
    why: 'Refused our requests, and we do not get round that.' },
  { claim: 'Ahrefs\' per-project averages.',
    why: 'The page prints them under a heading about projects but labels them "per month" in the text, so we cannot tell which is meant. We used the retainer and hourly averages only.' },
  { claim: 'Cost per lead from organic search, and any measured return on SEO spend for lawyers.',
    why: 'We found no named source that measures it. The figures in agency articles are models. Our statistics article has the paid search benchmarks.' },
  { claim: 'The ABA Model Rule 7.1 text, ABA Formal Opinion 501 and New York Opinion 1267.',
    why: 'The ABA\'s site refused our requests and the others could not be read. We used California\'s Rule 7.1.' },
];

export const STEPS: { title: string; body: string }[] = [
  { title: 'Decide what you are buying before you compare prices',
    body: 'A retainer, a one-off fix, hours of consulting and a software licence are different things. Two quotes for "SEO" that differ by $2,000 a month may not contain the same work.' },
  { title: 'Ask for the units',
    body: 'Of the eight, Grow Law counts words and links, FWD counts keyphrases and articles, and eSEOspace counts hours. Ask every agency for pages, articles, links and hours a month, in writing.' },
  { title: 'Ask who owns the work',
    body: 'The site, the content, the analytics account and the Google Business Profile should be yours. Juris Digital and Grow Law both say the firm keeps its assets. Ask every agency the same and get it in the contract.' },
  { title: 'Read the term and the exit',
    body: 'Printed terms range from month to month to six months. A six-month term on a "from" price can mean you pay for half a year before you see whether it is working.' },
  { title: 'Refuse a guarantee',
    body: 'Google says no one can guarantee a first-place ranking, and California\'s Rule 7.1 treats a promised result as misleading. An agency that promises a rank or a number of cases is giving you a reason to doubt the rest.' },
  { title: 'Look at what is measured',
    body: 'Ask to see signed cases from organic search, not only traffic and rankings. Juris Digital says its work includes CRM or Clio revenue attribution. Ask any agency how it would know a signed case came from search.' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'How much does law firm SEO cost per month?',
    a: 'The six law firm agencies that print prices start between $500 and $5,000 a month, and their ranges run to $15,000 or $20,000 or more for large or competitive firms. FWD Lawyer Marketing starts at $1,995, Webkey Digital at $2,500, Grow Law at $3,600 and Juris Digital at $5,000. Personal injury costs more: Webris prints $4,000 to $8,000 against $3,000 to $6,000 for other areas.' },
  { q: 'Is there an average price for law firm SEO?',
    a: 'Not a reliable one. Sellers\' surveys put the average retainer between $1,000 and $3,250 a month, but every one is a poll of people who sell SEO, not legal SEO in particular, and the surveys disagree with each other. We found no independent measure of what law firms pay.' },
  { q: 'How long does SEO take to work for a law firm?',
    a: 'Nobody can say for your firm. Ahrefs found that 6.11% of new pages reached Google\'s top 10 within a year in one sample, and 1.74% in a broader one. An agency, Webkey Digital, says traffic usually rises in months 3 to 4 and clients appear between months 6 and 9. That is the seller\'s claim.' },
  { q: 'Is a cheaper SEO package worth it?',
    a: 'Cheaper packages exist: eSEOspace starts at $500 a month and Digitaleer at $1,500. Juris Digital argues that a retainer under $5,000 cannot fund enough work in a competitive market. Both are sellers\' views. What you can check is what the plan contains, in pages, links and hours.' },
  { q: 'Can a law firm hire an SEO who guarantees rankings?',
    a: 'You can, but you should not. Google says no one can guarantee a number one ranking and to find someone else if an SEO does. California\'s Rule 7.1 says a communication containing an express guarantee of the result is false or misleading. Check your own state\'s rule, because a vendor\'s text on your site is your communication.' },
  { q: 'Is it cheaper to hire an SEO in-house?',
    a: 'The Bureau of Labor Statistics puts the median pay for market research analysts, the group that includes search marketing strategists, at $78,760 a year in May 2025, or about $6,563 a month before benefits and software. That is more than most printed agency entry prices and less than the top ones, and you would still need content and links.' },
];
