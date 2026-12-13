'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { SPRING_TACTILE } from '@/lib/animations';
import type { Project } from '@/types/database.types';

interface DockMasonryWallProps {
  projects: Project[];
}

const SWIPE_THRESHOLD = 55;

function DockThumbnail({
  project,
  mouseX,
  isActive,
  onSelect,
  buttonRef,
}: {
  project: Project;
  mouseX: MotionValue<number>;
  isActive: boolean;
  onSelect: () => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const localRef = useRef<HTMLButtonElement | null>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = localRef.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-140, 0, 140], [56, 86, 56]);
  const width = useSpring(widthSync, { stiffness: 360, damping: 24 });

  return (
    <motion.button
      ref={(el) => {
        localRef.current = el;
        buttonRef(el);
      }}
      type="button"
      onClick={onSelect}
      style={{ width, height: width }}
      className={`relative shrink-0 overflow-hidden rounded-2xl border-2 transition-colors ${
        isActive ? 'border-brand-blue shadow-md ring-2 ring-brand-blue/25' : 'border-white/80'
      }`}
      title={project.title}
    >
      <Image
        src={project.thumbnail_url}
        alt={project.title}
        fill
        draggable={false}
        sizes="88px"
        className="pointer-events-none object-cover"
      />
    </motion.button>
  );
}

