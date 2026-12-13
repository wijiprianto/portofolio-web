import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ProjectCategory } from '@/types/database.types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web_dev: 'Web Development',
  ui_ux: 'UI/UX Design',
  iot_ai: 'IoT & AI Systems',
  graphic_design: 'Graphic Design',
};

export function formatCompactNumber(num: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(num);
}