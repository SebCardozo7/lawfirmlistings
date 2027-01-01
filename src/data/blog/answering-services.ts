/**
 * Twelve answering services for law firms, read on the date below.
 *
 * Two kinds of fact live in each row and are kept apart. What the vendor prints: plans, prices,
 * overage, contract and trial, each read from the vendor's own pricing page in a browser on
 * READ. And what others say: ratings, firm complaints, Lawyerist's editorial view. The second
 * kind always names who said it, and Lawyerist sells advertising to some of these vendors.
 *
 * A price is printed only where the vendor's page printed it. Where a page says "get a quote"
 * the cell says so, and nothing is filled in from a third party's blog. Nexa Receptionists and
 * Gabbyville are left out because their own sites would not load when we read them.
 *
 * To re-check: open `pricing`, compare each figure, and change the row and READ together.
 */
export const READ = '2027-01-01';

export type Kind = 'Human' | 'Human and AI' | 'AI';
export type Group = 'legal' | 'general' | 'modern';

export interface Service {
  slug: string;
  name: string;
  group: Group;
  kind: Kind;
  /** The firm-facing one-liner for what it is. */
  tagline: string;
  url: string;
  pricing: string;
  published: boolean;
  /** For the table: where the published prices start and stop, or the words used instead. */
  costShort: string;
  /** What is included and what extra minutes or calls cost, in a phrase. */
  included: string;
  terms: string;
  /** Does a vendor page name Clio. */
  clio: boolean;
  trustpilot: { score: string; count: number } | null;
  shot: { w: number; h: number; caption: string };
  plans: string[];
  about: string[];
  /** What it says about legal work, from its own pages. */
  legal: string;
  bestFor: string;
  watch: string;
  sources: { label: string; url: string }[];
}

const SHOT = { w: 1200, h: 675 };
const shot = (what: string) => ({ ...SHOT, caption: `${what}, as it looked on 1 January 2027.` });

