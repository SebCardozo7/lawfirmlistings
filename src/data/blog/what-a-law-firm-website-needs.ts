/**
 * What a law firm website needs: twelve things, each with the evidence for it.
 *
 * Every row was read at the page named beside it, on READ or on the date that page carries. The
 * column that matters is the last one. Nearly everything written about law firm websites comes
 * from somebody who sells them, so each row says whether the source sells to law firms. A "No"
 * does not mean the source sells nothing, only that it is not selling this to a firm.
 *
 * Where the only evidence is a seller's survey, or there is none, the article says so under the
 * table and does not fill the gap with a statistic from somewhere else.
 *
 * Not used, because it could not be read or traced: the ABA Model Rules text (americanbar.org
 * refused), Florida's rule text from the bar itself, the Seyfarth count of website lawsuits, any
 * Clio figure newer than 2019, the Harvard Business Review lead-response study, and any count of
 * accessibility suits against law firm sites in particular, which we could not find.
 */
import type { Stat } from './law-firm-marketing-statistics';

export const READ = '2027-01-01';

export const SPEED: Stat[] = [
  { figure: '2.5 s, 200 ms, 0.1', what: 'Google\'s "good" thresholds for the three Core Web Vitals: the largest element loads in 2.5 seconds or less, the page answers a tap within 200 milliseconds, and it does not shift by more than 0.1. A page passes when at least three quarters of its visits meet them, measured on mobile and desktop separately.',
    who: 'web.dev (Google)', interest: 'indep', url: 'https://web.dev/articles/vitals' },
  { figure: '48%', what: 'of websites passed all three Core Web Vitals on mobile in July 2025. 56% did on desktop.',
    who: 'HTTP Archive Web Almanac 2025, sites with Chrome field data', interest: 'indep', url: 'https://almanac.httparchive.org/en/2025/performance' },
  { figure: 'Used, not weighed', what: 'Google says its ranking systems use Core Web Vitals, that no single signal makes up page experience, and that the other page experience aspects do not directly help a site rank higher. It gives no weight.',
    who: 'Google Search Central', interest: 'indep', url: 'https://developers.google.com/search/docs/appearance/page-experience' },
  { figure: '91% and 16%', what: 'of US adults own a smartphone, and 16% are smartphone-only internet users with no home broadband.',
    who: 'Pew Research Center, 5,511 US adults, 2026', interest: 'indep', url: 'https://www.pewresearch.org/internet/fact-sheet/mobile/' },
  { figure: 'Mobile version', what: 'Google indexes and ranks using the mobile version of a page. The mobile version has to carry the same main content, structured data and title and description as the desktop one.',
    who: 'Google Search Central', interest: 'indep', url: 'https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing' },
];

export const SECURE: Stat[] = [
  { figure: '97.3%', what: 'of mobile home pages were served over HTTPS in the 2025 crawl. 97.5% on desktop.',
    who: 'HTTP Archive Web Almanac 2025', interest: 'indep', url: 'https://almanac.httparchive.org/en/2025/security' },
  { figure: 'Under 1%', what: 'In 2014 Google called HTTPS a "very lightweight" ranking signal that affected fewer than 1% of global queries. Its current page experience documentation does not say HTTPS helps a site rank.',
    who: 'Google Search Central blog, 2014', interest: 'indep', url: 'https://developers.google.com/search/blog/2014/08/https-as-ranking-signal' },
  { figure: '37.5%', what: 'of all websites run WordPress, and 57.1% of the sites whose content system is known, as of 1 January 2027.',
    who: 'W3Techs', interest: 'sells', url: 'https://w3techs.com/technologies/details/cm-wordpress' },
  { figure: '11,334', what: 'new vulnerabilities were reported in the WordPress ecosystem in 2025, up 42% on 2024. 91% were in plugins, 9% in themes and 6 in WordPress itself. 46% had no fix when they were disclosed.',
    who: 'Patchstack, State of WordPress Security 2026', interest: 'sells', url: 'https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/' },
  { figure: 'Hacked content', what: 'Google names content placed on a site without permission, through injected code, pages or redirects, as a category of spam.',
    who: 'Google Search Central, spam policies', interest: 'indep', url: 'https://developers.google.com/search/docs/essentials/spam-policies' },
];

