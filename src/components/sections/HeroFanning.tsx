'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDownRight,
  Award,
  Briefcase,
  Code2,
  Download,
  FileText,
  FolderGit2,
  Globe,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { useMouseParallax } from '@/hooks/useMouseParallax';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EASE_EDITORIAL, SPRING_TACTILE } from '@/lib/animations';
import type { Project, SiteSettings } from '@/types/database.types';

interface HeroFanningProps {
  projects: Project[];
  settings?: SiteSettings | null;
}

const FAN_CONFIG = [
  { rotate: -14, x: -240, y: 36, z: 10 },
  { rotate: -7, x: -120, y: 12, z: 20 },
  { rotate: 0, x: 0, y: 0, z: 30 },
  { rotate: 7, x: 120, y: 12, z: 20 },
  { rotate: 14, x: 240, y: 36, z: 10 },
];

export function HeroFanning({ projects, settings }: HeroFanningProps) {
  const reducedMotion = useReducedMotion();
  const badgeParallax = useMouseParallax({ strength: 16 });
  const [cvOpen, setCvOpen] = useState(false);
  const heroCards = projects.slice(0, 5);
  const cvProjects = projects.slice(0, 4);

  const badgeText =
    settings?.hero_badge || 'Available for Creative Engineering & UI/UX';
  const titleLine1 = settings?.hero_title_line1 || 'Building Digital Products &';
  const titleHighlight = settings?.hero_title_highlight || 'Visual';
  const titleLine2 = settings?.hero_title_line2 || 'Experiences.';
  const subtitleText =
    settings?.hero_subtitle ||
    'Hybrid fullstack developer and interface designer crafting 60fps web applications, modular design systems, and tactile interactive playgrounds.';
  const ctaPrimaryLabel = settings?.hero_cta_primary || 'Explore Work';

  const instagramUrl =
    settings?.instagram_url ||
    'https://www.instagram.com/wiji_prnt?knvt=MTh1eXI0Znpsa3N1Zg==';
  const linkedinUrl =
    settings?.linkedin_url || 'https://www.linkedin.com/in/wijiprianto';
  const emailAddress = settings?.contact_email || 'wijiprianto211@gmail.com';
  const locationLabel =
    settings?.location_label || 'Purwokerto, Central Java, Indonesia';

  const handleExploreWork = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const workSection = document.getElementById('work');
    if (workSection) {
      e.preventDefault();
      const targetY = workSection.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return (
    <section className="relative overflow-hidden bg-transparent pt-32 pb-20 sm:pt-36 sm:pb-28">
      {/* Print Style: Sembunyikan hero & chrome layout, tampilkan CV 1 halaman A4 */}
      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 10mm;
        }
        @media print {
          header,
          nav,
          footer,
          .no-print {
            display: none !important;
          }
          html,
          body {
            height: auto !important;
            overflow: visible !important;
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #cv-modal-backdrop {
            position: static !important;
            inset: auto !important;
            display: block !important;
            overflow: visible !important;
            background: #ffffff !important;
            padding: 0 !important;
          }
          #cv-printable-sheet {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            font-size: 11px !important;
            line-height: 1.38 !important;
          }
        }
      `}</style>

      <div className="no-print relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          style={reducedMotion ? undefined : { x: badgeParallax.x, y: badgeParallax.y }}
          className="pointer-events-none hidden lg:block"
        >
          <span className="absolute left-6 top-6 inline-flex -rotate-6 items-center gap-1.5 rounded-pill bg-brand-blue px-4 py-1.5 text-xs font-bold text-white shadow-badge">
            <Sparkles className="h-3.5 w-3.5" />
            Let&apos;s Explore!
          </span>
          <span className="absolute right-6 top-12 inline-flex rotate-6 items-center gap-1.5 rounded-pill bg-brand-orange px-4 py-1.5 text-xs font-bold text-white shadow-badge">
            Build What&apos;s Next
          </span>
        </motion.div>

        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
            className="mb-5 inline-flex items-center gap-2 rounded-pill border border-slate-200 bg-canvas-secondary px-3.5 py-1 font-mono text-xs font-medium text-ink-secondary"
          >
            <span className="h-2 w-2 rounded-full bg-brand-emerald" />
            {badgeText}
          </motion.div>

          <div className="overflow-hidden">
            <motion.h1
              initial={reducedMotion ? { opacity: 1 } : { y: '100%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
              className="text-4xl font-extrabold tracking-editorial text-ink-primary sm:text-6xl lg:text-[68px] lg:leading-[1.06]"
            >
              {titleLine1}{' '}
              <span className="text-brand-blue">{titleHighlight}</span>{' '}
              {titleLine2}
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE_EDITORIAL }}
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg"
          >
            {subtitleText}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28, ease: EASE_EDITORIAL }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Link
              href="/#work"
              onClick={handleExploreWork}
              className="inline-flex items-center gap-2 rounded-pill bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-glass transition hover:-translate-y-0.5 hover:bg-ink-black"
            >
              <span>{ctaPrimaryLabel}</span>
              <ArrowDownRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setCvOpen(true)}
              className="inline-flex items-center gap-2 rounded-pill border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-ink-primary transition hover:border-ink-black hover:bg-canvas-secondary active:scale-95"
            >
              <FileText className="h-4 w-4 text-ink-secondary" />
              <span>Download CV</span>
            </button>
          </motion.div>
        </div>

        <div className="relative mt-16 hidden h-[330px] items-center justify-center md:flex">
          {heroCards.map((project, idx) => {
            const cfg = FAN_CONFIG[idx] || FAN_CONFIG[2];
            return (
              <motion.div
                key={project.id}
                initial={
                  reducedMotion
                    ? { opacity: 1, x: cfg.x, y: cfg.y, rotate: cfg.rotate }
                    : { opacity: 0, x: 0, y: 60, rotate: 0, scale: 0.9 }
                }
                animate={{
                  opacity: 1,
                  x: cfg.x,
                  y: cfg.y,
                  rotate: cfg.rotate,
                  scale: 1,
                }}
                whileHover={{
                  y: cfg.y - 22,
                  scale: 1.06,
                  rotate: 0,
                  zIndex: 50,
                  transition: SPRING_TACTILE,
                }}
                transition={{
                  duration: 0.75,
                  delay: 0.25 + idx * 0.07,
                  ease: EASE_EDITORIAL,
                }}
                style={{ zIndex: cfg.z }}
                className="absolute w-56 cursor-pointer"
              >
                <Link
                  href={`/work/${project.slug}`}
                  className="group block overflow-hidden rounded-bento border border-slate-200/90 bg-white p-2.5 shadow-bento transition-shadow hover:shadow-bento-hover"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-canvas-secondary">
                    <Image
                      src={project.thumbnail_url}
                      alt={project.title}
                      fill
                      sizes="224px"
                      priority={idx === 2}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-2.5 px-1 pb-1">
                    <p className="truncate text-xs font-bold text-ink-primary">
                      {project.title}
                    </p>
                    <p className="truncate font-mono text-[10px] text-ink-muted">
                      {project.tech_stack.slice(0, 2).join(' • ')}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:hidden">
          {heroCards.map((project) => (
            <Link
              key={project.id}
              href={`/work/${project.slug}`}
              className="w-64 shrink-0 snap-center overflow-hidden rounded-bento border border-slate-200 bg-white p-2.5 shadow-bento"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-canvas-secondary">
                <Image
                  src={project.thumbnail_url}
                  alt={project.title}
                  fill
                  sizes="256px"
                  className="object-cover"
                />
              </div>
              <div className="mt-2.5 px-1">
                <p className="truncate text-sm font-bold text-ink-primary">
                  {project.title}
                </p>
                <p className="truncate font-mono text-xs text-ink-muted">
                  {project.tech_stack.slice(0, 2).join(' • ')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 1-Page A4 Curriculum Vitae Modal */}
      <AnimatePresence>
        {cvOpen && (
          <motion.div
            id="cv-modal-backdrop"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCvOpen(false)}
            onWheel={(e) => e.stopPropagation()}
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-900/65 p-4 backdrop-blur-sm sm:py-8"
          >
            <motion.div
              data-lenis-prevent
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={SPRING_TACTILE}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-slate-100 shadow-2xl"
            >
              {/* Top Toolbar */}
              <div className="no-print sticky top-0 z-20 flex items-center justify-between rounded-t-2xl border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-blue" />
                  <span className="text-xs font-bold text-ink-primary">
                    CV_Wiji_Prianto_2026.pdf
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                    1 Page A4
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-pill bg-brand-blue px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-black active:scale-95"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Save / Print PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCvOpen(false)}
                    aria-label="Close CV preview"
                    className="rounded-full border border-slate-200 p-1.5 text-ink-secondary transition hover:bg-slate-100 hover:text-ink-primary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Lembar CV 1 Halaman A4 */}
              <div className="p-3 sm:p-6">
                <div
                  id="cv-printable-sheet"
                  className="mx-auto bg-white p-6 text-left text-slate-800 shadow-sm ring-1 ring-slate-200/80 sm:p-8"
                >
                  {/* Header */}
                  <div className="flex flex-col justify-between gap-2 border-b-2 border-slate-900 pb-3.5 sm:flex-row sm:items-end">
                    <div>
                      <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        WIJI PRIANTO
                      </h2>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-blue">
                        Fullstack Web Developer &amp; UI/UX Designer
                      </p>
                    </div>

                    <div className="space-y-0.5 text-[11px] text-slate-600 sm:text-right">
                      <p className="flex items-center gap-1 sm:justify-end">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        <span>{locationLabel}</span>
                      </p>
                      <p className="flex items-center gap-1 sm:justify-end">
                        <Mail className="h-3 w-3 text-slate-400" />
                        <a
                          href={`mailto:${emailAddress}`}
                          className="hover:text-brand-blue hover:underline"
                        >
                          {emailAddress}
                        </a>
                      </p>
                      <p className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <a
                          href={linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline"
                        >
                          <Linkedin className="h-3 w-3 text-slate-400" />
                          <span>LinkedIn</span>
                        </a>
                        <span className="text-slate-300">•</span>
                        <a
                          href={instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline"
                        >
                          <Instagram className="h-3 w-3 text-slate-400" />
                          <span>Instagram</span>
                        </a>
                      </p>
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="mt-3 text-xs leading-snug text-slate-600">
                    Informatics Engineering student building responsive fullstack web apps,
                    modular Bento design systems, and cloud-backed products with Next.js,
                    TypeScript, and Supabase.
                  </p>

                  {/* 2-Column Content */}
                  <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12">
                    {/* Left Column */}
                    <div className="space-y-4 md:col-span-8">
                      <div>
                        <h3 className="flex items-center gap-1.5 border-b border-slate-200 pb-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-900">
                          <Briefcase className="h-3 w-3 text-brand-blue" />
                          <span>Experience</span>
                        </h3>

                        <div className="mt-2 space-y-2.5">
                          <div>
                            <div className="flex items-baseline justify-between gap-2">
                              <h4 className="text-xs font-bold text-slate-900">
                                Creative Content &amp; Outreach Intern — HIMA IF
                              </h4>
                              <span className="shrink-0 font-mono text-[10px] text-slate-500">
                                Sep – Nov 2026
                              </span>
                            </div>
                            <p className="text-[11px] leading-snug text-slate-600">
                              Created visual assets, event branding, and student digital
                              initiatives during Generatics at Telkom University Purwokerto.
                            </p>
                          </div>

                          <div>
                            <div className="flex items-baseline justify-between gap-2">
                              <h4 className="text-xs font-bold text-slate-900">
                                Freelance Fullstack &amp; UI/UX Developer
                              </h4>
                              <span className="shrink-0 font-mono text-[10px] text-slate-500">
                                2025 – Present
                              </span>
                            </div>
                            <p className="text-[11px] leading-snug text-slate-600">
                              Designed Figma Bento systems and shipped Next.js + Supabase web
                              applications with custom admin workflows.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="flex items-center gap-1.5 border-b border-slate-200 pb-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-900">
                          <FolderGit2 className="h-3 w-3 text-brand-blue" />
                          <span>Selected Projects</span>
                        </h3>

                        <div className="mt-2 space-y-2">
                          {cvProjects.map((proj) => (
                            <div key={proj.id}>
                              <div className="flex items-baseline justify-between gap-2">
                                <h4 className="text-xs font-bold text-slate-900">
                                  {proj.title}
                                </h4>
                                <span className="shrink-0 font-mono text-[10px] text-slate-500">
                                  {proj.tech_stack.slice(0, 3).join(' · ')}
                                </span>
                              </div>
                              <p className="text-[11px] leading-snug text-slate-600">
                                {proj.tagline}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4 border-t border-slate-200 pt-3 md:col-span-4 md:border-l md:border-t-0 md:pl-4 md:pt-0">
                      <div>
                        <h3 className="flex items-center gap-1.5 border-b border-slate-200 pb-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-900">
                          <GraduationCap className="h-3 w-3 text-brand-blue" />
                          <span>Education</span>
                        </h3>
                        <div className="mt-2 text-[11px]">
                          <p className="font-bold text-slate-900">
                            Telkom University Purwokerto
                          </p>
                          <p className="text-slate-600">Informatics Engineering</p>
                          <p className="font-mono text-[10px] text-slate-500">
                            2026 – Present • IF 14-02
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="flex items-center gap-1.5 border-b border-slate-200 pb-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-900">
                          <Code2 className="h-3 w-3 text-brand-blue" />
                          <span>Skills</span>
                        </h3>
                        <div className="mt-2 space-y-1.5 text-[11px] text-slate-600">
                          <p>
                            <strong className="text-slate-800">Web &amp; UI:</strong> Next.js,
                            React, TypeScript, Tailwind, Framer Motion, Figma
                          </p>
                          <p>
                            <strong className="text-slate-800">Backend &amp; Cloud:</strong>{' '}
                            Supabase, Firebase, Go, GCP (Cloud Run, Vertex AI)
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="flex items-center gap-1.5 border-b border-slate-200 pb-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-900">
                          <Award className="h-3 w-3 text-brand-blue" />
                          <span>Highlights &amp; Links</span>
                        </h3>
                        <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
                          <li>• Google Cloud Arcade 2026 Labs</li>
                          <li>• HIMA IF Generatics Cohort</li>
                          <li className="flex items-center gap-1 pt-0.5 text-slate-700">
                            <Globe className="h-3 w-3 shrink-0 text-brand-blue" />
                            <a
                              href={linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="truncate hover:text-brand-blue hover:underline"
                            >
                              LinkedIn Profile
                            </a>
                          </li>
                          <li className="flex items-center gap-1 text-slate-700">
                            <Instagram className="h-3 w-3 shrink-0 text-brand-blue" />
                            <a
                              href={instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="truncate hover:text-brand-blue hover:underline"
                            >
                              Instagram (@wiji_prnt)
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}