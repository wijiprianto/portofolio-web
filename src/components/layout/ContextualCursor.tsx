'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function ContextualCursor() {
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [isPointerFine, setIsPointerFine] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const springConfig = { stiffness: 450, damping: 32, mass: 0.4 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  useEffect(() => {
    setMounted(true);
    const mediaQuery = window.matchMedia('(pointer: fine)');
    setIsPointerFine(mediaQuery.matches);

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setIsPointerFine(e.matches);
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  useEffect(() => {
    if (!mounted || !isPointerFine || reducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      rawX.set(e.clientX + 16);
      rawY.set(e.clientY + 16);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setLabel(null);
        return;
      }

      // Cek atribut kustom data-cursor terlebih dahulu
      const customEl = target.closest<HTMLElement>('[data-cursor]');
      if (customEl) {
        setLabel(customEl.dataset.cursor || null);
        return;
      }

      // Otomatis muncul pada kartu/link studi kasus project
      const workLink = target.closest<HTMLAnchorElement>('a[href^="/work/"]');
      if (workLink) {
        setLabel('Case Study');
        return;
      }

      setLabel(null);
    };

    const handleMouseLeaveWindow = () => setLabel(null);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeaveWindow);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeaveWindow);
    };
  }, [mounted, isPointerFine, reducedMotion, rawX, rawY]);

  if (!mounted || !isPointerFine || reducedMotion) return null;

  return createPortal(
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{
        opacity: label ? 1 : 0,
        scale: label ? 1 : 0.85,
      }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden md:block"
    >
      <div className="inline-flex items-center gap-1 rounded-pill border border-white/15 bg-ink-black/95 px-3 py-1.5 font-mono text-[11px] font-bold text-brand-lime shadow-lg backdrop-blur-md">
        <span>{label}</span>
        <ArrowUpRight className="h-3 w-3 text-white" />
      </div>
    </motion.div>,
    document.body
  );
}