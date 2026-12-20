/**
 * Link building for lawyers: what the link from each directory is worth.
 *
 * The link verdicts are not kept here. They are the `link` and `linkNote` of each row in
 * legal-directories.ts, read on live profiles, and this file only adds what that article had no
 * reason to carry: how strong each directory's own site is, and what it takes to get the link.
 * One reading, two articles, so a corrected row corrects both.
 *
 * `AUTHORITY` is Ahrefs' Domain Rating and count of referring domains for each directory's
 * domain, read through Ahrefs on AUTHORITY_READ. It is Ahrefs' estimate and not a figure Google
 * publishes or uses, and the page says so wherever the number appears.
 *
 * What Google says about link attributes and paid links is paraphrased from three of its own
 * pages, listed in GOOGLE, opened on AUTHORITY_READ.
 */
import { DIRECTORIES, CHECKED, type Link } from './legal-directories';

export const LINKS_READ = CHECKED;
export const AUTHORITY_READ = '2026-12-19';

/** Keyed by the directory's slug. Google Business Profile has no page of its own to rate. */
export const AUTHORITY: Record<string, { dr: number; refdomains: number }> = {
  'justia': { dr: 91, refdomains: 138804 },
  'avvo': { dr: 90, refdomains: 36521 },
  'yelp': { dr: 94, refdomains: 638347 },
  'lawyer-legion': { dr: 58, refdomains: 3023 },
  'law-firm-listings': { dr: 10, refdomains: 1040 },
  'findlaw': { dr: 90, refdomains: 96973 },
  'martindale-hubbell': { dr: 85, refdomains: 20911 },
  'lawyers-com': { dr: 82, refdomains: 17873 },
  'nolo': { dr: 87, refdomains: 47532 },
  'lawinfo': { dr: 74, refdomains: 8924 },
  'super-lawyers': { dr: 88, refdomains: 26904 },
  'best-lawyers': { dr: 82, refdomains: 14985 },
  'chambers-usa': { dr: 84, refdomains: 21836 },
  'expertise-com': { dr: 87, refdomains: 16644 },
  'lawyer-com': { dr: 71, refdomains: 5886 },
  'legalmatch': { dr: 74, refdomains: 11373 },
  'upcounsel': { dr: 78, refdomains: 12514 },
  'thumbtack': { dr: 90, refdomains: 41658 },
  'better-business-bureau': { dr: 93, refdomains: 364169 },
};

