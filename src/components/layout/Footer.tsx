import Link from 'next/link';
import { ArrowUpRight, Github, Instagram, Linkedin, Mail } from 'lucide-react';
import type { SiteSettings } from '@/types/database.types';

interface FooterProps {
  settings?: SiteSettings | null;
}

export function Footer({ settings }: FooterProps) {
  const emailAddress = settings?.contact_email || 'wijiprianto211@gmail.com';
  const locationLabel =
    settings?.location_label || 'Purwokerto, Central Java, Indonesia';
  const githubUrl = settings?.github_url || 'https://github.com/wijiprianto';
  const linkedinUrl =
    settings?.linkedin_url || 'https://www.linkedin.com/in/wijiprianto';
  const instagramUrl =
    settings?.instagram_url ||
    'https://www.instagram.com/wiji_prnt?knvt=MTh1eXI0Znpsa3N1Zg==';
  const badges = settings?.community_badges?.length
    ? settings.community_badges
    : ['GDGoC Tel-U Purwokerto', 'HIMA IF'];

  return (
    <footer className="relative border-t border-slate-200/80 bg-transparent pt-16 text-ink-primary">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-black font-mono text-xs font-bold text-white">
                W.
              </span>
              <span className="text-base font-bold tracking-tight">
                Wiji Prianto
              </span>
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Creative Fullstack Developer &amp; UI/UX Motion Engineer crafting
              tactile web products, cloud systems, and interactive interfaces.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-slate-200 bg-canvas-secondary px-3 py-1 font-mono text-[11px] font-medium text-ink-secondary"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-ink-secondary">
              <li>
                <Link href="/#work" className="transition hover:text-brand-blue">
                  Selected Work
                </Link>
              </li>
              <li>
                <Link href="/#about" className="transition hover:text-brand-blue">
                  Capabilities &amp; Pillars
                </Link>
              </li>
              <li>
                <Link href="/#metrics" className="transition hover:text-brand-blue">
                  Milestones &amp; Metrics
                </Link>
              </li>
              <li>
                <Link href="/#services" className="transition hover:text-brand-blue">
                  Collaboration Packages
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Direct Contact
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-ink-secondary">
              <li>
                <a
                  href={`mailto:${emailAddress}`}
                  className="inline-flex items-center gap-1.5 transition hover:text-brand-blue"
                >
                  <Mail className="h-4 w-4 text-brand-blue" />
                  <span>{emailAddress}</span>
                </a>
              </li>
              <li className="text-xs text-ink-muted">{locationLabel}</li>
              <li className="pt-1">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted transition hover:text-ink-primary"
                >
                  <span>CMS Portal</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Socials
            </h3>
            <div className="mt-4 flex items-center gap-3">
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/80 text-ink-secondary transition hover:-translate-y-0.5 hover:border-ink-black hover:text-ink-black"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/80 text-ink-secondary transition hover:-translate-y-0.5 hover:border-brand-blue hover:text-brand-blue"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/80 text-ink-secondary transition hover:-translate-y-0.5 hover:border-brand-orange hover:text-brand-orange"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 py-6 text-xs text-ink-muted sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Wiji Prianto. All rights reserved.</p>
          <p className="font-mono">Built with Next.js 15, Framer Motion &amp; Matter.js</p>
        </div>
      </div>

      {/* Decorative Geometric Diamond Strip */}
      <div
        aria-hidden="true"
        className="h-4 w-full overflow-hidden border-t border-slate-200/70 bg-canvas-secondary"
      >
        <svg
          className="h-full w-full text-brand-blue/35"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="footer-diamond-strip"
              width="24"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M12 2 L20 8 L12 14 L4 8 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <circle cx="12" cy="8" r="1.5" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#footer-diamond-strip)" />
        </svg>
      </div>
    </footer>
  );
}