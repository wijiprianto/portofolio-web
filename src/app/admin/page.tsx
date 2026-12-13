'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Cpu,
  FolderKanban,
  Gauge,
  Inbox,
  Layers,
  LogOut,
  SlidersHorizontal,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { AdminLoginGate } from '@/components/admin/AdminLoginGate';
import {
  ProjectsManager,
  type ProjectWithOptionalStudy,
} from '@/components/admin/ProjectsManager';
import { MetricsManager } from '@/components/admin/MetricsManager';
import { InquiriesManager } from '@/components/admin/InquiriesManager';
import { ContentManager } from '@/components/admin/ContentManager';
import { StacksManager } from '@/components/admin/StacksManager';
import { SiteSettingsManager } from '@/components/admin/SiteSettingsManager';
import type {
  ClotheslineMetric,
  CorePillar,
  ExperienceOrStack,
  Inquiry,
  ServicePackage,
  SiteSettings,
} from '@/types/database.types';

type ActiveTab =
  | 'projects'
  | 'stacks'
  | 'metrics'
  | 'content'
  | 'settings'
  | 'inquiries';

export default function AdminDashboardPage() {
  const [sessionChecked, setSessionChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('projects');
  const [loadingData, setLoadingData] = useState(false);

  const [projects, setProjects] = useState<ProjectWithOptionalStudy[]>([]);
  const [stacks, setStacks] = useState<ExperienceOrStack[]>([]);
  const [metrics, setMetrics] = useState<ClotheslineMetric[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [pillars, setPillars] = useState<CorePillar[]>([]);
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    const supabase = createClient();

    const [projRes, stkRes, metRes, inqRes, pilRes, pkgRes, setRes] =
      await Promise.all([
        supabase
          .from('projects')
          .select('*, project_case_studies(*)')
          .order('display_order', { ascending: true }),
        supabase
          .from('experiences_and_stacks')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('clothesline_metrics')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('inquiries')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('core_pillars')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('services_packages')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('site_settings')
          .select('*')
          .eq('id', 'default')
          .maybeSingle(),
      ]);

    if (projRes.data) setProjects(projRes.data as ProjectWithOptionalStudy[]);
    if (stkRes.data) setStacks(stkRes.data);
    if (metRes.data) setMetrics(metRes.data);
    if (inqRes.data) setInquiries(inqRes.data);
    if (pilRes.data) setPillars(pilRes.data);
    if (pkgRes.data) setPackages(pkgRes.data);
    if (setRes.data) setSiteSettings(setRes.data as SiteSettings);
    setLoadingData(false);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      const authed = Boolean(data.session);
      setIsAuthenticated(authed);
      setSessionChecked(true);
      if (authed) {
        void loadAllData();
      }
    });
  }, [loadAllData]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsAuthenticated(false);
  };

  if (!sessionChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center font-mono text-xs text-ink-muted">
        Checking admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLoginGate
        onAuthenticated={() => {
          setIsAuthenticated(true);
          void loadAllData();
        }}
      />
    );
  }

  const unreadCount = inquiries.filter((i) => i.status === 'unread').length;

  const NAV_TABS: Array<{
    key: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'projects', label: 'Projects & Case Studies', icon: FolderKanban },
    { key: 'stacks', label: 'Stacks & Communities', icon: Cpu },
    { key: 'metrics', label: 'Clothesline Metrics', icon: Gauge },
    { key: 'content', label: 'Pillars & Services', icon: Layers },
    { key: 'settings', label: 'Site & Hero Settings', icon: SlidersHorizontal },
    { key: 'inquiries', label: `Inquiries (${unreadCount})`, icon: Inbox },
  ];

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-black font-mono text-xs font-bold text-white shadow-sm">
              W.
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-ink-primary">
                  WijiOS Portfolio CMS
                </h1>
                <span className="rounded-pill bg-brand-lime px-2.5 py-0.5 font-mono text-[10px] font-bold text-ink-black">
                  Admin Workspace
                </span>
              </div>
              <p className="font-mono text-[11px] text-ink-muted">
                Full control over projects, stacks, metrics, hero copy &amp; inquiries
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {loadingData && (
              <span className="hidden font-mono text-[11px] text-brand-blue sm:inline">
                Syncing...
              </span>
            )}
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-pill border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-ink-primary transition hover:border-ink-black"
            >
              <span>Live Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-pill border border-slate-200 bg-canvas-secondary px-4 py-2 text-xs font-semibold text-ink-secondary transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Bento Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-bento border border-slate-200/90 bg-white p-5 shadow-bento">
            <p className="font-mono text-xs text-ink-muted">Total Projects</p>
            <p className="mt-1.5 text-3xl font-extrabold text-ink-primary">
              {projects.length}
            </p>
          </div>
          <div className="rounded-bento border border-slate-200/90 bg-white p-5 shadow-bento">
            <p className="font-mono text-xs text-ink-muted">Active Stacks</p>
            <p className="mt-1.5 text-3xl font-extrabold text-ink-primary">
              {stacks.filter((s) => s.is_active).length}
            </p>
          </div>
          <div className="rounded-bento border border-slate-200/90 bg-white p-5 shadow-bento">
            <p className="font-mono text-xs text-ink-muted">Clothesline Metrics</p>
            <p className="mt-1.5 text-3xl font-extrabold text-ink-primary">
              {metrics.length}
            </p>
          </div>
          <div className="rounded-bento border border-slate-200/90 bg-white p-5 shadow-bento">
            <p className="font-mono text-xs text-ink-muted">Unread Inquiries</p>
            <p className="mt-1.5 text-3xl font-extrabold text-brand-blue">
              {unreadCount}
            </p>
          </div>
        </div>

        {/* Navigation Pill Bar */}
        <div className="mt-8 flex flex-wrap gap-2 rounded-bento-lg border border-slate-200/80 bg-white/85 p-2 shadow-sm backdrop-blur-md">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 rounded-pill px-4 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-ink-black text-white shadow-sm'
                    : 'text-ink-secondary hover:bg-canvas-secondary hover:text-ink-primary'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          {activeTab === 'projects' && (
            <ProjectsManager projects={projects} onRefresh={loadAllData} />
          )}
          {activeTab === 'stacks' && (
            <StacksManager items={stacks} onRefresh={loadAllData} />
          )}
          {activeTab === 'metrics' && (
            <MetricsManager metrics={metrics} onRefresh={loadAllData} />
          )}
          {activeTab === 'content' && (
            <ContentManager
              pillars={pillars}
              packages={packages}
              onRefresh={loadAllData}
            />
          )}
          {activeTab === 'settings' && (
            <SiteSettingsManager
              settings={siteSettings}
              onRefresh={loadAllData}
            />
          )}
          {activeTab === 'inquiries' && (
            <InquiriesManager inquiries={inquiries} onRefresh={loadAllData} />
          )}
        </div>
      </main>
    </div>
  );
}