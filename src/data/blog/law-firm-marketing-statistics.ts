/**
 * Law firm marketing statistics for 2027.
 *
 * Every figure here was read at the page named beside it on READ, or at a page that reports it
 * where the original would not open, and says so. The point of the article is the label on each
 * number: who measured it, what it is a percentage of, and whether the one who measured it sells
 * marketing. Almost nothing in this field is measured by someone who does not.
 *
 * Not used because it could not be traced to a source we could read: the claim that about 78% of
 * legal searches show an AI Overview, any Clio Legal Trends figure that was only visible in a
 * search summary, the ABA TechReport figures for firm websites and social media, and any
 * Local Services Ads or SEO price list from a source that is not a firm's own client data.
 */
export const READ = '2026-12-26';

/** indep: the one who measured it does not sell marketing. sells: it does. */
export type Interest = 'indep' | 'sells';

export interface Stat {
  figure: string;
  what: string;
  who: string;
  interest: Interest;
  url: string;
}

export const FIND: Stat[] = [
  { figure: '86%', what: 'of legal consumers used some online resource while handling their legal matter. Only 8.4% used none of the listed ones.',
    who: 'Martindale-Avvo, 2023, legal consumers', interest: 'sells',
    url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '39.0%', what: 'got a recommendation for an attorney, mostly from friends or family. Of those, 46.9% then checked that attorney\'s reputation online.',
    who: 'Martindale-Avvo, 2023', interest: 'sells',
    url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '48% and 97%', what: 'Of people who learned of the attorney they contacted, 48% used a referral from family, friends or coworkers. Of those who looked online, 97% used a search engine.',
    who: 'FindLaw (Thomson Reuters), 2024 consumer survey', interest: 'sells',
    url: 'https://www.findlaw.com/lawyer-marketing/blog/the-2024-u-s-consumer-legal-needs-survey-what-attorneys-need-to-know/' },
  { figure: '85%', what: 'of small firms named referrals as their primary growth channel. 20% said they do no marketing at all.',
    who: 'Smokeball, 2025 State of Law survey, as reported by LawSites', interest: 'sells',
    url: 'https://www.lawnext.com/2025/03/ai-adoption-nearly-doubles-among-small-law-firms-according-to-smokeballs-2025-state-of-law-report.html' },
  { figure: '58%', what: 'of firms said word of mouth and referrals produced more than half of their new business last year. More than 90% called it one of their most important ways of reaching clients.',
    who: 'Best Law Firms, 2025, more than 4,800 US firms', interest: 'sells',
    url: 'https://www.bestlawfirms.com/articles/law-firms-avoiding-marketing-cuts-but-roi-remains-a-problem/7139' },
  { figure: '71.9%', what: 'of 1,110 US consumers said they would use Google to research a lawyer in 2026, down from 86.7% the year before. 41.9% said they would use ChatGPT, up from 28.1%, and 50.1% at least one AI answer engine.',
    who: 'iLawyer Marketing (a law firm SEO agency), 2026, via press release', interest: 'sells',
    url: 'https://www.financialcontent.com/article/abnewswire-2026-7-14-google-usage-for-attorney-research-drops-15-points-as-chatgpt-climbs-to-42' },
  { figure: '45%', what: 'of US consumers use ChatGPT or a similar tool to get local business recommendations, up from 6% a year earlier. Google fell to 71% from 83%. All local businesses, not lawyers.',
    who: 'BrightLocal, Local Consumer Review Survey 2026', interest: 'sells',
    url: 'https://www.brightlocal.com/research/local-consumer-review-survey/' },
  { figure: '3 in 10, 5 in 10', what: 'Of consumers who hired an attorney, three in ten hired within 3 days of realising they needed one, and five in ten within a week.',
    who: 'Martindale-Avvo, 2023', interest: 'sells',
    url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '78.9%', what: 'of those who ended up hiring a lawyer had contacted more than one first. A 2026 release from the same publisher says 86% of those who contact a lawyer contact two or more.',
    who: 'Martindale-Avvo, 2023 and 2026 (n=1,230)', interest: 'sells',
    url: 'https://app.qwoted.com/press_releases/consumers-are-auditioning-multiple-law-firms-at-once-half-of-firms-are-answering-too-late-647ecb5f-e795-43a5-9d0a-bd86e987a786' },
];