export const PAGES: Stat[] = [
  { figure: 'Rank 24 of 187', what: 'A dedicated page for each service came 24th among the factors 47 local search experts scored for the local map results. It is their opinion of what helps, not a measurement.',
    who: 'Whitespark, Local Search Ranking Factors, published November 2025', interest: 'sells', url: 'https://whitespark.ca/local-search-ranking-factors/' },
  { figure: 'Doorway pages', what: 'Google treats as spam pages made to rank for similar queries, and its examples include several pages aimed at different cities that send the visitor to the same place. One real page per practice area is not what the policy describes.',
    who: 'Google Search Central, spam policies', interest: 'indep', url: 'https://developers.google.com/search/docs/essentials/spam-policies' },
  { figure: 'Expertise first', what: 'The top factors consumers named in choosing an attorney were expertise, specialization, cost and overall reputation, with expertise the most important.',
    who: 'FindLaw (Thomson Reuters), 2024 survey of 2,000 US adults', interest: 'sells', url: 'https://www.findlaw.com/lawyer-marketing/blog/the-2024-u-s-consumer-legal-needs-survey-what-attorneys-need-to-know/' },
];

export const LAWYERS: Stat[] = [
  { figure: '48%', what: 'of consumers wanted to know more about an attorney\'s years of experience before contacting one.',
    who: 'Martindale-Avvo (LexisNexis), 2022, 600+ consumers', interest: 'sells', url: 'https://prnewswire.com/news-releases/latest-martindale-avvo-consumer-study-reiterates-the-importance-of-an-online-presence-to-attract-legal-consumers-301663116.html' },
  { figure: 'Bylines', what: 'Google says it helps when it is clear who wrote the content, expects bylines where a reader would expect one, and says a byline should lead to background about the author. It also says E-E-A-T is not itself a ranking factor.',
    who: 'Google Search Central, helpful content', interest: 'indep', url: 'https://developers.google.com/search/docs/fundamentals/creating-helpful-content' },
  { figure: 'Individual practitioners', what: 'In Google\'s Business Profile rules a lawyer counts as an individual practitioner. A lawyer can have their own profile only if they are public-facing and reachable at the verified location, and where several lawyers share an address the firm profile comes first.',
    who: 'Google Business Profile Help', interest: 'indep', url: 'https://support.google.com/business/answer/3038177' },
  { figure: 'Name and place', what: 'Texas requires an advertisement for legal services to give the name of a responsible lawyer and the firm\'s primary practice location. The rule covers the whole website, though only the home page may need to be filed with the bar.',
    who: 'State Bar of Texas, Rule 7.02(a)', interest: 'indep', url: 'https://www.texasbar.com/AM/Template.cfm?Section=Home&ContentID=27271&Template=/CM/ContentDisplay.cfm' },
];

export const CONTACT: Stat[] = [
  { figure: 'Local number', what: 'Google wants the number on a profile to connect to that business location, prefers a local number to a central call centre where that is possible, and does not allow a premium-rate one.',
    who: 'Google Business Profile Help', interest: 'indep', url: 'https://support.google.com/business/answer/3038177' },
  { figure: '56%', what: 'of 500 law firms phoned by a researcher answered. 39% went to voicemail, and 57% of those had not called back within 72 hours. 5% did not pick up at all.',
    who: 'Clio, Legal Trends Report 2019', interest: 'sells', url: 'https://dcbar.org/getmedia/a7bbe4b0-eec7-4fc7-8c85-485853c235ab/Clio-2019-Legal-Trends-Report' },
];

