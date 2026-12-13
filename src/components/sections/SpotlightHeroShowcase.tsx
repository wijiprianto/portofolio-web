'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, CornerDownRight, Sparkles } from 'lucide-react';
import type { SiteSettings } from '@/types/database.types';

interface SpotlightHeroShowcaseProps {
  settings?: SiteSettings | null;
  portraitUrl?: string;
  headlineTop?: string;
  headlineBottom?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  socialCountText?: string;
  leftTopCardTitle?: string;
  leftTopCardSubtitle?: string;
  leftTopProgress?: number;
  rightCardAuthor?: string;
  rightCardMessage?: string;
  leftBottomLabel?: string;
  leftBottomValue?: string;
}

const AVATAR_COLORS = [
  'bg-blue-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-500 text-white',
  'bg-slate-900 text-white',
];

const AVATAR_INITIALS = ['WP', 'IF', 'UI', 'AI'];

export function SpotlightHeroShowcase({
  settings,
  portraitUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  headlineTop = "Hi, I'm Wiji Prianto —",
  headlineBottom = 'your next product builder',
  subtitle = 'Designing & engineering modular web apps, clean Bento interfaces, and IoT prototypes from concept to production.',
  ctaLabel = 'Partner with Wiji',
  ctaHref = '#contact',
  socialCountText = '+18 shipped projects',
  leftTopCardTitle = '10+ live projects',
  leftTopCardSubtitle = 'Shipped across Web, UI/UX & IoT',
  leftTopProgress = 82,
  rightCardAuthor = 'Client replied',
  rightCardMessage = 'Looks super clean, let’s schedule a kickoff call!',
  leftBottomLabel = 'Active stack',
  leftBottomValue = 'Next.js • Supabase • Go',
}: SpotlightHeroShowcaseProps) {
  const resolvedHeading = settings?.showcase_heading || headlineTop;
  const resolvedSubtitle = settings?.showcase_description || subtitle;
  const resolvedPortrait = settings?.portrait_url || portraitUrl;
  const resolvedCta = settings?.showcase_cta_label || ctaLabel;
  const resolvedSocialCount = settings?.showcase_social_count || socialCountText;
  const resolvedLeftTopSub =
    settings?.showcase_left_top_sub || leftTopCardSubtitle;
  const resolvedRightAuthor =
    settings?.showcase_right_author || rightCardAuthor;
  const resolvedRightMessage =
    settings?.showcase_right_message || rightCardMessage;
  const resolvedLeftBottomLabel =
    settings?.showcase_left_bottom_label || leftBottomLabel;
  const resolvedLeftBottomValue =
    settings?.showcase_left_bottom_value || leftBottomValue;

  return (
    <section className="relative overflow-hidden bg-transparent px-4 pt-16 pb-4 sm:px-8 sm:pt-24">
      {/* Decorative Diamonds */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-12 z-0 hidden h-3 w-3 rotate-45 rounded-[2px] border border-slate-200/80 bg-white/90 shadow-sm md:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[58%] right-16 z-0 hidden h-3 w-3 rotate-45 rounded-[2px] border border-slate-200/80 bg-white/90 shadow-sm md:block"
      />

      {/* Center Heading & CTA */}
      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="text-3xl font-extrabold tracking-tight text-ink-primary sm:text-5xl sm:leading-[1.12]"
        >
          {resolvedHeading}
          {!settings?.showcase_heading && (
            <span className="mt-1 block">{headlineBottom}</span>
          )}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base"
        >
          {resolvedSubtitle}
        </motion.p>

        {/* CTA Button + Avatar Stack */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 rounded-pill bg-gradient-to-b from-slate-800 to-ink-black px-6 py-3 text-xs font-semibold text-white shadow-md transition hover:scale-[1.02] hover:from-brand-blue hover:to-blue-700 sm:text-sm"
          >
            <span>{resolvedCta}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="flex -space-x-2">
              {AVATAR_INITIALS.map((init, idx) => (
                <span
                  key={init}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white font-mono text-[10px] font-bold shadow-xs ${AVATAR_COLORS[idx]}`}
                >
                  {init}
                </span>
              ))}
            </div>
            <span className="font-mono text-xs font-medium text-ink-secondary">
              {resolvedSocialCount}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Portrait & Floating Cards Stage */}
      <div className="relative z-10 mx-auto mt-10 max-w-3xl">
        {/* Card 1: Kiri Atas (Progress Metric) */}
        <motion.div
          initial={{ opacity: 0, x: -20, y: 10 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          animate={{ y: [0, -6, 0] }}
          transition={{
            opacity: { duration: 0.5 },
            x: { duration: 0.5 },
            y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
          }}
          viewport={{ once: true }}
          className="mb-3 rounded-2xl border border-slate-200/80 bg-white/95 p-3.5 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.10)] backdrop-blur-md sm:absolute sm:top-10 sm:left-4 sm:mb-0 sm:w-56 md:left-8"
        >
          <p className="text-xs font-extrabold text-ink-primary">{leftTopCardTitle}</p>
          <p className="mt-0.5 text-[11px] text-ink-muted">{resolvedLeftTopSub}</p>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              style={{ width: `${Math.min(100, Math.max(10, leftTopProgress))}%` }}
              className="h-full rounded-full bg-gradient-to-r from-brand-blue to-indigo-500"
            />
          </div>
        </motion.div>

        {/* Card 2: Kanan Tengah (Reply / Activity Notification) */}
        <motion.div
          initial={{ opacity: 0, x: 20, y: 10 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          animate={{ y: [0, 7, 0] }}
          transition={{
            opacity: { duration: 0.5, delay: 0.1 },
            x: { duration: 0.5, delay: 0.1 },
            y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
          }}
          viewport={{ once: true }}
          className="mb-3 rounded-2xl border border-slate-200/80 bg-white/95 p-3.5 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.10)] backdrop-blur-md sm:absolute sm:top-24 sm:right-2 sm:mb-0 sm:w-64 md:right-6"
        >
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[11px] font-bold text-ink-primary">
                <CornerDownRight className="h-3 w-3 text-ink-muted" />
                <span>{resolvedRightAuthor}</span>
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-ink-secondary">
                {resolvedRightMessage}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Card 3: Kiri Bawah (Quick Stat Pill) */}
        <motion.div
          initial={{ opacity: 0, x: -16, y: 12 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          animate={{ y: [0, -5, 0] }}
          transition={{
            opacity: { duration: 0.5, delay: 0.18 },
            x: { duration: 0.5, delay: 0.18 },
            y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
          }}
          viewport={{ once: true }}
          className="mb-4 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.10)] backdrop-blur-md sm:absolute sm:bottom-8 sm:left-6 sm:mb-0 sm:w-60 md:left-12"
        >
          <p className="text-[11px] text-ink-muted">{resolvedLeftBottomLabel}</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-extrabold text-ink-primary">
            <span>{resolvedLeftBottomValue}</span>
            <span className="inline-block h-3.5 w-1 animate-pulse rounded-full bg-brand-blue" />
          </p>
        </motion.div>

        {/* Foto Potret Utama di Tengah Bawah */}
        <div className="mx-auto flex justify-center">
          <img
            src={resolvedPortrait}
            alt="Wiji Prianto Portrait"
            className="h-72 w-auto max-w-full rounded-t-3xl object-cover object-top sm:h-96"
          />
        </div>
      </div>
    </section>
  );
}