'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { SPRING_TACTILE } from '@/lib/animations';
import { CATEGORY_LABELS } from '@/lib/utils';
import type { Project } from '@/types/database.types';

interface SpotlightSliderProps {
  projects: Project[];
}

const SWIPE_THRESHOLD = 40;

export function SpotlightSlider({ projects }: SpotlightSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);

  if (projects.length === 0) return null;

  const total = projects.length;
  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  const slides = [
    { project: projects[prevIndex], position: 'left' as const },
    { project: projects[activeIndex], position: 'center' as const },
    { project: projects[nextIndex], position: 'right' as const },
  ];

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Abaikan jika klik tepat pada tombol/link Case Study
    if ((e.target as HTMLElement).closest('a, button')) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    pointerStartX.current = e.clientX;
    didSwipe.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const deltaX = e.clientX - pointerStartX.current;
    if (Math.abs(deltaX) > 6) {
      didSwipe.current = true;
    }
    setDragOffsetX(Math.max(-120, Math.min(120, deltaX * 0.45)));
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const deltaX = e.clientX - pointerStartX.current;

    if (deltaX <= -SWIPE_THRESHOLD) {
      handleNext();
    } else if (deltaX >= SWIPE_THRESHOLD) {
      handlePrev();
    }

    pointerStartX.current = null;
    setDragOffsetX(0);
    setTimeout(() => {
      didSwipe.current = false;
    }, 80);
  };

  return (
    <section
      id="work"
      className="relative overflow-hidden border-t border-slate-100 bg-transparent py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-blue">
              Featured Case Studies
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-editorial text-ink-primary sm:text-5xl">
              Spotlight Showcase.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous project"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-primary shadow-sm transition hover:border-ink-black hover:bg-ink-black hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next project"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-primary shadow-sm transition hover:border-ink-black hover:bg-ink-black hover:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Area Slide Interaktif dengan Pointer Capture */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="mt-12 grid cursor-grab touch-pan-y select-none grid-cols-1 items-center gap-6 active:cursor-grabbing lg:grid-cols-12"
        >
          {slides.map(({ project, position }) => {
            const isCenter = position === 'center';
            return (
              <div
                key={position}
                onClick={() => {
                  if (didSwipe.current) return;
                  if (position === 'left') handlePrev();
                  if (position === 'right') handleNext();
                }}
                className={
                  isCenter
                    ? 'lg:col-span-6'
                    : 'hidden cursor-pointer opacity-65 transition-opacity hover:opacity-90 lg:col-span-3 lg:block'
                }
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={project.id}
                    initial={{
                      opacity: 0.4,
                      x: isCenter ? direction * 65 : 0,
                      scale: isCenter ? 0.96 : 0.92,
                    }}
                    animate={{
                      opacity: 1,
                      x: isCenter ? dragOffsetX : 0,
                      rotate: isCenter ? dragOffsetX * 0.035 : 0,
                      scale: isCenter ? 1 : 0.95,
                    }}
                    exit={{
                      opacity: 0,
                      x: isCenter ? -direction * 65 : 0,
                      scale: 0.95,
                    }}
                    transition={SPRING_TACTILE}
                    className="overflow-hidden rounded-bento-lg border border-slate-200/90 bg-white p-3 shadow-bento"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-bento bg-canvas-secondary">
                      <Image
                        src={project.thumbnail_url}
                        alt={project.title}
                        fill
                        draggable={false}
                        sizes={isCenter ? '(max-width: 1024px) 100vw, 50vw' : '25vw'}
                        className="pointer-events-none object-cover"
                      />
                      <span
                        style={{ backgroundColor: project.accent_color }}
                        className="absolute left-3 top-3 rounded-pill px-3 py-1 font-mono text-[11px] font-bold text-white shadow-sm"
                      >
                        {CATEGORY_LABELS[project.category]}
                      </span>
                    </div>

                    {isCenter && (
                      <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                        <div>
                          <h3 className="text-xl font-bold text-ink-primary">
                            {project.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-sm text-ink-secondary">
                            {project.tagline}
                          </p>
                        </div>
                        <Link
                          href={`/work/${project.slug}`}
                          draggable={false}
                          onClick={(e) => {
                            if (didSwipe.current) e.preventDefault();
                          }}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-ink-black px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-blue"
                        >
                          <span>Case Study</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center gap-2">
          {projects.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => {
                setDirection(idx > activeIndex ? 1 : -1);
                setActiveIndex(idx);
              }}
              className={`h-2.5 rounded-pill transition-all ${
                idx === activeIndex
                  ? 'w-8 bg-brand-blue'
                  : 'w-2.5 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}