export const INTAKE: Stat[] = [
  { figure: '60%', what: 'of 1,000 US law firms emailed an inquiry never replied. Of those that did, 82% answered within 24 hours, 11% after 24 hours and 7% after 72.',
    who: 'Clio, Legal Trends Report 2019', interest: 'sells', url: 'https://dcbar.org/getmedia/a7bbe4b0-eec7-4fc7-8c85-485853c235ab/Clio-2019-Legal-Trends-Report' },
  { figure: '79%', what: 'of consumers expected a reply to a phone message or email within 24 hours: 10% within an hour, 24% within a few hours and 45% within a day.',
    who: 'Clio, 2019, 2,000 US consumers', interest: 'sells', url: 'https://dcbar.org/getmedia/a7bbe4b0-eec7-4fc7-8c85-485853c235ab/Clio-2019-Legal-Trends-Report' },
  { figure: '57% and 42%', what: '57% of consumers who had shopped for a lawyer contacted more than one firm. 42% of those surveyed said that if they like the first lawyer they speak to they will not speak to any others.',
    who: 'Clio, 2019', interest: 'sells', url: 'https://dcbar.org/getmedia/a7bbe4b0-eec7-4fc7-8c85-485853c235ab/Clio-2019-Legal-Trends-Report' },
  { figure: '11.3 fields', what: 'is the average number of form fields in an online shop\'s checkout. Baymard found most need only 8, and that the number of fields matters more than the number of steps. This is shopping, not legal intake.',
    who: 'Baymard Institute, 344 ecommerce sites, 2024', interest: 'indep', url: 'https://baymard.com/blog/checkout-flow-average-form-fields' },
  { figure: 'Two warnings', what: 'Wisconsin\'s ethics opinion says a lawyer who invites people to write by email or web form should warn, separately and clearly, that sending a message does not create a lawyer-client relationship and that the message is not confidential.',
    who: 'State Bar of Wisconsin, Ethics Opinion EF-11-03', interest: 'indep', url: 'https://www.wisbar.org/formembers/ethics/Ethics%20Opinions/EF-11-03.pdf' },
];

export const FEES: Stat[] = [
  { figure: '76%, 74%, 80%', what: 'of consumers said it was important to get a clear sense of how much their legal issue could cost, to know what the whole process would look like, and to understand how to proceed.',
    who: 'Clio, 2019, 2,000 US consumers', interest: 'sells', url: 'https://dcbar.org/getmedia/a7bbe4b0-eec7-4fc7-8c85-485853c235ab/Clio-2019-Legal-Trends-Report' },
  { figure: '58%', what: 'wanted to know more about pricing and fees before contacting an attorney. It was the item most often named, ahead of responsiveness (54%) and years of experience (48%).',
    who: 'Martindale-Avvo (LexisNexis), 2022, 600+ consumers', interest: 'sells', url: 'https://prnewswire.com/news-releases/latest-martindale-avvo-consumer-study-reiterates-the-importance-of-an-online-presence-to-attract-legal-consumers-301663116.html' },
  { figure: 'Expenses and fees', what: 'Texas requires an advertisement that mentions a contingent fee to say whether the client will also owe expenses, and holds the lawyer to an advertised fee or range for as long as it is expected to be in circulation.',
    who: 'State Bar of Texas, Rule 7.02(c) and (d)', interest: 'indep', url: 'https://www.texasbar.com/AM/Template.cfm?Section=Home&ContentID=27271&Template=/CM/ContentDisplay.cfm' },
];