export const SERVICES: Service[] = [
  // ---- Built for law firms ----------------------------------------------------------------
  {
    slug: 'answering-legal', name: 'Answering Legal', group: 'legal', kind: 'Human',
    tagline: 'A legal-only answering service.',
    url: 'https://www.answeringlegal.com/', pricing: 'https://www.answeringlegal.com/answering-service-pricing-plans',
    published: false, costShort: 'Not published', included: 'Quote only', terms: 'No contracts, no setup fees. 400 minutes free to try.',
    clio: true, trustpilot: { score: '4.7', count: 129 },
    shot: shot('The home page of Answering Legal'),
    plans: ['No plan or price is printed on its pricing page, which says to get a quote.'],
    about: [
      'It serves lawyers and nobody else, and says over 2,000 firms use it. Every new caller, it says, gets a custom legal intake, in English or Spanish, at any hour.',
      'Its cost page explains the difference between paying by the minute and by the call and warns about hidden fees at other services, which is the argument you want a vendor to make. It does not print its own prices. A page we could not use quoted older figures, and we have not repeated them.',
    ],
    legal: 'Custom intake for every new client caller. Clio, Clio Grow and MyCase are named as integrations. Conflict checks and a legal-advice disclaimer are not mentioned.',
    bestFor: 'Neither the vendor nor Lawyerist says who it suits. It is legal-only and offers 400 minutes free to try.',
    watch: 'You cannot compare the price until you take a call. On Trustpilot the company has not replied to its negative reviews.',
    sources: [{ label: 'Pricing page', url: 'https://www.answeringlegal.com/answering-service-pricing-plans' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/answeringlegal.com' }],
  },
  {
    slug: 'lex-reception', name: 'LEX Reception', group: 'legal', kind: 'Human',
    tagline: 'Receptionists who only answer for law firms.',
    url: 'https://www.lexreception.com/', pricing: 'https://www.lexreception.com/plans',
    published: false, costShort: 'Not published', included: '150 to 2,500 minutes, priced on request', terms: 'Monthly, no contract.',
    clio: true, trustpilot: { score: '4.9', count: 1389 },
    shot: shot('The LEX Reception plans page'),
    plans: [
      'Initio: 150 minutes, 0 to 3 calls a day.',
      'Utilitas: 300 minutes, 3 to 7 calls a day, marked best value.',
      'Pactum: 500 minutes, 7 to 10 calls a day.',
      'Amplio 750 minutes, Ordo 950, Validus 1,250, Magnus 1,500, Consilium 2,000 and Universum 2,500.',
    ],
    about: [
      'LEX is the only service here that sizes its plans by how many calls you get a day as well as by minutes, which helps a firm with no idea how many minutes it uses. The dollar price is behind a form.',
      'Usage is billed in one-minute steps, rounded up. Call transcription costs $30 a month extra. The home page says intake runs day and night and flows into a case management system, and names Clio, MyCase, Filevine and Lawmatics.',
    ],
    legal: 'Intake of qualified clients, at any hour, in English and Spanish. Clio, MyCase, Filevine and Lawmatics are named. Conflict checks, warm transfer and a legal-advice disclaimer are not mentioned.',
    bestFor: 'Lawyerist says solo and mid-sized firms with a solid intake process. It lists "not for high volume" and no voicemail transcription as drawbacks.',
    watch: 'Rounding every call up to the next minute means short calls cost more than they look. Ask how many of your calls last under a minute before you sign.',
    sources: [{ label: 'Plans page', url: 'https://www.lexreception.com/plans' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/virtual-receptionists-outsourced-staffing/lexreception/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/lexreception.com' }],
  },
  {
    slug: 'alert-communications', name: 'Alert Communications', group: 'legal', kind: 'Human',
    tagline: 'Live intake for injury and class action firms.',
    url: 'https://www.alertcommunications.com/', pricing: 'https://www.alertcommunications.com/',
    published: true, costShort: 'From $240 a month', included: '100 to 250 minutes, or $2.50 a minute', terms: 'Not stated on the page.',
    clio: true, trustpilot: { score: '4.2', count: 8 },
    shot: shot('The home page of Alert Communications, which carries its plans'),
    plans: [
      'Basic, from $240 a month: 100 minutes, message taking, 24/7.',
      'Advanced, from $590 a month: 250 minutes, adds intake.',
      'Premier, from $575 a month plus $75 per signed retainer: 250 minutes, intake and retainers. The page says it has a lower monthly rate because it bills per signed retainer.',
      'Alert Go, pay as you go: $2.50 a minute plus $100 per retainer, no monthly minimum.',
    ],
    about: [
      'The page says the service is for law firms only, answers every call live at any hour, and builds custom screening scripts for the firm. It names Filevine, Clio, Lead Docket and Litify among its integrations. It says it has more than 5,000 customers.',
      'It is the only service here that charges for a result and not for the time on the phone. Under Premier and Alert Go you pay for each signed retainer, which lines the vendor\'s fee up with what the firm wants and also means every signed case carries a charge. Overage is not printed for Basic or Advanced.',
    ],
    legal: 'Custom screening scripts and qualification steps on Advanced and Premier. English and Spanish. Warm transfer with the receptionist service. Conflict checks and a legal-advice disclaimer are not mentioned.',
    bestFor: 'Lawyerist says injury and class action firms, firms running ad campaigns and large firms outsourcing a call centre. It calls it not an entry-level option.',
    watch: 'Lawyerist lists complex setup and no app. The prices are "from" prices, and add-ons and setup fees may apply, in the page\'s own words. Only eight Trustpilot reviews.',
    sources: [{ label: 'Home page with plans', url: 'https://www.alertcommunications.com/' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/virtual-receptionists-outsourced-staffing/alert-communications/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/alertcommunications.com' }],
  },
  {
    slug: 'back-office-betties', name: 'Back Office Betties', group: 'legal', kind: 'Human',
    tagline: 'A receptionist, and a virtual legal assistant, for small firms.',
    url: 'https://www.backofficebetties.com/', pricing: 'https://www.backofficebetties.com/pricing',
    published: true, costShort: '$375 to $1,515 a month', included: '100 to 500 minutes, overage not printed', terms: 'Contract and trial not printed. $399 one-time onboarding.',
    clio: true, trustpilot: null,
    shot: shot('The Back Office Betties pricing page'),
    plans: [
      'Receptionist, 100 minutes: $375 a month.',
      'Receptionist, 200 minutes: $700. 400 minutes: $1,310. 500 minutes: $1,515.',
      'Virtual legal assistant, business hours: 20 hours $1,025, 40 hours $1,950, 60 hours $2,860.',
      'A second, lower figure shows beside each receptionist plan ($338, $630, $1,179, $1,364); the page text around the prices reads as a yearly discount of about 10%.',
      'A one-time $399 "Fit-to-Firm Onboarding" applies to new clients and covers 100 minutes or 30 days.',
    ],
    about: [
      'It answers only on weekdays, from 5 in the morning to 5 in the afternoon Pacific time, which makes it the only service here that is not round-the-clock. It offers legal-trained receptionists, custom intake and routing, scheduling and payment processing, and a separate virtual legal assistant for tasks.',
      'The page names Clio Grow, Calendly, Acuity and LawPay. It does not print the price of a minute over the plan, and it does not print the contract or trial terms.',
    ],
    legal: 'Legal-trained US-based receptionists, custom legal intake and routing, lead screening, scheduling and VIP client lists. Bilingual at no extra cost. Conflict checks and a legal-advice disclaimer are not mentioned.',
    bestFor: 'Lawyerist says solo and small firms of up to about ten people, especially estate planning, family and transactional work where clients do not expect an answer at midnight. It says not suited to high call volume.',
    watch: 'Not available evenings or weekends. Lawyerist quotes lower starting prices than the page now shows, so treat older roundups with care. No Trustpilot score.',
    sources: [{ label: 'Pricing page', url: 'https://www.backofficebetties.com/pricing' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/virtual-receptionists-outsourced-staffing/back-office-betties/' }],
  },
  // ---- General services with a legal page --------------------------------------------------
  {
    slug: 'ruby', name: 'Ruby', group: 'general', kind: 'Human',
    tagline: 'Human receptionists for small businesses, with a legal page.',
    url: 'https://www.ruby.com/', pricing: 'https://www.ruby.com/plans-and-pricing/',
    published: true, costShort: '$255 to $1,770 a month', included: '50 to 500 minutes, overage not printed', terms: 'Contract and trial not printed.',
    clio: false, trustpilot: { score: '4.5', count: 853 },
    shot: shot('The Ruby plans and pricing page'),
    plans: [
      'Receptionist, 50 minutes: $255 a month.',
      '100 minutes: $405. 200 minutes, marked most popular: $740. 500 minutes: $1,770.',
      'Live chat, 10 chats $143, 30 chats $335, 50 chats $520. Bundled with a receptionist plan the chat prices are $115, $268 and $416, 20% off.',
    ],
    about: [
      'Ruby sells to small businesses of every kind and has a page for lawyers that promises trained support for intake, scheduling and client questions. Every plan has the same features and differs only in minutes, it says, and AI transcripts and sentiment analysis come at no extra cost.',
      'The page does not print what a minute over the plan costs, and does not name Clio or any other legal software. Its legal page says only that it works alongside many popular tools.',
    ],
    legal: 'Trained support for legal intake, scheduling and client questions. Spanish and bilingual handling, 24/7. Conflict checks, warm transfer and a legal-advice disclaimer are not mentioned.',
    bestFor: 'Lawyerist, whose page carries sponsored content, says a good fit for most small law firms and for solos. It lists "not for high volume" and "not just for legal".',
    watch: 'Trustpilot complaints include rising spam calls and pressure to move up a plan at a call volume threshold. Lawyerist quotes a lower starting price than the page shows.',
    sources: [{ label: 'Pricing page', url: 'https://www.ruby.com/plans-and-pricing/' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/virtual-receptionists-outsourced-staffing/ruby-receptionists/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/ruby.com' }],
  },
  {
    slug: 'posh', name: 'Posh Virtual Receptionists', group: 'general', kind: 'Human',
    tagline: 'A full price grid, and a free week to try it.',
    url: 'https://www.posh.com/', pricing: 'https://www.posh.com/pricing/',
    published: true, costShort: '$65 to $1,955 a month', included: '0 to 1,000 minutes, $1.95 to $2.35 a minute over', terms: 'Month to month. 7-day trial.',
    clio: false, trustpilot: { score: '4.8', count: 203 },
    shot: shot('The Posh pricing page'),
    plans: [
      'Chic: $65 a month, no minutes included, $2.35 a minute.',
      'Vogue: $135, 50 minutes, $2.25 over. Elegant: $220, 100 minutes, $2.20 over. Luxurious: $435, 200 minutes, $2.15 over.',
      'Prestigious: $725, 350 minutes, $2.05 over. Lavish: $1,005, 500 minutes, $2.00 over. Exclusive: $1,955, 1,000 minutes, $1.95 over.',
      'The page carries a note that its prices are effective 1 January 2027.',
    ],
    about: [
      'Posh publishes every rung of its ladder, and the minutes it includes and the price of one over the plan. Its legal page offers customized legal intake in English and Spanish at any hour, with call screening and VIP transfers.',
      'It says plainly that it does not run conflict checks: it organizes and relays information to support the firm\'s own process. It does not name Clio on its pricing page.',
    ],
    legal: 'Customized legal intake, call screening and VIP transfers, English and Spanish, 24/7. It does not run conflict checks. Rocket Matter, Calendly, Acuity and Zapier are named.',
    bestFor: 'Its legal page quotes reviewers from a small firm to one with over a hundred people. Those are testimonials the vendor chose. Lawyerist gives it one rating.',
    watch: 'The only critical Trustpilot review we could see said it cost more than expected and transferred more calls than expected. Posh changed its prices on 1 January 2027, so older roundups are stale.',
    sources: [{ label: 'Pricing page', url: 'https://www.posh.com/pricing/' }, { label: 'Legal page', url: 'https://www.posh.com/industry/attorney-answering-service/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/posh.com' }],
  },
  {
    slug: 'abby-connect', name: 'Abby Connect', group: 'general', kind: 'Human and AI',
    tagline: 'Human receptionists with an AI option on the same plan.',
    url: 'https://www.abby.com/', pricing: 'https://www.abby.com/pricing/',
    published: true, costShort: '$164 to $1,380 a month', included: '50 to 500 "Abby Minutes", overage not printed', terms: 'Month to month, no setup fee. Free trial.',
    clio: true, trustpilot: null,
    shot: shot('The Abby Connect pricing page'),
    plans: [
      'Starter: $164 a month, 50 Abby Minutes. Essential: $329, 100. Professional: $599, 200. Growth: $1,380, 500.',
      'Enterprise is a quote.',
      'AI minutes count as half an Abby Minute, so a plan stretches twice as far on calls the AI handles.',
    ],
    about: [
      'Abby mixes human and AI answering on one plan. You can route some call types to the AI and others to a person, and the AI hands off to a human. Its legal page says that on every first call the receptionist follows the intake script you set, and captures the type of matter, the other party, urgency and referral source.',
      'It names Clio Manage, Clio Grow, Lawmatics, MyCase and PracticePanther. It says it serves over 2,000 law firms among 6,200 businesses, which is the vendor\'s own count. The page does not print overage, and no trial length is printed.',
    ],
    legal: 'Intake script set by the firm, live transfer to an attorney, English and Spanish on every plan, nights and weekends at no extra charge. Clio Manage, Clio Grow, Lawmatics, MyCase and PracticePanther are named. Conflict checks and a legal-advice disclaimer are not mentioned.',
    bestFor: 'Its page targets solo attorneys to multi-office firms in injury, family, criminal defense and immigration, and bar referral lines. Lawyerist gives it one rating.',
    watch: 'The minute rate past the plan is not printed. A Trustpilot profile exists with no reviews, so there is no independent rating to weigh.',
    sources: [{ label: 'Pricing page', url: 'https://www.abby.com/pricing/' }, { label: 'Legal page', url: 'https://www.abby.com/industries/legal/' }],
  },
  {
    slug: 'moneypenny', name: 'Moneypenny', group: 'general', kind: 'Human and AI',
    tagline: 'Live receptionists or an AI receptionist, billed separately.',
    url: 'https://www.moneypenny.com/us/', pricing: 'https://www.moneypenny.com/us/pricing/',
    published: true, costShort: '$165 to $985 a month live, $99 to $775 AI', included: '50 to 500 minutes, $2.09 to $2.85 over', terms: 'Month to month, no setup fee. No US trial.',
    clio: true, trustpilot: { score: '4.8', count: 1391 },
    shot: shot('The Moneypenny pricing page'),
    plans: [
      'Live receptionist: 50 minutes $165 a month, $2.85 over. 100 minutes $265, $2.65 over. 250 minutes $555, $2.39 over. 500 minutes $985, $2.09 over.',
      'AI receptionist: 50 calls $99, $2.39 over. 100 calls $199, $2.19 over. 250 calls $435, $1.89 over. 500 calls $775, $1.69 over.',
      'From 1 January 2027 each sub-account costs $25 a month and each extra line $5 a month.',
    ],
    about: [
      'Moneypenny started in the UK and has a US arm. You can buy live receptionists, an AI receptionist or both. Its legal page says receptionists are trained in legal intake and screen new cases, and that calls can go to any US number.',
      'It names Clio, Lawmatics and MyCase. It does not mention conflict checks or a legal-advice disclaimer. The Trustpilot page we read is titled for the UK business, and the count is across all industries.',
    ],
    legal: 'Receptionists trained in legal intake who screen new cases. Spanish-speaking receptionists, 24/7. Transfer to any US number. Clio, Lawmatics and MyCase are named. Conflict checks and a legal-advice disclaimer are not mentioned.',
    bestFor: 'The legal page says firms "just like yours" and gives no count of law firms. Neither the vendor nor Lawyerist names a size.',
    watch: 'The drawback in visible Trustpilot reviews was cost. There is no US trial, and the new sub-account and line fees change the price for a firm with several numbers.',
    sources: [{ label: 'Pricing page', url: 'https://www.moneypenny.com/us/pricing/' }, { label: 'Legal page', url: 'https://www.moneypenny.com/us/legal-answering-services' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/moneypenny.com' }],
  },
  {
    slug: 'patlive', name: 'PATLive', group: 'general', kind: 'Human',
    tagline: 'Low per-minute rates, and no legal page.',
    url: 'https://www.patlive.com/', pricing: 'https://www.patlive.com/pricing/',
    published: true, costShort: '$49 to $6,899 a month', included: '0 to 5,000 minutes, $1.49 to $2.99 a minute over', terms: 'No contracts. 14-day free trial.',
    clio: true, trustpilot: { score: '4.5', count: 198 },
    shot: shot('The PATLive pricing page'),
    plans: [
      'Pay as you go: $49 a month, no minutes, $2.99 a minute.',
      '50 minutes $99, $2.29 over. 100 minutes $189, $2.09 over. 200 minutes $349, $1.99 over, marked most popular.',
      '300 minutes $479, $1.89 over. 500 minutes $759, $1.79 over. 1,000 minutes $1,499, $1.69 over.',
      'Plans go on to 5,000 minutes at $6,899 and $1.49 over. Outbound outreaches are priced separately, from $19 a month.',
    ],
    about: [
      'PATLive has published the longest price ladder of any service here, and it states roughly how many calls a plan covers: about 20 calls for 50 minutes, so about two and a half minutes a call. It bills live call time only, not after-call notes.',
      'It lists Clio, PracticePanther and Smokeball among its integrations and includes English and Spanish on every plan. We could not find a legal page on its site, so what it does for a law firm\'s intake is not stated.',
    ],
    legal: 'No legal-specific page could be read. Clio, PracticePanther and Smokeball are named as integrations. English and Spanish on every plan, 24/7. Intake scripts, conflict checks and a legal-advice disclaimer are not stated.',
    bestFor: 'Neither the vendor nor Lawyerist says who it suits. It has the lowest published per-minute rates at volume of the services we read, and the thinnest legal material.',
    watch: 'Trustpilot reviewers report music on hold before a live answer and one says they were charged for a hang-up. One reviewer says they work for PATLive.',
    sources: [{ label: 'Pricing page', url: 'https://www.patlive.com/pricing/' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/virtual-receptionists-outsourced-staffing/patlive/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/patlive.com' }],
  },
  {
    slug: 'answerconnect', name: 'AnswerConnect', group: 'general', kind: 'Human',
    tagline: 'A large answering service with a legal page and no public prices.',
    url: 'https://www.answerconnect.com/', pricing: 'https://www.answerconnect.com/view-pricing',
    published: false, costShort: 'Not published', included: 'By estimated minutes, quote only', terms: 'No contract. No trial.',
    clio: false, trustpilot: { score: '4.9', count: 1621 },
    shot: shot('The AnswerConnect page for legal answering'),
    plans: ['No plan or price is printed. Its pricing page is a form that asks for your details, and a phone number.'],
    about: [
      'Its legal page covers round-the-clock or overflow answering, intake and qualifying of callers, recognition of returning callers, scheduling and live website chat. Plans are sized by your estimated minutes, and the page says minutes include after-call work such as taking messages.',
      'It says you are never tied into a contract and that there is no trial for new clients. It does not name any legal software on the legal page, and says nothing about conflict checks or a disclaimer.',
    ],
    legal: 'Intake and qualification of callers, returning-caller recognition, scheduling and live chat. Receptionists are described as trained in legal terminology. No legal software, conflict checks or disclaimer is named.',
    bestFor: 'Neither the vendor nor Lawyerist says. Its 1,621 Trustpilot reviews, across all industries, are the most of any service here and praise its billing.',
    watch: 'You cannot see a price. Because minutes count after-call work, ask how a message-taking call is counted before you estimate a bill.',
    sources: [{ label: 'Pricing page', url: 'https://www.answerconnect.com/view-pricing' }, { label: 'Legal page', url: 'https://www.answerconnect.com/industries/legal-answering-service' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/answerconnect.com' }],
  },
  // ---- Per call, and AI ---------------------------------------------------------------------
  {
    slug: 'smith-ai', name: 'Smith.ai', group: 'modern', kind: 'Human and AI',
    tagline: 'Billed per call, with legal intake and conflict checks as add-ons.',
    url: 'https://smith.ai/', pricing: 'https://smith.ai/pricing/receptionists',
    published: true, costShort: '$300 to $2,100 a month', included: '30 to 300 calls, $8.50 to $11.50 a call over', terms: 'Month to month. 30-day money-back guarantee.',
    clio: true, trustpilot: { score: '4.2', count: 389 },
    shot: shot('The Smith.ai receptionist pricing page'),
    plans: [
      'Starter: $300 a month, 30 calls, $11.50 a call over, one free transfer destination.',
      'Basic: $810, 90 calls, $10.50 over, two transfer destinations. Pro: $2,100, 300 calls, $8.50 over, ten destinations.',
      'Enterprise is a quote. An AI-first receptionist is priced on a separate page, from $50 a month for 25 calls and $3.00 a call over.',
      'Add-ons per call: conflict checks $0.50, booking appointments $1.50, extended intake $1.50, text and email follow-up $0.50, recording and transcription $0.25, accepting payments $1.00, third-party intake $1.00, a Spanish line $1.00.',
    ],
    about: [
      'Smith.ai prices a call and not a minute, which suits a firm that cannot predict call length. Its legal page offers practice-specific intake and different call paths for prospects, clients, court staff and opposing counsel. It names Clio, MyCase and Lawmatics.',
      'It is the only service here that sells conflict checks, at fifty cents a call. The add-ons stack: our arithmetic on its own prices puts an injury intake with extended intake, booking and a conflict check at about $3.50 a call on top of the plan, and that is our sum, not the vendor\'s.',
    ],
    legal: 'Practice-specific legal intake and separate call paths for prospects, clients, court staff and opposing counsel. Conflict checks sold at $0.50 a call. Clio, MyCase and Lawmatics are named. A legal-advice disclaimer is not stated.',
    bestFor: 'Lawyerist says worth considering for firms overwhelmed by calls and intake and for solos who need phone help, and a weaker fit for firms that want one named receptionist.',
    watch: 'Trustpilot reviewers complain that the AI is rigid, and of refund disputes and trouble cancelling. The company has not recently invited reviews there, so the sample may not be typical. Older roundups quote prices that do not match the page.',
    sources: [{ label: 'Pricing page', url: 'https://smith.ai/pricing/receptionists' }, { label: 'Legal page', url: 'https://smith.ai/legal' }, { label: 'Lawyerist review', url: 'https://lawyerist.com/reviews/virtual-receptionists-outsourced-staffing/smith-ai/' }, { label: 'Trustpilot', url: 'https://www.trustpilot.com/review/smith.ai' }],
  },
  {
    slug: 'nextphone', name: 'NextPhone', group: 'modern', kind: 'AI',
    tagline: 'A flat-rate AI receptionist with no per-call charge.',
    url: 'https://www.getnextphone.com/', pricing: 'https://www.getnextphone.com/pricing',
    published: true, costShort: '$199 to $599 a month', included: 'Unlimited inbound calls, no overage', terms: 'Month to month. 7-day free trial.',
    clio: true, trustpilot: null,
    shot: shot('The NextPhone pricing page'),
    plans: [
      'Pro: $199 a month ($166 on annual billing), set up by you, no Clio or MyCase integration.',
      'Growth: $299 ($249 annual), built for you, with Clio Manage, Clio Grow and MyCase. Its FAQ says law firms usually pick Growth.',
      'Scale: $599 ($499 annual), for complex call flows. Enterprise is a quote on an annual agreement.',
    ],
    about: [
      'NextPhone answers with an AI and transfers to your own staff when a caller asks for a person. There are no outsourced human receptionists. All plans have unlimited inbound calls and no per-minute or overage charge, which makes it the only service here whose bill does not move with call volume.',
      'It sells a competing product and publishes comparison posts about other services on this list, so read those as marketing. The page does not publish conflict checks or a legal-advice disclaimer, and does not give practice-area intake scripts.',
    ],
    legal: 'Custom intake questions on all plans. Practice-area intake is not published. Clio Manage, Clio Grow and MyCase on Growth. Conflict checks and a legal-advice disclaimer are not published. Callers can ask for a person.',
    bestFor: 'The vendor\'s own FAQ says law firms usually pick Growth. No independent statement of who it suits.',
    watch: 'An AI that takes legal intake raises the bar questions below: Florida\'s opinion wants it to say it is an AI and not a lawyer. No Trustpilot score.',
    sources: [{ label: 'Pricing page', url: 'https://www.getnextphone.com/pricing' }],
  },
];

export const GROUPS: { id: Group; title: string; intro: string }[] = [
  { id: 'legal', title: 'Answering services built for law firms',
    intro: 'These serve lawyers and nobody else, or say they do. Two print their prices and two do not.' },
  { id: 'general', title: 'Answering services for every business, with a legal page',
    intro: 'These answer for any small business and have a page for lawyers. They are larger, and more of them print prices, but their legal material is thinner.' },
  { id: 'modern', title: 'Per call and AI',
    intro: 'These change what you are billed for. One charges per call and sells legal extras, and one is an AI that charges a flat rate.' },
];

import type { Stat } from './law-firm-marketing-statistics';

/** Missed calls: who measured it, and whether they sell to law firms. */
export const MISSED: Stat[] = [
  { figure: '56% answered', what: 'Of 500 law firms phoned by researchers posing as clients, 56% answered, 39% went to voicemail and 57% of those voicemails were not returned within 72 hours. 60% of 1,000 firms emailed never replied.',
    who: 'Clio, Legal Trends Report 2019', interest: 'sells', url: 'https://www.ncbar.org/2019/11/12/secret-shop-your-law-firm/' },
  { figure: '40% answered', what: 'In a repeat in 2024, 40% of firms answered the phone and 48% neither answered nor called back. 33% replied to an email. Two secondary reports of the sample disagree on its size, and Clio\'s own page would not open.',
    who: 'Clio, Legal Trends Report 2024, as reported by 2Civility', interest: 'sells', url: 'https://www.2civility.org/2024-clio-legal-trends-report-fixing-the-first-impression-problem-for-law-firms/' },
  { figure: '35% unanswered', what: 'Of 1,200 test calls to small and mid-sized firms over four weeks in 2025, 35% went completely unanswered. The method is described only in the press release.',
    who: 'Law Leaders, a legal AI company, via Law Firm Newswire, August 2025', interest: 'sells', url: 'https://lawfirmnewswire.com/2025/08/new-national-study-finds-35-of-law-firm-calls-go-unanswered-costing-industry-an-estimated-109-billion-annually/' },
  { figure: 'One in three', what: 'callers in a 2016 secret-shopper survey did not speak to a person, and 28% of answered calls got a generic "law firm" greeting or just "hello".',
    who: 'ABA Law Practice Division, as reported by the North Carolina Bar Association', interest: 'indep', url: 'https://www.ncbar.org/2019/11/12/secret-shop-your-law-firm/' },
];

/** What the bars say. Every row is an opinion or rule read in full or through the summary named. */
export const ETHICS: { claim: string; who: string; date: string; url: string; note?: string }[] = [
  { claim: 'A lawyer may train and supervise a nonlawyer to do intake: get the first facts, run an initial conflict check, screen by practice area and answer general questions, as long as the prospective client can always reach the lawyer. Vendors count as nonlawyer assistants.',
    who: 'ABA Formal Opinion 506', date: 'June 2023', url: 'https://www.ladb.org/docs/Forms/aba-formal-opinion-506.pdf', note: 'Read in full, from a copy hosted by the Louisiana Attorney Disciplinary Board. The ABA\'s own site refused our requests.' },
  { claim: 'Whether a nonlawyer may answer a question depends on the question. If the caller asks which legal services to get, wants to negotiate a fee, or wants the engagement agreement explained, the lawyer must answer. Relaying the question and passing back the lawyer\'s answer is permitted.',
    who: 'ABA Formal Opinion 506', date: 'June 2023', url: 'https://www.ladb.org/docs/Forms/aba-formal-opinion-506.pdf' },
  { claim: 'Nonlawyers can run conflict checks against firm systems, but when a relevant or closely related name comes up, the lawyer reviews it and decides whether there is a conflict and whether it can be waived.',
    who: 'ABA Formal Opinion 506, footnote 14', date: 'June 2023', url: 'https://www.ladb.org/docs/Forms/aba-formal-opinion-506.pdf' },
  { claim: 'Outsourcing support is permitted if the lawyer stays responsible for competence and supervises the provider. Written confidentiality agreements are strongly advisable, and informed client consent may be needed where implied authority does not reach a provider the firm cannot supervise.',
    who: 'ABA Formal Opinion 08-451, as summarised by the ABA Journal', date: 'August 2008', url: 'https://abajournal.com/magazine/article/a_qualified_yes1', note: 'Read through a summary. The opinion is mainly about overseas legal work.' },
  { claim: 'Outsourcing support services does not itself break the rules, but the lawyer needs confidentiality terms, conflict checks by the vendor if it serves other clients, reasonable fees, and supervision.',
    who: 'New Hampshire Bar Association Ethics Committee, Advisory Opinion 2011-12/05', date: '2011', url: 'https://www.nhbar.org/?p=7162' },
  { claim: 'A live chat run on a website by a nonlawyer using a script is permitted. The firm must not mislead visitors about who they are talking to, must make sure no legal advice is given, and must avoid creating a lawyer-client relationship by accident.',
    who: 'North Carolina State Bar, 2011 Formal Ethics Opinion 8', date: '2011', url: 'https://www.ncbar.gov/for-lawyers/ethics/adopted-opinions/2011-formal-ethics-opinion-8/' },
  { claim: 'An intake chatbot must say it is not a lawyer, stay with factual questions, refer legal questions to the lawyer, and tell prospects they are dealing with an AI. The lawyer remains responsible if it misleads.',
    who: 'Florida Bar Advisory Opinion 24-1, as summarised by Hinshaw & Culbertson', date: '2024', url: 'https://www.hinshawlaw.com/en/insights/lawyers-for-the-profession-alert/florida-bar-advisory-opinion-24-1-gives-green-light-to-generative-ai-use-by-lawyers-with-four-ethical-caveats', note: 'Read through a law firm\'s summary.' },
  { claim: 'Using an AI tool with client confidences needs an understanding of how it uses the data and informed consent before confidences go into a self-learning tool. Boilerplate consent in an engagement letter is not enough. Supervision duties cover third-party AI providers.',
    who: 'ABA Formal Opinion 512, as summarised by Business Law Today', date: 'July 2024', url: 'https://businesslawtoday.org/2024/10/aba-ethics-opinion-generative-ai-offers-useful-framework/', note: 'Read through a summary. The ABA\'s own PDF refused our requests.' },
];

export const NOT_USED: { claim: string; why: string }[] = [
  { claim: 'Capterra, G2 and Software Advice ratings.',
    why: 'All three refused our requests, and we do not get round that. The ratings here are Trustpilot, which covers every industry and not only legal, and Lawyerist, which has between one and nineteen votes per service.' },
  { claim: 'Reddit and forum threads from lawyers about these services.',
    why: 'Our tools could not open them. The complaints quoted are from Trustpilot reviewers and Lawyerist raters, and are marked as such.' },
  { claim: 'A price for AnswerConnect, Answering Legal and LEX Reception.',
    why: 'Their own pages do not print one. A third-party snippet quoted an AnswerConnect price with a setup fee, and we did not open the page, so we left it out.' },
  { claim: 'Nexa Receptionists and Gabbyville.',
    why: 'Nexa\'s site timed out and returned an error when we read it, and Gabbyville\'s certificate had expired. We do not get round either, so neither is on the list.' },
  { claim: 'The $109 billion a year that one vendor says unanswered calls cost firms.',
    why: 'It is a model in a press release from a company that sells AI intake. CallRail\'s 28% missed-call rate for legal has no sample or period on the page.' },
  { claim: 'A state bar opinion on virtual receptionists from Texas, California or Illinois.',
    why: 'We looked and found none. The opinions above are the ABA, North Carolina, New Hampshire and Florida. Your own bar may have said something more recent.' },
];

export const STEPS: { title: string; body: string }[] = [
  { title: 'Count your missed calls before you buy anything',
    body: 'Look at a month of your phone bill or call log for calls that rang out or went to voicemail, and for how long the ones you did answer lasted. That gives you minutes or calls, whichever your vendor bills in.' },
  { title: 'Ask what a minute is',
    body: 'Some services count only time on the call, and PATLive says it does. AnswerConnect says its minutes include after-call work. The same month can be a different number of minutes at each.' },
  { title: 'Get the overage price in writing',
    body: 'Of the twelve, Ruby, Abby, Back Office Betties and two of Alert\'s plans do not print what a minute over the plan costs, and neither do the three that quote only. A plan that is cheap until you exceed it is a common way to pay double.' },
  { title: 'Decide who makes the judgment calls',
    body: 'The ABA\'s 2023 opinion puts the decisions on the lawyer: what legal services to get, fee negotiation, a close conflict. Write down which questions a receptionist may answer and which get passed to you, and check the vendor follows it.' },
  { title: 'Say it on the phone and on the website',
    body: 'If an AI answers, Florida\'s opinion says it must say it is not a lawyer. Whoever answers, a caller who tells a receptionist their story is not yet your client, and the script should say so. See <a href="/blog/what-a-law-firm-website-needs/">what a law firm website needs</a> for the same point on a contact form.' },
  { title: 'Test it as a caller, twice',
    body: 'Call at 9 pm and at 2 pm, as a prospective client with a real-sounding problem, and then as an existing client. Read the message that arrives, and see how long it takes.' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'How much does a legal answering service cost?',
    a: 'Among the nine that print prices, plans run from $49 to several thousand dollars a month. For human answering, a firm that needs about 300 minutes a month would pay between about $479 and $1,770 on the published plans we could add up, and the two AI plans we could add up are $199 and $299. The table above shows each sum and what it assumes. Three services print no price.' },
  { q: 'Is it ethical for a law firm to use an answering service for intake?',
    a: 'The ABA\'s 2023 opinion says a lawyer may use a nonlawyer, including a contractor or vendor, for intake if the lawyer trains and supervises them, and a prospective client can always reach the lawyer. The lawyer must answer questions that call for legal advice. Other bars have said similar things about chat and AI, so read your own bar\'s opinions.' },
  { q: 'Can an answering service run a conflict check?',
    a: 'The ABA says a nonlawyer can run one against the firm\'s own systems, and the lawyer decides when a name is close. Of the twelve services, Smith.ai sells conflict checks, at fifty cents a call. Posh says it does not run them. Most of the rest do not mention them.' },
  { q: 'Human receptionist or AI: which is better for a law firm?',
    a: 'We found no independent comparison of the two for legal intake. A human costs more per call and an AI costs less, and Florida\'s opinion puts extra duties on an AI that talks to prospects. Abby Connect and Moneypenny sell both, and Smith.ai has an AI-first plan, which lets a firm try both.' },
  { q: 'How many calls do law firms miss?',
    a: 'In Clio\'s 2019 test, 39% of calls went to voicemail and 57% of those were not returned within 72 hours. In its 2024 repeat only 40% of firms answered the phone. Clio sells intake software to law firms. A different test in 2025, by a company selling AI intake, found 35% of calls unanswered. The figures point the same way and none is independent.' },
  { q: 'Do answering services work with Clio?',
    a: 'Most name it. Nine of the twelve name Clio or Clio Grow on a page we read. Ruby, Posh and AnswerConnect do not on the pages we read, and Posh mentions it only in an FAQ question. Ask for a live demonstration of your own setup, not a logo.' },
];
