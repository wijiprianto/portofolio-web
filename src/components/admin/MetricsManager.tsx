'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { ClotheslineMetric, Database } from '@/types/database.types';

interface MetricsManagerProps {
  metrics: ClotheslineMetric[];
  onRefresh: () => Promise<void>;
}

type MetricInsertPayload = Database['public']['Tables']['clothesline_metrics']['Insert'];

const ICON_OPTIONS = [
  'FolderGit2',
  'Layers',
  'Cpu',
  'GitCommitHorizontal',
  'Figma',
];

export function MetricsManager({ metrics, onRefresh }: MetricsManagerProps) {
  const [label, setLabel] = useState('');
  const [metricValue, setMetricValue] = useState('');
  const [iconName, setIconName] = useState('FolderGit2');
  const [clipColor, setClipColor] = useState('#2563EB');
  const [displayOrder, setDisplayOrder] = useState<number>(metrics.length + 1);
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const supabase = createClient() as unknown as {
      from: (table: 'clothesline_metrics') => {
        insert: (values: MetricInsertPayload) => Promise<{ error: unknown }>;
      };
    };

    const payload: MetricInsertPayload = {
      label: label.trim(),
      metric_value: metricValue.trim(),
      icon_name: iconName,
      clip_color: clipColor,
      display_order: Number(displayOrder) || 0,
    };

    await supabase.from('clothesline_metrics').insert(payload);

    setLabel('');
    setMetricValue('');
    setDisplayOrder(metrics.length + 2);
    setSaving(false);
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient() as unknown as {
      from: (table: 'clothesline_metrics') => {
        delete: () => { eq: (col: string, val: string) => Promise<{ error: unknown }> };
      };
    };

    await supabase.from('clothesline_metrics').delete().eq('id', id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-4 rounded-bento border border-slate-200/90 bg-white p-6 shadow-bento sm:grid-cols-6 sm:items-end"
      >
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
            Label
          </label>
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Shipped Web Apps"
            className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-sm outline-none focus:border-brand-blue"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
            Value
          </label>
          <input
            type="text"
            required
            value={metricValue}
            onChange={(e) => setMetricValue(e.target.value)}
            placeholder="18+"
            className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 font-mono text-sm font-bold outline-none focus:border-brand-blue"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
            Icon
          </label>
          <select
            aria-label="Metric Icon"
            value={iconName}
            onChange={(e) => setIconName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs outline-none focus:border-brand-blue"
          >
            {ICON_OPTIONS.map((icon) => (
              <option key={icon} value={icon}>
                {icon}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
              Clip
            </label>
            <input
              type="color"
              aria-label="Clip Color"
              value={clipColor}
              onChange={(e) => setClipColor(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-transparent"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
              Order
            </label>
            <input
              type="number"
              aria-label="Display Order"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-2.5 py-2 font-mono text-xs outline-none focus:border-brand-blue"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-pill bg-ink-black px-4 text-xs font-semibold text-white transition hover:bg-brand-blue disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          <span>{saving ? 'Adding...' : 'Add Metric'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between rounded-bento border border-slate-200/90 bg-white p-4 shadow-sm"
          >
            <div>
              <p className="text-2xl font-extrabold text-ink-primary">{m.metric_value}</p>
              <p className="font-mono text-xs text-ink-secondary">{m.label}</p>
              <p className="mt-1 font-mono text-[10px] text-ink-muted">
                {m.icon_name} • #{m.display_order}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(m.id)}
              aria-label={`Delete ${m.label}`}
              className="rounded-xl border border-slate-200 p-2 text-ink-secondary transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}