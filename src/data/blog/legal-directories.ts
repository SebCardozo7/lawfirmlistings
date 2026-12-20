/**
 * Twenty legal directories, read on the date below.
 *
 * Two kinds of fact live in each row and they are kept apart on purpose.
 *
 * What the directory says and does: `free`, `price`, `how`, `link`. Each is what the directory's
 * own pages said, or what the HTML of a live profile showed, on that date. Where a page would
 * not open the cell says so, because the common answer ("Avvo links are nofollow") is exactly
 * the kind of thing that gets repeated for years after it stops being true.
 *
 * What firms are reported to pay: `cost` and `sources`. Almost no directory prints a price, so
 * these are figures other people published, each named with its year. They are not ours and the
 * prose never presents them as a quote from the directory.
 *
 * `source` is a page on the directory's own site. The profiles whose links we read are not
 * listed: each one names a lawyer, and this repository is public. The screenshots are cropped to
 * the part of each home page that names nobody.
 *
 * To re-check: open `source`, then open one live profile and read the `rel` attribute on the
 * link to the firm's own website. Change the row and `CHECKED` together.
 */
export const CHECKED = '2026-12-18';

export type Free = 'Yes' | 'No' | 'By selection' | 'Not confirmed';
export type Link = 'Followed' | 'Nofollow' | 'Sponsored' | 'No link' | 'Indirect' | 'Not readable';
export type Group = 'free' | 'network' | 'recognition' | 'leads' | 'trust';

export interface Directory {
  slug: string;
  name: string;
  group: Group;
  /** What sort of thing it is, in three or four words. */
  kind: string;
  owner: string;
  free: Free;
  /** A published price, or the words the directory uses in place of one. */
  price: string;
  /** True only where a figure for the listing is printed on the directory's own site. */
  pricePublished: boolean;
  how: string;
  link: Link;
  linkNote: string;
  source: string;
  /** The screenshot in public/blog/legal-directories/<slug>.webp. */
  shot: { w: number; h: number; caption: string };
  /** What it is and who uses it. */
  about: string[];
  /** One line for the facts grid: the approximate cost of the paid product. */
  costShort: string;
  /** What firms are reported to pay, with who said it and when. */
  cost: string;
  sources: { label: string; url: string }[];
  bestFor: string;
  watch: string;
  /** A second link verdict for a paid tier, where the link changes with it. Only ours has one so far. */
  paidLink?: { link: Link; note: string };
  /** This site. Said out loud wherever the row appears. */
  ours?: boolean;
}

export const GROUPS: { id: Group; title: string; intro: string }[] = [
  { id: 'free', title: 'Free profiles to claim first',
    intro: 'These six cost nothing to be on. On most of them a page about your firm already exists, so the only decision is whether you control it.' },
  { id: 'network', title: 'The Internet Brands network',
    intro: 'Five directories, one owner and one sales team. They are sold together and none of them prints a price.' },
  { id: 'recognition', title: 'Recognition lists you cannot buy into',
    intro: 'You get on these by being chosen. What they sell is what comes after: the badge, the plaque and a bigger profile.' },
  { id: 'leads', title: 'Lead marketplaces and pay-to-play',
    intro: 'These charge for clients, by the month or by the lead. Judge them on cost per signed case and nothing else.' },
  { id: 'trust', title: 'A trust mark, not a directory',
    intro: 'One more that law firms are often sold, and that works differently from everything above.' },
];

