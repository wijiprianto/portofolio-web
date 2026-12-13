'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  FolderPlus,
  ImagePlus,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type {
  Database,
  Project,
  ProjectCaseStudy,
  ProjectCategory,
} from '@/types/database.types';

export type ProjectWithOptionalStudy = Project & {
  project_case_studies?: ProjectCaseStudy | ProjectCaseStudy[] | null;
};

interface ProjectsManagerProps {
  projects: ProjectWithOptionalStudy[];
  onRefresh: () => Promise<void>;
}

type ProjectInsertPayload = Database['public']['Tables']['projects']['Insert'];
type ProjectUpdatePayload = Database['public']['Tables']['projects']['Update'];
type CaseStudyInsertPayload =
  Database['public']['Tables']['project_case_studies']['Insert'];

const CATEGORIES: { value: ProjectCategory; label: string }[] = [
  { value: 'web_dev', label: 'Web Dev' },
  { value: 'ui_ux', label: 'UI / UX' },
  { value: 'iot_ai', label: 'IoT & AI' },
  { value: 'graphic_design', label: 'Graphic Design' },
];

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function extractStudy(
  raw: ProjectCaseStudy | ProjectCaseStudy[] | null | undefined
): ProjectCaseStudy | null {
  if (!raw) return null;
  return Array.isArray(raw) ? raw[0] ?? null : raw;
}

