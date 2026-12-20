/**
 * Google reviews for law firms: what the bar, the FTC and Google allow.
 *
 * Every rule below was read on READ in the page named in its `source`, except where `secondary`
 * says it was read in a report of the opinion. The American Bar Association's own site was
 * offline for the whole research session (a notice on it said it had been taken down on
 * 2026-11-24), so the ABA Model Rules and Formal Opinion 496 were NOT read in the primary and
 * the page says so. Florida's two opinions on reviews were not read either (the Bar's site
 * refused automated access), so they are left out rather than summarised from a search snippet.
 *
 * Nothing here is legal advice and the page says that too. The point of the page is the map: who
 * makes each rule, where it is written, and where the three disagree.
 */
export const READ = '2026-12-20';

export type Verdict = 'Fine' | 'Careful' | 'Do not';

export interface Src { label: string; url: string; secondary?: boolean }

/** The matrix: one row per thing a firm might do, and what each rule-maker says about it. */
export interface Practice {
  id: string;
  name: string;
  verdict: Verdict;
  bar: string;
  ftc: string;
  google: string;
  /** Paragraphs for the entry. */
  about: string[];
  /** What to do, in one short paragraph. */
  doThis: string;
  sources: Src[];
}

export const PRACTICES: Practice[] = [
  {
    id: 'ask-everyone', name: 'Ask every client for a review', verdict: 'Fine',
    bar: 'Allowed in the opinions we read (Texas, Pennsylvania, New York).',
    ftc: 'Allowed. FTC staff say simply asking is not prohibited.',
    google: 'Allowed. Google gives you a review link and a QR code for it.',
    about: [
      `This is the one thing every source agrees on. Texas Opinion 685 (2020) says lawyers may ask current and former clients to post favorable reviews, as long as they do not encourage anything false or misleading. Pennsylvania Formal Opinion 2014-300 says the rules do not prohibit soliciting reviews from clients. New York's Opinion 1286, from September 2025, allows asking former clients too.`,
      `FTC staff say in their questions and answers on the review rule that it does not prohibit asking satisfied customers to leave or update a review, and that a generalised request sent to purchasers is outside the fake and insider review prohibitions.`,
      `Google's own help pages tell you how: open the Business Profile, choose Read reviews, then Get more reviews, and copy the link or save the QR code. The QR code can only be generated from a computer browser.`,
    ],
    doThis: `Send the same request to every client when the matter closes, with the review link. Make it a step in closing the file, so it does not depend on who remembers.`,
    sources: [
      { label: 'Texas Opinion 685 (2020)', url: 'https://legalethicstexas.com/resources/opinions/opinion-685/' },
      { label: 'Pennsylvania Formal Opinion 2014-300', url: 'https://inns.innsofcourt.org/media/150090/03-16-17 - 2 PA FO 2014-300.pdf' },
      { label: 'NYSBA Opinion 1286 (2025)', url: 'https://nysba.org/ethics-opinion-1286/' },
      { label: 'FTC, Consumer Reviews and Testimonials Rule: questions and answers', url: 'https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers' },
      { label: 'Google Business Profile Help: get a review link', url: 'https://support.google.com/business/answer/16816815' },
    ],
  },
  {
    id: 'only-happy', name: 'Ask only the clients who were happy', verdict: 'Careful',
    bar: 'We found no opinion that bars it, and none that approves it.',
    ftc: 'No rule bans it by name, but FTC staff say review gating could violate the FTC Act.',
    google: 'Not allowed. The policy bans selectively soliciting positive reviews.',
    about: [
      `This is the practice that sounds most harmless and is the one with the clearest rule against it. Review gating means asking every client for feedback privately, then sending the review link only to the ones who were pleased.`,
      `Google's policy for merchants lists selectively soliciting positive reviews among the things it does not allow, in the same list as discouraging or prohibiting negative ones. The FTC's staff questions and answers say gating could violate the FTC Act, and point to the Endorsement Guides.`,
      `The bar opinions we read do not address it directly. North Carolina's 2018 Opinion 7 even allows a paid service that posts only four and five star reviews, provided clients are told how lower ratings are handled. That is one state's view of one vendor, and it does not help with Google's policy or the FTC.`,
    ],
    doThis: `Do not screen before you ask. If you want private feedback, collect it as well as, not instead of, the public request, and send the review link to everyone.`,
    sources: [
      { label: 'Google Maps user-contributed content policy', url: 'https://support.google.com/contributionpolicy/answer/7400114' },
      { label: 'FTC, Consumer Reviews and Testimonials Rule: questions and answers', url: 'https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers' },
      { label: 'North Carolina 2018 Formal Ethics Opinion 7', url: 'https://www.ncbar.gov/for-lawyers/ethics/adopted-opinions/2018-formal-ethics-opinion-7/' },
    ],
  },
  {
    id: 'incentive', name: 'Offer a discount, a gift card or a credit for a review', verdict: 'Do not',
    bar: 'Split. New York allows a credit not tied to content. Florida bars a testimonial given for value.',
    ftc: 'Not banned as such if it is not tied to what the review says. It must be disclosed.',
    google: 'Not allowed. Payment, discounts and free goods for a review are banned.',
    about: [
      `Here the three disagree, and Google is the strictest. Its help page says offering free or discounted goods or services in exchange for reviews is strictly prohibited, and its content policy lists payment, discounts and free goods among the incentives merchants may not offer. A bar opinion that lets you do it does not let you do it on Google.`,
      `The bar opinions are not uniform either. New York's Opinion 1052 (2015) allowed a $50 credit on the bill for rating the lawyer on Avvo, provided the credit was not tied to the content of the rating and the client wrote the review. Its Opinion 1286 (2025) allows a nominal gift to a former client for a Google review on the same conditions. But Florida's testimonial rule, 4-7.13, treats a testimonial as misleading if the person was given something of value for it, and Illinois' version of Rule 7.2(b), as reproduced on a court-rules website, has no exception for nominal gifts.`,
      `The FTC's rule does not ban incentives as such. It bans giving compensation that is conditioned, expressly or by implication, on a review expressing a particular sentiment. Staff say paying for five star reviews violates it even if the reviewer discloses the payment. And where an incentive exists, the Endorsement Guides expect the connection to be disclosed.`,
      `New York also changed its advertising rules on June 1, 2026, adopting the ABA's 2018 versions of Rules 7.1 and 7.3. Rule 7.2 was left unchanged, but the testimonial provisions that Opinion 1052 leaned on are gone, so read it with that in mind.`,
    ],
    doThis: `Give nothing for a review. There is one platform, one federal rule and a patchwork of state opinions, and the only rule that is safe in all of them is no incentive. Thank the client, in person or in writing, and do not make the thanks depend on the review.`,
    sources: [
      { label: 'Google Business Profile Help: tips to get more reviews', url: 'https://support.google.com/business/answer/3474122' },
      { label: 'Google Maps user-contributed content policy', url: 'https://support.google.com/contributionpolicy/answer/7400114' },
      { label: 'NYSBA Opinion 1052 (2015)', url: 'https://nysba.org/ethics-opinion-1052/' },
      { label: 'NYSBA Opinion 1286 (2025)', url: 'https://nysba.org/ethics-opinion-1286/' },
      { label: 'NYSBA, The Amendments to the Advertising Rules (2026)', url: 'https://nysba.org/wp-content/uploads/2026/08/The-Amendments-to-the-Advertising-Rules.pdf' },
      { label: 'Florida Rule 4-7.13, as reproduced on CourtRules.net', url: 'https://www.courtrules.net/florida/florida-professional-conduct/rule-4-7-13', secondary: true },
      { label: 'Illinois Rule 7.2, as reproduced on CourtRules.net', url: 'https://www.courtrules.net/illinois/illinois-professional-conduct/rule-7-2', secondary: true },
      { label: '16 CFR 465.4, buying positive or negative reviews', url: 'https://www.law.cornell.edu/cfr/text/16/465.4' },
    ],
  },
  {
    id: 'write-it', name: 'Write the review for the client to post', verdict: 'Do not',
    bar: 'Not allowed in the opinions we read (New York, Texas, California, Florida).',
    ftc: 'A fake or misleading review is prohibited.',
    google: 'Reviews must reflect a genuine experience.',
    about: [
      `A review has to be the client's own words. New York's Opinion 1052 requires that the client, not the lawyer, write the review, and treats a lawyer-written rating as deceptive and dishonest. Opinion 1286 repeats it. Florida's Rule 4-7.13 lists a testimonial written or drafted by the lawyer as misleading. Texas Opinion 685 bars encouraging statements the client has no basis for.`,
      `Offering a draft "to save them time" is the same thing with a friendlier name. If a client asks what to say, point them to what other clients found useful, such as how quickly you answered and whether the fee was explained, and let them write it.`,
    ],
    doThis: `Never draft, edit or suggest the wording. The client writes it.`,
    sources: [
      { label: 'NYSBA Opinion 1052 (2015)', url: 'https://nysba.org/ethics-opinion-1052/' },
      { label: 'Texas Opinion 685 (2020)', url: 'https://legalethicstexas.com/resources/opinions/opinion-685/' },
      { label: 'Florida Rule 4-7.13, as reproduced on CourtRules.net', url: 'https://www.courtrules.net/florida/florida-professional-conduct/rule-4-7-13', secondary: true },
      { label: '16 CFR 465.2, fake consumer reviews', url: 'https://www.law.cornell.edu/cfr/text/16/465.2' },
    ],
  },
  {
    id: 'staff-family', name: 'Have staff, family or friends post reviews', verdict: 'Do not',
    bar: 'California Opinion 2019-199: a review posted by a lawyer\'s sister, at his request, violates Rule 7.1(a).',
    ftc: 'Insider reviews are prohibited without clear disclosure.',
    google: 'Conflict of interest, including current or former employment, is fake engagement.',
    about: [
      `The review is meant to come from someone who used the firm. California's 2019 opinion gives the example of a favourable review posted, at the lawyer's request, by a sister who never used the services. It finds a violation of Rule 7.1(a) and says it may also violate Rule 8.4.`,
      `The FTC rule is just as direct. Section 465.5 covers officers and managers writing reviews of their own business without a clear disclosure, and asking employees, agents or relatives to review it without telling them to disclose. Google's policy treats content written from a conflict of interest, including current or former employment, as fake engagement.`,
    ],
    doThis: `Reviews come from clients. If someone at the firm wants to say something good, it belongs on the website, signed.`,
    sources: [
      { label: 'California Formal Opinion 2019-199', url: 'https://www.calbar.ca.gov/Portals/0/documents/ethics/Opinions/CAL-2019-199-%5b12-0003%5d.pdf' },
      { label: '16 CFR 465.5, insider reviews', url: 'https://www.law.cornell.edu/cfr/text/16/465.5' },
      { label: 'Google Maps user-contributed content policy', url: 'https://support.google.com/contributionpolicy/answer/7400114' },
    ],
  },
  {
    id: 'service', name: 'Use a review-generation service', verdict: 'Careful',
    bar: 'One opinion, North Carolina 2018 FEO 7, allows it with informed client consent.',
    ftc: 'The service must not create fake or misleading reviews.',
    google: 'The Google rules apply to the service as much as to you.',
    about: [
      `Plenty of vendors will text or email your clients for you. The only bar opinion we found on them is North Carolina's 2018 Formal Ethics Opinion 7. It allows a paid service that asks clients for reviews, provided the client gives informed consent to sharing their contact details, which are confidential, and the lawyer tells clients how the service treats lower ratings.`,
      `Two points follow. A client's name and number are confidential information, so a vendor that has them needs the client's consent first. And a service that shows you only the good ones before they are posted, or asks only the happy clients, is review gating with a logo on it.`,
    ],
    doThis: `Ask a vendor three questions before you sign: does everyone get the same request, does anything stop a client posting a low rating, and what happens to the client list. If the answers are no, no and "we keep it", walk away.`,
    sources: [
      { label: 'North Carolina 2018 Formal Ethics Opinion 7', url: 'https://www.ncbar.gov/for-lawyers/ethics/adopted-opinions/2018-formal-ethics-opinion-7/' },
      { label: 'NYSBA Opinion 1286 (2025)', url: 'https://nysba.org/ethics-opinion-1286/' },
    ],
  },
  {
    id: 'reply-facts', name: 'Reply to a bad review with your side of the story', verdict: 'Do not',
    bar: 'Every opinion we read says no. Lawyers have been disciplined for it.',
    ftc: 'Not the FTC\'s concern, unless you threaten the reviewer.',
    google: 'Replies are public, carry your firm\'s name and are checked against policy.',
    about: [
      `This is where lawyers actually get sanctioned. A negative review feels like an accusation, and the instinct is to answer it with the facts. But confidentiality under Rule 1.6 covers what you know about the matter, and the self-defence exception covers a formal accusation of wrongdoing, not a comment on a review site.`,
      `New York's Opinion 1032 (2014) says a lawyer may not disclose a former client's confidential information just to answer criticism on a review site. Texas Opinion 662 (2016) says the same and allows only a proportional, restrained reply that reveals nothing confidential. The same position runs through Los Angeles County Opinion 525, San Francisco Opinion 2014-1 and New Jersey's Opinion 738 (2020). Even a friendly reply can disclose: Pennsylvania's Opinion 2014-300 says a lawyer may not reveal confidential information while posting celebratory statements about a successful matter.`,
      `The ABA's Formal Opinion 496 (January 2021) goes further and recommends serious consideration of not replying at all. We could not read the opinion itself, because the ABA's website was offline while we researched this, so we rely on the ABA Journal's report of it. The Journal gives as the model of a minimal reply that professional obligations do not allow the lawyer to respond as they would wish.`,
    ],
    doThis: `Do not argue the facts in public, and do not confirm that the person was a client. Reply with a line that gives nothing away, or do not reply and contact the client privately.`,
    sources: [
      { label: 'NYSBA Opinion 1032 (2014)', url: 'https://nysba.org/ethics-opinion-1032' },
      { label: 'Texas Opinion 662 (2016)', url: 'https://www.law.uh.edu/libraries/ethics/opinions/601-700/EO662.pdf' },
      { label: 'Los Angeles County Bar Opinion 525 (2012)', url: 'https://lacba.org/docDownload/2010577' },
      { label: 'San Francisco Bar Opinion 2014-1', url: 'https://www.sfbar.org/wp-content/uploads/2019/09/Ethics-Opinion-2014-01.pdf' },
      { label: 'New Jersey ACPE Opinion 738 (2020)', url: 'https://images.law.com/contrib/content/uploads/documents/399/53956/ACPE-Opinion-738-Responding-to-Negative-Online-Reviews-12-09-20.pdf' },
      { label: 'ABA Journal on ABA Formal Opinion 496', url: 'https://www.abajournal.com/news/article/lawyers-must-use-caution-responding-to-negative-online-reviews', secondary: true },
      { label: 'Google Business Profile Help: reply to reviews', url: 'https://support.google.com/business/answer/3474050' },
    ],
  },
  {
    id: 'threaten', name: 'Threaten the reviewer, or hide the bad ones', verdict: 'Do not',
    bar: 'Misleading communications are covered by Rule 7.1.',
    ftc: 'Prohibited: baseless legal threats, intimidation and review suppression.',
    google: 'Do not discourage or prohibit negative reviews.',
    about: [
      `Section 465.7 of the FTC rule prohibits responding to a review with baseless legal threats, intimidation or knowingly false public accusations meant to get it taken down, and misleading people into thinking the reviews on show are all there are when the bad ones were hidden. Google's policy says merchants may not discourage or prohibit negative reviews.`,
      `A review that is false, off-topic or abusive can be reported to Google from the Business Profile: choose Read reviews, then the report icon next to the review. Google removes only reviews that break its policy, and its help page says not to report a review just because you disagree with it.`,
    ],
    doThis: `Report what breaks Google's policy and leave the rest. A firm with a few honest bad reviews looks more believable than one with none.`,
    sources: [
      { label: '16 CFR 465.7, review suppression', url: 'https://www.law.cornell.edu/cfr/text/16/465.7' },
      { label: 'Google Business Profile Help: report a review', url: 'https://support.google.com/business/answer/4596773' },
    ],
  },
  {
    id: 'non-client', name: 'Reply to a review from someone who was never a client', verdict: 'Careful',
    bar: 'North Carolina allows saying you never represented them. Not if they were a prospective client.',
    ftc: 'No special rule.',
    google: 'You can report it if it is not a genuine experience.',
    about: [
      `North Carolina's 2020 Formal Ethics Opinion 1 says a lawyer may reply to a negative review that they never represented the reviewer, because confidentiality covers lawyer-client information. But if the person consulted the firm as a prospective client, the lawyer may not confirm or deny representation. The ABA Journal's report of Opinion 496 warns that even a general denial can reveal involvement.`,
    ],
    doThis: `Check your intake records before you say anything, and when in doubt use the same line that gives nothing away.`,
    sources: [
      { label: 'North Carolina 2020 Formal Ethics Opinion 1', url: 'https://www.ncbar.gov/for-lawyers/ethics/adopted-opinions/2020-formal-ethics-opinion-1/' },
      { label: 'ABA Journal on ABA Formal Opinion 496', url: 'https://www.abajournal.com/news/article/lawyers-must-use-caution-responding-to-negative-online-reviews', secondary: true },
    ],
  },
];

