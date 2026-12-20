/**
 * Getting a law firm cited by ChatGPT and Google AI Overviews.
 *
 * Every figure and rule here was read on READ at the page named beside it. This field moves
 * faster than any other we write about, so each figure carries its date and its sample, and the
 * page says plainly where two studies disagree instead of picking the number that suits.
 *
 * Things we did not verify and so do not claim: what ABA Formal Opinion 512 says about
 * marketing (the ABA site refused us), any documented case of an AI answer inventing a US law
 * firm, and Cloudflare's default for new sites (its own pages contradict each other).
 */
export const READ = '2026-12-20';

export interface Src { label: string; url: string }

export type Call = 'Allow' | 'Your call' | 'Nothing to set';

export const BOTS: { bot: string; owner: string; does: string; call: Call; note: string; src: Src }[] = [
  { bot: 'OAI-SearchBot', owner: 'OpenAI', does: 'Finds pages for ChatGPT search.', call: 'Allow',
    note: 'Allow it in robots.txt and allow OpenAI\'s published IP ranges at your host or CDN. A robots.txt rule alone is not enough if a firewall blocks the IPs.',
    src: { label: 'OpenAI, crawler documentation', url: 'https://developers.openai.com/api/docs/bots' } },
  { bot: 'GPTBot', owner: 'OpenAI', does: 'Collects content that may train OpenAI\'s models.', call: 'Your call',
    note: 'Independent of OAI-SearchBot, so a site can disallow GPTBot and still appear in ChatGPT search.',
    src: { label: 'OpenAI, crawler documentation', url: 'https://developers.openai.com/api/docs/bots' } },
  { bot: 'ChatGPT-User', owner: 'OpenAI', does: 'Visits a page when a user asks ChatGPT about it.', call: 'Nothing to set',
    note: 'Not an automatic crawler, robots.txt rules may not apply to it, and it does not decide whether you appear in search.',
    src: { label: 'OpenAI, crawler documentation', url: 'https://developers.openai.com/api/docs/bots' } },
  { bot: 'Googlebot', owner: 'Google', does: 'Crawls for Google Search, which feeds AI Overviews and AI Mode.', call: 'Allow',
    note: 'There is no separate crawler for AI Overviews. A page has to be indexed and eligible for a snippet. nosnippet and max-snippet apply to AI features and noindex removes the page from them.',
    src: { label: 'Google, AI features and your website', url: 'https://developers.google.com/search/docs/appearance/ai-features' } },
  { bot: 'Google-Extended', owner: 'Google', does: 'A robots.txt token that limits use of content to train and ground some Google generative AI products, such as the Gemini app.', call: 'Your call',
    note: 'It does not control AI Overviews or AI Mode and is not a ranking signal. Those are managed by the generative AI control in Search Console.',
    src: { label: 'Google, generative AI controls', url: 'https://developers.google.com/search/docs/fundamentals/gen-ai-controls' } },
  { bot: 'Claude-SearchBot', owner: 'Anthropic', does: 'Navigates the web to improve the quality of Claude\'s search results.', call: 'Allow',
    note: 'Anthropic says disabling it prevents indexing for search optimisation.',
    src: { label: 'Anthropic, how site owners can control crawling', url: 'https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler' } },
  { bot: 'ClaudeBot', owner: 'Anthropic', does: 'Collects web content that could contribute to model training.', call: 'Your call',
    note: 'Separate from the search bot.',
    src: { label: 'Anthropic, how site owners can control crawling', url: 'https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler' } },
  { bot: 'Claude-User', owner: 'Anthropic', does: 'Fetches a page when a user asks Claude a question.', call: 'Allow',
    note: 'Anthropic says disabling it may reduce visibility for user-directed web search.',
    src: { label: 'Anthropic, how site owners can control crawling', url: 'https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler' } },
  { bot: 'PerplexityBot', owner: 'Perplexity', does: 'Surfaces and links sites in Perplexity results. Perplexity says it is not used to train models.', call: 'Allow',
    note: 'Its other fetcher, Perplexity-User, acts on a user\'s request and generally ignores robots.txt, so robots.txt alone does not control Perplexity.',
    src: { label: 'Perplexity, crawler documentation', url: 'https://docs.perplexity.ai/docs/resources/perplexity-crawlers' } },
];

