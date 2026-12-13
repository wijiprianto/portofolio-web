'use client';

import { useState } from 'react';
import { Layers, PackageCheck, Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type {
  CorePillar,
  Database,
  ServicePackage,
} from '@/types/database.types';

interface ContentManagerProps {
  pillars: CorePillar[];
  packages: ServicePackage[];
  onRefresh: () => Promise<void>;
}

type PillarInsert = Database['public']['Tables']['core_pillars']['Insert'];
type PackageInsert = Database['public']['Tables']['services_packages']['Insert'];

export function ContentManager({
  pillars,
  packages,
  onRefresh,
}: ContentManagerProps) {
  // Pillar state
  const [stepNumber, setStepNumber] = useState(`0${pillars.length + 1}`);
  const [categoryTag, setCategoryTag] = useState('');
  const [pillarTitle, setPillarTitle] = useState('');
  const [pillarDesc, setPillarDesc] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [savingPillar, setSavingPillar] = useState(false);

  // Service package state
  const [pkgTitle, setPkgTitle] = useState('');
  const [rateLabel, setRateLabel] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [deliverablesText, setDeliverablesText] = useState(
    'Responsive Next.js UI, Supabase Integration, Deployment'
  );
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [savingPkg, setSavingPkg] = useState(false);

  const handleAddPillar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPillar(true);

    const supabase = createClient() as unknown as {
      from: (table: 'core_pillars') => {
        insert: (val: PillarInsert) => Promise<{ error: unknown }>;
      };
    };

    await supabase.from('core_pillars').insert({
      step_number: stepNumber.trim() || '01',
      category_tag: categoryTag.trim(),
      title: pillarTitle.trim(),
      description: pillarDesc.trim(),
      preview_image_url: previewImageUrl.trim(),
      display_order: pillars.length + 1,
    });

    setStepNumber(`0${pillars.length + 2}`);
    setCategoryTag('');
    setPillarTitle('');
    setPillarDesc('');
    setPreviewImageUrl('');
    setSavingPillar(false);
    await onRefresh();
  };

  const handleDeletePillar = async (id: string) => {
    const supabase = createClient() as unknown as {
      from: (table: 'core_pillars') => {
        delete: () => { eq: (col: string, val: string) => Promise<{ error: unknown }> };
      };
    };
    await supabase.from('core_pillars').delete().eq('id', id);
    await onRefresh();
  };

  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPkg(true);

    const supabase = createClient() as unknown as {
      from: (table: 'services_packages') => {
        insert: (val: PackageInsert) => Promise<{ error: unknown }>;
      };
    };

    const deliverables = deliverablesText
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    await supabase.from('services_packages').insert({
      title: pkgTitle.trim(),
      rate_label: rateLabel.trim(),
      description: pkgDesc.trim(),
      deliverables,
      is_highlighted: isHighlighted,
      display_order: packages.length + 1,
    });

    setPkgTitle('');
    setRateLabel('');
    setPkgDesc('');
    setIsHighlighted(false);
    setSavingPkg(false);
    await onRefresh();
  };

  const handleDeletePackage = async (id: string) => {
    const supabase = createClient() as unknown as {
      from: (table: 'services_packages') => {
        delete: () => { eq: (col: string, val: string) => Promise<{ error: unknown }> };
      };
    };
    await supabase.from('services_packages').delete().eq('id', id);
    await onRefresh();
  };

  return (
    <div className="space-y-10">
      {/* Section 1: Core Pillars */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddPillar}
          className="space-y-3.5 rounded-bento border border-slate-200/90 bg-white p-6 shadow-bento lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
            <Layers className="h-4 w-4 text-brand-blue" />
            <span>Add Core Pillar</span>
          </h2>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                Step
              </label>
              <input
                type="text"
                required
                value={stepNumber}
                onChange={(e) => setStepNumber(e.target.value)}
                placeholder="01"
                className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 font-mono text-xs outline-none focus:border-brand-blue"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                Category Tag
              </label>
              <input
                type="text"
                required
                value={categoryTag}
                onChange={(e) => setCategoryTag(e.target.value)}
                placeholder="FULLSTACK ENGINEERING"
                className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 font-mono text-xs outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
              Title
            </label>
            <input
              type="text"
              required
              value={pillarTitle}
              onChange={(e) => setPillarTitle(e.target.value)}
              placeholder="Scalable Web & Cloud Systems"
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
              Description
            </label>
            <textarea
              rows={2}
              required
              value={pillarDesc}
              onChange={(e) => setPillarDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs outline-none focus:border-brand-blue"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
              Preview Image URL
            </label>
            <input
              type="url"
              required
              value={previewImageUrl}
              onChange={(e) => setPreviewImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs outline-none focus:border-brand-blue"
            />
          </div>

          <button
            type="submit"
            disabled={savingPillar}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-pill bg-ink-black px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-blue disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{savingPillar ? 'Adding...' : 'Add Pillar'}</span>
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {pillars.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-bento border border-slate-200/90 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="font-mono text-[11px] font-bold text-brand-blue">
                  {item.step_number} • {item.category_tag}
                </p>
                <h3 className="text-sm font-bold text-ink-primary">{item.title}</h3>
                <p className="mt-1 text-xs text-ink-secondary">{item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDeletePillar(item.id)}
                aria-label={`Delete ${item.title}`}
                className="rounded-xl border border-slate-200 p-2 text-ink-secondary transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Collaboration / Service Packages */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddPackage}
          className="space-y-3.5 rounded-bento border border-slate-200/90 bg-white p-6 shadow-bento lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
            <PackageCheck className="h-4 w-4 text-brand-emerald" />
            <span>Add Service Package</span>
          </h2>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                Package Title
              </label>
              <input
                type="text"
                required
                value={pkgTitle}
                onChange={(e) => setPkgTitle(e.target.value)}
                placeholder="MVP Web App"
                className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                Rate Label
              </label>
              <input
                type="text"
                required
                value={rateLabel}
                onChange={(e) => setRateLabel(e.target.value)}
                placeholder="Starting at $350"
                className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 font-mono text-xs outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
              Description
            </label>
            <textarea
              rows={2}
              required
              value={pkgDesc}
              onChange={(e) => setPkgDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs outline-none focus:border-brand-blue"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
              Deliverables (comma separated)
            </label>
            <input
              type="text"
              value={deliverablesText}
              onChange={(e) => setDeliverablesText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs outline-none focus:border-brand-blue"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-ink-secondary">
            <input
              type="checkbox"
              checked={isHighlighted}
              onChange={(e) => setIsHighlighted(e.target.checked)}
            />
            <span>Highlight as Featured Package</span>
          </label>

          <button
            type="submit"
            disabled={savingPkg}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-pill bg-ink-black px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-blue disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{savingPkg ? 'Adding...' : 'Add Package'}</span>
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="flex items-center justify-between gap-3 rounded-bento border border-slate-200/90 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-ink-primary">{pkg.title}</h3>
                  <span className="rounded-full bg-canvas-secondary px-2.5 py-0.5 font-mono text-[10px] font-semibold text-brand-blue">
                    {pkg.rate_label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{pkg.description}</p>
                <p className="mt-1 font-mono text-[10px] text-ink-muted">
                  {pkg.deliverables.join(' • ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeletePackage(pkg.id)}
                aria-label={`Delete ${pkg.title}`}
                className="rounded-xl border border-slate-200 p-2 text-ink-secondary transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}