export const CASES: { who: string; year: string; what: string; url: string; secondary?: boolean }[] = [
  { who: 'In re Skinner (Georgia Supreme Court)', year: '2014', url: 'https://caselaw.findlaw.com/ga-supreme-court/1666955.html',
    what: `Public reprimand for a lawyer who answered a client's negative online reviews by posting the client's name, employer, fee and personal detail. Rules 1.4 and 1.6 were found violated.` },
  { who: 'In re Tsamis (Illinois ARDC)', year: '2013-14', url: 'https://www.abajournal.com/news/article/lawyer_who_revealed_tmi_in_response_to_bad_avvo_review_is_reprimanded/', secondary: true,
    what: `A Chicago lawyer was reprimanded, by stipulation, for disclosing confidential information in a public reply to a negative Avvo review. We read the ABA Journal's report and the way a Pennsylvania opinion cites it, not the decision.` },
  { who: 'People v. Isaac (Colorado Presiding Disciplinary Judge)', year: '2016', url: 'https://www.coloradolegalregulation.com/wp-content/uploads/PDJ/Decisions/Isaac,%20Opinion%20Imposing%20Sanctions,%2015PDJ099,%2007-29-16.pdf',
    what: `A six-month suspension for public replies to two negative Google reviews that revealed client information. The board also relied on his disciplinary history, so the whole sanction was not for the replies.` },
];

