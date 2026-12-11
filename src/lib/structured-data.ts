import { siteConfig } from './constants';

/**
 * Structured data (schema.org JSON-LD) that search engines read to understand
 * who the site is about and how its pages fit together. Every page carries the
 * person and the website; the home page says it is that person's profile, and
 * project and role pages add a breadcrumb trail. Shared `@id`s tie them together.
 */

export const PERSON_ID = `${siteConfig.url}/#person`;
export const WEBSITE_ID = `${siteConfig.url}/#website`;

// Who made a picture, as image search shows it beside the picture
// and the terms: all rights reserved, ask through the contact section to reuse one
const CONTACT_URL = `${siteConfig.url}/#contact`;
const credit = {
  creator: { '@id': PERSON_ID },
  creditText: siteConfig.name,
  copyrightNotice: `© ${siteConfig.name}. All rights reserved.`,
  license: CONTACT_URL,
  acquireLicensePage: CONTACT_URL,
};

/** A picture on this site that Oscar made (a screenshot, a figure, a photo of his work) */
export function imageObject(src: string, caption?: string) {
  const url = `${siteConfig.url}${src}`;
  return {
    '@type': 'ImageObject',
    '@id': url,
    url,
    contentUrl: url,
    ...(caption && { caption }),
    ...credit,
  };
}

export const portrait = {
  ...imageObject('/images/portrait.jpg', 'Oscar de Francesca'),
  width: 1536,
  height: 2048,
};

export const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Oscar de Francesca',
  givenName: 'Oscar',
  familyName: 'de Francesca',
  url: siteConfig.url,
  image: portrait,
  description: siteConfig.description,
  jobTitle: 'Software Engineer',
  affiliation: {
    '@type': 'CollegeOrUniversity',
    name: 'ETH Zurich',
    url: 'https://ethz.ch',
  },
  alumniOf: [
    {
      '@type': 'CollegeOrUniversity',
      name: 'EPFL',
      url: 'https://www.epfl.ch',
    },
    {
      '@type': 'CollegeOrUniversity',
      name: 'University of Groningen',
      url: 'https://www.rug.nl',
    },
  ],
  sameAs: [siteConfig.links.github, siteConfig.links.linkedin, siteConfig.links.epfl],
  knowsAbout: [
    'Software Engineering',
    'Systems Programming',
    'Low-Latency Systems',
    'Distributed Systems',
    'Real-Time Systems',
    'Machine Learning',
    'Language Models',
    'C++',
    'Python',
  ],
  knowsLanguage: ['English', 'Swedish'],
  nationality: [
    { '@type': 'Country', name: 'Sweden' },
    { '@type': 'Country', name: 'United States' },
  ],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Basel',
    addressCountry: 'CH',
  },
};

export const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: siteConfig.name,
  // The name a search engine may show for the site if it won't use the first
  alternateName: [siteConfig.url.replace('https://', '')],
  url: siteConfig.url,
  description: siteConfig.description,
  inLanguage: 'en',
  author: { '@id': PERSON_ID },
  publisher: { '@id': PERSON_ID },
};

/** Home → section → page, as shown under the title in search results */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '' }, ...trail].map((step, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: step.name,
      item: `${siteConfig.url}${step.path}`,
    })),
  };
}

/**
 * A page other than the home page: what it is about and, as `image`, the one
 * picture a search engine should show for it (it otherwise picks for itself).
 */
export function webPage({
  path,
  name,
  description,
  image,
  mainEntity,
}: {
  path: string;
  name: string;
  description: string;
  // An image object, or a reference (`{ '@id': … }`) to one elsewhere in the graph
  image?: object;
  mainEntity?: string;
}) {
  const url = `${siteConfig.url}${path}`;
  return {
    '@type': 'WebPage',
    '@id': url,
    url,
    name,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    ...(mainEntity && { mainEntity: { '@id': mainEntity } }),
    ...(image && { primaryImageOfPage: image }),
  };
}

/** A page that lists others (all projects, all roles), in the order it shows them */
export function collectionPage({
  path,
  name,
  description,
  items,
}: {
  path: string;
  name: string;
  description: string;
  items: { name: string; path: string }[];
}) {
  const url = `${siteConfig.url}${path}`;
  return {
    '@type': 'CollectionPage',
    '@id': url,
    url,
    name,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: `${siteConfig.url}${item.path}`,
      })),
    },
  };
}

export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}
