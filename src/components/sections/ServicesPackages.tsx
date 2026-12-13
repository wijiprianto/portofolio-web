'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Send, Sparkles } from 'lucide-react';
import { SPRING_TACTILE } from '@/lib/animations';
import type { ServicePackage } from '@/types/database.types';

interface ServicesPackagesProps {
  packages: ServicePackage[];
}

export function ServicesPackages({ packages }: ServicesPackagesProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingTrack, setIsDraggingTrack] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftStart, setScrollLeftStart] = useState(0);

  const [selectedService, setSelectedService] = useState(
    packages.find((p) => p.is_highlighted)?.title ||
      packages[0]?.title ||
      'Fullstack Interactive Web'
  );
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  // Horizontal drag-to-scroll untuk track kartu paket
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    setIsDraggingTrack(true);
    setStartX(e.pageX - el.offsetLeft);
    setScrollLeftStart(el.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingTrack || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startX) * 1.4;
    trackRef.current.scrollLeft = scrollLeftStart - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDraggingTrack(false);
  };

  const scrollTrack = (dir: 'left' | 'right') => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: dir === 'left' ? -340 : 340,
      behavior: 'smooth',
    });
  };

  const handleSelectPackage = (title: string) => {
    setSelectedService(title);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      const y = contactEl.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setTimeout(() => nameInputRef.current?.focus(), 450);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_name: senderName,
          sender_email: senderEmail,
          service_interest: selectedService,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFeedback(data.error || 'Failed to send message.');
        return;
      }

      setStatus('success');
      setFeedback('Message received! I will get back to you within 24 hours.');
      setSenderName('');
      setSenderEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('Network error. Please try again.');
    }
  };

  return (
    <section id="services" className="overflow-hidden bg-transparent py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Collaboration Models
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-editorial text-ink-primary sm:text-5xl">
            Let&apos;s Build Together.
          </h2>
          <p className="mt-3 text-base text-ink-secondary">
            Flexible engagement packages tailored for startups, student ventures,
            and product teams.
          </p>
        </div>

        {/* Interactive Draggable & Horizontal Swipeable Package Track */}
        <div
          ref={trackRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className={`mt-14 flex gap-6 overflow-x-auto px-1 pb-6 pt-4 lg:grid lg:grid-cols-3 lg:items-center lg:gap-8 lg:overflow-visible lg:pb-0 lg:pt-0 ${
            isDraggingTrack ? 'cursor-grabbing' : 'cursor-grab lg:cursor-default'
          }`}
        >
          {packages.map((pkg) => {
            const isElevated = pkg.is_highlighted;
            const isSelected = selectedService === pkg.title;
            return (
              <motion.div
                key={pkg.id}
                drag
                dragSnapToOrigin
                dragElastic={0.22}
                whileHover={{ y: -8, scale: 1.015 }}
                whileDrag={{ scale: 1.03, rotate: 1.5, zIndex: 30, cursor: 'grabbing' }}
                transition={SPRING_TACTILE}
                className={`relative flex w-[85vw] max-w-sm shrink-0 cursor-grab flex-col justify-between rounded-bento-lg border p-7 transition-shadow active:cursor-grabbing lg:w-auto lg:max-w-none ${
                  isElevated
                    ? 'border-brand-blue bg-ink-black text-white shadow-bento-hover lg:-my-4 lg:py-10'
                    : isSelected
                    ? 'border-brand-blue/70 bg-canvas-secondary text-ink-primary shadow-bento-hover ring-2 ring-brand-blue/15'
                    : 'border-slate-200/90 bg-canvas-secondary text-ink-primary shadow-bento'
                }`}
              >
                {isElevated && (
                  <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-pill bg-brand-lime px-3.5 py-1 font-mono text-xs font-bold text-ink-black">
                    <Sparkles className="h-3.5 w-3.5" />
                    Recommended
                  </span>
                )}

                <div>
                  <h3 className="text-2xl font-bold">{pkg.title}</h3>
                  <p
                    className={`mt-1 font-mono text-xs font-semibold ${
                      isElevated ? 'text-brand-lime' : 'text-brand-blue'
                    }`}
                  >
                    {pkg.rate_label}
                  </p>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      isElevated ? 'text-slate-300' : 'text-ink-secondary'
                    }`}
                  >
                    {pkg.description}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-current/10 pt-5 text-sm">
                    {pkg.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isElevated ? 'text-brand-lime' : 'text-brand-blue'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg.title)}
                  className={`mt-8 w-full rounded-pill py-3 text-sm font-semibold transition active:scale-95 ${
                    isElevated
                      ? 'bg-brand-lime text-ink-black hover:bg-white'
                      : 'bg-ink-black text-white hover:bg-brand-blue'
                  }`}
                >
                  Select {pkg.title}
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Kontrol Geser Horizontal untuk Tablet/Mobile */}
        <div className="mt-3 flex items-center justify-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => scrollTrack('left')}
            aria-label="Previous package"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary shadow-sm"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono text-[11px] text-ink-muted">
            Swipe or drag cards
          </span>
          <button
            type="button"
            onClick={() => scrollTrack('right')}
            aria-label="Next package"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary shadow-sm"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div
          id="contact"
          className="mx-auto mt-20 max-w-3xl rounded-bento-lg border border-slate-200/90 bg-canvas-secondary p-6 shadow-bento sm:p-10"
        >
          <h3 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            Start a Project Inquiry
          </h3>
          <p className="mt-1 text-sm text-ink-secondary">
            Tell me about your timeline, goals, or product idea.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs font-semibold text-ink-secondary">
                  Your Name
                </label>
                <input
                  ref={nameInputRef}
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-ink-primary outline-none transition focus:border-brand-blue"
                />
              </div>
              <div>
                <label className="block font-mono text-xs font-semibold text-ink-secondary">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-ink-primary outline-none transition focus:border-brand-blue"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Service Package
              </label>
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-ink-primary outline-none transition focus:border-brand-blue"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.title}>
                    {pkg.title} ({pkg.rate_label})
                  </option>
                ))}
                <option value="General Collaboration">General Collaboration</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Project Brief
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a quick overview of what we're building..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-ink-primary outline-none transition focus:border-brand-blue"
              />
            </div>

            <div className="flex flex-col items-start justify-between gap-3 pt-2 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center gap-2 rounded-pill bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink-black disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>
                  {status === 'submitting' ? 'Sending...' : 'Send Inquiry'}
                </span>
              </button>

              {feedback && (
                <p
                  className={`text-xs font-medium ${
                    status === 'success' ? 'text-brand-emerald' : 'text-brand-coral'
                  }`}
                >
                  {feedback}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}