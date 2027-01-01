/**
 * Eleven CRM and intake products for law firms, read on the date below.
 *
 * Two kinds of fact live in each row and are kept apart. What the vendor prints: plans, prices,
 * what each plan includes, trial and contract, each read from the vendor's own pricing page in a
 * browser on READ. And what others say: ratings, reviewer complaints, Lawyerist's editorial view.
 * The second kind always names who said it. Lawyerist's rating counts are tiny, so it is quoted as an editor's view and never as a crowd's.
 *
 * A price is printed only where the vendor's page printed it. Where a page says "get a quote" the
 * cell says so. Clio's page prints only the starting price of Clio Manage, so Clio Grow has no
 * price here, and a figure Lawyerist quotes for it, which the page no longer shows, is left out.
 * Captorra is left out because its site answers a bot check and we do not get round one.
 *
 * To re-check: open `pricing`, compare each figure, and change the row and READ together.
 */
export const READ = '2027-01-01';

export type Group = 'intake' | 'suite' | 'general';

export interface Product {
  slug: string;
  name: string;
  group: Group;
  /** A one-line description of what it is. */
  tagline: string;
  url: string;
  pricing: string;
  published: boolean;
  /** For the table: where the printed prices start and stop, or the words used instead. */
  costShort: string;
  /** What the plan with intake or CRM in it is called, and what comes with it. */
  planWithIntake: string;
  terms: string;
  trustpilot: { score: string; count: number } | null;
  shot: { w: number; h: number; caption: string };
  plans: string[];
  about: string[];
  intake: string;
  bestFor: string;
  watch: string;
  sources: { label: string; url: string }[];
}

const SHOT = { w: 1200, h: 675 };
const shot = (what: string) => ({ ...SHOT, caption: `${what}, as it looked on 1 January 2027.` });