/** What studies found drives citations. Each with date, sample and what it cannot tell you. */
export const STUDIES: { who: string; when: string; found: string; caveat: string; url: string }[] = [
  { who: 'Ahrefs, AI Overview citations and rankings', when: 'March 2026 update',
    found: '37.9% of URLs cited in AI Overviews also appeared in the first 10 results for the same search. Its July 2025 study had found 76.1%.',
    caveat: 'Ahrefs attributes the fall to a change in how Google builds the answers, and the old figure is superseded. It is a count, not a cause.',
    url: 'https://ahrefs.com/blog/ai-overview-citations-top-10/' },
  { who: 'BrightEdge, rank overlap across 9 industries', when: 'May 2024 to September 2025',
    found: 'The share of AI Overview citations that also rank organically rose from 32.3% to 54.5%.',
    caveat: 'Counts any organic rank, not just the top 10. Legal is not one of the industries listed. A separate BrightEdge page says about 17% sit in the top 10.',
    url: 'https://www.brightedge.com/resources/weekly-ai-search-insights/rank-overlap-after-16-months-of-aio' },
  { who: 'Ahrefs, 75,000 brands', when: 'May 2025',
    found: 'Brand web mentions correlated most strongly with visibility in AI Overviews (0.664). Backlinks correlated weakly (0.218).',
    caveat: 'A correlation across brands with a Domain Rating above 40. It does not show that getting more mentions causes more citations.',
    url: 'https://ahrefs.com/blog/ai-overview-brand-correlation/' },
  { who: 'SE Ranking, 129,000 domains, ChatGPT only', when: 'November 2025',
    found: 'Referring domains were the strongest predictor of citation. An llms.txt file had negligible impact.',
    caveat: 'Correlation across 20 niches, in one assistant.',
    url: 'https://seranking.com/blog/chatgpt-citation-factors/' },
  { who: 'Ahrefs, most-cited sites in ChatGPT', when: 'November 2026 ranking',
    found: 'Wikipedia led with 10.1% of mentions, Reddit followed with 6.2%, then Consumer Reports, Walmart. YouTube was eighth and the Better Business Bureau seventeenth.',
    caveat: 'All topics, not legal. No legal directory appears in the ranking we read.',
    url: 'https://ahrefs.com/blog/most-cited-domains-in-chatgpt/' },
  { who: 'Profound, 680 million citations', when: 'August 2024 to June 2025',
    found: 'ChatGPT cited Wikipedia most (7.8%), then Reddit. Google AI Overviews cited Reddit (2.2%) and YouTube (1.9%) most. Perplexity cited Reddit (6.6%).',
    caveat: 'The mix differs by platform. A vendor study that is a year and a half old.',
    url: 'https://www.tryprofound.com/blog/ai-platform-citation-patterns' },
  { who: 'Ahrefs, 1,885 pages that added schema', when: 'May 2026',
    found: 'No meaningful citation uplift after adding JSON-LD structured data: AI Overviews -4.6%, AI Mode +2.4%, ChatGPT +2.2%.',
    caveat: 'Pages with schema were cited more often overall, which Ahrefs attributes to site quality and not to the markup.',
    url: 'https://ahrefs.com/blog/schema-ai-citations/' },
];

/** What AI answers cite for lawyer searches specifically. */
export const LEGAL: { who: string; when: string; found: string; caveat: string; url: string }[] = [
  { who: 'Forward Push, about 38,000 AI searches for "best lawyer" queries', when: 'April to June 2026',
    found: 'ChatGPT and Perplexity named the same firms only about 6% of the time. In 30,000+ Perplexity citations, Super Lawyers appeared in 15.6% and Justia in 13.2%. 96% of Perplexity answers cited a legal directory and 68% cited the firm\'s own website.',
    caveat: 'Published by a law-firm marketing agency. 25 practice areas in 15 cities.',
    url: 'https://www.einpresswire.com/article/930058142' },
  { who: '5W Public Relations, personal-injury questions', when: 'October 2026, one day',
    found: 'Of 2,554 citations, company sites were 66.2% and directories and rankings 15.3%. The most-cited sites included Wikipedia, a large firm\'s own site, and Best Lawyers and Super Lawyers pages.',
    caveat: 'A PR agency\'s test of 24 questions across four engines. Small, and measured on a single day.',
    url: 'https://www.5wpr.com/reports/pdf/legal-personal-injury-2-0-5w-r4.pdf' },
  { who: 'Ahrefs, 146 million desktop results', when: 'September 2025',
    found: 'AI Overviews appeared on 23.6% of legal queries and on only 7.9% of local searches such as "dentist near me".',
    caveat: 'Desktop only. Whitespark found AI Overviews on about 70% of personal-injury lawyer queries in Houston, Denver and Phoenix in May 2025, with a different set of queries, so the share depends on what you count.',
    url: 'https://ahrefs.com/blog/ai-overview-triggers/' },
];