export const REVIEWS: Stat[] = [
  { figure: '97%', what: 'of US consumers read online reviews for local businesses, and 41% say they always do. 68% will only use a business rated 4 stars or higher, and 31% only one rated 4.5 or higher.',
    who: 'BrightLocal, Local Consumer Review Survey 2026, all local businesses', interest: 'sells',
    url: 'https://www.brightlocal.com/research/local-consumer-review-survey/' },
  { figure: '47%', what: 'will not use a local business with fewer than 20 reviews. Only 9% would use one with five or fewer.',
    who: 'BrightLocal, 2026, all local businesses', interest: 'sells',
    url: 'https://www.brightlocal.com/research/local-consumer-review-survey/' },
  { figure: '61.0%', what: 'of legal consumers want to see more than 10 reviews before hiring an attorney. Only 16.8% said 10 or fewer would do.',
    who: 'Martindale-Avvo, 2023', interest: 'sells',
    url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '24.2% against 7.0%', what: 'The average score trusted most was 4.75 to 4.99. An exact 5.0 was trusted most by only 7.0%.',
    who: 'Martindale-Avvo, 2023', interest: 'sells',
    url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '82%', what: 'of people who contacted an attorney after learning of them online relied on online reviews. Nearly 40% said reviews were their primary source of information.',
    who: 'FindLaw (Thomson Reuters), 2024, around 2,000 consumers', interest: 'sells',
    url: 'https://www.findlaw.com/lawyer-marketing/blog/key-takeaways-from-the-2024-us-consumer-legal-needs-survey/' },
  { figure: '76%', what: 'of 1,068 US adults who hired a lawyer in the past three years checked Google reviews, and 50% began their online research with Google Search. When asked what triggered them to get in touch, 28% named a trusted recommendation, 23% credentials and 19% reviews.',
    who: 'LocalImpact, March 2026', interest: 'sells',
    url: 'https://localimpact.com/research/how-clients-choose-law-firms' },
  { figure: '51%', what: 'say reviews describing a situation like their own make them more likely to reach out. 36% cite a high star rating and 27% a high number of reviews.',
    who: 'Martindale-Avvo, 2026, via press release', interest: 'sells',
    url: 'https://app.qwoted.com/press_releases/consumers-are-auditioning-multiple-law-firms-at-once-half-of-firms-are-answering-too-late-647ecb5f-e795-43a5-9d0a-bd86e987a786' },
  { figure: '14', what: 'The median number of reviews on the Google Business Profiles of injury attorneys in 426 US cities. 17% of the listings had none.',
    who: 'Rankings.io (a law firm marketing agency), May 2025', interest: 'sells',
    url: 'https://rankings.io/google-my-business-ranking-study' },
  { figure: '47 against 38', what: 'Businesses in the top 3 local positions averaged 47 Google reviews, against 38 for positions 7 to 10. Across 26 industries, not law.',
    who: 'BrightLocal, Google Reviews Study, October 2025', interest: 'sells',
    url: 'https://www.brightlocal.com/research/google-reviews/' },
];