export const STATES: { state: string; cite: string; year: string; says: string; url: string }[] = [
  { state: 'New York', cite: 'NYSBA Opinion 1286', year: '2025', says: 'May ask former clients for Google reviews and offer a nominal gift, if not tied to content and not drafted by the lawyer.', url: 'https://nysba.org/ethics-opinion-1286/' },
  { state: 'New York', cite: 'NYSBA Opinion 1052', year: '2015', says: 'A $50 credit for an Avvo rating was allowed if not tied to content, and the client writes it.', url: 'https://nysba.org/ethics-opinion-1052/' },
  { state: 'New York', cite: 'NYSBA Opinion 1032', year: '2014', says: 'May not disclose a former client\'s confidences to answer criticism on a review site.', url: 'https://nysba.org/ethics-opinion-1032' },
  { state: 'Texas', cite: 'Opinion 685', year: '2020', says: 'May ask clients for favourable reviews, without encouraging false or misleading statements.', url: 'https://legalethicstexas.com/resources/opinions/opinion-685/' },
  { state: 'Texas', cite: 'Opinion 662', year: '2016', says: 'Reply to a former client\'s review only in a proportional, restrained way.', url: 'https://www.law.uh.edu/libraries/ethics/opinions/601-700/EO662.pdf' },
  { state: 'Pennsylvania', cite: 'Formal Opinion 2014-300', year: '2014', says: 'May request client reviews, must monitor them and correct false ones.', url: 'https://inns.innsofcourt.org/media/150090/03-16-17 - 2 PA FO 2014-300.pdf' },
  { state: 'California', cite: 'Formal Opinion 2019-199', year: '2019', says: 'Reviews on a profile you use become your communication. A sister posting at your request violates Rule 7.1(a).', url: 'https://www.calbar.ca.gov/Portals/0/documents/ethics/Opinions/CAL-2019-199-%5b12-0003%5d.pdf' },
  { state: 'California', cite: 'LA County Opinion 525 and SF Opinion 2014-1', year: '2012, 2014', says: 'Reply to a former client only without confidential information, in a proportionate and restrained way.', url: 'https://lacba.org/docDownload/2010577' },
  { state: 'New Jersey', cite: 'ACPE Opinion 738', year: '2020', says: 'May reply to reviews, but not reveal information relating to the representation without consent.', url: 'https://images.law.com/contrib/content/uploads/documents/399/53956/ACPE-Opinion-738-Responding-to-Negative-Online-Reviews-12-09-20.pdf' },
  { state: 'North Carolina', cite: '2018 FEO 7, 2019 FEO 6, 2020 FEO 1', year: '2018-20', says: 'Review services allowed with client consent. No prize drawings for social media activity. Reply to non-clients with care.', url: 'https://www.ncbar.gov/for-lawyers/ethics/adopted-opinions/2018-formal-ethics-opinion-7/' },
];