export const PRODUCTS: Product[] = [
  // ---- Intake and CRM built for law firms -------------------------------------------------
  {
    slug: 'lawmatics', name: 'Lawmatics', group: 'intake',
    tagline: 'A CRM and intake system that sits beside your practice management.',
    url: 'https://www.lawmatics.com/', pricing: 'https://www.lawmatics.com/pricing',
    published: false, costShort: 'Quote only', planWithIntake: 'Every plan has intake; texting starts on Premium',
    terms: 'Contract and trial not printed.',
    trustpilot: { score: '3.0', count: 2 },
    shot: shot('The Lawmatics pricing page'),
    plans: [
      'Essential: 500 contacts, client intake, lead management, calendaring, custom forms, e-signature, task management and AI lead qualification. No price is printed.',
      'Premium, marked most popular: 10,000 contacts, adds workflow and marketing automation, SMS and MMS, round-robin scheduling, advanced conflict checking, email marketing, custom reporting and analytics.',
      'Enterprise: the same as Premium, with custom pricing and a dedicated account manager. Extra contacts are sold separately.',
      'Add-ons sold through sales: Merlin Qualify and Merlin Engage, two AI products for scoring leads and following up with them, and Merlin Copilot, which builds automations and reports from a written request.',
    ],
    about: [
      'Lawmatics is the best known of the tools made only for law-firm intake and marketing. It is not a practice management system. It is built to sit beside one, and its page names Clio, MyCase and PracticePanther among its integrations, along with Gmail, Outlook and QuickBooks.',
      'Every plan starts a lead at a form and follows it through a pipeline until an engagement letter is signed. Conflict checking runs when a new lead is added, and marketing source tracking shows which campaigns produced signed clients.',
    ],
    intake: 'Custom intake forms, automatic follow-up by text or email after a form is submitted, branded engagement agreements with e-signature, conflict checking on new leads (advanced checking on Premium and up), referral and source tracking, and reports on intake trends. Two-way text starts on Premium.',
    bestFor: 'Lawyerist says firms that want a custom approach and digital intake. Its editors rate it 4.5, and three community ratings average 4.7, which is too few to call a crowd.',
    watch: 'You cannot see a price before a sales call, and the contact caps on Essential are small. Trustpilot has two reviews, one of which says it is not cheap and works like a beta version; that review is from 2021.',
    sources: [{ label: 'Pricing page', url: 'https://www.lawmatics.com/pricing' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/intake-crm/lawmatics/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/lawmatics.com' }],
  },
  {
    slug: 'law-ruler', name: 'Law Ruler', group: 'intake',
    tagline: 'A CRM for firms that take a lot of leads, with texting on every plan.',
    url: 'https://www.lawruler.com/', pricing: 'https://www.lawruler.com/pricing/',
    published: false, costShort: 'Quote only', planWithIntake: 'Intake forms and two-way text on every plan',
    terms: 'Billed monthly on an annual term. 15% off if paid a year ahead. No trial, free demo.',
    trustpilot: null,
    shot: shot('The Law Ruler pricing page'),
    plans: [
      'Pro: up to 3 users, 10,000 contacts, 3 automations, a plain-text email builder, a one-time onboarding fee.',
      'Premium: up to 3 users, 15,000 contacts, 100 automations, an HTML email builder, email marketing campaigns, marketing source reporting and advanced reports, a one-time onboarding fee.',
      'Enterprise: 10-user minimum, unlimited contacts, guided migration, live onboarding training and a dedicated account manager.',
      'An optional time and billing platform with payments is sold on top. No dollar figure is printed for any of it.',
    ],
    about: [
      'Law Ruler is a CRM and nothing else, and its page is the most direct of the set about who it is for: firms that take many leads and want to know which marketing produced them. Every plan includes two-way text, appointment management, referral tracking and document automation for Word, PDF and Excel.',
      'The cap of three users on the two smaller plans is unusual, and it changes the sum for a firm with a larger intake team.',
    ],
    intake: 'Custom intake forms with file requests, customer-facing online forms, two-way SMS and MMS, appointment management, one-click outbound referral tracking, document automation, and intake and marketing dashboards. Open API access on Pro and Premium.',
    bestFor: 'Lawyerist says firms with high-volume intake, especially mass torts and personal injury, that want to track their marketing. Lawyerist lists some drawbacks that we could not match to the current pricing page, so we have not repeated them.',
    watch: 'The onboarding fee and the price of an extra user are not printed. The three-user cap applies to Pro and Premium. There are no Trustpilot reviews, so there are no independent complaints to weigh either way.',
    sources: [{ label: 'Pricing page', url: 'https://www.lawruler.com/pricing/' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/intake-crm/law-ruler/' }],
  },
  {
    slug: 'lead-docket', name: 'Lead Docket', group: 'intake',
    tagline: 'Intake software that Filevine owns and sells as a separate package.',
    url: 'https://leaddocket.com/', pricing: 'https://www.filevine.com/pricing/',
    published: false, costShort: 'Quote only', planWithIntake: 'Custom packages',
    terms: 'Contract not printed. No trial for Lead Docket.',
    trustpilot: { score: '4.1', count: 15 },
    shot: shot('The Lead Docket home page'),
    plans: [
      'Filevine\'s pricing page says every package is custom built for the team, and lists Lead Docket among the products it sells.',
      'Lead Docket Automation and Leads AI are sold as add-ons. Signatures is a separate Filevine product.',
    ],
    about: [
      'Lead Docket captures web form submissions as they arrive, sends automated follow-up emails and texts, collects retainers and payments, and reports on which lead sources pay off. Its page describes a "Lead Viability" score that uses AI to rank new leads.',
      'Filevine\'s page lists referral fee tracking under its lead management. Intaker and Lawmatics both say they connect to Filevine.',
    ],
    intake: 'Instant capture of web form submissions, lead capture from several sources, automated personalised follow-up by email and text, AI lead scoring and summaries, retainer and payment collection, and reporting on lead sources.',
    bestFor: 'The vendor says law firms and narrows it no further on the pages we read.',
    watch: 'No price, contract or trial is printed for Lead Docket. Trustpilot\'s score is for Filevine as a whole and rests on 15 reviews; one reviewer says there is a "large disconnect" between its sales and implementation teams.',
    sources: [{ label: 'Lead Docket', url: 'https://leaddocket.com/' }, { label: 'Filevine pricing', url: 'https://www.filevine.com/pricing/' }, { label: 'Trustpilot (Filevine)', url: 'https://www.trustpilot.com/review/www.filevine.com' }],
  },
  {
    slug: 'intaker', name: 'Intaker', group: 'intake',
    tagline: 'AI chat and text that answer a lead the moment it arrives.',
    url: 'https://www.intaker.com/', pricing: 'https://www.intaker.com/',
    published: false, costShort: 'Not printed', planWithIntake: 'No plans or prices on the site',
    terms: 'Not printed. The call to action is "Try Intaker".',
    trustpilot: null,
    shot: shot('The Intaker home page'),
    plans: ['Its pricing address sends you to the home page, and neither prints a plan or a price.'],
    about: [
      'Intaker sells one thing: a fast first reply. It answers website chat, text, Google Local Services Ads messages, Facebook and WhatsApp, and works the lead with an AI texting agent until it books or goes cold. Its home page says, in the vendor\'s words, that the firm that replies first usually wins the case.',
      'It says more than 2,000 law firms use it, which is the vendor\'s own count. Its page names Lawmatics and MyCase, and Smokeball lists it as a marketplace partner.',
    ],
    intake: 'Website chat that captures and qualifies leads, two-way texting with an AI texting agent, a Google Local Services Ads auto-responder, workflows and automations for texts, calls and follow-up, a single inbox for chat, text and calls, pipelines, and an AI agent for cold-lead follow-up.',
    bestFor: 'Its testimonials come from personal injury, family, criminal defense and medical malpractice firms. Those are the vendor\'s choices of quote, and no independent source says who it suits.',
    watch: 'No price, no contract terms and no independent rating of any kind that we could find. An AI that talks to prospects about a legal problem brings the duties in the rules section below.',
    sources: [{ label: 'Home page', url: 'https://www.intaker.com/' }],
  },
  {
    slug: 'litify', name: 'Litify', group: 'intake',
    tagline: 'Intake and case management for large, high-volume firms.',
    url: 'https://litify.com/', pricing: 'https://www.litify.com/pricing/',
    published: false, costShort: 'Quote only', planWithIntake: 'Sold through a demo',
    terms: 'No trial. Sales call, then a demo.',
    trustpilot: null,
    shot: shot('The Litify CRM page'),
    plans: ['Its pricing address goes to a demo request form. The only action offered is "Request Demo".'],
    about: [
      'Litify sells intake and case management together. Its page says intake is where to start: dynamic questionnaires, a qualifier that screens prospects, and LitifyAI Call Intelligence, which turns an intake call into structured data. Texting, e-signature, conflict checks and referral tracking are not described as part of the product: SMS-Magic and DocuSign appear as integrations.',
      'Its pages name high-volume personal injury firms, insurance defense, immigration firms and corporate legal departments. The sales process, it says, is a 30-minute introduction and a 60-minute demo.',
    ],
    intake: 'Dynamic intake questionnaires, call intelligence that turns intake calls into matter data, an intake qualifier agent, automated triage of service requests, and dashboards and no-code reports. Vonage, RingCentral, SMS-Magic, DocuSign and NetDocuments are named as integrations.',
    bestFor: 'The vendor\'s own pages: high-volume personal injury, insurance defense, immigration and in-house legal teams.',
    watch: 'Nothing about price or the size of firm it needs. We found no Trustpilot page or Lawyerist rating with a count worth quoting.',
    sources: [{ label: 'Litify CRM page', url: 'https://litify.com/crm' }],
  },
  // ---- Practice management with intake inside ----------------------------------------------
  {
    slug: 'clio-grow', name: 'Clio Grow', group: 'suite',
    tagline: 'The intake add-on to Clio Manage, and a part of its top plan.',
    url: 'https://www.clio.com/features/legal-crm/', pricing: 'https://www.clio.com/pricing/',
    published: false, costShort: 'Manage from $49 a user; Grow not printed', planWithIntake: 'Grow is an add-on, and comes with the Elite plan',
    terms: '7-day free trial, no credit card.',
    trustpilot: { score: '3.3', count: 307 },
    shot: shot('The top of the Clio pricing page'),
    plans: [
      'Clio Manage Starter: "starting at $49/user". Core, Signature and Elite say "get pricing".',
      'Elite is Signature plus Clio Grow. Its page says "save over 17%" against buying them apart, and that Grow AI captures and qualifies leads and is billed per hired matter.',
      'Clio Grow is also listed as an add-on with no price. The page lists Clio Work, Clio for Personal Injury and Documents Pro as add-ons too.',
    ],
    about: [
      'Grow is Clio\'s intake and CRM layer: online forms and scheduling, engagement letters to sign, automatic review requests and tracking of referrals and ad spend. It is built to work with Clio Manage, and Lawyerist says it does not work with other practice management software.',
      'Clio\'s page does not print what Grow costs. Lawyerist\'s review lists a per-user figure that the page no longer shows, and we have left it out. A third-party snippet mentions a setup fee that we could not confirm.',
    ],
    intake: 'Capture and qualify leads with Grow AI, billed per hired matter; book consultations and run intake with online forms and scheduling; request reviews automatically; track referrals and ad spend. Lawyerist adds engagement letters signed in the system and online payments through Clio Payments.',
    bestFor: 'Lawyerist says firms that already run Clio Manage, and small to medium practices and solos without complex marketing campaigns. It says large personal injury firms may outgrow it.',
    watch: 'You cannot price Grow from the page. Trustpilot\'s 3.3 is for Clio as a whole, not for Grow; a reviewer says support "goes silent" when a problem is not quickly fixable.',
    sources: [{ label: 'Pricing page', url: 'https://www.clio.com/pricing/' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/intake-crm/clio-grow/' }, { label: 'Trustpilot (Clio)', url: 'https://www.trustpilot.com/review/clio.com' }],
  },
  {
    slug: 'mycase', name: 'MyCase', group: 'suite',
    tagline: 'Practice management where intake and CRM start on the middle plan.',
    url: 'https://www.mycase.com/', pricing: 'https://www.mycase.com/pricing/',
    published: true, costShort: '$50 to $130 a user, billed annually', planWithIntake: 'Pro, $100 a user on annual billing',
    terms: 'Month to month, or annual paid up front. 10-day free trial, no credit card.',
    trustpilot: { score: '2.0', count: 330 },
    shot: shot('The MyCase pricing page'),
    plans: [
      'MyCase Basic: $50 a user a month on annual billing, $60 monthly. Case and contact management, invoicing, trust accounting and online payments. No intake forms, CRM, e-signature, workflows or texting.',
      'MyCase Pro: $100 annual, $120 monthly. Adds unlimited e-signature and document generation, automated workflows, client intake forms and the Legal CRM. It is the cheapest plan with intake.',
      'MyCase Advanced: $130 annual, $150 monthly. Adds its AI assistants, advanced document automation and split billing.',
      'MyCase Accounting is $39 a user a month on Pro and Advanced. LawPay has no monthly fee. The page says there is no setup fee.',
    ],
    about: [
      'MyCase is a practice management suite from 8am, and intake is a layer on its middle and top plans. You pay the per-user price for every seat, including people who never touch intake, which is the cost of having it all in one system.',
      'Its page lists more than 70 integrations, and Lawmatics and Intaker both say they connect to it.',
    ],
    intake: 'Client intake forms with conditional questions, the Legal CRM, unlimited e-signature, two-way texting, chat and a call log, automated workflows, LawPay payments, and a dashboard of lead and campaign conversion. All start on Pro.',
    bestFor: 'No independent statement of who it suits in what we read. Its own blog says CRM and matters in one place.',
    watch: 'Trustpilot\'s 2.0 across 330 reviews, with some from 2026, is the lowest of any product here; one reviewer calls it "a complete bait-and-switch", and the score is for MyCase as a whole. Basic has no intake at all, so check which plan the price in an ad is for.',
    sources: [{ label: 'Pricing page', url: 'https://www.mycase.com/pricing/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/www.mycase.com' }],
  },
  {
    slug: 'practicepanther', name: 'PracticePanther', group: 'suite',
    tagline: 'Practice management where intake, texting and e-signature start on Business.',
    url: 'https://www.practicepanther.com/', pricing: 'https://www.practicepanther.com/pricing',
    published: true, costShort: '$49 to $114 a user, billed annually', planWithIntake: 'Business, $89 a user on annual billing',
    terms: 'Monthly or annual. 7-day free trial, no credit card.',
    trustpilot: { score: '3.8', count: 73 },
    shot: shot('The PracticePanther pricing page'),
    plans: [
      'Solo: $49 a user a month on annual billing, $59 monthly. No intake forms.',
      'Essential: $69 annual, $79 monthly. Adds custom fields and security roles.',
      'Business: $89 annual, $99 monthly. Adds native two-way texting, intake forms and unlimited native e-signature. It is the cheapest plan with intake.',
      'Business Pro: $114 annual, $124 monthly. Adds trust and operating accounting. The page says annual billing saves $120 per user per year.',
    ],
    about: [
      'PracticePanther\'s intake is a feature of its Business plan, not a separate product: forms, texting, e-signature and a client portal together. Payments through PantherPayments are on every plan.',
      'Lawmatics says it integrates with PracticePanther, which is how some firms add a fuller CRM on top.',
    ],
    intake: 'Intake forms, native two-way texting and native e-signature, all from Business up; a secure client portal, task and event workflows, and PantherPayments on all plans.',
    bestFor: 'No statement of who it suits on the pages we read.',
    watch: 'Trustpilot shows 3.8 across 73 reviews for the company. A reviewer from 2021 complained of being unable to send texts to clients, the feature that now starts on Business; the current state of that is not something we tested.',
    sources: [{ label: 'Pricing page', url: 'https://www.practicepanther.com/pricing' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/practicepanther.com' }],
  },
  {
    slug: 'smokeball', name: 'Smokeball', group: 'suite',
    tagline: 'Practice management with intake as an add-on, or built in at the top.',
    url: 'https://www.smokeball.com/features/legal-client-intake-software', pricing: 'https://www.smokeball.com/pricing',
    published: false, costShort: 'Quote only', planWithIntake: 'Intake is an add-on on Boost and Grow, and is in Prosper+',
    terms: 'Not specified. Price depends on users, plan and contract term.',
    trustpilot: { score: '3.7', count: 1 },
    shot: shot('The Smokeball intake page'),
    plans: [
      'Bill: invoicing, time tracking, payments, trust accounting. Boost: adds matter management and a client portal. Grow: adds document automation and email management.',
      'The pricing grid marks "intake" on Boost and Grow as an add-on. Prosper+ adds lead management and intake and is the top plan. Every plan is "get pricing".',
      'Add-ons listed: Intake, Archie AI assistant, AutoTime, FamilyPro and Workflows. Smokeball\'s Grow plan is not Clio Grow.',
    ],
    about: [
      'Smokeball\'s intake page pitches pre-built intake forms by jurisdiction and practice area, sent by portal, web link or email, and lead management that tracks each enquiry. It says intake is built for solo, small and mid-sized firms across family, injury, real estate, criminal, civil litigation and business work.',
      'Its marketplace lists Intaker as a partner for live chat and marketing intake, and Lawmatics says it connects to Smokeball.',
    ],
    intake: 'Pre-built intake forms by jurisdiction and practice area, forms by portal, web link or email, and lead management to capture and track leads. The intake page does not mention texting, e-signature, conflict checks or referral tracking. Lead management is listed on the top plan, and the Intaker integration adds chat and marketing automation.',
    bestFor: 'Its own feature page: solo, small and mid-sized firms across the practice areas it lists.',
    watch: 'The intake you want is an add-on with no price, on two of the four plans. Trustpilot has one review, so its 3.7 is not a rating.',
    sources: [{ label: 'Intake page', url: 'https://www.smokeball.com/features/legal-client-intake-software' }, { label: 'Pricing page', url: 'https://www.smokeball.com/pricing' }],
  },
  {
    slug: 'lawcus', name: 'Lawcus', group: 'suite',
    tagline: 'Practice management where intake and lead management need the top paid plan.',
    url: 'https://www.lawcus.com/', pricing: 'https://lawcus.com/pricing/',
    published: true, costShort: '$39 to $79 a user, billed annually', planWithIntake: 'Elite, $79 a user on annual billing',
    terms: 'Monthly or annual. A trial button, length not stated. No refunds for unused time.',
    trustpilot: { score: '4.3', count: 15 },
    shot: shot('The Lawcus pricing page'),
    plans: [
      'Essential: $39 a user a month on annual billing, $49 monthly. Case management, billing, trust accounting and online payments. 3 e-signatures a user a month. No intake forms or lead management.',
      'Growth: $59 annual, $69 monthly. Adds QuickBooks and Xero, Google and Microsoft 365, custom fields and a client portal. 5 e-signatures a user a month.',
      'Elite: $79 annual, $89 monthly. Adds workflow and marketing automation, dashboards, custom reports, intake forms and questionnaires and lead management. 45 e-signatures a user a month.',
      'Enterprise is a quote, with a 10-user minimum. Two-way text is an add-on at $10 an attorney a month, plus a one-time registration of $50 for a local number or $150 toll-free.',
    ],
    about: [
      'Lawcus is the cheapest of the published suites with intake. It caps e-signatures per user each month, at 3, 5 and 45 by plan, which matters if you send engagement letters all day. Texting is an extra on every plan but Enterprise.',
      'Its page names QuickBooks, Xero, Google and Office 365 as integrations.',
    ],
    intake: 'Intake forms and questionnaires and lead management, both only on Elite; marketing automation on Elite; e-signature with a monthly cap by plan; online payments on every plan; two-way text as a paid add-on.',
    bestFor: 'Its own page: Essential for small firms, Elite for firms scaling and automating.',
    watch: 'Trustpilot is 4.3 on 15 reviews; one from 2021 says many "simple" things are not there at all. No refunds for unused monthly or annual time.',
    sources: [{ label: 'Pricing page', url: 'https://lawcus.com/pricing/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/lawcus.com' }],
  },
  // ---- A general CRM ------------------------------------------------------------------------
  {
    slug: 'freshsales', name: 'Freshsales', group: 'general',
    tagline: 'A general sales CRM that Lawyerist lists for law firms.',
    url: 'https://www.freshworks.com/crm/', pricing: 'https://www.freshworks.com/crm/pricing/',
    published: true, costShort: '$9 to $59 a user, billed annually', planWithIntake: 'Growth, $9 a user, has forms and basic workflows',
    terms: '14-day free trial on paid plans. Annual billing saves 20%.',
    trustpilot: null,
    shot: shot('The Freshsales pricing page'),
    plans: [
      'Growth: $9 a user a month billed annually. Kanban view, lifecycle stages, chat, email and phone, email templates, custom fields and basic workflows.',
      'Pro: $39 a user a month billed annually. Adds contact scoring, deal insights and sales sequences.',
      'Enterprise: $59 a user a month billed annually. Adds forecasting, field-level permissions, custom modules, a sandbox and audit logs.',
      'Branded documents cost $19 a user a month extra. The Freddy AI Agent is $49 for 100 sessions.',
    ],
    about: [
      'Freshsales is not a legal product. It is included because Lawyerist lists it in its intake and CRM category and says the Growth plan covers most law firm needs, and because it shows what a generic CRM does not do.',
      'E-signature is only through a DocuSign integration, there are no native payments and the page does not mention conflict checks. Every piece of a legal intake that the others include is something you build or connect here.',
    ],
    intake: 'Website forms, chat and messaging channels, automated workflows and appointment scheduling. E-signature only by a DocuSign integration, and no native payments. Conflict checks are not mentioned.',
    bestFor: 'Lawyerist says systems-minded small firms ready for a rich feature set, and solos planning to scale. It adds that it is likely a bit much for most solos.',
    watch: 'Nothing in it is specific to a law firm, and no independent rating of it as a legal tool exists that we could find.',
    sources: [{ label: 'Pricing page', url: 'https://www.freshworks.com/crm/pricing/' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/intake-crm/freshsales/' }],
  },
];

export const GROUPS: { id: Group; title: string; intro: string }[] = [
  { id: 'intake', title: 'Intake and CRM built for law firms',
    intro: 'These do one job, which is getting a lead to a signed engagement letter. None prints a price, and each wants a conversation before it names a number.' },
  { id: 'suite', title: 'Practice management with intake inside',
    intro: 'These are the case management systems many firms already run, with intake as a layer on their middle or top plans. Three print per-user prices, Clio prints only its starting one and Smokeball prints none.' },
  { id: 'general', title: 'A general CRM',
    intro: 'One product on this list was not made for lawyers. It is here because it sets the price of starting from scratch.' },
];

import type { Stat } from './law-firm-marketing-statistics';

/** How fast firms answer a lead, and what clients do when they do not. Who measured each, and whether they sell to firms. */
export const SPEED: Stat[] = [
  { figure: '13 minutes', what: 'The median time for a law firm to reply to an online lead form, in 2025, unchanged from the year before. 25% replied in under 5 minutes, against 13% in 2021, and 74% replied within seven days. The researchers contacted 1,333 firms in the first quarter, using a made-up name and story.',
    who: 'Hennessey Digital, Lead Form Response Time Study, 2025', interest: 'sells', url: 'https://hennessey.com/2025-lead-form-response-time-study/' },
  { figure: '33% replied', what: 'Of 500 firms contacted in a 2024 secret-shopper test, 33% answered an email (40% in 2019) and 40% answered the phone (56% in 2019). 48% neither picked up nor called back. This is the repeat of the 2019 test quoted in our article on answering services.',
    who: 'Clio, Legal Trends Report 2024, as reported by 2Civility', interest: 'sells', url: 'https://www.2civility.org/2024-clio-legal-trends-report-fixing-the-first-impression-problem-for-law-firms/' },
  { figure: '80%', what: 'of consumers say they would contact another attorney if they did not hear back within 48 hours. Only 11% hired the first attorney they contacted, and 78.9% of those who hired had contacted more than one. Those last two are about the first lawyer called, not the first to answer. The survey\'s sample and dates are not given on the page we read.',
    who: 'Martindale-Avvo, Understanding the Legal Consumer 2023, from its own summary article', interest: 'sells', url: 'https://www.martindale-avvo.com/academy/learning/three-things-to-know-about-legal-consumers' },
];

/** What the rules say, each read on the page named. */
export const RULES: { claim: string; who: string; date: string; url: string; note?: string }[] = [
  { claim: 'A website that invites people to send details about their problem can make a visitor a prospective client under Rule 1.18, and the opinion advises appropriate warnings that no lawyer-client relationship has been created and that the information may not be kept confidential.',
    who: 'ABA Formal Opinion 10-457, as summarised by Hinshaw & Culbertson', date: 'August 2010', url: 'https://www.hinshawlaw.com/en/insights/lawyers-for-the-profession-alert/aba-issues-guidance-on-ethical-issues-related-to-lawyer-websites', note: 'Read through a law firm\'s summary. The ABA\'s own page refused our requests.' },
  { claim: 'Pennsylvania\'s comment to Rule 7.3 says that the live person-to-person contact a lawyer may not use to solicit "includes text messages". Marshall Dennehey says the ABA Model Rules exclude texts, as written messages a recipient can easily disregard, and reports that a marketing company has sued over the change.',
    who: 'Pennsylvania Rule 7.3, as reported by Marshall Dennehey', date: 'In force 14 November 2024, article February 2025', url: 'https://www.marshalldennehey.com/thought-leadership/new-changes-to-pennsylvania-attorney-advertising-rules-prohibit-text-messages-to-solicit-prospective-clients', note: 'States differ. We did not check the state of the lawsuit or any other state\'s rule.' },
  { claim: 'The Eleventh Circuit vacated the FCC\'s revision of the prior express written consent rule for marketing texts and calls, and the FCC conformed its rule to that decision.',
    who: 'Federal Communications Commission, notice in the Federal Register', date: '29 August 2025', url: 'https://www.govinfo.gov/content/pkg/FR-2025-08-29/html/2025-16641.htm', note: 'Whether a follow-up text to a form you asked for counts as marketing is a legal question, and we do not answer it.' },
  { claim: 'The FCC waived, until 31 January 2027, a requirement that a request to stop one kind of automated message be treated as a request to stop every future automated call or text from that caller.',
    who: 'Federal Communications Commission, order DA 26-12', date: '6 January 2026', url: 'https://docs.fcc.gov/public/attachments/DA-26-12A1.txt', note: 'That date is four weeks after we read it. Look at what the FCC has done since.' },
  { claim: 'Every marketing email needs accurate headers, an honest subject line, a notice that it is an ad, a postal address and a working way to opt out. Each email in breach can cost up to $53,088, and hiring a company to send it does not pass the responsibility on.',
    who: 'Federal Trade Commission, CAN-SPAM compliance guide', date: 'Penalty figure as shown on 1 January 2027', url: 'https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business' },
];

export const NOT_USED: { claim: string; why: string }[] = [
  { claim: 'Captorra.',
    why: 'Its site answered our browser with a bot check, and we do not get round one. Lawyerist lists it as quote only, and we have nothing from the vendor to add.' },
  { claim: 'Capterra, G2, Software Advice and GetApp ratings.',
    why: 'All refused our requests. The ratings here are Trustpilot, which is for the whole company and not the intake product, and Lawyerist, whose counts are between zero and four.' },
  { claim: 'A price for Clio Grow.',
    why: 'Clio\'s page prints $49 a user for Clio Manage Starter and nothing for Grow. Lawyerist quotes a figure that the page does not show, and a third-party snippet mentions a setup fee we could not confirm.' },
  { claim: 'The current ABA text of Rule 1.18, and Opinions 477R and 498.',
    why: 'The ABA\'s site refused our requests and the mirror copies would not open. We used summaries for 10-457 and left the other two out.' },
  { claim: 'CallRail, Bill4Time and Officite.',
    why: 'CallRail tracks calls and is not a CRM. Bill4Time\'s pricing page does not list intake. Officite sells marketing, not intake.' },
  { claim: 'Reddit and forum threads from lawyers about these products.',
    why: 'Our tools could not open them. The complaints quoted are from Trustpilot reviewers and are marked with their year.' },
  { claim: 'The share of firms that use a CRM.',
    why: 'The newest figure we found is the ABA survey for 2020, relayed by MyCase, a vendor: 41% of lawyers said their firm had CRM software and 22% said they use it. A 2021 report of another survey in Law.com was too ambiguous to quote. We found nothing newer.' },
];

export const STEPS: { title: string; body: string }[] = [
  { title: 'Count the leads you lose before you buy',
    body: 'Submit your own contact form, and call your own number at 7 pm, and see who answers and how long it takes. The numbers above say most firms are slow, and the first thing software can fix is yours.' },
  { title: 'Check which plan has the part you need',
    body: 'Intake is not on the cheapest plan of MyCase, PracticePanther or Lawcus, and is an add-on at Smokeball. The price in an advertisement is the price of a plan that may not have it.' },
  { title: 'Price every seat, not only the intake team',
    body: 'The suites charge per user, and the intake tools charge for contacts, users or outcomes. Work out the bill for the people who will use it and the people who will only need to look.' },
  { title: 'Ask how texting is billed and consented',
    body: 'Texting is included on one plan, an add-on on another, and capped in number on a third. Ask what consent wording the form collects, because the rules above are not the same in every state.' },
  { title: 'Read the intake form as a prospective client would',
    body: 'Rule 1.18 treats an invitation to send facts as a start to a relationship. The form should say no client relationship exists yet, that the information may not be confidential, and that it is not legal advice.' },
  { title: 'Find out what you can take with you',
    body: 'Ask whether you can export every lead, every form answer and every message if you leave, and in what format. Several vendors do not print a contract term, so ask for it in writing.' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'What is the difference between a legal CRM and intake software?',
    a: 'A CRM keeps track of people: leads, contacts, referral sources and what has been said to them. Intake software is the part that takes a new lead from a form or a call to a signed engagement letter: forms, follow-up, conflict checks, e-signature and payment. In legal products the two are almost always sold together, and the useful question is which plan of which product contains the parts you need.' },
  { q: 'How much does legal CRM and intake software cost?',
    a: 'Of the eleven, four print a per-user price for a plan with CRM or intake: MyCase Pro at $100, PracticePanther Business at $89 and Lawcus Elite at $79 on annual billing, plus Freshsales at $9 to $59, which is a general CRM. Clio prints $49 a user for its practice management plan and nothing for Grow. The other six ask for a call. For five users, the three legal suites come to between $395 and $500 a month on annual billing, by our sum.' },
  { q: 'Can a law firm text prospective clients?',
    a: 'It depends on the state and on what the text says. Pennsylvania\'s rule now treats a text as a live person-to-person contact and bars it as solicitation. The ABA Model Rules, according to one firm, exclude texts. Federal rules on consent for marketing texts changed in 2025 and a revocation rule is waived only until 31 January 2027. Read your own state\'s rule and ask a lawyer who handles advertising.' },
  { q: 'Do I need conflict checks in my intake software?',
    a: 'Rule 1.18 lets you limit what a prospective client tells you to what you need to check for conflicts, which is why several tools run a check when a lead is added. Of the eleven, Lawmatics and Litify say they do, and Lawmatics offers advanced checking on Premium. Most of the others do not mention it on the pages we read.' },
  { q: 'How fast should a firm respond to a new lead?',
    a: 'No one study sets a standard. Hennessey Digital, which sells marketing to firms, measured a median of 13 minutes in 2025 and found 25% of firms replied within five minutes. Martindale-Avvo says 80% of consumers would contact another lawyer if they did not hear back in 48 hours. Both sell to firms, and neither tested what speed does to signed cases.' },
  { q: 'Is intake software worth it for a small firm?',
    a: 'We found no independent study that measures the return. The firms most likely to gain are the ones that get leads at night or through ads and cannot reply fast by hand. If most of your work comes from referrals by phone, a shared inbox and a good form may do most of what the software does.' },
];