export const REVIEWS: Stat[] = [
  { figure: '97%, 71%', what: 'of consumers read online reviews for local businesses, and 71% use Google for them. 68% will only use a business rated four stars or more, and 31% only one at 4.5 or more. Local businesses in general, not lawyers.',
    who: 'BrightLocal, 2026, 1,002 US adults', interest: 'sells', url: 'https://www.brightlocal.com/research/local-consumer-review-survey/' },
  { figure: '82%', what: 'of people who contacted an attorney they found online relied on online reviews, and nearly 40% of them said reviews were their main source for choosing whom to contact.',
    who: 'FindLaw (Thomson Reuters), 2024', interest: 'sells', url: 'https://www.findlaw.com/lawyer-marketing/blog/key-takeaways-from-the-2024-us-consumer-legal-needs-survey/' },
  { figure: 'No stars', what: 'Google does not show star ratings for a LocalBusiness or Organization page when the business controls the reviews about itself. That includes reviews shown through an embedded third-party widget.',
    who: 'Google Search Central, review snippets', interest: 'indep', url: 'https://developers.google.com/search/docs/appearance/structured-data/review-snippet' },
  { figure: '14 August 2024', what: 'The FTC announced a final rule banning fake or AI-generated reviews, paying for reviews of a chosen sentiment, undisclosed insider reviews, and suppressing negative reviews through threats or intimidation.',
    who: 'Federal Trade Commission', interest: 'indep', url: 'https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials' },
];

export const LOCAL: Stat[] = [
  { figure: 'Three things', what: 'Google says local ranking rests mainly on relevance, distance and prominence, that prominence depends partly on links and review counts, and that there is no way to ask for or pay for a better local ranking.',
    who: 'Google Business Profile Help', interest: 'indep', url: 'https://support.google.com/business/answer/7091' },
  { figure: 'Real name', what: 'A profile name has to match the name on the storefront, website and stationery. It may not carry taglines or a description of the services, and it needs a real street address, not a PO box.',
    who: 'Google Business Profile Help', interest: 'indep', url: 'https://support.google.com/business/answer/3038177' },
  { figure: 'Rank 15 and 28', what: 'Matching the name, address and phone on the site to the Google profile came 15th of 187 local-map factors in 47 experts\' scoring. Consistency of listings on Google, Bing and Apple came 28th.',
    who: 'Whitespark, published November 2025', interest: 'sells', url: 'https://whitespark.ca/local-search-ranking-factors/' },
  { figure: 'LegalService', what: 'Schema.org defines LegalService as a business providing legally oriented services, a subtype of LocalBusiness, and marks its older subtype Attorney as deprecated in its favour.',
    who: 'Schema.org', interest: 'indep', url: 'https://schema.org/LegalService' },
  { figure: 'Name and address', what: 'Google\'s LocalBusiness markup page requires a name and an address and recommends a telephone, a URL, coordinates and opening hours. It says to use the most specific subtype, and does not mention LegalService. It does not say structured data helps a page rank.',
    who: 'Google Search Central, LocalBusiness', interest: 'indep', url: 'https://developers.google.com/search/docs/appearance/structured-data/local-business' },
  { figure: '50% and 43%', what: 'of pages used structured data in 2025, and 43% of home pages carried JSON-LD, the format Google recommends.',
    who: 'HTTP Archive Web Almanac 2025', interest: 'indep', url: 'https://almanac.httparchive.org/en/2025/seo' },
];

export const TITLES: Stat[] = [
  { figure: 'Unique, short, plain', what: 'Google says it does not always use the title element as the title it shows, gives no statement that titles are a ranking factor, and advises unique, concise, descriptive titles without stuffing in keywords.',
    who: 'Google Search Central, title links', interest: 'indep', url: 'https://developers.google.com/search/docs/appearance/title-link' },
  { figure: 'A summary', what: 'Meta descriptions are a source for the snippet and nothing more. Google uses one when it is a more accurate summary than the page itself, and says identical descriptions across pages are not helpful.',
    who: 'Google Search Central, snippets', interest: 'indep', url: 'https://developers.google.com/search/docs/appearance/snippet' },
  { figure: '98.5% and 67.2%', what: 'of mobile pages had a title element, and 67.2% had a meta description. 95.2% had a viewport tag.',
    who: 'HTTP Archive Web Almanac 2025', interest: 'indep', url: 'https://almanac.httparchive.org/en/2025/seo' },
];