/** What clients say they look for, from the surveys we could open. Each is named and dated. */
export const NUMBERS: { figure: string; what: string; who: string; sample: string; url: string }[] = [
  { figure: '97%', what: 'of consumers read reviews for local businesses', who: 'BrightLocal Local Consumer Review Survey, 2026', sample: '1,002 US adults. Local businesses in general, not lawyers.', url: 'https://www.brightlocal.com/research/local-consumer-review-survey/' },
  { figure: '68%', what: 'will only use a business rated four stars or more', who: 'BrightLocal, 2026', sample: 'Same survey. 31% want 4.5 or more.', url: 'https://www.brightlocal.com/research/local-consumer-review-survey/' },
  { figure: '47%', what: 'will not use a business with fewer than 20 reviews', who: 'BrightLocal, 2026', sample: 'Same survey.', url: 'https://www.brightlocal.com/research/local-consumer-review-survey/' },
  { figure: '74%', what: 'look for reviews written in the last three months', who: 'BrightLocal, 2026', sample: 'Same survey.', url: 'https://www.brightlocal.com/research/local-consumer-review-survey/' },
  { figure: '61%', what: 'want to see more than 10 reviews before hiring an attorney', who: 'Martindale-Avvo, Understanding the Legal Consumer, 2023', sample: 'About 1,850 people who used Avvo, Lawyers.com, Nolo or Martindale. A self-selected sample.', url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '54%', what: 'name the average star rating as a top element of an attorney\'s reputation', who: 'Martindale-Avvo, 2023', sample: 'Same survey. Number of reviews, 54%. Recency, 40%.', url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '7%', what: 'trust a perfect 5.0 most. The most trusted range was 4.75 to 4.99, at 24%', who: 'Martindale-Avvo, 2023', sample: 'Same survey.', url: 'https://www.martindale-avvo.com/wp-content/uploads/2024/07/Understanding-the-Legal-Consumer-2023.pdf' },
  { figure: '82%', what: 'of people who contacted an attorney after finding them online relied on reviews', who: 'FindLaw, 2024 US Consumer Legal Needs Survey', sample: '2,000 adults with a legal need. Published by a vendor, read in its summary.', url: 'https://www.findlaw.com/lawyer-marketing/blog/key-takeaways-from-the-2024-us-consumer-legal-needs-survey/' },
];