export function ProjectsManager({ projects, onRefresh }: ProjectsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('web_dev');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [techStackText, setTechStackText] = useState('Next.js, TypeScript, Tailwind CSS');
  const [accentColor, setAccentColor] = useState('#2563EB');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isFeaturedHero, setIsFeaturedHero] = useState(true);
  const [isSpotlightSlider, setIsSpotlightSlider] = useState(true);
  const [isMasonryHighlight, setIsMasonryHighlight] = useState(true);

  // Case Study fields
  const [showCaseStudy, setShowCaseStudy] = useState(false);
  const [problemStatement, setProblemStatement] = useState('');
  const [solutionArchitecture, setSolutionArchitecture] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [galleryImagesText, setGalleryImagesText] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setTagline('');
    setCategory('web_dev');
    setThumbnailUrl('');
    setTechStackText('Next.js, TypeScript, Tailwind CSS');
    setAccentColor('#2563EB');
    setDisplayOrder(projects.length + 1);
    setIsFeaturedHero(true);
    setIsSpotlightSlider(true);
    setIsMasonryHighlight(true);

    setShowCaseStudy(false);
    setProblemStatement('');
    setSolutionArchitecture('');
    setLiveUrl('');
    setGithubUrl('');
    setGalleryImagesText('');
  };

  const startEdit = (p: ProjectWithOptionalStudy) => {
    setFeedback(null);
    setEditingId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setTagline(p.tagline);
    setCategory(p.category);
    setThumbnailUrl(p.thumbnail_url);
    setTechStackText(p.tech_stack.join(', '));
    setAccentColor(p.accent_color || '#2563EB');
    setDisplayOrder(p.display_order);
    setIsFeaturedHero(p.is_featured_hero);
    setIsSpotlightSlider(p.is_spotlight_slider);
    setIsMasonryHighlight(p.is_masonry_highlight);

    const study = extractStudy(p.project_case_studies);
    if (study) {
      setShowCaseStudy(true);
      setProblemStatement(study.problem_statement || '');
      setSolutionArchitecture(study.solution_architecture || '');
      setLiveUrl(study.live_url || '');
      setGithubUrl(study.github_url || '');
      setGalleryImagesText((study.gallery_images || []).join('\n'));
    } else {
      setShowCaseStudy(false);
      setProblemStatement('');
      setSolutionArchitecture('');
      setLiveUrl('');
      setGithubUrl('');
      setGalleryImagesText('');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop() || 'png';
      const filePath = `thumbnails/${Date.now()}-${slugify(file.name.replace(/\.[^/.]+$/, ''))}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('portfolio-media')
        .upload(filePath, file, { upsert: true });

      if (uploadErr) {
        setFeedback({
          type: 'err',
          text: `Upload gagal: ${uploadErr.message}. Pastikan bucket "portfolio-media" sudah dibuat.`,
        });
        setUploading(false);
        return;
      }

      const { data: pub } = supabase.storage
        .from('portfolio-media')
        .getPublicUrl(filePath);

      setThumbnailUrl(pub.publicUrl);
      setFeedback({ type: 'ok', text: 'Thumbnail berhasil diunggah!' });
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi kesalahan saat mengunggah gambar.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const supabase = createClient() as unknown as {
      from: (table: string) => {
        insert: (values: unknown) => {
          select: (cols: string) => {
            single: () => Promise<{ data: { id: string } | null; error: { message: string } | null }>;
          };
        };
        update: (values: unknown) => {
          eq: (col: string, val: string) => Promise<{ error: { message: string } | null }>;
        };
        upsert: (
          values: unknown,
          opts?: { onConflict?: string }
        ) => Promise<{ error: { message: string } | null }>;
      };
    };

    const techStack = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const cleanSlug = slug.trim() || slugify(title) || `project-${Date.now()}`;

    const baseFields: ProjectUpdatePayload = {
      title: title.trim(),
      slug: cleanSlug,
      tagline: tagline.trim(),
      category,
      thumbnail_url: thumbnailUrl.trim(),
      tech_stack: techStack,
      accent_color: accentColor,
      display_order: Number(displayOrder) || 0,
      is_featured_hero: isFeaturedHero,
      is_spotlight_slider: isSpotlightSlider,
      is_masonry_highlight: isMasonryHighlight,
      updated_at: new Date().toISOString(),
    };

    let targetProjectId = editingId;

    if (editingId) {
      const { error } = await supabase
        .from('projects')
        .update(baseFields)
        .eq('id', editingId);

      if (error) {
        setFeedback({ type: 'err', text: error.message });
        setSaving(false);
        return;
      }
    } else {
      const insertPayload: ProjectInsertPayload = {
        ...baseFields,
        title: title.trim(),
        slug: cleanSlug,
        tagline: tagline.trim(),
        thumbnail_url: thumbnailUrl.trim(),
        likes_count: 0,
      };

      const { data, error } = await supabase
        .from('projects')
        .insert(insertPayload)
        .select('id')
        .single();

      if (error || !data) {
        setFeedback({ type: 'err', text: error?.message || 'Gagal menyimpan project.' });
        setSaving(false);
        return;
      }
      targetProjectId = data.id;
    }

    // Simpan Case Study jika diisi
    if (
      targetProjectId &&
      (showCaseStudy ||
        problemStatement.trim() ||
        solutionArchitecture.trim() ||
        liveUrl.trim() ||
        githubUrl.trim())
    ) {
      const galleryImages = galleryImagesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const studyPayload: CaseStudyInsertPayload = {
        project_id: targetProjectId,
        problem_statement: problemStatement.trim() || 'Problem statement in progress.',
        solution_architecture:
          solutionArchitecture.trim() || 'Solution architecture in progress.',
        gallery_images: galleryImages,
        live_url: liveUrl.trim() || null,
        github_url: githubUrl.trim() || null,
        updated_at: new Date().toISOString(),
      };

      const { error: studyError } = await supabase
        .from('project_case_studies')
        .upsert(studyPayload, { onConflict: 'project_id' });

      if (studyError) {
        setFeedback({
          type: 'err',
          text: `Project tersimpan, tapi case study gagal: ${studyError.message}`,
        });
        setSaving(false);
        await onRefresh();
        return;
      }
    }

    setSaving(false);
    setFeedback({
      type: 'ok',
      text: editingId ? 'Project & Case Study diperbarui!' : 'Project baru ditambahkan!',
    });
    resetForm();
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient() as unknown as {
      from: (table: 'projects') => {
        delete: () => { eq: (col: string, val: string) => Promise<{ error: unknown }> };
      };
    };

    await supabase.from('projects').delete().eq('id', id);
    if (editingId === id) resetForm();
    setFeedback({ type: 'ok', text: 'Project dihapus.' });
    await onRefresh();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form Tambah / Edit Project + Case Study */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-bento border border-slate-200/90 bg-white p-6 shadow-bento lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
            <FolderPlus className="h-4 w-4 text-brand-blue" />
            <span>{editingId ? 'Edit Project' : 'Add New Project'}</span>
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-xs text-ink-secondary hover:bg-slate-50"
            >
              <X className="h-3 w-3" />
              <span>Cancel</span>
            </button>
          )}
        </div>

        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-600'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <div>
          <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
            Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => {
              const val = e.target.value;
              setTitle(val);
              if (!editingId) setSlug(slugify(val));
            }}
            placeholder="Moneca Finance App"
            className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-sm text-ink-primary outline-none focus:border-brand-blue"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
              Slug
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="moneca-finance-app"
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 font-mono text-xs text-ink-primary outline-none focus:border-brand-blue"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
              Category
            </label>
            <select
              aria-label="Project Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProjectCategory)}
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs font-medium text-ink-primary outline-none focus:border-brand-blue"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
            Tagline
          </label>
          <input
            type="text"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Personal finance tracker with weekday savings calendar"
            className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-sm text-ink-primary outline-none focus:border-brand-blue"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="font-mono text-[11px] font-semibold text-ink-secondary">
              Thumbnail URL / Upload
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-canvas-secondary px-2.5 py-0.5 font-mono text-[10px] font-semibold text-brand-blue transition hover:bg-brand-blue hover:text-white">
              <ImagePlus className="h-3 w-3" />
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="url"
            required
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs text-ink-primary outline-none focus:border-brand-blue"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
              Tech Stack (comma separated)
            </label>
            <input
              type="text"
              value={techStackText}
              onChange={(e) => setTechStackText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 text-xs text-ink-primary outline-none focus:border-brand-blue"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-secondary">
              Order
            </label>
            <input
              type="number"
              aria-label="Project Display Order"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3 py-2 font-mono text-xs text-ink-primary outline-none focus:border-brand-blue"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 font-mono text-[11px] text-ink-secondary">
            <span>Accent:</span>
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="h-7 w-10 cursor-pointer rounded border border-slate-200 bg-transparent"
            />
          </label>

          <div className="flex flex-wrap gap-3 text-xs text-ink-secondary">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isFeaturedHero}
                onChange={(e) => setIsFeaturedHero(e.target.checked)}
              />
              <span>Hero</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isSpotlightSlider}
                onChange={(e) => setIsSpotlightSlider(e.target.checked)}
              />
              <span>Spotlight</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isMasonryHighlight}
                onChange={(e) => setIsMasonryHighlight(e.target.checked)}
              />
              <span>Dock</span>
            </label>
          </div>
        </div>

        {/* Toggle Case Study Drawer */}
        <div className="border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setShowCaseStudy((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-canvas-secondary/70 px-3.5 py-2 text-xs font-semibold text-ink-primary transition hover:border-brand-blue"
          >
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-brand-blue" />
              <span>Case Study &amp; Links (/work/[slug])</span>
            </span>
            <span className="font-mono text-[10px] text-ink-muted">
              {showCaseStudy ? 'Hide' : 'Expand'}
            </span>
          </button>

          {showCaseStudy && (
            <div className="mt-3 space-y-3 rounded-xl border border-slate-200/80 bg-canvas-primary/60 p-3.5">
              <div>
                <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                  Problem Statement
                </label>
                <textarea
                  rows={2}
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  placeholder="Describe the core problem this project solves..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                  Solution Architecture
                </label>
                <textarea
                  rows={2}
                  value={solutionArchitecture}
                  onChange={(e) => setSolutionArchitecture(e.target.value)}
                  placeholder="Explain the system architecture, stack decisions, and workflow..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-brand-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                    Live Demo URL
                  </label>
                  <input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-brand-blue"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                    GitHub Repo URL
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/wijiprianto/..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-brand-blue"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-semibold text-ink-secondary">
                  Gallery Image URLs (1 URL per line)
                </label>
                <textarea
                  rows={2}
                  value={galleryImagesText}
                  onChange={(e) => setGalleryImagesText(e.target.value)}
                  placeholder={'https://...\nhttps://...'}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] outline-none focus:border-brand-blue"
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-pill bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-black disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}</span>
        </button>
      </form>

      {/* Daftar Project dengan Thumbnail Preview */}
      <div className="space-y-3 lg:col-span-7">
        {projects.map((p) => {
          const hasStudy = Boolean(extractStudy(p.project_case_studies));
          return (
            <div
              key={p.id}
              className="flex flex-col justify-between gap-3 rounded-bento border border-slate-200/90 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                {p.thumbnail_url && (
                  <img
                    src={p.thumbnail_url}
                    alt={p.title}
                    className="h-14 w-20 shrink-0 rounded-xl border border-slate-200/80 object-cover bg-canvas-secondary"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ backgroundColor: p.accent_color || '#2563EB' }}
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                    />
                    <h3 className="truncate text-sm font-bold text-ink-primary">{p.title}</h3>
                    <span className="rounded-full bg-canvas-secondary px-2.5 py-0.5 font-mono text-[10px] font-medium text-ink-secondary">
                      {p.category}
                    </span>
                    {hasStudy && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                        Case Study
                      </span>
                    )}
                    <span className="font-mono text-[10px] text-ink-muted">
                      ♥ {p.likes_count}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-ink-secondary">{p.tagline}</p>
                  <p className="mt-1 font-mono text-[10px] text-ink-muted">
                    /{p.slug} • order #{p.display_order}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  aria-label={`Edit ${p.title}`}
                  className="rounded-xl border border-slate-200 p-2 text-ink-secondary transition hover:border-brand-blue hover:text-brand-blue"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id)}
                  aria-label={`Delete ${p.title}`}
                  className="rounded-xl border border-slate-200 p-2 text-ink-secondary transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}