export const SPEED: Stat[] = [
  { figure: 'More than 80%', what: 'of legal consumers will contact another attorney if they hear nothing in 48 hours. 40.4% will if nothing comes in 24 hours, and 18.6% would wait 8 hours or less.',
    who: 'Martindale-Avvo, 2023', interest: 'sells',
    url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '31.6%', what: 'of consumers who did not hire a lawyer said the attorneys they contacted did not respond. In the 2022 survey it was 14.0%.',
    who: 'Martindale-Avvo, 2023 against 2022', interest: 'sells',
    url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '64% against 53%', what: 'of legal consumers expect a reply within 24 hours, and about 53% actually receive one. 12% wait a week or more.',
    who: 'Martindale-Avvo, 2026, n=1,230, via press release', interest: 'sells',
    url: 'https://app.qwoted.com/press_releases/consumers-are-auditioning-multiple-law-firms-at-once-half-of-firms-are-answering-too-late-647ecb5f-e795-43a5-9d0a-bd86e987a786' },
  { figure: '67% and 48%', what: 'In a secret-shopper test, 67% of firms did not respond to an email enquiry, and 48% either did not answer the phone or did not call back.',
    who: 'Clio, Legal Trends Report 2024, as reported by Above the Law', interest: 'sells',
    url: 'https://abovethelaw.com/2024/10/law-firms-failing-at-the-single-most-basic-lawyering-task/' },
  { figure: '54%', what: 'of legal consumers made first contact with the attorney by a phone call from a mobile. 60% of those who wrote by email, form or text expected an answer the same business day.',
    who: 'FindLaw (Thomson Reuters), 2024', interest: 'sells',
    url: 'https://www.findlaw.com/lawyer-marketing/blog/the-legal-consumer-isnt-just-any-consumer/' },
  { figure: '64% against 12%', what: 'Qualified leads converted to a booked next step 64% of the time when real-time booking was offered and 12% without it, 7% after hours. About one call in five reached a law firm after hours.',
    who: 'Smith.ai, over three million calls its own clients handled', interest: 'sells',
    url: 'https://www.lawnext.com/2026/10/new-data-from-3-2-million-law-firm-calls-reveals-what-converts-callers-into-clients.html' },
];

export const SEARCH: Stat[] = [
  { figure: '23.6%', what: 'of legal queries showed an AI Overview, against 20.5% of all searches. 23.1% for the Law and Government category. Desktop results, September 2025, 146 million results.',
    who: 'Ahrefs', interest: 'sells',
    url: 'https://ahrefs.com/blog/ai-overview-triggers/' },
  { figure: 'About 20%', what: 'of more than 300 legal-service queries showed an AI Overview, tested with a VPN, no personalisation and varied locations.',
    who: 'FindLaw (Thomson Reuters), white paper, March 2026', interest: 'sells',
    url: 'https://www.findlaw.com/lawyer-marketing/white-papers/website-visibility-in-google-ai-search-major-ai-tools-for-legal-services-queries/' },
  { figure: 'Under 3%', what: 'of the keywords that triggered an AI Overview on desktop were transactional. 80% were informational.',
    who: 'Semrush, September 2024', interest: 'sells',
    url: 'https://www.semrush.com/blog/ai-overviews-study/' },
  { figure: '8% against 15%', what: 'Google users who saw an AI summary clicked a traditional result in 8% of visits. When no summary appeared, they clicked in 15%.',
    who: 'Pew Research Center, browsing data from March 2025', interest: 'indep',
    url: 'https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/' },
  { figure: '58% lower', what: 'click-through rate for the top page on informational keywords with an AI Overview, December 2025 against a no-AI-Overview forecast. Its March 2025 version of the study had found 34.5%.',
    who: 'Ahrefs, 300,000 informational keywords, desktop', interest: 'sells',
    url: 'https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/' },
  { figure: '1.31% to 2.36%', what: 'Organic click-through rate on queries with an AI Overview fell to a low of 1.31% in December 2025 and recovered to 2.36% by February 2026. Its earlier update had found a 61% fall.',
    who: 'Seer Interactive, 53 brands, 5.5 million queries', interest: 'sells',
    url: 'https://seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update' },
  { figure: '27.6%, 27%, 7.1%', what: 'The click-through rate of position 1 depends on whose study it is. Backlinko found 27.6% on undated data. Sistrix found just over 27% in Germany, and 11% where an AI Overview shows. First Page Sage found 7.1% blended on its own clients, 22.6% without an AI answer and 3.6% with one.',
    who: 'Backlinko (Semrush), Sistrix, First Page Sage', interest: 'sells',
    url: 'https://backlinko.com/google-ctr-stats' },
  { figure: '58.5%', what: 'of US Google searches in 2024 ended without a click, and only 360 of every 1,000 searches sent a click to the open web.',
    who: 'SparkToro and Datos, panel data to May 2024', interest: 'sells',
    url: 'https://sparktoro.com/blog/2024-zero-click-search-study-for-every-1000-us-google-searches-only-374-clicks-go-to-the-open-web-in-the-eu-its-360/' },
  { figure: '0.60%', what: 'The share of tracked web traffic that came from AI chatbots in November 2026, across 126,535 sites. An agency reported 0.47% of sessions for its law firm clients over the 12 months to May 2026, with the sample not stated.',
    who: 'Ahrefs benchmark, and Great Jakes', interest: 'sells',
    url: 'https://ahrefs.com/benchmarks/ai-vs-search' },
  { figure: 'First', what: 'In a survey of 47 local search experts, the primary Google Business Profile category ranked first among local pack factors, ahead of proximity and keywords in the business name.',
    who: 'Whitespark, Local Search Ranking Factors 2026', interest: 'sells',
    url: 'https://whitespark.ca/local-search-ranking-factors/' },
];