/** What it takes to get the link, in a few words, and what to do about it. */
export const GET: Record<string, { how: string; advice: string }> = {
  'justia': {
    how: 'Free. Claim your profile',
    advice: 'Claim the profile and fill in the website field. That plain "Website" line is the followed link. The larger "Visit Website" button that paid placements add is marked sponsored, so paying buys visibility on Justia and not a second link that counts.',
  },
  'best-lawyers': {
    how: 'Free, if peers select you',
    advice: 'You cannot apply for it. Lawyers are nominated and then voted on by other lawyers. If you are already recognised, check that your profile carries your current website address, because the link is there whether or not you buy the badge.',
  },
  'chambers-usa': {
    how: 'Free, if you are ranked',
    advice: 'A ranking comes out of Chambers\' own research, fed by a submission and client referees. It suits firms that compete for corporate work. We read one profile, of a large ranked firm, so treat this as one reading and check your own.',
  },
  'expertise-com': {
    how: 'Free, if you are selected',
    advice: 'Expertise.com chooses the firms on its city lists. Search for your city and practice. If you are on a list, the link is already there. If you are not, a firm may ask to be reviewed. There is also a paid featured placement, with no price we could find.',
  },
  'lawyer-com': {
    how: 'Paid membership',
    advice: 'The three profiles we read were premium members and all three links were followed. We found no free profile to compare, so we cannot say whether a free listing gets the same link. Membership was reported at $119 to $999 a month in 2020.',
  },
  'legalmatch': {
    how: 'Paid membership, from $455 a month',
    advice: 'Every profile belongs to a paying member, and both links we read were followed. This is a case-matching service sold on a multi-year term. The link is a side effect of a large commitment and no reason to make it.',
  },
  'findlaw': {
    how: 'Paid profile, reported $158 a month',
    advice: 'FindLaw marks the link sponsored on advertiser profiles, which is what Google asks of a paid link. Firms listed without advertising were nofollow. Either way the profile is bought for the visitors FindLaw sends, not for the link.',
  },
  'avvo': {
    how: 'Free. Claim your profile',
    advice: 'Claim it anyway. The profile exists whether you claim it or not, it ranks for your name, and people read the reviews on it. The link sends visitors and is marked nofollow.',
  },
  'super-lawyers': {
    how: 'Free, if selected',
    advice: 'Nofollow on both profiles we read, one of them an advertiser. The value is the selection itself, which clients recognise. The link does not change if you pay.',
  },
  'better-business-bureau': {
    how: 'Accreditation dues, by local chapter',
    advice: 'Nofollow on the three accredited profiles we read. Pay for accreditation if your clients look for the seal. Do not pay for it as a link.',
  },
  'law-firm-listings': {
    how: 'Free profile, or $500 a year',
    advice: 'This is our own directory, so weigh what follows. The link on a free profile is nofollow. On a profile the firm runs, with the annual listing, it is followed. We give it to firms that have claimed their page and keep it current, because those are the firms we are glad to send a reader to. It is also paid, which is the kind of link Google asks to be marked, so buy the listing for the page and the readers. We are also the weakest site on this page by Domain Rating.',
  },
  'google-business-profile': {
    how: 'Free',
    advice: 'The website button sits inside Google Maps and Search, so there is no page with a link to count. It is still the first thing to set up: it is where local clients find the firm.',
  },
  'yelp': {
    how: 'Free. Claim your page',
    advice: 'The website link runs through a Yelp redirect that Yelp tells search engines not to crawl. Claim the page for the reviews and the visitors.',
  },
  'lawyer-legion': {
    how: 'Free, or $79 to $399 a year',
    advice: 'No website link on the free profiles we read. The paid profile had one, marked nofollow.',
  },
  'nolo': {
    how: 'Leads, by quote',
    advice: 'Listing cards carry a contact button only. The visitor stays on Nolo and reaches you through its form.',
  },
  'upcounsel': {
    how: 'A fee on each bill',
    advice: 'Profiles carry no link to the lawyer\'s own site. Clients write through the platform.',
  },
  'thumbtack': {
    how: 'Pay per lead',
    advice: 'Profiles carry no link to the lawyer\'s own site.',
  },
  'martindale-hubbell': {
    how: 'By quote',
    advice: 'The site puts a human check in front of every page, which we do not get around. If you have a profile, open it yourself and use the two-minute check below.',
  },
  'lawyers-com': {
    how: 'By quote',
    advice: 'Same owner and same human check as Martindale-Hubbell. Read your own profile before you believe anyone, including a sales rep, about the link.',
  },
  'lawinfo': {
    how: 'By quote',
    advice: 'Also behind a human check. Not read.',
  },
};

/** The order the table and the sections run in: the links that count first. */
export const ORDER: Link[] = ['Followed', 'Sponsored', 'Nofollow', 'Indirect', 'No link', 'Not readable'];

export interface LinkRow {
  slug: string;
  name: string;
  link: Link;
  linkNote: string;
  ours: boolean;
  paid: { link: Link; note: string } | null;
  dr: number | null;
  refdomains: number | null;
  how: string;
  advice: string;
}

export const ROWS: LinkRow[] = DIRECTORIES.map(d => {
  const g = GET[d.slug];
  if (!g) throw new Error(`link-building-for-lawyers: no GET entry for ${d.slug}`);
  const a = AUTHORITY[d.slug];
  return { slug: d.slug, name: d.name, link: d.link, linkNote: d.linkNote, ours: !!d.ours,
    paid: d.paidLink ?? null,
    dr: a?.dr ?? null, refdomains: a?.refdomains ?? null, how: g.how, advice: g.advice };
}).sort((x, y) => ORDER.indexOf(x.link) - ORDER.indexOf(y.link) || (y.dr ?? 0) - (x.dr ?? 0));

/** Google's own pages, opened on AUTHORITY_READ. */
export const GOOGLE = {
  qualify: 'https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links',
  spam: 'https://developers.google.com/search/docs/essentials/spam-policies#link-spam',
  hints: 'https://developers.google.com/search/blog/2019/09/evolving-nofollow-new-ways-to-identify',
};

/** The four values a link can carry, as Google's documentation describes them. */
export const REL: { value: string; means: string; counts: string }[] = [
  { value: 'No rel value', means: 'An ordinary link. People call it "followed" or "dofollow", though there is no such attribute.',
    counts: 'Yes. Google may use it as a signal for the page it points to.' },
  { value: 'rel="nofollow"', means: 'The site does not want to be associated with the page it links to, or to have Google crawl it from there.',
    counts: 'As a rule, no. Since 2019 Google reads it as a hint and may choose to use the link.' },
  { value: 'rel="sponsored"', means: 'The link is an advertisement or a paid placement.',
    counts: 'As a rule, no. It is what Google asks a site to put on a link it was paid for.' },
  { value: 'rel="ugc"', means: 'The link was added by a user, in a comment or a forum post.',
    counts: 'As a rule, no. Rare on lawyer directories.' },
];

