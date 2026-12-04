import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { getProjectBySlug, getProjectImages, getProjectSlugs } from '@/lib/content';
import { AuthorStrip, ProjectDetail } from '@/components/detail';
import { pageMetadata, searchDescription } from '@/lib/metadata';
import { ShareButton } from '@/components/share-button';
import { JsonLd } from '@/components/json-ld';
import { siteConfig } from '@/lib/constants';
import { PERSON_ID, WEBSITE_ID, breadcrumbs, graph, imageObject, webPage } from '@/lib/structured-data';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjectSlugs()).map((slug) => ({ slug }));
}

const describe = (project: { blurb: string; summary: string }) =>
  searchDescription(project.blurb, project.summary, 'A project by Oscar de Francesca.');

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);
  if (!data) return {};

  const { frontmatter } = data;
  return pageMetadata({
    title: frontmatter.title,
    description: describe(frontmatter),
    path: `/projects/${slug}`,
    type: 'article',
    published: frontmatter.date,
    image: false, // drawn by opengraph-image.tsx beside this file
  });
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);
  if (!data) notFound();
  const { frontmatter } = data;
  const url = `${siteConfig.url}/projects/${slug}`;
  // The hero first: it is the picture search engines are asked to show for this page
  const images = getProjectImages(slug).map((image) => imageObject(image.src, image.alt));

  return (
    <div className="container-page pb-20 pt-24 md:pb-24 md:pt-28">
      <JsonLd
        data={graph(
          breadcrumbs([
            { name: 'Projects', path: '/projects' },
            { name: frontmatter.title, path: `/projects/${slug}` },
          ]),
          webPage({
            path: `/projects/${slug}`,
            name: frontmatter.title,
            description: describe(frontmatter),
            mainEntity: `${url}#project`,
            image: images[0] && { '@id': images[0]['@id'] },
          }),
          {
            '@type': 'CreativeWork',
            '@id': `${url}#project`,
            name: frontmatter.title,
            description: frontmatter.summary,
            url,
            ...(images.length > 0 && { image: images }),
            dateCreated: frontmatter.date,
            creator: { '@id': PERSON_ID },
            keywords: [...frontmatter.tags, ...frontmatter.stack].join(', '),
            isPartOf: { '@id': WEBSITE_ID },
            ...(frontmatter.links.github && { sameAs: [frontmatter.links.github] }),
          }
        )}
      />
      <div className="mx-auto max-w-[68rem]">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1 text-sm text-ink-2 transition-colors hover:text-ink"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            All projects
          </Link>
          <ShareButton title={frontmatter.title} path={`/projects/${slug}`} />
        </div>
        <ProjectDetail slug={slug} page />
        <AuthorStrip />
      </div>
    </div>
  );
}
