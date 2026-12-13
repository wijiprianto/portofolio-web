import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Github,
  Heart,
} from 'lucide-react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { CATEGORY_LABELS } from '@/lib/utils';
import type { Project, ProjectWithCaseStudy } from '@/types/database.types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from('projects')
    .select('title, tagline, thumbnail_url')
    .eq('slug', slug)
    .single();

  const metaProject = data as Pick<
    Project,
    'title' | 'tagline' | 'thumbnail_url'
  > | null;

  if (!metaProject) {
    return { title: 'Project Not Found — Wiji Prianto' };
  }

  return {
    title: `${metaProject.title} — Case Study | Wiji Prianto`,
    description: metaProject.tagline,
    openGraph: {
      title: `${metaProject.title} — Case Study`,
      description: metaProject.tagline,
      images: metaProject.thumbnail_url ? [{ url: metaProject.thumbnail_url }] : [],
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();

  const [{ data }, { data: allProjectsData }] = await Promise.all([
    supabase
      .from('projects')
      .select('*, project_case_studies(*)')
      .eq('slug', slug)
      .single(),
    supabase
      .from('projects')
      .select('id, title, slug, tagline, category')
      .order('display_order', { ascending: true }),
  ]);

  const project = data as ProjectWithCaseStudy | null;

  if (!project) {
    notFound();
  }

  const caseStudy = Array.isArray(project.project_case_studies)
    ? project.project_case_studies[0]
    : project.project_case_studies;

  // Hitung Previous & Next Project untuk navigasi bawah
  const orderedProjects = (allProjectsData ?? []) as Pick<
    Project,
    'id' | 'title' | 'slug' | 'tagline' | 'category'
  >[];
  const currentIndex = orderedProjects.findIndex((p) => p.slug === slug);
  const prevProject =
    orderedProjects.length > 1
      ? orderedProjects[
          (currentIndex - 1 + orderedProjects.length) % orderedProjects.length
        ]
      : null;
  const nextProject =
    orderedProjects.length > 1
      ? orderedProjects[(currentIndex + 1) % orderedProjects.length]
      : null;

  return (
    <article className="bg-transparent pt-32 pb-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/#work"
          className="inline-flex items-center gap-2 rounded-pill border border-slate-200/80 bg-white/80 px-4 py-1.5 font-mono text-xs font-semibold text-ink-secondary backdrop-blur-sm transition hover:border-brand-blue hover:text-brand-blue"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Selected Work</span>
        </Link>

        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              style={{ backgroundColor: project.accent_color }}
              className="inline-block rounded-pill px-3.5 py-1 font-mono text-xs font-bold text-white"
            >
              {CATEGORY_LABELS[project.category]}
            </span>
            <span className="inline-flex items-center gap-1 rounded-pill border border-slate-200 bg-white/85 px-3 py-1 font-mono text-xs font-medium text-ink-secondary">
              <Heart className="h-3 w-3 fill-brand-coral text-brand-coral" />
              <span>{project.likes_count} Appreciations</span>
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-editorial text-ink-primary sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-ink-secondary">
            {project.tagline}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {caseStudy?.live_url && (
              <a
                href={caseStudy.live_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-pill bg-ink-black px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-blue"
              >
                <span>Live Preview</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {caseStudy?.github_url && (
              <a
                href={caseStudy.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-pill border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-ink-primary transition hover:border-ink-black"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Source Code</span>
              </a>
            )}
          </div>
        </div>

        {/* Hero Preview (Video Demo jika ada, atau Thumbnail Utama) */}
        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-bento-lg border border-slate-200 bg-white p-2 shadow-bento">
          <div className="relative h-full w-full overflow-hidden rounded-bento bg-canvas-secondary">
            {project.demo_video_url ? (
              <video
                src={project.demo_video_url}
                poster={project.thumbnail_url}
                controls
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <Image
                src={project.thumbnail_url}
                alt={project.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
              />
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {project.tech_stack.map((tech) => (
            <span
              key={tech}
              className="rounded-pill border border-slate-200 bg-white px-3.5 py-1 font-mono text-xs font-medium text-ink-primary shadow-sm"
            >
              {tech}
            </span>
          ))}
        </div>

        {caseStudy && (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-bento-lg border border-slate-200/90 bg-white p-7 shadow-bento">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-brand-blue">
                01 / Problem Statement
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                {caseStudy.problem_statement}
              </p>
            </div>
            <div className="rounded-bento-lg border border-slate-200/90 bg-white p-7 shadow-bento">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-brand-emerald">
                02 / Solution Architecture
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                {caseStudy.solution_architecture}
              </p>
            </div>
          </div>
        )}

        {caseStudy?.gallery_images && caseStudy.gallery_images.length > 0 && (
          <div className="mt-14 space-y-6">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-primary">
              Visual Showcase
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {caseStudy.gallery_images.map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="relative aspect-[16/10] overflow-hidden rounded-bento border border-slate-200 bg-white p-2 shadow-bento"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-2xl bg-canvas-secondary">
                    <Image
                      src={imgUrl}
                      alt={`${project.title} gallery ${idx + 1}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Next & Previous Project Navigation */}
        {(prevProject || nextProject) && (
          <div className="mt-16 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-10 sm:grid-cols-2">
            {prevProject ? (
              <Link
                href={`/work/${prevProject.slug}`}
                className="group flex flex-col justify-between rounded-bento border border-slate-200/90 bg-white p-5 shadow-bento transition hover:border-brand-blue hover:shadow-bento-hover"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-ink-muted group-hover:text-brand-blue">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous Case Study
                </span>
                <p className="mt-2 text-lg font-bold text-ink-primary">
                  {prevProject.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-ink-secondary">
                  {prevProject.tagline}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextProject && (
              <Link
                href={`/work/${nextProject.slug}`}
                className="group flex flex-col justify-between rounded-bento border border-slate-200/90 bg-white p-5 text-right shadow-bento transition hover:border-brand-blue hover:shadow-bento-hover"
              >
                <span className="inline-flex items-center justify-end gap-1.5 font-mono text-[11px] font-semibold uppercase text-ink-muted group-hover:text-brand-blue">
                  Next Case Study
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <p className="mt-2 text-lg font-bold text-ink-primary">
                  {nextProject.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-ink-secondary">
                  {nextProject.tagline}
                </p>
              </Link>
            )}
          </div>
        )}
      </div>
    </article>
  );
}