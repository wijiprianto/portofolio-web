'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { ViewfinderBox } from '@/components/ui/ViewfinderBox';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { label: 'Work', href: '/#work', sectionId: 'work' },
  { label: 'About', href: '/#about', sectionId: 'about' },
  { label: 'Metrics', href: '/#metrics', sectionId: 'metrics' },
  { label: 'Services', href: '/#services', sectionId: 'services' },
  { label: 'Contact', href: '/#contact', sectionId: 'contact' },
];

export function Navbar() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [activeItem, setActiveItem] = useState<string>('Work');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateActiveSection = () => {
      const scrollMarker = window.scrollY + window.innerHeight * 0.35;

      // Jika sudah mentok paling bawah halaman, aktifkan item terakhir (Contact)
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveItem(NAV_ITEMS[NAV_ITEMS.length - 1].label);
        return;
      }

      // Cari semua section yang ada di DOM beserta posisi absolutnya
      const sectionsWithPos = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.sectionId);
        if (!el) return null;
        const top = el.getBoundingClientRect().top + window.scrollY;
        return { label: item.label, top };
      })
        .filter((s): s is { label: string; top: number } => s !== null)
        .sort((a, b) => a.top - b.top);

      if (sectionsWithPos.length === 0) return;

      // Pilih section terakhir yang bagian atasnya sudah melewati scrollMarker
      let current = sectionsWithPos[0].label;
      for (const sec of sectionsWithPos) {
        if (scrollMarker >= sec.top) {
          current = sec.label;
        } else {
          break;
        }
      }

      setActiveItem(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    label: string,
    sectionId: string
  ) => {
    const targetEl = document.getElementById(sectionId);
    if (targetEl) {
      e.preventDefault();
      setActiveItem(label);
      setMobileOpen(false);
      const targetY = targetEl.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav
        aria-label="Primary Navigation"
        onMouseLeave={() => setHoveredItem(null)}
        className="flex w-full max-w-4xl items-center justify-between rounded-pill border border-slate-200/80 bg-white/80 px-3 py-2 shadow-glass backdrop-blur-md"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 pl-2 font-sans text-sm font-bold tracking-tight text-ink-primary"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-black font-mono text-xs font-bold text-white">
            W.
          </span>
          <span className="hidden sm:inline">Wiji Prianto</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isHighlighted = (hoveredItem ?? activeItem) === item.label;
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onMouseEnter={() => setHoveredItem(item.label)}
                  onClick={(e) => handleNavClick(e, item.label, item.sectionId)}
                  className={cn(
                    'relative inline-flex items-center px-3.5 py-1.5 text-sm font-medium transition-colors',
                    isHighlighted
                      ? 'text-brand-blue'
                      : 'text-ink-secondary hover:text-ink-primary'
                  )}
                >
                  {isHighlighted && <ViewfinderBox layoutId="navbar-crop" />}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href="/#contact"
            onClick={(e) => handleNavClick(e, 'Contact', 'contact')}
            className="inline-flex items-center gap-1.5 rounded-pill bg-ink-black px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-blue sm:text-sm"
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-ink-primary md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="absolute top-16 w-[calc(100%-2rem)] max-w-md rounded-bento border border-slate-200 bg-white/95 p-4 shadow-bento backdrop-blur-lg md:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={(e) => {
                    handleNavClick(e, item.label, item.sectionId);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    'block rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors',
                    activeItem === item.label
                      ? 'bg-brand-blue-soft text-brand-blue'
                      : 'text-ink-primary hover:bg-brand-blue-soft hover:text-brand-blue'
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}