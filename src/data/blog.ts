/**
 * The blog: what is published, in the order it shows.
 *
 * One list, read by the index and by every article's "keep reading" block, so a piece cannot be
 * live and missing from the index or listed and not built. Newest first.
 *
 * Who this is for decides what goes in it. The guides were written about law firms and read by
 * nobody: not by the people hiring one and not by the firms. The blog is written for the firm,
 * the person who decides where it is listed and what it spends on being found, and every piece
 * answers a question that person types into a search box.
 */
import covers from './blog/covers.json';

export interface Post {
  slug: string;
  title: string;
  /** One sentence, shown under the title on the index and used as the meta description. */
  description: string;
  topic: 'Directories' | 'Marketing' | 'AI search' | 'Websites' | 'Reviews';
  /** When the facts in it were last checked, as YYYY-MM-DD. */
  updated: string;
  minutes: number;
}

/** Decided and not written yet. Shown on the index as what is coming, never linked. */
export const PLANNED: Pick<Post, 'title' | 'topic'>[] = [
  { topic: 'Marketing', title: 'Google Local Services Ads for Lawyers: Cost, Rules and Results' },
  { topic: 'Directories', title: 'How to Set Up a Law Firm Google Business Profile, Step by Step' },
  { topic: 'Websites', title: 'Law Firm Advertising Rules: What Your Website Can Say, in 10 States' },
  { topic: 'Marketing', title: 'How to Choose a Legal Marketing Agency: Questions and Contract Terms' },
  { topic: 'Websites', title: 'Best Law Firm Website Platforms: 10 Compared, With Prices' },
  { topic: 'Websites', title: 'Does a Law Firm Blog Work? What the Evidence Says' },
  { topic: 'Reviews', title: 'Negative Reviews of a Law Firm: What You May Say and What You May Remove' },
];

export const POSTS: Post[] = [
  {
    slug: 'law-firm-seo-cost',
    title: 'How Much Does Law Firm SEO Cost? Prices by What You Buy',
    description:
      "What law firm SEO costs, from the prices eight agencies print: retainers, audits, hourly work and tools, plus what sellers' surveys and the rules say.",
    topic: 'Marketing',
    updated: '2027-01-02',
    minutes: 20,
  },
  {
    slug: 'legal-crm-and-intake-software',
    title: 'Best Legal CRM and Intake Software: 11 Compared, With Prices',
    description:
      "Eleven legal CRM and intake tools compared: printed prices, which plan has intake, what five users cost, and what the rules say about forms and texting leads.",
    topic: 'Marketing',
    updated: '2027-01-01',
    minutes: 22,
  },
  {
    slug: 'answering-services-for-law-firms',
    title: 'Best Answering Services for Law Firms: 12 Compared, With Prices',
    description:
      "Twelve answering services for law firms compared: published prices, what 300 minutes costs, intake, conflict checks and what the bar says about outsourcing.",
    topic: 'Marketing',
    updated: '2027-01-01',
    minutes: 20,
  },
  {
    slug: 'what-a-law-firm-website-needs',
    title: '12 Things a Law Firm Website Needs, With the Evidence for Each',
    description:
      "What a law firm website needs, in twelve checks: speed, lawyer pages, fees, forms, reviews, accessibility and advertising rules, with who measured each and what they sell.",
    topic: 'Websites',
    updated: '2027-01-01',
    minutes: 18,
  },
  {
    slug: 'how-much-law-firms-spend-on-marketing',
    title: 'How Much Law Firms Spend on Marketing, by Firm Size',
    description:
      "How much law firms spend on marketing by firm size: budgets, share of revenue and service prices, with who measured each figure and what they sell.",
    topic: 'Marketing',
    updated: '2026-12-26',
    minutes: 16,
  },
  {
    slug: 'law-firm-marketing-statistics',
    title: 'Law Firm Marketing Statistics for 2027, With the Source of Each One',
    description:
      "Law firm marketing statistics for 2027: how clients find lawyers, reviews, reply speed, ad costs and AI search, each with who measured it and who sells it.",
    topic: 'Marketing',
    updated: '2026-12-26',
    minutes: 18,
  },
  {
    slug: 'get-your-law-firm-cited-by-ai',
    title: 'How to Get a Law Firm Cited by ChatGPT and Google AI Overviews',
    description:
      "What Google, OpenAI and the citation studies say about getting a law firm named in AI answers: which bots to allow, what gets cited, what does not work.",
    topic: 'AI search',
    updated: '2026-12-20',
    minutes: 15,
  },
  {
    slug: 'google-reviews-for-law-firms',
    title: 'Google Reviews for Law Firms: What the Bar, the FTC and Google Allow',
    description:
      "What bar opinions, the FTC rule and Google's policy allow when a law firm asks for, rewards or answers Google reviews, with every source linked.",
    topic: 'Reviews',
    updated: '2026-12-20',
    minutes: 16,
  },
  {
    slug: 'link-building-for-lawyers',
    title: 'Link Building for Lawyers: 20 Directory Links, Tested',
    description:
      'Link building for lawyers starts with directories. We read live profiles on 20: which links are followed, which are nofollow, and how to get each one.',
    topic: 'Directories',
    updated: '2026-12-19',
    minutes: 14,
  },
  {
    slug: 'legal-directories',
    title: '20 Legal Directories for Law Firms: Costs, Free Profiles and Links',
    description:
      'We compared 20 legal directories for law firms: what each one costs, which are free, how you get listed, and whether the link is followed.',
    topic: 'Directories',
    updated: '2026-12-18',
    minutes: 30,
  },
  {
    slug: 'best-law-firm-websites',
    title: '20 Best Law Firm Websites, Measured',
    description:
      "We ran Google's own speed test on every law firm website we could read and ranked the 20 fastest, with the screenshot Google took of each one.",
    topic: 'Websites',
    updated: '2026-12-26',
    minutes: 7,
  },
];

export const postBySlug = (slug: string): Post => {
  const post = POSTS.find(p => p.slug === slug);
  if (!post) throw new Error(`no blog post with slug ${slug}`);
  return post;
};

/**
 * The cover of a post. scripts/blog_cover.mjs draws it from src/data/blog/covers.json and writes
 * two files: the WebP the pages show, and the JPEG a link preview reads, since not every
 * preview reads WebP. A post with no entry there fails the build rather than ship bare.
 */
export const coverOf = (slug: string): { webp: string; jpg: string; alt: string } => {
  const c = (covers as Record<string, { alt?: string }>)[slug];
  if (!c) throw new Error(`blog: "${slug}" has no cover in src/data/blog/covers.json`);
  return { webp: `/blog/covers/${slug}.webp`, jpg: `/blog/covers/${slug}.jpg`, alt: c.alt ?? '' };
};

export const longDate = (iso: string): string =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US',
    { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