/** Are clients asking AI? */
export const USE: { figure: string; what: string; who: string; sample: string; url: string }[] = [
  { figure: '41.9%', what: 'would use ChatGPT to research a lawyer, up from 28.1% in 2025 and 9% in 2023', who: 'iLawyerMarketing, 2026', sample: '1,110 US adults. Stated intent, from a law-firm marketing agency. 71.9% would use Google, down from 86.7%.', url: 'https://www.ilawyermarketing.com/what-online-sources-do-people-use-to-research-and-find-attorneys-in-2026/' },
  { figure: '9.5%', what: 'would use only AI sources to research a lawyer', who: 'iLawyerMarketing, 2026', sample: 'Same survey. 50.1% would use at least one AI answer engine.', url: 'https://www.ilawyermarketing.com/what-online-sources-do-people-use-to-research-and-find-attorneys-in-2026/' },
  { figure: '28%', what: 'of people who asked AI a legal question were told to contact a lawyer', who: 'Clio Legal Trends Report, 2025', sample: '1,000 US adults. More than half had used or would consider AI for a legal question.', url: 'https://alaskabar.org/wp-content/uploads/2025-Legal-Trends-Report.pdf' },
  { figure: '12%', what: 'of those people were convinced the problem was not worth pursuing', who: 'Clio, 2025', sample: 'Same survey.', url: 'https://alaskabar.org/wp-content/uploads/2025-Legal-Trends-Report.pdf' },
];

export const CLICKS: { figure: string; what: string; who: string; url: string }[] = [
  { figure: '8% vs 15%', what: 'Share of visits where the user clicked a result link, with and without an AI summary. About 1% clicked a link inside the summary.', who: 'Pew Research Center, March 2025 browsing of 900 US adults', url: 'https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/' },
  { figure: '-58%', what: 'Lower click-through rate for the top result when an AI Overview shows, December 2025 against December 2023.', who: 'Ahrefs, February 2026', url: 'https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/' },
  { figure: '1.3% to 2.4%', what: 'Organic click-through on AI Overview queries hit a floor of 1.3% in December 2025 and recovered to 2.4% in February 2026. Without an AI Overview it was 3.8%.', who: 'Seer Interactive, April 2026, 53 brands', url: 'https://www.seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update' },
];

export const STEPS: { title: string; body: string }[] = [
  { title: 'Check that the bots can get in', body: `Open yoursite.com/robots.txt and look for a Disallow rule under OAI-SearchBot, Claude-SearchBot, PerplexityBot or a blanket "User-agent: *" followed by "Disallow: /". Then check that your host or CDN is not blocking the bots' published IP ranges, because a firewall can block what robots.txt allows. If you use Cloudflare, read the setting yourself: its own pages disagree about what is blocked by default for new sites, and its managed robots.txt can add directives to the file you see.` },
  { title: 'Make sure the pages are indexed and can show a snippet', body: `Google's guide says a page has to be indexed and eligible to be shown with a snippet. Check that your key pages are not set to noindex or nosnippet, and that the site is included in the generative AI setting in Search Console.` },
  { title: 'Fix the Google Business Profile', body: `Google's guide names the Business Profile as the way local businesses appear in AI responses. Keep the name, address, phone, hours and practice areas correct, and answer the reviews.` },
  { title: 'Be named by sources other than your own site', body: `The studies disagree about the mechanism but agree on the direction: sites that are mentioned and linked from elsewhere get cited more. For lawyers the sources AI answers lean on include legal directories, so the profile that is right on Justia, Avvo and the state bar is worth more than another page on your own site. Our guides to the directories and to links go through which ones.` },
  { title: 'Write what a directory cannot', body: `Google's advice is non-commodity content: a point of view, accurate and up to date, clearly organised. For a law firm that means the explanation only your lawyers could write, such as how a claim works in your county, what a fee really is, what happened in a type of case you handle. Put the important facts in text and not only in images.` },
  { title: 'Keep it accurate and dated honestly', body: `Google says to avoid changing a page's date unless the content has substantially changed. Update the page when the law changes, and say when.` },
  { title: 'Leave out what the sources say does not work', body: `Google says you can ignore llms.txt, special markup, chunking content for machines, rewriting content just for AI, and seeking inauthentic mentions. It also says that creating a separate page for every variation of a query, to manipulate AI responses, violates its scaled content abuse policy. Ahrefs found no uplift from adding schema and SE Ranking found llms.txt negligible.` },
  { title: 'Measure it, and know what you cannot see', body: `Search Console now has a generative AI performance report. Bing Webmaster Tools has an AI Performance report for citations across Copilot and Bing's AI summaries. For ChatGPT, OpenAI says referral links carry utm_source=chatgpt.com, but an analyst reported in October 2026 that some visits arrived without it and fell into direct traffic, so treat the number as a minimum.` },
  { title: 'Ask the assistants about your firm', body: `Once a month, ask ChatGPT, Perplexity and Google the questions a client would, in your city and practice area, and write down which firms are named and which pages are cited. The studies say different assistants name different firms, so test more than one.` },
];

