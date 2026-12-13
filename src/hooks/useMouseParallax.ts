'use client';

import { useEffect } from 'react';
import {
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useReducedMotion } from './useReducedMotion';

interface MouseParallaxOptions {
  strength?: number;
  stiffness?: number;
  damping?: number;
}

export function useMouseParallax({
  strength = 20,
  stiffness = 150,
  damping = 20,
}: MouseParallaxOptions = {}): {
  x: MotionValue<number>;
  y: MotionValue<number>;
  rawX: MotionValue<number>;
  rawY: MotionValue<number>;
} {
  const reducedMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness, damping });
  const smoothY = useSpring(rawY, { stiffness, damping });

  const x = useTransform(smoothX, [-1, 1], [-strength, strength]);
  const y = useTransform(smoothY, [-1, 1], [-strength, strength]);

  useEffect(() => {
    if (reducedMotion) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const normalizedX = (e.clientX / window.innerWidth) * 2 - 1;
      const normalizedY = (e.clientY / window.innerHeight) * 2 - 1;
      rawX.set(normalizedX);
      rawY.set(normalizedY);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [rawX, rawY, reducedMotion]);

  return { x, y, rawX, rawY };
}