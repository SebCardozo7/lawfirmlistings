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
  { topic: 'AI search', title: 'How to Get Your Law Firm Cited by ChatGPT and Google AI Overviews' },
  { topic: 'Marketing', title: 'Law Firm Marketing Statistics for 2027, With the Source of Each One' },
  { topic: 'Reviews', title: 'How to Get More Google Reviews for a Law Firm Without Breaking the Bar Rules' },
  { topic: 'Directories', title: 'Dofollow or Nofollow: Which Directory Links Help a Law Firm Rank' },
  { topic: 'Websites', title: 'What a Law Firm Website Needs: 12 Things Clients and Search Engines Check' },
  { topic: 'Marketing', title: 'How Much Law Firms Spend on Marketing, by Firm Size' },
];

export const POSTS: Post[] = [
  {
    slug: 'legal-directories',
    title: '20 Legal Directories for Law Firms: Costs, Free Profiles and Links',
    description:
      'We compared 20 legal directories for law firms: what each one costs, which are free, how you get listed, and whether the link is followed.',
    topic: 'Directories',
    updated: '2026-12-18',
    minutes: 30,
  },
];

export const postBySlug = (slug: string): Post => {
  const post = POSTS.find(p => p.slug === slug);
  if (!post) throw new Error(`no blog post with slug ${slug}`);
  return post;
};

export const longDate = (iso: string): string =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US',
    { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