export const ACCESS: Stat[] = [
  { figure: '95.9%', what: 'of the one million most popular home pages had a detectable WCAG 2 failure, at an average of 56.1 errors a page. Low-contrast text was on 83.9% of them, missing image descriptions on 53.1%. Automated detection only, so the true count is higher.',
    who: 'WebAIM Million, February 2026', interest: 'indep', url: 'https://webaim.org/projects/million/' },
  { figure: '30%', what: 'of sites passed the colour contrast check in the 2025 crawl, and 58% to 59% had form inputs with no label.',
    who: 'HTTP Archive Web Almanac 2025', interest: 'indep', url: 'https://almanac.httparchive.org/en/2025/accessibility' },
  { figure: 'No standard named', what: 'The Department of Justice says a business open to the public must give full and equal enjoyment of what it offers on the web, and that it has no regulation setting detailed technical standards for private businesses.',
    who: 'US Department of Justice, ADA.gov, 2022', interest: 'indep', url: 'https://www.ada.gov/resources/web-guidance/' },
  { figure: 'WCAG 2.1 AA', what: 'is the standard in the DOJ\'s 2024 rule for state and local government websites, with compliance dates of 26 April 2027 for the larger ones. It applies to public entities, not to private law firms.',
    who: 'US Department of Justice, ADA.gov', interest: 'indep', url: 'https://www.ada.gov/resources/web-rule-first-steps/' },
  { figure: 'About 2,500', what: 'federal website accessibility lawsuits were filed in 2024 across all kinds of business, by the count of an article in the ABA\'s Business Law Today. It says DOJ consent orders and court orders cite WCAG 2.1 AA. Its authors are practising lawyers.',
    who: 'American Bar Association, Business Law Today, August 2025', interest: 'indep', url: 'https://businesslawtoday.org/2025/08/digital-accessibility-under-title-iii-of-the-ada-recent-developments-and-risk-mitigation-best-practices/' },
  { figure: '12 December 2024', what: 'WCAG 2.2 became a W3C Recommendation. It does not replace 2.0 or 2.1, and a page that meets 2.2 also meets 2.1.',
    who: 'W3C', interest: 'indep', url: 'https://www.w3.org/TR/WCAG22/' },
];

export const RULES: Stat[] = [
  { figure: '1 June 2026', what: 'New York adopted the 2018 ABA approach. It dropped its requirement for an "Attorney Advertising" label and for a statement that prior results do not guarantee a similar outcome.',
    who: 'New York State Bar Association, amendments to the advertising rules', interest: 'indep', url: 'https://nysba.org/wp-content/uploads/2026/08/The-Amendments-to-the-Advertising-Rules.pdf' },
  { figure: 'Specialist claims', what: 'New York lets a lawyer say they specialize or concentrate in a field based on experience, training or education. Calling yourself a certified specialist needs certification by an approved organisation.',
    who: 'New York State Bar Association', interest: 'indep', url: 'https://nysba.org/wp-content/uploads/2026/08/The-Amendments-to-the-Advertising-Rules.pdf' },
  { figure: 'Rule 7.1', what: 'California bars false or misleading communications. An express guarantee or warranty of results is misleading, and the comments address testimonials and reports of past results.',
    who: 'State Bar of California, Rule 7.1, effective November 2018', interest: 'indep', url: 'https://www.calbar.ca.gov/Portals/0/documents/rules/Rule_7.1-Exec_Summary-Redline.pdf' },
  { figure: 'Rule 7.01', what: 'Texas treats a communication as misleading if it is substantially likely to create unjustified expectations about results, and says a firm name may not be false or misleading.',
    who: 'State Bar of Texas, Rule 7.01', interest: 'indep', url: 'https://www.texasbar.com/AM/Template.cfm?Section=Home&ContentID=27271&Template=/CM/ContentDisplay.cfm' },
  { figure: 'Promises', what: 'The FTC says a company that makes privacy promises, expressly or by implication, must keep them, and must keep security appropriate to the data it holds. It applies to businesses generally.',
    who: 'Federal Trade Commission', interest: 'indep', url: 'https://www.ftc.gov/business-guidance/privacy-security' },
  { figure: '23 states', what: 'had comprehensive consumer privacy laws by the Future of Privacy Forum\'s December 2026 count, four of them enacted in 2026. Other counts give 24, and enacted is not the same as in force.',
    who: 'Future of Privacy Forum', interest: 'indep', url: 'https://fpf.org/blog/fpf-releases-third-annual-report-on-the-state-comprehensive-privacy-law-landscape/' },
];