export const DIRECTORIES: Directory[] = [
  // ───────────────────────────── free ─────────────────────────────
  {
    slug: 'google-business-profile', name: 'Google Business Profile', group: 'free', kind: 'Local business listing',
    owner: 'Google', free: 'Yes', price: 'No paid tier', pricePublished: false,
    how: 'Create or claim the profile and verify the business.',
    link: 'Indirect', linkNote: 'The website button lives inside Maps and Search, not on a page of its own.',
    source: 'https://business.google.com/us/business-profile/',
    shot: { w: 1200, h: 400, caption: 'Google Business Profile. The profile is free and there is no paid version of it.' },
    about: [
      `This is the box that shows your firm on Google Search and Google Maps: name, address, hours, phone, photos and reviews. It is not a legal directory, and it matters more than all of them put together, because it is what a person sees when they search for a lawyer near them.`,
      `Google says local results come down to relevance, distance and how well known the business is. Reviews and links from other sites feed the last one. You cannot pay Google for a better position in the map results.`,
    ],
    costShort: 'Free',
    cost: `Nothing. Google states that creating a profile and listing the business is free, and there is no paid tier. Paid visibility is a separate product, Google Ads and Local Services Ads, and Google publishes no standard price for legal categories.`,
    sources: [{ label: 'Google, Business Profile', url: 'https://business.google.com/us/business-profile/' }],
    bestFor: `Every firm with an office that is staffed during business hours, whatever its size or practice.`,
    watch: `Google can suspend a profile that breaks its rules. Adding keywords to the business name is not allowed, and neither is listing a virtual office nobody staffs.`,
  },
  {
    slug: 'justia', name: 'Justia', group: 'free', kind: 'Consumer lawyer directory',
    owner: 'Justia', free: 'Yes', price: 'Placements by quote', pricePublished: false,
    how: 'Claim the free profile. Gold and Platinum placements are sold by quote.',
    link: 'Followed', linkNote: 'The Website link was followed on all four profiles we read. The larger "Visit Website" button is marked sponsored.',
    source: 'https://www.justia.com/marketing/lawyer-directory/',
    shot: { w: 1018, h: 380, caption: 'The Justia lawyer directory. Profiles are free for licensed attorneys.' },
    about: [
      `Justia is a free legal information site with a lawyer directory attached. Its own marketing page offers free profiles for licensed attorneys and says each profile also appears in the lawyer directory of the Legal Information Institute.`,
      `It is the one large directory where the free profile gave us a followed link. On the four profiles we opened, the plain Website link carried no nofollow. In the search results the pattern runs the other way from what you might expect: the paid Gold and Platinum cards were marked sponsored, and the forty free cards on the page were followed.`,
    ],
    costShort: 'Free. Placements reported at $100 to $500 a month',
    cost: `The profile is free. Justia prints no price for its paid placements. One agency puts a premium listing at $100 to $300 or more a month depending on practice area and city, and another relays an estimate of $150 to $500. A separate membership, Justia Connect Pro, is reported at $19.99 a month.`,
    sources: [
      { label: '12AM Agency, 2026', url: 'https://12amagency.com/blog/justia-vs-findlaw/' },
      { label: 'Bright Forge Digital Solutions, 2026', url: 'https://www.brightforgedigitalsolutions.com/is-justia-worth-it-for-lawyers' },
    ],
    bestFor: `Every US firm, for the free profile. The paid placement suits consumer practices in a competitive city, where one signed case covers a year of fees.`,
    watch: `Placement prices are not public and change by market, so you cannot compare before a sales call. Paid placement is not exclusive: other firms buy the same page.`,
  },
  {
    slug: 'avvo', name: 'Avvo', group: 'free', kind: 'Consumer lawyer directory',
    owner: 'Internet Brands', free: 'Yes', price: 'By quote', pricePublished: false,
    how: 'Claim the profile that already exists for you.',
    link: 'Nofollow', linkNote: 'Nofollow on both profiles that had a website link. A third, unclaimed profile showed no website link at all.',
    source: 'https://www.martindale-avvo.com/pricing/',
    shot: { w: 1018, h: 378, caption: 'Avvo publishes a profile for a lawyer whether or not the lawyer asked for one.' },
    about: [
      `Avvo publishes a profile for a lawyer whether or not the lawyer asked for one, and puts its own Avvo Rating on it. A basic listing is free to claim, and claiming is how you get to correct the profile and answer reviews.`,
      `Its owner's own comparison sheet says the free profile shows limited contact details and that only the paid tier shows full contact information without competitors' ads. That matched what we saw: the link to the firm's site appeared on the profiles marked Pro, and it was nofollow.`,
    ],
    costShort: 'Free. Paid reported from $49 a month',
    cost: `Claiming is free. The owner publishes no profile price. An agency that tracks it reports Avvo Pro from $49 a month and Avvo advertising from $100 a month, sold in blocks of impressions, with individual advertisers paying anywhere from $120 to about $3,000 a month. That article notes the product line has changed since its figures were gathered.`,
    sources: [
      { label: 'Juris Digital, updated 2026', url: 'https://jurisdigital.com/guides/is-avvo-paid-advertising-worth-the-money/' },
      { label: 'Martindale-Avvo, pricing', url: 'https://www.martindale-avvo.com/pricing/' },
    ],
    bestFor: `Solo and small consumer practices with high search volume: criminal defense, family, injury. Claim it in any case, since the profile is there either way.`,
    watch: `On a free profile, other lawyers' ads can sit next to your name. A federal court in Chicago dismissed a class action over this in 2016 and held the listings are protected speech.`,
  },
  {
    slug: 'yelp', name: 'Yelp', group: 'free', kind: 'Local business reviews',
    owner: 'Yelp', free: 'Yes', price: 'Ads from $5 a day', pricePublished: true,
    how: 'Claim the page that already exists, or add the firm.',
    link: 'Indirect', linkNote: 'Goes through a Yelp redirect that Yelp tells search engines not to crawl.',
    source: 'https://business.yelp.com/products/business-page/',
    shot: { w: 1018, h: 400, caption: 'Yelp for Business. Listing a business costs nothing.' },
    about: [
      `Yelp is a review site for local businesses of every kind, and law firms are on it whether they like it or not. A page can exist and collect star ratings before the firm ever claims it. Yelp says there is no charge for listing a business.`,
      `The link to your website does not point at your site directly. It goes through a Yelp redirect, and Yelp's robots file tells search engines not to crawl that redirect. Treat Yelp as a source of calls and reviews, not of links.`,
    ],
    costShort: 'Free. Ads from $5 a day',
    cost: `The page is free. Yelp says ads can run from as little as $5 a day on average. An agency reading Yelp's pricing table reports ads from $150 a month, an upgrade package at $180 a month, and the two together from $270. Ads are billed per click and no click price for legal categories is published.`,
    sources: [
      { label: 'Yelp for Business, ads', url: 'https://business.yelp.com/products/ads/' },
      { label: 'WebFX, 2026', url: 'https://www.webfx.com/blog/marketing/yelp-advertising-cost/' },
    ],
    bestFor: `Consumer practices in large cities where people already use Yelp to pick a local service: family, criminal, immigration, landlord and tenant.`,
    watch: `Keeping competitors' ads off your own page is part of the paid upgrade, which tells you where they appear when you do not pay.`,
  },
  {
    slug: 'lawyer-legion', name: 'Lawyer Legion', group: 'free', kind: 'Consumer lawyer directory',
    owner: 'Internet Lava', free: 'Yes', price: '$79 to $399 a year', pricePublished: true,
    how: 'Claim your profile, or create one that is checked against the bar record.',
    link: 'No link', linkNote: 'No website link on the free profiles we read. The paid profile had one, marked nofollow.',
    source: 'https://www.lawyerlegion.com/promote-your-law-practice',
    shot: { w: 1200, h: 550, caption: 'Lawyer Legion, one of the few directories that prints its prices.' },
    about: [
      `Lawyer Legion is a smaller directory built around bar records, board certification and membership of bar associations. It is one of the few places a client can search for a board-certified specialist.`,
      `It is also one of the few that puts its prices on the page. The trade-off is in the link: the seven free profiles we read had no link to the lawyer's own site, and the paid profile we read had one marked nofollow.`,
    ],
    costShort: 'Free, $79 a year or $399 a year',
    cost: `Published on the site: the basic profile is free, Standard is $9 a month or $79 a year, and Enhanced is $49 a month or $399 a year. Enhanced puts you above the free listings, removes competitors' ads from your page and adds your website link to the search results.`,
    sources: [{ label: 'Lawyer Legion, upgrade page', url: 'https://lawyers.lawyerlegion.com/upgrade' }],
    bestFor: `Solos and small firms that want a cheap, plain listing with no sales call, above all board-certified specialists.`,
    watch: `Subscriptions renew on their own and the terms say fees are not refundable. Cancel at least a day before the renewal date.`,
  },
  {
    slug: 'law-firm-listings', name: 'Law Firm Listings', group: 'free', kind: 'Scored directory. This site',
    owner: 'Law Firm Listings', free: 'Yes', price: '$500 a year', pricePublished: true,
    how: 'Firms in the markets we cover are listed and scored without asking. Any firm can ask to run its profile.',
    link: 'Nofollow', linkNote: 'Nofollow on a free profile.',
    paidLink: { link: 'Followed', note: 'Followed on a profile the firm runs, which is what the annual listing buys. The rule is that simple: followed with the listing, nofollow without it. The money is part of it, and the page says so.' },
    source: 'https://lawfirmlistings.com/list-your-firm/',
    shot: { w: 1200, h: 667, caption: 'Law Firm Listings. This is our own directory, so read this entry knowing that.' },
    about: [
      `This is us. Law Firm Listings scores each firm from 0 to 100 using what anyone can read: the firm's own website, its verified Google listings and the state bar register. Every sub-score links to the page it was read from.`,
      `We publish the profiles without being asked and nobody pays to be included. What a firm can buy is control of its own page. Payment does not change a score, a tier or a position in any ranked list.`,
    ],
    costShort: 'Free, or $500 a year to run the profile',
    cost: `The profile is free. The annual listing is $500 a year and the price is on the site. It buys a panel to edit offices, phone, practice areas and fee terms, your logo, verified case results, and a followed link to your site from your profile and from every card you appear in. The link is followed because the firm runs the page: it has claimed it and keeps it current, and that is a firm we are glad to send readers to. It is also paid, which is the kind of link Google asks to be marked, so buy the listing for the page and the readers and treat the link as the smaller reason. Corrections and score appeals are free, with or without a listing.`,
    sources: [{ label: 'Law Firm Listings, prices', url: 'https://lawfirmlistings.com/list-your-firm/' }],
    bestFor: `Firms in the cities we cover that want the page about them to be right, and want the link on it to count.`,
    watch: `We are newer and smaller than the names above, and we cover a limited set of cities and practice areas so far. A firm cannot buy a better score.`,
    ours: true,
  },

  // ───────────────────────────── network ─────────────────────────────
  {
    slug: 'findlaw', name: 'FindLaw', group: 'network', kind: 'Consumer lawyer directory',
    owner: 'Internet Brands', free: 'Not confirmed', price: 'By quote', pricePublished: false,
    how: 'Register on the profile portal. Paid placement is sold by a sales team.',
    link: 'Sponsored', linkNote: 'Marked sponsored on both profiles we read. Non-advertisers in the results were nofollow.',
    source: 'https://www.findlaw.com/lawyer-marketing/services/legal-directory-advertising/',
    shot: { w: 1018, h: 450, caption: 'FindLaw, which says its directory lists 1.2 million law firms.' },
    about: [
      `FindLaw is a large legal information site with a lawyer directory, and it sells firms the whole set from one vendor: profile, website and ads. Thomson Reuters sold it to Internet Brands in December 2024.`,
      `It now sells directory presence as part of a package that covers Avvo, FindLaw, Martindale, LawInfo and Lawyers.com together. The link from a FindLaw profile to the firm's site was marked sponsored on both profiles we read, which is the label Google asks for on paid links.`,
    ],
    costShort: 'Reported $158 a month for a profile',
    cost: `FindLaw showed no price on its directory page when we read it. Marketing agencies that compete with it report $158 a month for a premium profile, and website packages from $250 to more than $5,000 a month. Those are competitors' figures, so treat them as a range to test on the call.`,
    sources: [
      { label: 'Majux, undated', url: 'https://www.majux.com/should-your-law-firm-use-findlaw' },
      { label: 'On The Map Marketing, 2024', url: 'https://www.onthemap.com/?p=62641' },
    ],
    bestFor: `Established consumer firms with a marketing budget in the thousands a month that want one vendor for profile, site and ads.`,
    watch: `Competing agencies report contracts of one to three years, a notice period to cancel, and that FindLaw keeps ownership of the site it builds. Read the agreement for all three before you sign.`,
  },
  {
    slug: 'martindale-hubbell', name: 'Martindale-Hubbell', group: 'network', kind: 'Peer-rated lawyer directory',
    owner: 'Internet Brands', free: 'Not confirmed', price: 'By quote', pricePublished: false,
    how: 'The enhanced profile comes with a paid package sold by consultation.',
    link: 'Not readable', linkNote: 'The site asks every visitor to pass a human check, which we do not get around.',
    source: 'https://www.martindale-avvo.com/pricing/',
    shot: { w: 1018, h: 530, caption: 'The Martindale-Avvo site, where the listing is sold. It names the brands in the network.' },
    about: [
      `Martindale-Hubbell is the home of the AV Preeminent rating, which a lawyer earns from the reviews of other lawyers. Its owner describes Martindale.com as the lawyer-to-lawyer site and Lawyers.com as the consumer one.`,
      `The enhanced profile is part of a paid package that also covers Avvo and Lawyers.com. We could not read a live profile: martindale.com puts a human-verification box in front of every page, and we do not get around those.`,
    ],
    costShort: 'Not published',
    cost: `The pricing page lists two plans and gives no figure for either. The only numbers we found are old: a legal web agency put normal rates at $500 to $1,000 a month in 2016 and offered its clients a discounted combined profile at $125 a month.`,
    sources: [
      { label: 'Martindale-Avvo, pricing', url: 'https://www.martindale-avvo.com/pricing/' },
      { label: 'PaperStreet, 2016', url: 'https://www.paperstreet.com/blog/legal-marketing-promotions-april-2016/' },
    ],
    bestFor: `Firms whose clients or referring lawyers look for the peer rating: business, insurance defense, established general practices.`,
    watch: `An agency that tested the sister listing reports that when the subscription lapses the firm and attorney profiles are unpublished. What you build there is rented.`,
  },
  {
    slug: 'lawyers-com', name: 'Lawyers.com', group: 'network', kind: 'Consumer lawyer directory',
    owner: 'Internet Brands', free: 'Not confirmed', price: 'By quote', pricePublished: false,
    how: 'Same paid package as Martindale-Hubbell. It is the consumer side of the same data.',
    link: 'Not readable', linkNote: 'The site asks every visitor to pass a human check, which we do not get around.',
    source: 'https://www.martindale-avvo.com/pricing/',
    shot: { w: 1018, h: 372, caption: 'Lawyers.com is sold through the Martindale-Avvo services page. Its own site would not load for a capture.' },
    about: [
      `Lawyers.com is the consumer face of the Martindale-Hubbell data. It is not a separate decision: the same paid package and the same reviews appear on Martindale, Avvo and Lawyers.com.`,
      `It is the one directory in this group with a published test. An agency bought a listing for a client and tracked it for more than a year, and landed at roughly $42 to $48 a lead.`,
    ],
    costShort: 'Reported $240 to $277 a month',
    cost: `No price is published. The agency that ran the test paid $277 a month for the basic listing on a twelve-month commitment. It reports placement at the top of a results page as a separate charge, from a few hundred dollars a month in a quiet market to well over a thousand for injury in a major city.`,
    sources: [{ label: 'Juris Digital, updated 2026', url: 'https://jurisdigital.com/guides/is-lawyers-dot-com-worth-it/' }],
    bestFor: `Small consumer firms that track cost per lead and can commit for a year.`,
    watch: `It is a twelve-month commitment, and the same agency reports that leads stop the day the listing does.`,
  },
  {
    slug: 'nolo', name: 'Nolo', group: 'network', kind: 'Legal publisher that sells leads',
    owner: 'Internet Brands', free: 'Not confirmed', price: 'Per lead, by quote', pricePublished: false,
    how: 'Leads are sold per lead through the same group.',
    link: 'No link', linkNote: 'Listing cards carry a Contact button only, and the profile address we opened led to Nolo\'s own consultation form.',
    source: 'https://www.nolo.com/attorney-consult',
    shot: { w: 1018, h: 378, caption: 'Nolo, a legal self-help publisher since 1971. Its "Find a Lawyer" button opens a matching form.' },
    about: [
      `Nolo has published plain-English legal books and articles since 1971, and people land on it while reading about their own problem. Then it offers to connect them with a lawyer.`,
      `That is the product. "Find a Lawyer" opens a form that matches the visitor with local attorneys, and the cards on the county page we read had a Contact button and no link to the firm's site. Think of Nolo as a lead seller with a famous library attached.`,
    ],
    costShort: 'Reported $10 to $100 a lead',
    cost: `No price is published. One agency reports a basic subscription at about $350 a month plus extras by location and practice area. A 2020 estimate from a legal software company put leads at $10 to $60 for bankruptcy, $20 to $40 for divorce and $20 to $100 or more for personal injury.`,
    sources: [
      { label: 'On The Map Marketing, 2026', url: 'https://www.onthemap.com/?p=68787' },
      { label: 'Clio, 2020', url: 'https://www.clio.com/blog/best-lead-generation-services-lawyers-reviews/' },
    ],
    bestFor: `Consumer practices that can answer a lead within minutes: bankruptcy, DUI, family, disability, injury.`,
    watch: `Leads are shared. Third parties report the same enquiry can go to as many as four firms, so speed decides who signs the client.`,
  },
  {
    slug: 'lawinfo', name: 'LawInfo', group: 'network', kind: 'Consumer lawyer directory',
    owner: 'Internet Brands', free: 'Not confirmed', price: 'By quote', pricePublished: false,
    how: 'Sold together with FindLaw directory advertising.',
    link: 'Not readable', linkNote: 'The site asks every visitor to pass a human check, which we do not get around.',
    source: 'https://www.findlaw.com/lawyer-marketing/services/legal-directory-advertising/',
    shot: { w: 1018, h: 725, caption: 'LawInfo is sold inside these two plans. Under each button: "All pricing available upon request".' },
    about: [
      `LawInfo is a smaller directory that came to Internet Brands with FindLaw. FindLaw describes it as a simpler directory for everyday legal matters, featuring attorneys it calls Lead Counsel Verified.`,
      `You do not really choose it. A firm that buys FindLaw's directory package gets LawInfo in the same contract, so it only matters as a line on a quote you were already reading.`,
    ],
    costShort: 'Reported from $40 a month in 2022',
    cost: `No current price is published. The one figure we found is from 2022, when a review in the legal press put listings from $40 a month on a yearly contract. Today it is sold inside a package with no printed price.`,
    sources: [{ label: 'Above the Law, 2022', url: 'https://abovethelaw.com/legal-innovation-center/2022/04/15/is-listing-on-lawinfo-worth-the-money' }],
    bestFor: `Firms already buying the FindLaw package. It is hard to justify on its own.`,
    watch: `The same 2022 review reports nofollow links and that the listing is removed as soon as it expires. We could not open the site to confirm either.`,
  },

  // ───────────────────────────── recognition ─────────────────────────────
  {
    slug: 'super-lawyers', name: 'Super Lawyers', group: 'recognition', kind: 'Peer-selected rating list',
    owner: 'Internet Brands', free: 'By selection', price: 'By quote', pricePublished: false,
    how: 'Peer nomination and research. You cannot nominate yourself.',
    link: 'Nofollow', linkNote: 'Nofollow on both profiles we read, including one reached from an advertiser card.',
    source: 'https://www.superlawyers.com/about/selection-process/',
    shot: { w: 1018, h: 390, caption: 'Super Lawyers lists only the lawyers it has selected.' },
    about: [
      `Super Lawyers publishes an annual list of about 5 percent of the lawyers in each state, with a Rising Stars list for another 2.5 percent. Selection is by peer nomination and its own research. You cannot nominate yourself and you cannot pay to be chosen.`,
      `Selected lawyers get a basic profile at no charge. The paid profile adds placement in the directory, a written biography and a photo. The link to the firm's site was nofollow on both profiles we read, one of them an advertiser.`,
    ],
    costShort: 'Free if selected. Paid reported at $150 to $400 a month',
    cost: `No price is on the site. A criminal defense firm in Florida published the offers it was sent: a premium attorney profile at about $148 to $174 a month on a twelve-month contract, and a premium firm profile at $360 to $400 a month.`,
    sources: [{ label: 'A Florida criminal defense firm, emails from 2021 and 2023', url: 'https://criminaldefenseattorneytampa.com/?p=40512' }],
    bestFor: `Lawyers already selected, in practices where a badge reassures a nervous client: injury, family, criminal.`,
    watch: `An agency that reviewed a client's sponsored listing after a year could not attribute a single signed case to it. The selection is worth having. The upgrade is a separate question.`,
  },
  {
    slug: 'best-lawyers', name: 'Best Lawyers', group: 'recognition', kind: 'Peer-review recognition',
    owner: 'BL Rankings', free: 'By selection', price: 'By quote', pricePublished: false,
    how: 'Nomination, then a vote by lawyers already recognised in your area.',
    link: 'Followed', linkNote: 'Followed on the three profiles we read.',
    source: 'https://www.bestlawyers.com/methodology',
    shot: { w: 1200, h: 567, caption: 'Best Lawyers. Its home page says it awards the top 3 percent of lawyers.' },
    about: [
      `Best Lawyers has run a peer-review survey for more than forty years. A lawyer is nominated, and lawyers already recognised in the same region and practice area vote. It says no fee is accepted for consideration or inclusion.`,
      `What it sells comes after: profiles on its two sites, badges and plaques. The link to the firm's site was followed on all three profiles we read.`,
    ],
    costShort: 'Free if recognised. Badge reported at $650 to $775',
    cost: `Recognition is free. Profile and lead packages are sold by enquiry with no printed price. The one figure we found is from a legal web agency, which put the licence to display the badge at $650 to $775.`,
    sources: [
      { label: 'PaperStreet, undated', url: 'https://www.paperstreet.com/blog/law-firm-award-payments/' },
      { label: 'Best Lawyers, packages', url: 'https://bestlawyers.com/lead-generation-packages' },
    ],
    bestFor: `Established firms whose work arrives by referral from other lawyers and from companies.`,
    watch: `You may say in words that you were recognised. Showing the badge needs a paid licence, and the same agency reports demand letters to firms that display it without one.`,
  },
  {
    slug: 'chambers-usa', name: 'Chambers USA', group: 'recognition', kind: 'Researched rankings',
    owner: 'Chambers and Partners', free: 'By selection', price: 'By quote', pricePublished: false,
    how: 'Send a submission with client referees. Researchers decide the ranking.',
    link: 'Followed', linkNote: 'Followed on the one firm profile we read, a large ranked firm.',
    source: 'https://chambers.com/submissions/methodology',
    shot: { w: 1018, h: 440, caption: 'The Chambers USA guide, read mostly by in-house counsel choosing outside firms.' },
    about: [
      `Chambers ranks firms and lawyers by practice area after interviewing clients and peers. A firm sends a submission with recent work and client referees, and researchers decide. Chambers says taking part in the research costs nothing and that a submission does not guarantee a ranking.`,
      `Its readers are mostly in-house lawyers at companies, so this is a ranking for business, corporate and litigation firms. A consumer practice has no use for it.`,
    ],
    costShort: 'Ranking is free. Profile price not published',
    cost: `The ranking cannot be bought. Profiles and other extras are paid, with no published price. The trade press reports large firms spending tens of thousands a year on them. The real cost for most firms is the staff time a submission takes.`,
    sources: [
      { label: 'Chambers, FAQ', url: 'https://www.chambers.com/faqs/is-participating-in-research-free-34040000000093039:34040000000314105' },
      { label: 'PM Forum, 2025', url: 'https://pmforum.co.uk/chambers-hits-law-firms-with-stiff-price-increases-as-sales-teams-target-partners/' },
    ],
    bestFor: `Mid-size and large business firms with someone to write submissions and line up referees.`,
    watch: `The same trade report describes steep price rises on the optional products. You do not have to buy them to be ranked.`,
  },
  {
    slug: 'expertise-com', name: 'Expertise.com', group: 'recognition', kind: '"Best of city" lists',
    owner: 'Forbes Digital Marketing', free: 'By selection', price: 'By quote', pricePublished: false,
    how: 'Be picked by their research, or request a review.',
    link: 'Followed', linkNote: 'All twelve website links on the city ranking page we read were followed.',
    source: 'https://www.expertise.com/about/our-selection-process',
    shot: { w: 1200, h: 550, caption: 'Expertise.com ranks local professionals of every kind, lawyers among them.' },
    about: [
      `Expertise.com publishes "best of" lists by city for more than 200 kinds of local business: roofers, dentists, and lawyers by practice area. It picks the firms itself, and legal is one of the categories where a firm may ask to be reviewed.`,
      `Being listed is free, and the link is real. All twelve website links on the city page we read were followed. A listed firm can then pay to be featured on the page.`,
    ],
    costShort: 'Free if listed. Featured price not published',
    cost: `Listing costs nothing. The price to be featured is not published and we found no figure from a law firm. The only numbers in public are from other kinds of business reviewing the site, so we have not used them.`,
    sources: [{ label: 'Expertise.com, selection process', url: 'https://www.expertise.com/about/our-selection-process' }],
    bestFor: `Small consumer firms that want a free "best of" mention with a followed link.`,
    watch: `Business owners reviewing the site describe sales pressure and commitments of several months. If you are offered a paid spot, get the term and the refund rule in writing.`,
  },

  // ───────────────────────────── leads ─────────────────────────────
  {
    slug: 'lawyer-com', name: 'Lawyer.com', group: 'leads', kind: 'Directory with paid membership',
    owner: 'Lawyer.com', free: 'Not confirmed', price: 'By quote', pricePublished: false,
    how: '"Claim your listing" opens a form to book a sales call.',
    link: 'Followed', linkNote: 'Followed on three premium profiles. We did not find a free profile to compare.',
    source: 'https://services.lawyer.com/claim-listing',
    shot: { w: 1018, h: 300, caption: 'Lawyer.com says more than a million people a month find a lawyer through it.' },
    about: [
      `Lawyer.com is a directory that works like a membership. Premium members are featured to visitors and receive matched leads from an intake form. The "Claim your listing" button leads to a form to book a call with sales.`,
      `Its premium profiles were the most generous with links of any we read: several followed links to the firm's site, blog and practice pages. We did not find a free profile to compare, so we cannot say what an unpaid one gets.`,
    ],
    costShort: 'Reported $119 to $999 a month in 2020',
    cost: `No membership price is on the site. The only public list is from 2020: $119 a month for a premium profile, $250 for a county-level tier and $999 for a statewide one. It is six years old, so ask for today's number in writing.`,
    sources: [{ label: 'Clio, 2020', url: 'https://www.clio.com/blog/best-lead-generation-services-lawyers-reviews/' }],
    bestFor: `Solos and small consumer firms that want leads and a profile from one vendor and can take the first call quickly.`,
    watch: `No contract terms are published. Ask about the length of the commitment before the price.`,
  },
  {
    slug: 'legalmatch', name: 'LegalMatch', group: 'leads', kind: 'Case-matching service',
    owner: 'LegalMatch', free: 'No', price: 'From $455 a month', pricePublished: true,
    how: 'Buy a membership. Clients post a case and member lawyers respond.',
    link: 'Followed', linkNote: 'Followed on both member profiles we read. Every profile is a paying member.',
    source: 'https://www.legalmatch.com/attorneys/how-it-works.html',
    shot: { w: 1200, h: 417, caption: 'LegalMatch. The client posts a case and member lawyers decide whether to respond.' },
    about: [
      `LegalMatch is not a directory you browse. A person describes their case, member lawyers in that area and practice get an email, and those who want it respond. The client picks from the replies.`,
      `Every lawyer on it pays a flat monthly membership for chosen practice areas and locations. Because every profile belongs to a member, there is no free version. The link on both profiles we read was followed.`,
    ],
    costShort: 'From $455 a month, on a multi-year term',
    cost: `Published by LegalMatch: memberships start at $455 a month in select markets. A 2020 estimate put it at $472 to about $500 a month on a two-year agreement, and attorneys posting complaints describe totals of $4,000 to $30,000 a year on terms of two or three years.`,
    sources: [
      { label: 'LegalMatch, for attorneys', url: 'https://www.legalmatch.com/attorneys/solutions.html' },
      { label: 'Clio, 2020', url: 'https://www.clio.com/blog/best-lead-generation-services-lawyers-reviews/' },
      { label: 'ComplaintsBoard, attorney complaints', url: 'https://www.complaintsboard.com/legalmatch-b134257' },
    ],
    bestFor: `Solo and small consumer firms in a market with enough cases, that are sure they will still want the leads in year two.`,
    watch: `Read the cancellation clause first. LegalMatch's own terms let the attorney end the agreement only in narrow cases, such as an uncured breach by LegalMatch, while LegalMatch may end it at any time.`,
  },
  {
    slug: 'upcounsel', name: 'UpCounsel', group: 'leads', kind: 'Marketplace for business law',
    owner: 'UpCounsel Technologies', free: 'No', price: '3.5% to 15% fee, plus membership', pricePublished: false,
    how: 'Apply, be accepted, and take a paid subscription.',
    link: 'No link', linkNote: 'Profiles carry no link to the lawyer\'s own site. Clients write through the platform.',
    source: 'https://www.upcounsel.com/for-attorneys',
    shot: { w: 1200, h: 433, caption: 'UpCounsel, a marketplace where businesses post legal work and attorneys send proposals.' },
    about: [
      `UpCounsel is a marketplace for business legal work: contracts, employment, intellectual property, startup counsel. A company posts a job, attorneys send proposals, and UpCounsel handles billing.`,
      `Lawyers apply and are interviewed, and places are limited. The profile has no link to your own website, because the point is to keep the client on the platform.`,
    ],
    costShort: '3.5% to 15% of each bill, plus membership',
    cost: `UpCounsel publishes its transaction fee, 3.5% to 15% of what the client pays. It also charges a membership that starts with a three-month pilot, and the price of that is not stated. It says lawyers on the platform generally charge $250 to $600 an hour.`,
    sources: [{ label: 'UpCounsel, how it gets paid', url: 'https://support.upcounsel.com/how-does-upcounsel-get-paid' }],
    bestFor: `Solo and small-firm business lawyers. It is no use to an injury or family practice.`,
    watch: `There are two charges and one of them is unpublished. Ask for the membership price before the interview.`,
  },
  {
    slug: 'thumbtack', name: 'Thumbtack', group: 'leads', kind: 'Local services marketplace',
    owner: 'Thumbtack', free: 'Not confirmed', price: 'Per lead, varies', pricePublished: false,
    how: 'Create a profile, set your lead prices, pay for each lead.',
    link: 'No link', linkNote: 'Profiles carry no link to the lawyer\'s own site.',
    source: 'https://help.thumbtack.com/article/pay-for-leads',
    shot: { w: 1200, h: 583, caption: 'Thumbtack is built for home services. It also has categories for lawyers.' },
    about: [
      `Thumbtack is where people hire local pros for home repairs and projects, and it has categories for lawyers too: divorce, bankruptcy, DUI, traffic, wills. A customer describes the job and you pay when they contact you.`,
      `There is no subscription and the profile has no link to your site. It is a pure cost-per-lead channel for small, quick matters.`,
    ],
    costShort: 'Reported $10 to $150 a lead',
    cost: `Thumbtack says only that prices vary by job and market. A legal marketing agency reports leads from $10 to $150, most around $20, with averages by practice from $20 to $50 for estate planning up to $25 to $100 for personal injury.`,
    sources: [{ label: 'Grow Law, updated 2026', url: 'https://growlaw.co/blog/thumbtack-for-lawyers' }],
    bestFor: `Solos doing low-ticket, high-volume work who can reply within minutes: simple wills, uncontested divorce, traffic.`,
    watch: `The price of a lead moves with competition, which makes it hard to budget, and anyone can open an account.`,
  },

  // ───────────────────────────── trust ─────────────────────────────
  {
    slug: 'better-business-bureau', name: 'Better Business Bureau', group: 'trust', kind: 'Accreditation and trust mark',
    owner: 'IABBB and the local BBB', free: 'Not confirmed', price: 'Annual dues, by local chapter', pricePublished: false,
    how: 'Apply for accreditation through your local BBB.',
    link: 'Nofollow', linkNote: 'Nofollow on the three accredited profiles we read.',
    source: 'https://www.bbb.org/get-accredited',
    shot: { w: 1018, h: 455, caption: 'The Better Business Bureau. Accreditation is handled, and priced, by each local chapter.' },
    about: [
      `The BBB accredits businesses that meet its standards. What a firm buys is accreditation: the seal for its website, an enhanced profile, and a process for handling complaints.`,
      `It is not a place people go to find a lawyer. It is a place they check one. The link from the profile to the firm's site was nofollow on the three we read.`,
    ],
    costShort: 'About $250 to $900 a year where a chapter publishes it',
    cost: `Dues are set by each local BBB according to the number of employees. Two chapters publish a table: one charges $55 to $58 a month for a business with 1 to 14 employees, and another offers plans from $21, $48 and $74 a month. Most chapters publish nothing and quote on request.`,
    sources: [
      { label: 'BBB Midwest Plains', url: 'https://www.bbb.org/bbb/midwest-plains/accreditation-benefits' },
      { label: 'BBB Eastern MA, ME, RI and VT', url: 'https://www.bbb.org/local/0021/bbb-plans-register-join' },
    ],
    bestFor: `Consumer firms whose older clients look for the seal: estate planning, elder law, family, debt.`,
    watch: `There is no national price. Two firms of the same size in different regions can pay different dues.`,
  },
];