export const MONEY: Stat[] = [
  { figure: '1% to 5%', what: 'of annual revenue is what about half of US firms spent on marketing. A little over a third spent 1% or less, and 14% spent 6% to 10%, nearly all of them with fewer than 20 lawyers.',
    who: 'Best Law Firms, 2025, more than 4,800 firms', interest: 'sells',
    url: 'https://www.bestlawfirms.com/articles/law-firms-avoiding-marketing-cuts-but-roi-remains-a-problem/7139' },
  { figure: '16.5% against 5%', what: 'Law firms growing at least 20% a year over three years spent 16.5% of revenue on marketing, against about 5% for firms with no growth. A cross-industry cut of the 2025 edition has 10% against 5%, excluding salaries.',
    who: 'Hinge Research Institute, High Growth Study 2024 and 2025', interest: 'sells',
    url: 'https://www.lexisnexis.com/en-us/products/interaction/blog/New-Study-Finds-High-Growth-Law-Firms-Invest-3X-More-Budget-in-Marketing-Find-Out-How-Now.page' },
  { figure: '$17,500', what: 'The median annual marketing budget for firms with fewer than 20 lawyers. $156,000 for 20 to 50, $350,000 for 50 to 100, $1.4 million for 100 or more, and $220,000 across all firms. Reported in 2024, survey year not stated.',
    who: 'Best Law Firms, more than 3,700 firms', interest: 'sells',
    url: 'https://bestlawfirms.com/articles/bridging-marketing-gap-large-small-firms/6210' },
  { figure: '27%', what: 'of small firms spent under $2,500 a year on marketing and advertising in 2023, down from 35% two years earlier. 93% did some marketing or advertising.',
    who: 'Thomson Reuters, State of Small Law Firms 2023, via FindLaw', interest: 'sells',
    url: 'https://www.findlaw.com/lawyer-marketing/blog/small-law-firms-the-current-state-of-marketing-and-areas-of-opportunity/' },
  { figure: '35%', what: 'of firms said their marketing budget rose. 24% of solo practices cut it, and 56% of solos held it flat.',
    who: 'Best Law Firms, 2025', interest: 'sells',
    url: 'https://www.bestlawfirms.com/articles/law-firms-avoiding-marketing-cuts-but-roi-remains-a-problem/7139' },
  { figure: '37%', what: 'of firms have the systems to track marketing ROI. About a quarter do not measure it but would like to, a quarter are not interested, and nearly one in five do not know what their firm does.',
    who: 'Best Law Firms, 2025', interest: 'sells',
    url: 'https://www.bestlawfirms.com/articles/law-firms-avoiding-marketing-cuts-but-roi-remains-a-problem/7139' },
  { figure: '68%', what: 'of firms under 50 lawyers have no written marketing or business development plan. 53% of solos reject having one.',
    who: 'Best Law Firms, 2025', interest: 'sells',
    url: 'https://www.bestlawfirms.com/articles/law-firms-avoiding-marketing-cuts-but-roi-remains-a-problem/7139' },
  { figure: '75%, 60%, 50%, 46%', what: 'of firms used a website, events and speaking, social media content and print advertising in 2025. SEO was the only digital channel with double-digit growth among US firms.',
    who: 'Best Law Firms, 2025', interest: 'sells',
    url: 'https://www.bestlawfirms.com/articles/law-firms-avoiding-marketing-cuts-but-roi-remains-a-problem/7139' },
  { figure: 'About 10%', what: 'of firms used an outside agency for marketing and just under 30% a hybrid model. About half handled it in-house, mostly one person. A 2022 sponsored survey found that 83% outsource some of it, which measures something broader.',
    who: 'Best Law Firms, 2024, and CallRail, 2022', interest: 'sells',
    url: 'https://abajournal.com/advertising/article/new-callrail-data-unveils-marketing-priorities-for-modern-law-firms' },
];