export const STEPS: { title: string; body: string }[] = [
  { title: 'Get the review link and the QR code', body: `In your Google Business Profile choose Read reviews, then Get more reviews, then the Share icon. Copy the link or save the QR code. Make the QR code on a computer, because the browser on a phone does not offer it.` },
  { title: 'Make the request part of closing the file', body: `One email or letter to every client when the matter ends: thanks, the link, one line saying an honest review helps other people choose a lawyer. Same text for everyone.` },
  { title: 'Say nothing about what the review should say', body: `No draft, no talking points, no "five stars if you can". A client who asks what to write gets "whatever your experience was".` },
  { title: 'Give nothing for it', body: `No discount, credit or gift card. A thank-you note is fine so long as it does not depend on the review.` },
  { title: 'Keep staff and family out', body: `Reviews come from clients. A review from the firm's own people is the one most likely to be taken down and the one the FTC rule names.` },
  { title: 'Reply to every review, and say nothing about the matter', body: `A short, warm line that confirms nothing about the case. Google checks every reply against its policy before it shows. Only a verified business can reply.` },
  { title: 'Report only what breaks the policy', body: `Fake, off-topic or abusive reviews go through the report icon. Google evaluates reports over several days and removes only reviews that break its rules.` },
  { title: 'Write down your state\'s rule', body: `Read your own state bar's opinions on testimonials, gifts and replies, and put the two or three that apply in the firm's handbook. Rules move: New York rewrote its advertising rules on June 1, 2026.` },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'Can a lawyer ask clients for Google reviews?',
    a: `Yes. Every source we read allows asking: Texas Opinion 685, Pennsylvania Opinion 2014-300 and New York Opinion 1286 for the bar, FTC staff for the federal rule, and Google itself, which gives you a link and a QR code. Send the same request to every client and do not tell them what to write.` },
  { q: 'Can a law firm give a gift or discount for a review?',
    a: `Google says no: its policy bans payment, discounts and free goods for reviews. The bars are split. New York allows a nominal gift not tied to what the review says, while Florida treats a testimonial given for value as misleading. The only approach that is safe everywhere is to give nothing.` },
  { q: 'Can I reply to a negative review on my Google Business Profile?',
    a: `You can, but not with the facts. A lawyer may not reveal confidential information to answer a review, and lawyers have been disciplined for it in Georgia, Illinois and Colorado. The reply should confirm nothing about the matter. The ABA's Opinion 496, as reported by the ABA Journal, recommends serious consideration of not replying at all.` },
  { q: 'Is it legal to buy Google reviews?',
    a: `No. The FTC's rule on consumer reviews and testimonials, in force since October 21, 2024, bans buying reviews and writing fake ones. The FTC can seek civil penalties of up to $53,088 per violation, and Google's policy bans paid reviews too.` },
  { q: 'How many Google reviews does a law firm need?',
    a: `There is no fixed number. In BrightLocal's 2026 survey of local businesses, 47% of consumers said they would not use a business with fewer than 20 reviews. In Martindale-Avvo's 2023 survey of its own users, 61% wanted to see more than 10 before hiring an attorney. Volume, rating and recency all count.` },
  { q: 'What star rating should a law firm aim for?',
    a: `Not a perfect one. In Martindale-Avvo's survey the most trusted range was 4.75 to 4.99, and only 7% trusted a perfect 5.0 most. BrightLocal found 68% of consumers will use only a business rated four stars or higher.` },
  { q: 'Do client reviews count as testimonials under the bar rules?',
    a: `It depends on the state and, since June 2026, on the rule. California's Opinion 2019-199 says that if you use a third-party profile to market yourself, the reviews on it become your communication. New York dropped its testimonial disclaimer when it adopted the ABA's 2018 rules, but still bars false or misleading communications.` },
  { q: 'Does it matter that you could not read the ABA rules?',
    a: `It matters for the model rules, which we cite through the state opinions that apply them. The ABA's website was offline during our research, so Model Rules 7.1, 7.2, 7.3 and 1.6, and Formal Opinion 496, were not read at the source. Read them yourself before you rely on them.` },
];
