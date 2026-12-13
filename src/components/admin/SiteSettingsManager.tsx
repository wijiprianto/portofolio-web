'use client';

import { useState } from 'react';
import { Check, Save, Upload } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { SiteSettings } from '@/types/database.types';

interface SiteSettingsManagerProps {
  settings: SiteSettings | null;
  onRefresh: () => Promise<void>;
}

export function SiteSettingsManager({
  settings,
  onRefresh,
}: SiteSettingsManagerProps) {
  const [form, setForm] = useState({
    hero_badge:
      settings?.hero_badge || 'Available for Creative Engineering & UI/UX',
    hero_title_line1: settings?.hero_title_line1 || 'Building Digital Products &',
    hero_title_highlight: settings?.hero_title_highlight || 'Visual',
    hero_title_line2: settings?.hero_title_line2 || 'Experiences.',
    hero_subtitle:
      settings?.hero_subtitle ||
      'Hybrid fullstack developer and interface designer crafting 60fps web applications, modular design systems, and tactile interactive playgrounds.',
    hero_cta_primary: settings?.hero_cta_primary || 'Explore Work',
    hero_cta_secondary: settings?.hero_cta_secondary || 'Download CV',
    showcase_badge: settings?.showcase_badge || 'Interactive Showcase',
    showcase_heading:
      settings?.showcase_heading ||
      "Hi, I'm Wiji Prianto — your next product builder",
    showcase_description:
      settings?.showcase_description ||
      'Designing & engineering modular web apps, clean Bento interfaces, and IoT prototypes from concept to production.',
    portrait_url:
      settings?.portrait_url ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    showcase_cta_label: settings?.showcase_cta_label || 'Partner with Wiji',
    showcase_social_count:
      settings?.showcase_social_count || '+18 shipped projects',
    showcase_left_top_sub:
      settings?.showcase_left_top_sub || 'Shipped across Web, UI/UX & IoT',
    showcase_right_author: settings?.showcase_right_author || 'Client replied',
    showcase_right_message:
      settings?.showcase_right_message ||
      'Looks super clean, let’s schedule a kickoff call!',
    showcase_left_bottom_label:
      settings?.showcase_left_bottom_label || 'Active stack',
    showcase_left_bottom_value:
      settings?.showcase_left_bottom_value || 'Next.js • Supabase • Go',
    contact_email: settings?.contact_email || 'wijiprianto211@gmail.com',
    location_label:
      settings?.location_label || 'Purwokerto, Central Java, Indonesia',
    github_url: settings?.github_url || 'https://github.com/wijiprianto',
    linkedin_url:
      settings?.linkedin_url || 'https://www.linkedin.com/in/wijiprianto',
    instagram_url:
      settings?.instagram_url ||
      'https://www.instagram.com/wiji_prnt?knvt=MTh1eXI0Znpsa3N1Zg==',
    community_badges_text: (
      settings?.community_badges || ['GDGoC Tel-U Purwokerto', 'HIMA IF']
    ).join(', '),
  });

  const [saving, setSaving] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleUploadPortrait = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPortrait(true);

    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop() || 'png';
      const filePath = `portraits/portrait-${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from('portfolio-media')
        .upload(filePath, file, { upsert: true });

      if (!error) {
        const { data } = supabase.storage
          .from('portfolio-media')
          .getPublicUrl(filePath);
        if (data?.publicUrl) {
          setForm((prev) => ({ ...prev, portrait_url: data.publicUrl }));
        }
      }
    } finally {
      setUploadingPortrait(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);

    const supabase = createClient();
    const badgesArray = form.community_badges_text
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await (supabase.from('site_settings') as any).upsert({
      id: 'default',
      hero_badge: form.hero_badge,
      hero_title_line1: form.hero_title_line1,
      hero_title_highlight: form.hero_title_highlight,
      hero_title_line2: form.hero_title_line2,
      hero_subtitle: form.hero_subtitle,
      hero_cta_primary: form.hero_cta_primary,
      hero_cta_secondary: form.hero_cta_secondary,
      showcase_badge: form.showcase_badge,
      showcase_heading: form.showcase_heading,
      showcase_description: form.showcase_description,
      portrait_url: form.portrait_url,
      showcase_cta_label: form.showcase_cta_label,
      showcase_social_count: form.showcase_social_count,
      showcase_left_top_sub: form.showcase_left_top_sub,
      showcase_right_author: form.showcase_right_author,
      showcase_right_message: form.showcase_right_message,
      showcase_left_bottom_label: form.showcase_left_bottom_label,
      showcase_left_bottom_value: form.showcase_left_bottom_value,
      contact_email: form.contact_email,
      location_label: form.location_label,
      github_url: form.github_url,
      linkedin_url: form.linkedin_url,
      instagram_url: form.instagram_url,
      community_badges: badgesArray,
      updated_at: new Date().toISOString(),
    });

    setSaving(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
    await onRefresh();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card 1: Hero Section Copy */}
        <div className="space-y-4 rounded-bento-lg border border-slate-200/90 bg-white p-6 shadow-bento">
          <h2 className="text-base font-extrabold text-ink-primary">
            1. Hero Section &amp; Main Copy
          </h2>

          <div>
            <label className="block font-mono text-xs font-semibold text-ink-secondary">
              Availability Pill Badge
            </label>
            <input
              type="text"
              value={form.hero_badge}
              onChange={(e) => setForm({ ...form, hero_badge: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Title Line 1
              </label>
              <input
                type="text"
                value={form.hero_title_line1}
                onChange={(e) =>
                  setForm({ ...form, hero_title_line1: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-brand-blue">
                Highlight Word
              </label>
              <input
                type="text"
                value={form.hero_title_highlight}
                onChange={(e) =>
                  setForm({ ...form, hero_title_highlight: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Title Line 2
              </label>
              <input
                type="text"
                value={form.hero_title_line2}
                onChange={(e) =>
                  setForm({ ...form, hero_title_line2: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-semibold text-ink-secondary">
              Hero Subtitle
            </label>
            <textarea
              rows={3}
              value={form.hero_subtitle}
              onChange={(e) =>
                setForm({ ...form, hero_subtitle: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Primary Button Label
              </label>
              <input
                type="text"
                value={form.hero_cta_primary}
                onChange={(e) =>
                  setForm({ ...form, hero_cta_primary: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Secondary Button Label
              </label>
              <input
                type="text"
                value={form.hero_cta_secondary}
                onChange={(e) =>
                  setForm({ ...form, hero_cta_secondary: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Spotlight Portrait & Floating Cards */}
        <div className="space-y-4 rounded-bento-lg border border-slate-200/90 bg-white p-6 shadow-bento">
          <h2 className="text-base font-extrabold text-ink-primary">
            2. Spotlight Portrait &amp; Floating Cards
          </h2>

          <div>
            <label className="block font-mono text-xs font-semibold text-ink-secondary">
              Showcase Heading
            </label>
            <input
              type="text"
              value={form.showcase_heading}
              onChange={(e) =>
                setForm({ ...form, showcase_heading: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-semibold text-ink-secondary">
              Showcase Subtitle
            </label>
            <textarea
              rows={2}
              value={form.showcase_description}
              onChange={(e) =>
                setForm({ ...form, showcase_description: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Portrait Photo URL / Upload
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-semibold text-brand-blue hover:underline">
                <Upload className="h-3 w-3" />
                <span>{uploadingPortrait ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadPortrait}
                  className="hidden"
                />
              </label>
            </div>
            <input
              type="url"
              value={form.portrait_url}
              onChange={(e) =>
                setForm({ ...form, portrait_url: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none focus:border-brand-blue"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                CTA Button Label
              </label>
              <input
                type="text"
                value={form.showcase_cta_label}
                onChange={(e) =>
                  setForm({ ...form, showcase_cta_label: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Shipped Count Text
              </label>
              <input
                type="text"
                value={form.showcase_social_count}
                onChange={(e) =>
                  setForm({ ...form, showcase_social_count: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Floating Card 2 Title
              </label>
              <input
                type="text"
                value={form.showcase_right_author}
                onChange={(e) =>
                  setForm({ ...form, showcase_right_author: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Floating Card 3 Value
              </label>
              <input
                type="text"
                value={form.showcase_left_bottom_value}
                onChange={(e) =>
                  setForm({
                    ...form,
                    showcase_left_bottom_value: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-semibold text-ink-secondary">
              Floating Card 2 Message
            </label>
            <input
              type="text"
              value={form.showcase_right_message}
              onChange={(e) =>
                setForm({ ...form, showcase_right_message: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-blue"
            />
          </div>
        </div>

        {/* Card 3: Contact & Social Links */}
        <div className="space-y-4 rounded-bento-lg border border-slate-200/90 bg-white p-6 shadow-bento lg:col-span-2">
          <h2 className="text-base font-extrabold text-ink-primary">
            3. Contact, Footer Badges &amp; Social Links
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Contact Email
              </label>
              <input
                type="email"
                value={form.contact_email}
                onChange={(e) =>
                  setForm({ ...form, contact_email: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Location Label
              </label>
              <input
                type="text"
                value={form.location_label}
                onChange={(e) =>
                  setForm({ ...form, location_label: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Footer Community Badges (koma)
              </label>
              <input
                type="text"
                value={form.community_badges_text}
                onChange={(e) =>
                  setForm({ ...form, community_badges_text: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                GitHub URL
              </label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) =>
                  setForm({ ...form, github_url: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={form.linkedin_url}
                onChange={(e) =>
                  setForm({ ...form, linkedin_url: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-semibold text-ink-secondary">
                Instagram URL
              </label>
              <input
                type="url"
                value={form.instagram_url}
                onChange={(e) =>
                  setForm({ ...form, instagram_url: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-blue"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {savedToast && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-brand-emerald">
            <Check className="h-4 w-4" />
            Site settings saved!
          </span>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-pill bg-ink-black px-6 py-3 text-xs font-bold text-white shadow-bento transition hover:bg-brand-blue disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Global Settings'}</span>
        </button>
      </div>
    </form>
  );
}