/** Questions people type, answered from the rows above. Rendered on the page and as FAQ data. */
export const FAQ: { q: string; a: string }[] = [
  { q: 'Are legal directories worth it for a law firm?',
    a: 'The free ones are. Claiming Google Business Profile, Justia, Avvo and Yelp costs nothing and puts correct details in front of people already looking for a lawyer. A paid listing is worth it only if you can count the signed cases it brings, so ask for the price and the contract term in writing and track every lead for the first three months.' },
  { q: 'Which legal directories are free?',
    a: 'Six of the twenty we read give a firm a free profile: Google Business Profile, Justia, Avvo, Yelp, Lawyer Legion and Law Firm Listings. Super Lawyers, Best Lawyers, Chambers and Expertise.com are free too, but only if they select you.' },
  { q: 'How much does a legal directory listing cost?',
    a: 'Most do not say. Only four of the twenty print a price: Lawyer Legion at $79 to $399 a year, Law Firm Listings at $500 a year, LegalMatch from $455 a month and Yelp ads from $5 a day. For the rest, third parties report paid profiles at roughly $50 to $400 a month and placement in a competitive city at $1,000 a month or more.' },
  { q: 'Do legal directory links help SEO?',
    a: 'Only where the link is followed. On the profiles we read, the link to the firm was followed on Justia, Best Lawyers, Chambers, Expertise.com, Lawyer.com and LegalMatch. It was nofollow on Avvo, Super Lawyers and the BBB, and marked sponsored on FindLaw. A nofollow link still sends visitors. It does not pass ranking authority.' },
  { q: 'Is Avvo free for lawyers?',
    a: 'Yes. A basic Avvo profile is free to claim, and one usually exists already because Avvo publishes profiles without being asked. The paid tiers are sold by quote. On the profiles we read, the link to the firm\'s website was nofollow.' },
  { q: 'What is the best legal directory for a small law firm?',
    a: 'Start with Google Business Profile, because it decides whether you appear in the map results. Then claim Justia, which gave a followed link on a free profile, and Avvo. Pay for nothing until those three are complete and you are answering your reviews.' },
  { q: 'Can a law firm pay to be in Super Lawyers or Best Lawyers?',
    a: 'No. Both select by nomination and peer review and both say payment does not affect selection. What they sell afterwards is a larger profile and the right to use the badge.' },
];