export const ADS: Stat[] = [
  { figure: '$9.87 against $5.42', what: 'Attorneys and legal services had the highest average cost per click of any industry in the 2026 search benchmarks, against $5.42 across all industries. The 2025 edition had $8.58 against $5.26.',
    who: 'WordStream by LocaliQ, campaigns April 2025 to March 2026, read via PPC Land', interest: 'sells',
    url: 'https://ppc.land/google-ads-cpl-drops-for-first-time-since-2020-as-cpc-hits-5-42/' },
  { figure: '$131.63 and 5.55%', what: 'Legal cost per lead was the highest of any industry, against $66.69 for all industries. The legal conversion rate was 5.55% against 8.18% overall. Some write-ups attach the same $131.63 to the 2025 edition.',
    who: 'WordStream by LocaliQ, 2026, read via PPC Land', interest: 'sells',
    url: 'https://ppc.land/google-ads-cpl-drops-for-first-time-since-2020-as-cpc-hits-5-42/' },
  { figure: '$9.30 and $159.17', what: 'Personal injury: cost per click and cost per lead, the highest lead cost of the legal subcategories. Criminal law was $12.30 and $101.49, family law $7.69 and $103.54, estate and probate $7.92 and $72.24. The page looks recent, but the data are campaigns from April 2022 to March 2023.',
    who: 'LocaliQ, legal search advertising benchmarks', interest: 'sells',
    url: 'https://localiq.com/blog/legal-search-advertising-benchmarks/' },
  { figure: '17.52%', what: 'of the 10,000 most expensive Google Ads keywords in Ahrefs\' database are legal, the largest share of any industry. One example, a Los Angeles slip and fall attorney keyword, was at a $100 cost per click.',
    who: 'Ahrefs, updated November 2026', interest: 'sells',
    url: 'https://ahrefs.com/blog/most-expensive-keywords/' },
  { figure: '$142 on average', what: 'Across the top 100 personal injury keywords by cost per click, the average on Google Keyword Planner\'s low range was $142, running from $22.04 to $620.',
    who: 'Fraud Blocker (click-fraud software), compiled February 2026', interest: 'sells',
    url: 'https://fraudblocker.com/articles/top-legal-keywords' },
  { figure: 'Per valid lead', what: 'Google charges Local Services Ads advertisers for a valid lead and not a click. A lead can be an answered call, a text, an email, a voicemail or a booking request. A repeat contact from the same number or email within 15 days is not charged again.',
    who: 'Google, Local Services Ads help pages, read December 2026', interest: 'sells',
    url: 'https://support.google.com/localservices/answer/7195435' },
  { figure: '$165, about $350', what: 'The median cost of a qualified lead from Local Services Ads was about $165 on one agency\'s client data, with a range of $35 to $500, and personal injury around $350. About two in three leads qualified, and about one in 13 qualified leads became a signed case.',
    who: 'Grow Law (a law firm marketing agency), 12 months to October 2026', interest: 'sells',
    url: 'https://growlaw.co/blog/lsa-for-personal-injury-lawyers' },
  { figure: '$3,209 and $1,349', what: 'The average monthly SEO retainer from agencies and from freelancers, in a survey of 439 SEO providers. Not specific to law.',
    who: 'Ahrefs, survey page updated August 2024', interest: 'sells',
    url: 'https://ahrefs.com/blog/seo-pricing/' },
];

