'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  CircleOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type {
  ExperienceOrStack,
  ExperienceType,
} from '@/types/database.types';

interface StacksManagerProps {
  items: ExperienceOrStack[];
  onRefresh: () => Promise<void>;
}

const PRESET_COLORS = [
  '#FFFFFF',
  '#EFF6FF',
  '#ECFDF5',
  '#FEF3C7',
  '#F3E8FF',
  '#FFE4E6',
  '#ECFCCB',
];

export function StacksManager({ items, onRefresh }: StacksManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [type, setType] = useState<ExperienceType>('tech_stack');
  const [accentBg, setAccentBg] = useState('#FFFFFF');
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(items.length + 1);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setLogoUrl('');
    setType('tech_stack');
    setAccentBg('#FFFFFF');
    setIsActive(true);
    setDisplayOrder(items.length + 1);
  };

  const handleEdit = (item: ExperienceOrStack) => {
    setEditingId(item.id);
    setName(item.name);
    setLogoUrl(item.logo_svg_url);
    setType(item.type);
    setAccentBg(item.accent_bg || '#FFFFFF');
    setIsActive(item.is_active);
    setDisplayOrder(item.display_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !logoUrl.trim()) return;
    setSaving(true);

    const supabase = createClient();
    const payload = {
      name: name.trim(),
      logo_svg_url: logoUrl.trim(),
      type,
      accent_bg: accentBg,
      is_active: isActive,
      display_order: Number(displayOrder) || 1,
    };

    if (editingId) {
      await (supabase.from('experiences_and_stacks') as any)
        .update(payload)
        .eq('id', editingId);
    } else {
      await (supabase.from('experiences_and_stacks') as any).insert(payload);
    }

    setSaving(false);
    resetForm();
    await onRefresh();
  };

  const handleToggleActive = async (item: ExperienceOrStack) => {
    const supabase = createClient();
    await (supabase.from('experiences_and_stacks') as any)
      .update({ is_active: !item.is_active })
      .eq('id', item.id);
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus stack/community ini?')) return;
    const supabase = createClient();
    await supabase.from('experiences_and_stacks').delete().eq('id', id);
    await onRefresh();
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Form Editor */}
      <form
        onSubmit={handleSubmit}
        className="h-fit space-y-4 rounded-bento-lg border border-slate-200/90 bg-white p-6 shadow-bento lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-ink-primary">
            {editingId ? 'Edit Stack / Community' : 'Add Stack / Community'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-pill border border-slate-200 px-3 py-1 text-xs font-semibold text-ink-secondary hover:text-ink-primary"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          )}
        </div>

        <div>
          <label className="block font-mono text-xs font-semibold text-ink-secondary">
            Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Next.js / HIMA IF"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-semibold text-ink-secondary">
            Logo SVG / Image URL
          </label>
          <input
            type="url"
            required
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://cdn.simpleicons.org/nextdotjs"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
          />
          <p className="mt-1 font-mono text-[10px] text-ink-muted">
            Tip: Bisa pakai URL dari cdn.simpleicons.org/[nama-icon] atau Supabase Storage.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-xs font-semibold text-ink-secondary">
              Category Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ExperienceType)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-blue"
            >
              <option value="tech_stack">Tech Stack</option>
              <option value="organization">Community / Org</option>
            </select>
          </div>
          <div>
            <label className="block font-mono text-xs font-semibold text-ink-secondary">
              Display Order
            </label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-xs font-semibold text-ink-secondary">
            Card &amp; Physics Badge Background
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {PRESET_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setAccentBg(hex)}
                style={{ backgroundColor: hex }}
                className={`h-7 w-7 rounded-full border transition ${
                  accentBg === hex
                    ? 'scale-110 border-ink-black ring-2 ring-brand-blue/30'
                    : 'border-slate-300'
                }`}
              />
            ))}
            <input
              type="color"
              value={accentBg}
              onChange={(e) => setAccentBg(e.target.value)}
              className="h-7 w-9 cursor-pointer rounded border border-slate-200"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-semibold text-ink-primary">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand-blue"
          />
          <span>Show on Public Site (SkillMosaic &amp; Physics Sandbox)</span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-pill bg-ink-black py-2.5 text-xs font-bold text-white transition hover:bg-brand-blue disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          <span>
            {saving
              ? 'Saving...'
              : editingId
              ? 'Update Item'
              : 'Add to Ecosystem'}
          </span>
        </button>
      </form>

      {/* List Items */}
      <div className="space-y-3 lg:col-span-7">
        {items.map((item) => (
          <div
            key={item.id}
            style={{ backgroundColor: item.accent_bg || '#FFFFFF' }}
            className={`flex items-center justify-between gap-4 rounded-bento border border-slate-200/90 p-4 shadow-sm transition ${
              !item.is_active ? 'opacity-50' : ''
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="relative h-9 w-9 shrink-0 rounded-xl border border-slate-200/70 bg-white p-1.5">
                <Image
                  src={item.logo_svg_url}
                  alt={item.name}
                  fill
                  sizes="36px"
                  className="object-contain p-1"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-ink-primary">{item.name}</p>
                  <span className="rounded-pill bg-white/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-secondary">
                    {item.type === 'organization' ? 'Community' : 'Stack'}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-ink-muted">
                  Order #{item.display_order} • {item.is_active ? 'Visible' : 'Hidden'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleToggleActive(item)}
                title={item.is_active ? 'Hide item' : 'Show item'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary hover:text-brand-blue"
              >
                {item.is_active ? (
                  <CheckCircle2 className="h-4 w-4 text-brand-emerald" />
                ) : (
                  <CircleOff className="h-4 w-4 text-ink-muted" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleEdit(item)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary hover:text-ink-black"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-secondary hover:border-red-300 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}