export function DockMasonryWall({ projects }: DockMasonryWallProps) {
  const [selectedId, setSelectedId] = useState<string>(projects[0]?.id || '');
  const [likesMap, setLikesMap] = useState<Record<string, number>>(() =>
    Object.fromEntries(projects.map((p) => [p.id, p.likes_count]))
  );
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const mouseX = useMotionValue(Infinity);

  // Refs & state untuk drag-to-scroll dock bawah
  const dockRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [isDockDragging, setIsDockDragging] = useState(false);
  const [hasDraggedDock, setHasDraggedDock] = useState(false);
  const [dockStartX, setDockStartX] = useState(0);
  const [dockScrollStart, setDockScrollStart] = useState(0);
  const [isCardDragging, setIsCardDragging] = useState(false);

  const activeIndex = Math.max(
    0,
    projects.findIndex((p) => p.id === selectedId)
  );
  const activeProject = projects[activeIndex] || projects[0];

  // Auto-center thumbnail aktif di dalam dock saat berubah
  useEffect(() => {
    const activeBtn = thumbRefs.current[activeProject?.id];
    const container = dockRef.current;
    if (activeBtn && container) {
      const targetScroll =
        activeBtn.offsetLeft -
        container.clientWidth / 2 +
        activeBtn.clientWidth / 2;
      container.scrollTo({ left: targetScroll, behavior: 'smooth' });
    }
  }, [activeProject?.id]);

  const goPrev = () => {
    const prevIdx = (activeIndex - 1 + projects.length) % projects.length;
    setSelectedId(projects[prevIdx].id);
  };

  const goNext = () => {
    const nextIdx = (activeIndex + 1) % projects.length;
    setSelectedId(projects[nextIdx].id);
  };

  // Swipe gesture untuk kartu utama di atas
  const handleCardDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -380) {
      goNext();
    } else if (info.offset.x > SWIPE_THRESHOLD || info.velocity.x > 380) {
      goPrev();
    }
    setTimeout(() => setIsCardDragging(false), 80);
  };

  // Mouse drag-to-scroll untuk dock bawah
  const handleDockMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = dockRef.current;
    if (!el) return;
    setIsDockDragging(true);
    setHasDraggedDock(false);
    setDockStartX(e.pageX - el.offsetLeft);
    setDockScrollStart(el.scrollLeft);
  };

  const handleDockMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    mouseX.set(e.pageX);
    if (!isDockDragging || !dockRef.current) return;
    const x = e.pageX - dockRef.current.offsetLeft;
    const delta = x - dockStartX;
    if (Math.abs(delta) > 5) setHasDraggedDock(true);
    dockRef.current.scrollLeft = dockScrollStart - delta * 1.4;
  };

  const handleDockMouseUpOrLeave = () => {
    setIsDockDragging(false);
    mouseX.set(Infinity);
  };

  const handleLike = async (projectId: string) => {
    if (likedIds[projectId]) return;

    setLikedIds((prev) => ({ ...prev, [projectId]: true }));
    setLikesMap((prev) => ({
      ...prev,
      [projectId]: (prev[projectId] || 0) + 1,
    }));

    try {
      const res = await fetch(`/api/projects/${projectId}/like`, {
        method: 'POST',
      });
      if (res.ok) {
        const json = await res.json();
        if (typeof json.likes_count === 'number') {
          setLikesMap((prev) => ({ ...prev, [projectId]: json.likes_count }));
        }
      }
    } catch {
      // Tetap pertahankan optimistic update
    }
  };

  if (!activeProject) return null;

  return (
    <section className="relative overflow-hidden border-t border-slate-100 bg-transparent py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Visual Playground
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-editorial text-ink-primary sm:text-5xl">
            Interactive Dock &amp; Gallery.
          </h2>
        </div>

        {/* Kartu Showcase Utama yang Bisa Digeser (Swipe/Drag) */}
        <motion.div
          key={activeProject.id}
          initial={{ opacity: 0.75, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={SPRING_TACTILE}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.22}
          onDragStart={() => setIsCardDragging(true)}
          onDragEnd={handleCardDragEnd}
          whileDrag={{ scale: 0.985, cursor: 'grabbing' }}
          className="mx-auto mt-10 max-w-4xl cursor-grab touch-pan-y select-none overflow-hidden rounded-bento-lg border border-slate-200/90 bg-white p-4 shadow-bento active:cursor-grabbing sm:p-6"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-bento bg-canvas-secondary">
            <Image
              src={activeProject.thumbnail_url}
              alt={activeProject.title}
              fill
              draggable={false}
              sizes="(max-width: 1024px) 100vw, 896px"
              className="pointer-events-none object-cover"
            />
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-2xl font-bold text-ink-primary">
                {activeProject.title}
              </h3>
              <p className="mt-1 text-sm text-ink-secondary">
                {activeProject.tagline}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleLike(activeProject.id)}
                className={`inline-flex items-center gap-2 rounded-pill border px-4 py-2 text-sm font-semibold transition ${
                  likedIds[activeProject.id]
                    ? 'border-brand-coral bg-red-50 text-brand-coral'
                    : 'border-slate-200 bg-white text-ink-primary hover:border-brand-coral hover:text-brand-coral'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${
                    likedIds[activeProject.id] ? 'fill-current' : ''
                  }`}
                />
                <span>{likesMap[activeProject.id] ?? activeProject.likes_count}</span>
              </button>

              <Link
                href={`/work/${activeProject.slug}`}
                onClick={(e) => {
                  if (isCardDragging) e.preventDefault();
                }}
                className="inline-flex items-center gap-1.5 rounded-pill bg-ink-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-blue"
              >
                <span>Open</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Horizontal Free-Scroll & Drag Magnifying Dock */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="flex w-full max-w-4xl items-center justify-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous gallery item"
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary shadow-sm transition hover:border-brand-blue hover:text-brand-blue sm:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div
              ref={dockRef}
              onMouseDown={handleDockMouseDown}
              onMouseMove={handleDockMouseMove}
              onMouseUp={handleDockMouseUpOrLeave}
              onMouseLeave={handleDockMouseUpOrLeave}
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              className={`flex h-28 max-w-full flex-1 select-none items-end gap-3.5 overflow-x-auto rounded-3xl border border-slate-200/80 bg-white/85 px-5 pb-3.5 shadow-dock backdrop-blur-md ${
                isDockDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {projects.map((project) => (
                <DockThumbnail
                  key={project.id}
                  project={project}
                  mouseX={mouseX}
                  isActive={project.id === activeProject.id}
                  buttonRef={(el) => {
                    thumbRefs.current[project.id] = el;
                  }}
                  onSelect={() => {
                    if (!hasDraggedDock) {
                      setSelectedId(project.id);
                    }
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next gallery item"
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary shadow-sm transition hover:border-brand-blue hover:text-brand-blue sm:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <span className="font-mono text-[11px] text-ink-muted">
            Swipe card or drag dock to explore all {projects.length} works
          </span>
        </div>
      </div>
    </section>
  );
}