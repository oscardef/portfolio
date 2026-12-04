import type { Metadata } from 'next';
import { siteConfig } from './constants';

/**
 * Metadata for a page other than the home page: its own title, description
 * and address in the tags that link previews read (Open Graph and Twitter).
 * Without this, a shared link to a project showed the home page's title.
 *
 * Pages with their own opengraph-image file get that picture; the rest pass
 * `image` or fall back to the site's card.
 */
/**
 * A description short enough for a search result to show whole (about 155
 * characters): the text if it fits, else its opening sentences, else cut at a word.
 */
export function clip(text: string, max = 155): string {
  if (text.length <= max) return text;
  const sentences = text.slice(0, max + 1).match(/^[\s\S]*[.!?](?=\s)/)?.[0];
  if (sentences && sentences.length >= 80) return sentences;
  return `${text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,;:]$/, '')}…`;
}

/**
 * The description of a project or role page: its one-line blurb where that
 * says enough, otherwise the opening of its summary, and a closing phrase
 * naming Oscar where there is room for it.
 */
export function searchDescription(blurb: string, summary: string, closing: string): string {
  const text = clip(blurb.length >= 60 ? blurb : summary);
  return text.length + closing.length + 1 <= 158 ? `${text} ${closing}` : text;
}

export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  image,
  published,
}: {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  // false when the route has its own opengraph-image file
  image?: string | false;
  published?: string;
}): Metadata {
  const url = `${siteConfig.url}${path}`;
  const shared = `${title} · ${siteConfig.name}`;
  const images =
    image === false
      ? undefined
      : [{ url: image ?? '/opengraph-image', width: 1200, height: 630, alt: shared }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: shared,
      description,
      url,
      siteName: siteConfig.name,
      locale: 'en_US',
      type,
      ...(type === 'article' && {
        authors: [siteConfig.name],
        ...(published && { publishedTime: published }),
      }),
      ...(images && { images }),
    },
    twitter: {
      card: 'summary_large_image',
      title: shared,
      description,
      ...(images && { images }),
    },
  };
}
