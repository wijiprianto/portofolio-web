'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { CorePillar } from '@/types/database.types';

interface StaggeredPillarsProps {
  pillars: CorePillar[];
}

export function StaggeredPillars({ pillars }: StaggeredPillarsProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const rightColumnY: MotionValue<number> = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [36, -36]
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-transparent py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Core Capabilities
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-editorial text-ink-primary sm:text-5xl">
            A Little More Than Just Code.
          </h2>
          <p className="mt-4 text-base text-ink-secondary sm:text-lg">
            Bridging visual storytelling, systematic interface craft, and
            resilient fullstack engineering from concept to deployment.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
          {pillars.map((pillar, index) => {
            const isRightColumn = index % 2 === 1;
            return (
              <motion.article
                key={pillar.id}
                style={isRightColumn ? { y: rightColumnY } : undefined}
                className={`group overflow-hidden rounded-bento-lg border border-slate-200/80 bg-canvas-secondary p-6 shadow-bento transition-shadow hover:shadow-bento-hover sm:p-8 ${
                  isRightColumn ? 'md:mt-14' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-brand-blue">
                    {pillar.step_number}
                  </span>
                  <span className="rounded-pill border border-slate-200 bg-white px-3 py-1 font-mono text-xs font-medium text-ink-secondary">
                    {pillar.category_tag}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-bold tracking-tight text-ink-primary">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {pillar.description}
                </p>

                <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden rounded-bento border border-slate-200/70 bg-white">
                  <Image
                    src={pillar.preview_image_url}
                    alt={pillar.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}