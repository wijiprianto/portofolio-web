'use client';

import { motion } from 'framer-motion';
import { SPRING_VIEWFINDER } from '@/lib/animations';
import { cn } from '@/lib/utils';

interface ViewfinderBoxProps {
  layoutId?: string;
  colorClass?: string;
  className?: string;
}

export function ViewfinderBox({
  layoutId = 'nav-viewfinder',
  colorClass = 'border-brand-blue',
  className,
}: ViewfinderBoxProps) {
  return (
    <motion.span
      layoutId={layoutId}
      transition={SPRING_VIEWFINDER}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 rounded-lg bg-brand-blue/[0.06]',
        className
      )}
    >
      <span
        className={cn(
          'absolute -left-0.5 -top-0.5 h-2 w-2 rounded-tl-[2px] border-l-2 border-t-2',
          colorClass
        )}
      />
      <span
        className={cn(
          'absolute -right-0.5 -top-0.5 h-2 w-2 rounded-tr-[2px] border-r-2 border-t-2',
          colorClass
        )}
      />
      <span
        className={cn(
          'absolute -bottom-0.5 -left-0.5 h-2 w-2 rounded-bl-[2px] border-b-2 border-l-2',
          colorClass
        )}
      />
      <span
        className={cn(
          'absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-br-[2px] border-b-2 border-r-2',
          colorClass
        )}
      />
    </motion.span>
  );
}