export const SITES: Stat[] = [
  { figure: '48% and 56%', what: 'of mobile and desktop sites passed all three Core Web Vitals in July 2025. WordPress sites passed on mobile at 45%, against 74% for Wix and 85% for Duda.',
    who: 'HTTP Archive, Web Almanac 2025', interest: 'indep',
    url: 'https://almanac.httparchive.org/en/2025/performance' },
  { figure: '8.20 seconds', what: 'The average Largest Contentful Paint across 233 US personal injury firm sites crawled in July 2026, against Google\'s 2.5 second threshold. An average, which slow outliers pull up.',
    who: 'Webtonic (a marketing agency)', interest: 'sells',
    url: 'https://www.webtonic.io/blog/personal-injury-law-technical-seo-statistics' },
  { figure: '95.9%', what: 'of one million home pages had detectable WCAG 2 failures, averaging 56.1 errors a page. Not specific to law.',
    who: 'WebAIM, February 2026', interest: 'indep',
    url: 'https://webaim.org/projects/million/' },
  { figure: '5,114', what: 'digital accessibility lawsuits were filed in 2025, 64% of them against companies with under $25 million in revenue. Not specific to law.',
    who: 'UsableNet, 2025 year-end report', interest: 'sells',
    url: 'https://info.usablenet.com/2025-year-end-digital-accessibility-lawsuit-report-plain-text' },
  { figure: '30%', what: 'of responding lawyers used AI, from 18% of solos to 46% of firms with 100 or more attorneys.',
    who: 'American Bar Association, 2024 Legal Technology Survey', interest: 'indep',
    url: 'https://www.abajournal.com/web/article/aba-tech-report-finds-that-ai-adoption-is-growing-but-some-are-hesitant' },
];

/** Figures that circulate and that we did not use, with the reason. */
export const NOT_USED: { claim: string; why: string; url?: string }[] = [
  { claim: 'About 78% of legal searches show an AI Overview.',
    why: 'Legal marketing blogs repeat it without a source. Ahrefs measured 23.6% for legal queries and FindLaw about 20%.',
    url: 'https://ahrefs.com/blog/ai-overview-triggers/' },
  { claim: 'A signed personal injury case costs $468.',
    why: 'It is attributed to an analysis of $3.3 million across 13 firms, with $284 a lead and a 7% conversion rate. Those two inputs give about $4,057, not $468. Other sources put it between $2,500 and $8,800.' },
  { claim: 'Position 1 gets 27.6% of clicks.',
    why: 'The study is undated, mixes query types and is general, not legal. Other studies give 11% or 7.1% for the same position.' },
  { claim: 'The legal PPC benchmarks on LocaliQ\'s page are 2024 or 2025 data.',
    why: 'The practice-area table is campaigns from April 2022 to March 2023, whatever the page title says.' },
  { claim: '70% of people choose whoever responds first.',
    why: 'It comes from a call-answering company and covers all industries, not law. The law-specific figures we trust are the Martindale-Avvo ones above.' },
  { claim: 'Law firms average 16 Google reviews.',
    why: 'Traced to a 2018 write-up of an older BrightLocal study. The newer BrightLocal study has no legal category.' },
];

