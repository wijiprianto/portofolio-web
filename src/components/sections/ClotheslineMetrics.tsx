'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Figma,
  FolderGit2,
  GitCommitHorizontal,
  Layers,
  Sparkles,
} from 'lucide-react';
import type { ClotheslineMetric } from '@/types/database.types';

interface ClotheslineMetricsProps {
  metrics: ClotheslineMetric[];
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  FolderGit2,
  Layers,
  Cpu,
  GitCommitHorizontal,
  Figma,
};

export function ClotheslineMetrics({ metrics }: ClotheslineMetricsProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftStart, setScrollLeftStart] = useState(0);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    setIsDragging(true);
    setStartX(e.pageX - el.offsetLeft);
    setScrollLeftStart(el.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startX) * 1.45;
    trackRef.current.scrollLeft = scrollLeftStart - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!trackRef.current) return;
    const distance = direction === 'left' ? -300 : 300;
    trackRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  return (
    <section
      id="metrics"
      className="relative overflow-hidden border-y border-slate-100 bg-canvas-secondary/60 py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-extrabold leading-tight tracking-editorial text-ink-primary sm:text-5xl">
            A digital builder &amp; designer{' '}
            <span className="text-ink-muted">
              crafting scalable web apps, cloud systems, and intuitive interfaces.
            </span>
          </h2>
        </div>

        <div className="relative mt-16">
          {/* Tiang Kiri & Kanan serta Tali Kabel Solid Berlapis (Nyambung Presisi dengan Penjepit) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[14px] z-10 flex items-center"
          >
            {/* Tiang Penyangga Kiri */}
            <div className="h-9 w-2.5 shrink-0 rounded-full bg-slate-300 shadow-sm ring-2 ring-white" />

            {/* Tali Solid Utama + Tekstur Pilinan Halus */}
            <div className="relative h-[4px] flex-1 bg-gradient-to-r from-slate-400 via-slate-600 to-slate-400 shadow-[0_2px_4px_rgba(15,23,42,0.16)]">
              <div className="absolute inset-x-0 top-[1px] h-[1px] bg-white/45" />
            </div>

            {/* Tiang Penyangga Kanan */}
            <div className="h-9 w-2.5 shrink-0 rounded-full bg-slate-300 shadow-sm ring-2 ring-white" />
          </div>

          {/* Horizontal Draggable Clothesline Track */}
          <div
            ref={trackRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className={`no-scrollbar relative flex select-none gap-6 overflow-x-auto px-6 pb-8 pt-1 ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {metrics.map((item, idx) => {
              const IconComponent = ICON_MAP[item.icon_name] || Sparkles;
              const initialTilt = idx % 2 === 0 ? -2.2 : 2.2;

              return (
                <motion.div
                  key={item.id}
                  initial={{ rotate: initialTilt }}
                  whileHover={{
                    rotate: [initialTilt, -6, 4.5, -2.5, 0],
                    y: 2,
                    transition: {
                      type: 'tween',
                      duration: 0.9,
                      ease: 'easeInOut',
                    },
                  }}
                  whileTap={{ rotate: isDragging ? initialTilt * 1.5 : 5 }}
                  style={{ transformOrigin: '50% 15px' }}
                  className="relative w-52 shrink-0 sm:w-56"
                >
                  {/* Penjepit Jemuran (Clothespin) Menjepit Tali Tepat di Tengah */}
                  <div className="relative z-20 mx-auto flex flex-col items-center">
                    {/* Kepala Penjepit Atas Tali */}
                    <div
                      style={{ backgroundColor: item.clip_color }}
                      className="h-3.5 w-4 rounded-t-sm shadow-sm ring-1 ring-white/80"
                    />
                    {/* Pegas / Engsel Penjepit yang Menggigit Tali */}
                    <div className="h-1.5 w-5 rounded-xs bg-slate-700 shadow-sm ring-1 ring-white" />
                    {/* Kaki Penjepit Bawah yang Menjepit Kartu */}
                    <div
                      style={{ backgroundColor: item.clip_color }}
                      className="-mb-2 h-3.5 w-4 rounded-b-xs shadow-sm ring-1 ring-white/80"
                    />
                  </div>

                  {/* Kartu Metric */}
                  <div className="pointer-events-none relative overflow-hidden rounded-bento border border-slate-200/90 bg-white p-6 text-center shadow-bento transition-shadow hover:shadow-bento-hover">
                    <IconComponent className="mx-auto mb-3 h-6 w-6 text-ink-muted/70" />
                    <p className="font-sans text-3xl font-extrabold tracking-tight text-ink-primary sm:text-4xl">
                      {item.metric_value}
                    </p>
                    <p className="mt-1.5 font-mono text-xs font-medium text-ink-secondary">
                      {item.label}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Kontrol Geser Cepat di Bawah Jemuran */}
          <div className="mt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label="Geser metric ke kiri"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary shadow-sm transition hover:border-brand-blue hover:text-brand-blue"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono text-[11px] font-medium text-ink-muted">
              Drag or swipe clothesline &rarr;
            </span>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label="Geser metric ke kanan"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary shadow-sm transition hover:border-brand-blue hover:text-brand-blue"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}