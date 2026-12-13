'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { useMouseParallax } from '@/hooks/useMouseParallax';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { SPRING_TACTILE } from '@/lib/animations';
import type { ExperienceOrStack } from '@/types/database.types';

interface SkillMosaicProps {
  items: ExperienceOrStack[];
}

export function SkillMosaic({ items }: SkillMosaicProps) {
  const reducedMotion = useReducedMotion();
  const outerParallax = useMouseParallax({ strength: 18 });
  const innerParallax = useMouseParallax({ strength: -12 });

  return (
    <section className="relative overflow-hidden border-y border-slate-100 bg-transparent py-24">
      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-blue">
          Ecosystem &amp; Communities
        </span>
        <h2 className="mt-2 text-3xl font-extrabold tracking-editorial text-ink-primary sm:text-5xl">
          Tools, Stacks &amp; Communities.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-ink-secondary sm:text-base">
          Technologies and campus developer ecosystems that power my daily
          engineering and design workflow.
        </p>

        <motion.div
          style={reducedMotion ? undefined : { x: outerParallax.x, y: outerParallax.y }}
          className="mt-14 flex flex-wrap items-center justify-center gap-4 sm:gap-5"
        >
          {items.map((item, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <motion.div
                key={item.id}
                style={
                  reducedMotion
                    ? { backgroundColor: item.accent_bg || '#FFFFFF' }
                    : {
                        backgroundColor: item.accent_bg || '#FFFFFF',
                        x: isEven ? 0 : innerParallax.x,
                        y: isEven ? 0 : innerParallax.y,
                      }
                }
                whileHover={{
                  scale: 1.12,
                  rotate: isEven ? -4 : 4,
                  transition: SPRING_TACTILE,
                }}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200/90 px-4 py-3 shadow-bento transition-shadow hover:shadow-bento-hover"
              >
                <div className="relative h-7 w-7 shrink-0">
                  <Image
                    src={item.logo_svg_url}
                    alt={item.name}
                    fill
                    sizes="28px"
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-ink-primary sm:text-sm">
                    {item.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-ink-muted">
                    {item.type === 'organization' ? 'Community' : 'Stack'}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}