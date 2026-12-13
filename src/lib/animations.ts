import type { Transition, Variants } from 'framer-motion';

export const SPRING_TACTILE: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 26,
  mass: 0.8,
};

export const SPRING_VIEWFINDER: Transition = {
  type: 'spring',
  stiffness: 450,
  damping: 32,
  mass: 0.6,
};

export const SPRING_PENDULUM: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 9,
  mass: 1.2,
};

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const REVEAL_UP_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      delay,
      ease: EASE_EDITORIAL,
    },
  }),
};