/** Things firms are told to add. Each is checked against what the company that runs the system says. */
export const CLAIMS: { claim: string; finding: string; who: string; url: string }[] = [
  { claim: 'FAQ markup gets a firm rich results in Google.',
    finding: 'Since 8 August 2023 Google shows FAQ rich results only for well-known government and health sites. Markup on a law firm page will not normally produce one. It does no harm, and the questions are still worth answering on the page.',
    who: 'Google Search Central blog, 2023', url: 'https://developers.google.com/search/blog/2023/08/howto-faq-changes' },
  { claim: 'You need an llms.txt file to be found by AI.',
    finding: 'Google says no special files, markup or AI text files are needed to appear in AI Overviews or AI Mode, and that a page only has to be indexed and eligible for a snippet. Google\'s John Mueller wrote in June 2025 that no AI system uses llms.txt. 2.1% of mobile sites had one in 2025.',
    who: 'Google Search Central; Search Engine Roundtable; HTTP Archive', url: 'https://developers.google.com/search/docs/appearance/ai-features' },
  { claim: 'Blocking GPTBot keeps you out of ChatGPT.',
    finding: 'OpenAI runs three bots and each can be set on its own. OAI-SearchBot finds sites for ChatGPT search, GPTBot collects content that may train models, and ChatGPT-User fetches a page when a person asks. Blocking one does not block the others.',
    who: 'OpenAI', url: 'https://developers.openai.com/api/docs/bots' },
  { claim: 'Blocking Google-Extended takes you out of Google.',
    finding: 'Google says that token controls whether content is used to train and ground its generative AI products, and does not affect inclusion in Search or act as a ranking signal. robots.txt is for managing crawler traffic, not for keeping a page out of Google.',
    who: 'Google', url: 'https://developers.google.com/crawling/docs/google-extended' },
  { claim: 'HTTPS, titles, meta descriptions, structured data and E-E-A-T are ranking factors.',
    finding: 'In the pages we read, Google does not say any of them is. It says HTTPS was a very light signal in 2014, gives no statement on titles or descriptions, says structured data enables rich results, and says E-E-A-T is not itself a ranking factor. Do them because a client sees them, not for a ranking Google has not promised.',
    who: 'Google Search Central', url: 'https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data' },
];

export const NOT_USED: { claim: string; why: string }[] = [
  { claim: 'The text of ABA Model Rules 7.1 to 7.5.',
    why: 'americanbar.org refused our requests. We used state rules we could open, and say which state each is.' },
  { claim: 'Florida\'s advertising rules and checklist, from the Florida Bar.',
    why: 'floridabar.org refused our requests, and the text we found was on a third-party mirror. Florida is left out rather than quoted from a source we could not check.' },
  { claim: 'A count of ADA lawsuits against law firm websites.',
    why: 'We found none. Counts of website accessibility suits exist for all businesses, but the original source would not open and the figure reached us second-hand, so we did not use it.' },
  { claim: 'That a visible phone number or a click-to-call button raises enquiries.',
    why: 'Every figure we found came from a call-tracking or marketing company, and none was independent. It is sensible, and we could not show it.' },
  { claim: 'Current response-time data.',
    why: 'Clio\'s 2019 audit is the only test of law firms replying that we could read in full. It is seven years old. The sellers\' newer reports were behind a block.' },
  { claim: 'That Chrome now warns before opening plain HTTP sites by default.',
    why: 'Google announced it for Chrome 154, due in October 2026. We found the announcement and no report that it shipped.' },
  { claim: 'Whether the California privacy law applies to a given firm.',
    why: 'The state\'s page gives a $25 million revenue threshold, or 100,000 consumers\' data. That threshold is adjusted for inflation and we could not confirm the current figure.' },
];