export const STEPS: { title: string; body: string }[] = [
  { title: 'Treat a referral as the start of a search, not the end of one',
    body: 'Firms say referrals bring most of their work. Consumers say that when they get one, close to half then look the lawyer up online. Both are true: the referral brings the name, and your website, reviews and directory profiles decide whether the person calls.' },
  { title: 'Answer the same day, and say how fast you answer',
    body: 'This is the cheapest improvement the data points to. Over 80% of consumers said they would try another lawyer after 48 hours of silence, and in a secret-shopper test about two thirds of firms never answered an email. No advertising budget fixes a lead that nobody answers.' },
  { title: 'Aim for more than ten reviews and about 4.5 stars, and do not chase a perfect score',
    body: 'Most consumers want more than ten reviews, and a score between 4.75 and 4.99 was trusted more often than a flat 5.0. What you may do to get reviews is limited by your bar and by Google. We cover that in <a href="/blog/google-reviews-for-law-firms/">Google reviews for law firms</a>.' },
  { title: 'Find your own cost per signed case before you trust anyone else\'s',
    body: 'The published figures differ by a factor of ten and the cheap ones do not always add up. Only 37% of firms say they can track marketing return. Counting leads, signed cases and spend for one quarter gives you a number that is yours.' },
  { title: 'Budget for search that is shrinking in clicks and growing in questions',
    body: 'The studies disagree on how far an AI Overview cuts clicks, from a 58% drop to a partial recovery. They agree that AI referrals are still under 1% of traffic while more consumers say they would ask an assistant. See <a href="/blog/get-your-law-firm-cited-by-ai/">getting a law firm cited by AI</a>.' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'What percentage of revenue should a law firm spend on marketing?',
    a: 'There is no single answer, and the surveys disagree because they ask different firms. In the largest recent one, from a rankings publisher, about half of firms spent 1% to 5% of revenue and 14% spent 6% to 10%. Law firms growing at least 20% a year spent about 16.5% in a Hinge study. Neither number tells you what is right for your firm, because neither shows what the spending returned.' },
  { q: 'How much does a click cost for law firm Google Ads?',
    a: 'The median across all legal campaigns was $9.87 in the 2026 benchmarks, the highest of any industry. That is a median over campaigns and keywords. The expensive personal injury keywords cost far more: one study of the top 100 had an average of $142 and a range from $22 to $620. Always check whether a figure is a category median or a single keyword.' },
  { q: 'How many Google reviews does a law firm need?',
    a: 'In one survey of legal consumers, 61% wanted more than ten before hiring. A broader survey of local businesses found 47% would not use one with fewer than 20. The median injury attorney profile in a 426-city study had 14, and 17% had none, so reaching 20 puts a firm above the median.' },
  { q: 'How fast should a law firm answer a new enquiry?',
    a: 'In the 2023 Martindale-Avvo survey, over 80% of consumers said they would contact another lawyer after 48 hours of silence and 40% after 24 hours. 64% of consumers in the 2026 survey expected a reply within a day. The same working day is the target the data supports.' },
  { q: 'Do AI Overviews mean law firms should stop doing SEO?',
    a: 'Nothing in the studies says so. AI Overviews appeared on roughly a fifth to a quarter of legal queries in the two measurements we found. Across all searches they showed mostly on informational queries and rarely on transactional ones, which is where someone ready to hire searches. Clicks on queries that show one are lower, though one study saw them recover. Google says its guidance for being included is the same as for search.' },
  { q: 'Where do law firm clients come from?',
    a: 'Firms say mostly from referrals: 58% of firms said referrals and word of mouth brought more than half of their new business. Consumers say they also search online, and many check a lawyer online after a recommendation. Both can be true at once, because a referral often ends with a search.' },
];
