'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  useMatterPhysics,
  type PhysicsBadgeItem,
} from '@/hooks/useMatterPhysics';
import type { ExperienceOrStack } from '@/types/database.types';

interface PhysicsMarqueeProps {
  items: ExperienceOrStack[];
}

export function PhysicsMarquee({ items }: PhysicsMarqueeProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [resetSeed, setResetSeed] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const badges: PhysicsBadgeItem[] = useMemo(
    () =>
      items.slice(0, 14).map((item) => ({
        id: `${item.id}-${resetSeed}`,
        label: item.name,
        iconUrl: item.logo_svg_url,
        bgColor: item.accent_bg || '#FFFFFF',
      })),
    [items, resetSeed]
  );

  const { containerRef, registerBadgeRef } = useMatterPhysics(badges, inView);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-brand-lime pt-8 text-ink-black"
    >
      <div className="overflow-hidden border-y border-ink-black/15 py-3">
        <div className="flex w-max animate-marquee items-center gap-8 font-mono text-xs font-bold uppercase tracking-widest">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-3">
              <span>Creative Engineering</span>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Interactive Physics Playground</span>
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative mx-auto h-[380px] w-full max-w-6xl select-none px-4 sm:h-[420px]"
      >
        <div className="pointer-events-none relative z-10 flex flex-col items-center pt-10 text-center">
          <h2 className="text-3xl font-extrabold tracking-editorial sm:text-5xl">
            Throw, Drag &amp; Stack the Stack.
          </h2>
          <p className="mt-2 max-w-md text-sm font-medium text-ink-black/75">
            Grab any falling tech badge with your cursor and toss it around the
            2D physics sandbox.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setResetSeed((s) => s + 1)}
          className="absolute right-6 top-6 z-20 inline-flex items-center gap-1.5 rounded-pill bg-ink-black px-3.5 py-2 font-mono text-xs font-semibold text-white shadow-sm transition hover:bg-brand-blue"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Drop Again</span>
        </button>

        {badges.map((badge) => (
          <div
            key={badge.id}
            ref={(el) => registerBadgeRef(badge.id, el)}
            style={{ backgroundColor: badge.bgColor }}
            className="absolute left-0 top-0 z-20 inline-flex cursor-grab items-center gap-2 rounded-pill border border-ink-black/15 px-4 py-2 text-xs font-bold text-ink-black shadow-badge active:cursor-grabbing sm:text-sm"
          >
            <div className="relative h-5 w-5 shrink-0">
              <Image
                src={badge.iconUrl}
                alt={badge.label}
                fill
                sizes="20px"
                className="pointer-events-none object-contain"
              />
            </div>
            <span>{badge.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}