export const STEPS: { title: string; body: string }[] = [
  { title: 'Run Google\'s own test on your home page first',
    body: 'PageSpeed Insights is free, shows the three Core Web Vitals and gives Lighthouse\'s findings for a phone. A small firm\'s site may show only a lab result, because the field data needs enough visits. See <a href="/blog/best-law-firm-websites/">how the fastest law firm websites in our directory score</a>.' },
  { title: 'Put a lawyer\'s name, a place and a phone number on every page',
    body: 'That is what a client looks for. Google\'s profile rules ask for a local number that connects to the business, and in Texas the advertising rule requires a responsible lawyer\'s name and the firm\'s primary location across the whole site.' },
  { title: 'Answer the form and the phone the same day',
    body: 'The only audit of law firms replying is seven years old, and it found 60% never answered an email. In 2019 a reply within a day already beat most. Reviews come second: <a href="/blog/google-reviews-for-law-firms/">what you may do to get them</a>.' },
  { title: 'Write down what you charge, or how you charge',
    body: 'It is the item consumers most often said they wanted to know, and on most law firm websites it is missing. A percentage, a range or a sentence on how you bill is enough.' },
  { title: 'Read your state\'s advertising rule, not a blog\'s summary of it',
    body: 'The rules differ and they change. New York dropped its label and its results statement in June 2026, and other states still have theirs.' },
  { title: 'Make sure the directories that list you agree with your site',
    body: 'Name, address and phone should match your Business Profile. See <a href="/blog/legal-directories/">which legal directories are worth a listing</a>, and <a href="/cities/">look your firm up in ours</a>, where a profile is free.' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'What should a law firm website include?',
    a: 'A home page and a page for each practice area, a page for each lawyer with their experience and where they are licensed, a phone number that reaches a person, a contact form that says it does not create a lawyer-client relationship, what the firm charges or how it charges, reviews the firm does not control, and the notices the state advertising rule requires. The evidence for each is above.' },
  { q: 'Does website speed affect Google rankings?',
    a: 'Google says its ranking systems use Core Web Vitals, and gives no weight. It also says page experience is not a single signal and that the other parts do not directly help a site rank. Speed is worth having because a slow page loses the visitor, and Google has not promised it is worth more than that.' },
  { q: 'Do law firm websites need to be ADA compliant?',
    a: 'The Department of Justice says a business open to the public must give full and equal enjoyment of what it offers on the web. It has no technical standard for private businesses. Its 2024 rule setting WCAG 2.1 AA applies to state and local governments, and an ABA article says consent orders and court orders cite WCAG 2.1 AA. We found no count of suits against law firm sites in particular.' },
  { q: 'Does a law firm website need a disclaimer?',
    a: 'It depends on the state. New York stopped requiring an "Attorney Advertising" label and a prior-results statement in June 2026. Texas and California bar misleading statements and have their own rules on results. Wisconsin says a contact form should warn that no lawyer-client relationship is formed and that the message is not confidential. Read your own bar\'s rule.' },
  { q: 'Should a law firm add FAQ schema or an llms.txt file?',
    a: 'Neither is needed for Google. FAQ rich results go only to well-known government and health sites, and Google says no special file is required for its AI features. Answering the questions on the page is still worth doing, because a client reads them.' },
  { q: 'How fast should a law firm answer a contact form?',
    a: 'In the only audit we could read in full, 60% of firms never answered an email, and of those that did, 82% replied within 24 hours. 79% of consumers surveyed expected a reply within a day. The audit is from 2019, and we could not read a newer one.' },
];
