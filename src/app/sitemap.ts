import { getAllExperiences, getAllProjects, getProjectImages } from '@/lib/content';
import { siteConfig } from '@/lib/constants';
import type { MetadataRoute } from 'next';

// Google ignores priority and change frequency and only trusts a last-modified date that is
// right, so only the home page (rebuilt with every change) carries one. Images help image search.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, experiences] = await Promise.all([getAllProjects(), getAllExperiences()]);
  const url = (path: string) => `${siteConfig.url}${path}`;

  return [
    { url: siteConfig.url, lastModified: new Date(), images: [url('/images/portrait.jpg')] },
    { url: url('/projects') },
    { url: url('/experience') },
    ...projects.map((p) => {
      // The hero and every picture in the write-up
      const images = getProjectImages(p.slug).map((image) => url(image.src));
      return { url: url(`/projects/${p.slug}`), ...(images.length > 0 && { images }) };
    }),
    ...experiences.map((e) => ({ url: url(`/experience/${e.slug}`) })),
  ];
}