export const WARNINGS: { who: string; what: string; url: string }[] = [
  { who: 'Law Society of Ireland, September 2025', what: 'Warned the public that Google\'s AI Overview claimed certain solicitors had been struck off when they had not. In its own test, four of five solicitors the answer listed as struck off had never been.', url: 'https://www.lawsociety.ie/gazette/top-stories/2025/september/law-societys-concerns-over-googles-ai-tool/' },
  { who: 'Oregon State Bar Formal Opinion 2026-208, February 2026', what: 'Says a lawyer may use chatbots on a website for marketing and client intake, with conditions, and that the Rule 7.1 ban on false and misleading statements applies to what the chatbot says about the lawyer\'s services.', url: 'https://www.osbar.org/_docs/ethics/2026-208.pdf' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'Do I need special markup or a file to appear in Google AI Overviews?',
    a: `No. Google's guide to AI features says no special markup or file is needed, and that optimising for them is SEO. A page needs to be indexed and eligible to be shown with a snippet. Google also says llms.txt is not used and neither helps nor harms visibility.` },
  { q: 'How do I get my law firm into ChatGPT search?',
    a: `OpenAI says to allow its OAI-SearchBot in robots.txt and to make sure your host or CDN allows OpenAI's published IP ranges. Placement is not guaranteed. Blocking GPTBot, which is only for training, does not stop you appearing in ChatGPT search.` },
  { q: 'Should I block AI crawlers on my law firm website?',
    a: `Training bots such as GPTBot and ClaudeBot are a choice, and blocking them does not remove you from search. Blocking the search bots, OAI-SearchBot, Claude-SearchBot and PerplexityBot, takes you out of those assistants' search answers. Most firms that want to be found will allow the search bots.` },
  { q: 'Is ranking in the top 10 of Google enough to be cited?',
    a: `Less than it used to be, and it depends on who counts. Ahrefs found 76% of AI Overview citations in the top 10 in July 2025 and 38% in March 2026. BrightEdge reports about 17% in the top 10, or 54.5% at any organic rank. Do not rely on one number without its definition.` },
  { q: 'Do AI Overviews appear for "lawyer near me" searches?',
    a: `Less often than for informational searches. Ahrefs found AI Overviews on 7.9% of local searches and 23.6% of legal queries in September 2025 desktop data. Whitespark found them on about 70% of personal-injury lawyer queries in three cities in May 2025. The share depends on which queries are counted, and it changes.` },
  { q: 'Does schema markup help my firm get cited by AI?',
    a: `Google says there is no special markup for AI features. Ahrefs tested 1,885 pages that added schema and found no meaningful uplift in citations. Schema is still worth having for the rich results it can earn. Google ended the FAQ rich result in May 2026, so FAQ markup no longer earns one.` },
  { q: 'Do AI answers reduce clicks to my website?',
    a: `The studies say so, with different sizes. Pew found users clicked a result in 8% of visits with an AI summary against 15% without. Ahrefs found a 58% lower click-through rate for the top result. Google says its total click volume is relatively stable, without publishing its data. Seer Interactive saw click-through recover in early 2026.` },
  { q: 'Can an AI answer get facts about a lawyer wrong?',
    a: `Yes. The Law Society of Ireland documented Google's AI Overview wrongly describing solicitors as struck off. Check what the assistants say about your firm and correct the sources they draw on, such as your directory profiles and your Business Profile.` },
];