/** Places a firm can earn a link that are not directories. We did not test these. */
export const BEYOND: { where: string; why: string }[] = [
  { where: 'Your state bar profile', why: 'Many state bars run a public member directory with a field for a website. Some link it and some print it as plain text. It takes two minutes to look, and nobody can buy their way onto it.' },
  { where: 'Local and specialty bar associations', why: 'County bars, trial lawyer associations and practice-area sections often list members with a link, and committee and board pages do too.' },
  { where: 'Your law school and your college', why: 'Alumni directories, class notes and "where our graduates practice" pages. Universities are among the most linked-to sites there are.' },
  { where: 'The chamber of commerce and local business groups', why: 'Member lists usually link to each member. The clients are local and so is the link.' },
  { where: 'Organisations you already support', why: 'A nonprofit whose board you sit on, a youth team the firm sponsors, a legal aid clinic where your lawyers volunteer. If the firm is named on their site, ask for the name to be a link.' },
  { where: 'Reporters', why: 'A lawyer who explains a ruling to a local reporter is often named in the story with a link to the firm. It cannot be bought, which is why it carries weight.' },
  { where: 'Talks, CLE courses and podcasts', why: 'Speaker pages and episode notes link to the speaker. One appearance, one link, and an audience besides.' },
  { where: 'Other lawyers', why: 'Firms that send you cases they do not take, and co-counsel on a published result, sometimes list the firms they work with.' },
  { where: 'Mentions that are not links yet', why: 'Search for the firm\'s name in quotation marks. Wherever a site names you without linking, an email asking for the link is the easiest request there is.' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'What is link building for lawyers?',
    a: 'It is the work of getting other websites to link to a law firm\'s site. Search engines read a link as one site vouching for another, so a firm with links from trusted sites tends to rank above one without. For most firms it starts with directory profiles, bar and association listings and local organisations, because those are the links a firm is entitled to before anyone has written about it.' },
  { q: 'Which legal directories give a dofollow link?',
    a: 'On the live profiles we read on December 18, 2026, the link to the firm\'s site was followed on six of 20: Justia, Best Lawyers, Chambers, Expertise.com, Lawyer.com and LegalMatch. Justia is the only one of the six that any licensed attorney can claim for free. Three come only by selection and two with a paid membership. Ours, on this site, is nofollow on a free profile and followed on a profile the firm runs with the annual listing.' },
  { q: 'Do nofollow links help a law firm\'s SEO?',
    a: 'Not in the way a followed link does. Google says a nofollow link will generally not be followed, and since 2019 it treats the attribute as a hint, which leaves it free to use a link when it chooses to. A nofollow link from Avvo or the Better Business Bureau still sends visitors, still shows up when someone searches your name, and still confirms that the firm exists where it says it does.' },
  { q: 'Is paying for a directory listing against Google\'s rules?',
    a: 'Paying for a listing is not. Google\'s spam policies are about paying for a link in order to rank: they ask that a paid link carry rel="sponsored" or rel="nofollow". Justia and FindLaw mark their paid placements that way. Where a paid membership carries a followed link, buy it for the clients it can send and treat the link as something Google may choose not to count.' },
  { q: 'How do I check whether a link is dofollow or nofollow?',
    a: 'Open the page with the link, right-click the link and choose Inspect. The browser shows the link\'s HTML. If it has rel="nofollow", rel="sponsored" or rel="ugc", it is not a followed link. If there is no rel attribute, or it has only values such as noopener or me, it is followed. Check that the link goes straight to your site and not through a redirect on the directory\'s own domain.' },
  { q: 'How many backlinks does a law firm need?',
    a: 'There is no number. What matters is whether the sites that link to you are ones a search engine has reason to trust, and whether they are about law or about your city. Ten links from the state bar, a university, a local newspaper and a few established directories do more than hundreds from sites nobody reads.' },
  { q: 'What is Domain Rating?',
    a: 'It is a score from 0 to 100 that the SEO tool Ahrefs gives a website, based on how many other sites link to it and how strong they are. Google does not use it. It is a quick way to compare how established two sites are, and it describes the whole site, not the one profile page your link sits on.' },
];
