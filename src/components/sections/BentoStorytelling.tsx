'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Play, Sparkles } from 'lucide-react';
import { CATEGORY_LABELS } from '@/lib/utils';
import type { Project } from '@/types/database.types';

interface BentoStorytellingProps {
  projects: Project[];
}

function BentoVideoCard({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <Link
      href={`/work/${project.slug}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-bento-lg border border-slate-200/85 bg-white p-5 shadow-bento transition-shadow hover:shadow-bento-hover ${
        className || ''
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-bento bg-canvas-secondary">
        <Image
          src={project.thumbnail_url}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-opacity duration-300 group-hover:opacity-90"
        />

        {project.demo_video_url && (
          <>
            <video
              ref={videoRef}
              src={project.demo_video_url}
              muted
              loop
              playsInline
              preload="none"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-pill bg-ink-black/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
              <Play className="h-3 w-3 fill-current" />
              Hover Preview
            </span>
          </>
        )}
      </div>

      <div className="mt-5 flex items-start justify-between gap-3">
        <div>
          <span className="font-mono text-xs font-semibold text-brand-blue">
            {CATEGORY_LABELS[project.category]}
          </span>
          <h3 className="mt-1 text-xl font-bold text-ink-primary">
            {project.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {project.tagline}
          </p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-ink-primary transition group-hover:border-ink-black group-hover:bg-ink-black group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

export function BentoStorytelling({ projects }: BentoStorytellingProps) {
  const featuredThree = projects.slice(0, 3);

  return (
    <section className="bg-transparent py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Deep-Dive Highlights
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-editorial text-ink-primary sm:text-5xl">
            Bento Case Studies.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
          {featuredThree[0] && (
            <BentoVideoCard project={featuredThree[0]} className="md:col-span-7" />
          )}

          <div className="flex flex-col justify-between rounded-bento-lg bg-ink-black p-7 text-white shadow-bento md:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-brand-lime px-3.5 py-1 font-mono text-xs font-bold text-ink-black">
                <Sparkles className="h-3.5 w-3.5" />
                Design + Engineering
              </span>
              <h3 className="mt-6 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
                Every pixel is backed by clean architecture &amp; 60fps spring physics.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Hover over any preview card to trigger live motion walkthroughs,
                or open the full case study to inspect system architecture.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 font-mono text-xs">
              <div>
                <p className="text-slate-400">Primary Focus</p>
                <p className="mt-0.5 font-semibold text-white">Next.js &amp; UI/UX</p>
              </div>
              <div>
                <p className="text-slate-400">Motion Engine</p>
                <p className="mt-0.5 font-semibold text-brand-lime">Framer + Matter.js</p>
              </div>
            </div>
          </div>

          {featuredThree[1] && (
            <BentoVideoCard project={featuredThree[1]} className="md:col-span-6" />
          )}
          {featuredThree[2] && (
            <BentoVideoCard project={featuredThree[2]} className="md:col-span-6" />
          )}
        </div>
      </div>
    </section>
  );
}