'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  Cpu,
  Layers,
  Palette,
  Sparkles,
} from 'lucide-react';
import { SPRING_TACTILE } from '@/lib/animations';
import { CATEGORY_LABELS, cn } from '@/lib/utils';
import type { Project, ProjectCategory } from '@/types/database.types';

interface InteractiveDeckProps {
  projects: Project[];
}

const TABS: Array<{
  key: 'all' | ProjectCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'all', label: 'All Works', icon: Layers },
  { key: 'web_dev', label: 'Web Dev', icon: Code2 },
  { key: 'ui_ux', label: 'UI/UX', icon: Sparkles },
  { key: 'iot_ai', label: 'IoT & AI', icon: Cpu },
  { key: 'graphic_design', label: 'Graphic Design', icon: Palette },
];

export function InteractiveDeck({ projects }: InteractiveDeckProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProjectCategory>('all');

  const filteredProjects =
    selectedCategory === 'all'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <section className="bg-transparent py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-blue">
              Archive &amp; Explorations
            </span>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-editorial text-ink-primary sm:text-4xl">
              Interactive Project Deck
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5 rounded-pill border border-slate-200 bg-canvas-secondary p-1.5"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(tab.key)}
                  className={cn(
                    'relative inline-flex items-center gap-1.5 rounded-pill px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
                    isActive
                      ? 'text-white'
                      : 'text-ink-secondary hover:text-ink-primary'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="deck-active-tab"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-pill bg-ink-black"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.88, y: 30, rotate: index % 2 === 0 ? -3 : 3 }}
                whileInView={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ ...SPRING_TACTILE, delay: index * 0.05 }}
              >
                <Link
                  href={`/work/${project.slug}`}
                  className="group flex h-full flex-col justify-between overflow-hidden rounded-bento border border-slate-200/85 bg-white p-3.5 shadow-bento transition-shadow hover:shadow-bento-hover"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-canvas-secondary">
                      <Image
                        src={project.thumbnail_url}
                        alt={project.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between px-1">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-brand-blue">
                        {CATEGORY_LABELS[project.category]}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-canvas-secondary text-ink-primary transition group-hover:bg-brand-blue group-hover:text-white">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <h3 className="mt-1.5 px-1 text-lg font-bold text-ink-primary">
                      {project.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 px-1 text-sm text-ink-secondary">
                      {project.tagline}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5 px-1 pt-2">
                    {project.tech_stack.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-canvas-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-ink-secondary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}