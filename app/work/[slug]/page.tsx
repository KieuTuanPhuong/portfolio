import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Logo } from "@/components/Logo";
import { StackChips } from "@/components/ProjectCard";
import { Section } from "@/components/Section";
import { profile, siteUrl } from "@/data/profile";
import { projects } from "@/data/projects";

// Every slug is prerendered, so blocking on a small static payload is fine.
export const instant = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
  { params }: PageProps<"/work/[slug]">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};

  const title = `${project.name} case study (${project.stack.slice(0, 2).join(", ")})`;
  const description = `${project.summary} ${project.role}, ${project.period}. Stack: ${project.stack.join(", ")}.`;
  const url = `/work/${slug}`;
  // Share image is the project's first screenshot; the site-wide one when it has none.
  const [cover] = project.images;
  const images = cover
    ? [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }]
    : (await parent).openGraph?.images;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description, siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CreativeWork",
              name: project.name,
              description: project.summary,
              url: `${siteUrl}/work/${slug}`,
              image: project.images.map((img) => siteUrl + img.src),
              keywords: project.stack.join(", "),
              author: { "@type": "Person", name: profile.name, url: siteUrl },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Work", item: `${siteUrl}/#work` },
                { "@type": "ListItem", position: 2, name: project.name },
              ],
            },
          ],
        }}
      />
      <header className="pt-10 pb-10 sm:pt-16">
        <Link href="/#work" className="text-sm text-muted hover:underline">
          ← All work
        </Link>
        <div className="mt-6 flex items-center gap-4">
          <Logo name={project.name} src={project.logo} className="size-14" />
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {project.name}
          </h1>
        </div>
        <p className="mt-3 text-lg text-muted">{project.summary}</p>
        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Context</dt>
            <dd>
              {project.client} · {project.period}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Role</dt>
            <dd>
              {project.role}
              {project.team && ` · team of ${project.team}`}
            </dd>
          </div>
        </dl>
      </header>

      <Section id="problem" title="Problem">
        <p>{project.problem}</p>
      </Section>

      <Section id="built" title="What I built">
        <ul className="list-disc space-y-2 pl-5">
          {project.built.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <Section id="stack" title="Stack">
        <StackChips stack={project.stack} />
      </Section>

      <Section id="outcome" title="Outcome">
        <p>{project.outcome}</p>
      </Section>

      <Section id="screenshots" title="Screenshots">
        {project.images.length > 0 ? (
          <div className="space-y-10">
            {project.images.map((img) => (
              <figure key={img.src}>
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  sizes="(min-width: 768px) 736px, 100vw"
                  className="w-full rounded-lg border border-line"
                />
                <figcaption className="mt-3 text-sm text-muted">
                  {img.alt}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="text-muted">Screenshots available on request.</p>
        )}
      </Section>

      {project.links && (
        <Section id="links" title="Links">
          <ul className="space-y-2">
            {project.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-accent underline">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </main>
  );
}
