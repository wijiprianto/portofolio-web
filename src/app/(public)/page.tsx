import dynamic from 'next/dynamic';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { HeroFanning } from '@/components/sections/HeroFanning';
import { SpotlightHeroShowcase } from '@/components/sections/SpotlightHeroShowcase';
import { ClotheslineMetrics } from '@/components/sections/ClotheslineMetrics';
import { StaggeredPillars } from '@/components/sections/StaggeredPillars';
import { SpotlightSlider } from '@/components/sections/SpotlightSlider';
import { InteractiveDeck } from '@/components/sections/InteractiveDeck';
import { SkillMosaic } from '@/components/sections/SkillMosaic';
import { BentoStorytelling } from '@/components/sections/BentoStorytelling';
import { DockMasonryWall } from '@/components/sections/DockMasonryWall';
import { ServicesPackages } from '@/components/sections/ServicesPackages';
import type {
  ClotheslineMetric,
  CorePillar,
  ExperienceOrStack,
  Project,
  ServicePackage,
  SiteSettings,
} from '@/types/database.types';

const PhysicsMarquee = dynamic(
  () =>
    import('@/components/sections/PhysicsMarquee').then(
      (mod) => mod.PhysicsMarquee
    ),
  {
    loading: () => (
      <div className="h-[420px] w-full animate-pulse border-t border-slate-200/80 bg-transparent" />
    ),
  }
);

export const dynamicParams = true;
export const revalidate = 0;

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();

  const [
    projectsRes,
    metricsRes,
    pillarsRes,
    stacksRes,
    packagesRes,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('clothesline_metrics')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('core_pillars')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('experiences_and_stacks')
      .select('*')
      .eq('is_active', true)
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

  const databaseErrors = [
    projectsRes.error,
    metricsRes.error,
    pillarsRes.error,
    stacksRes.error,
    packagesRes.error,
  ].filter(Boolean);

  const allProjects = (projectsRes.data ?? []) as Project[];
  const metrics = (metricsRes.data ?? []) as ClotheslineMetric[];
  const pillars = (pillarsRes.data ?? []) as CorePillar[];
  const stacks = (stacksRes.data ?? []) as ExperienceOrStack[];
  const packages = (packagesRes.data ?? []) as ServicePackage[];
  const settings = (settingsRes.data as SiteSettings | null) ?? null;

  const heroProjects = allProjects.filter((p) => p.is_featured_hero);
  const spotlightProjects = allProjects.filter((p) => p.is_spotlight_slider);

  return (
    <>
      {databaseErrors.length > 0 && (
        <div
          role="alert"
          className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-900"
        >
          Konten database belum tersedia. Jalankan <code>supabase/schema.sql</code> pada
          project Supabase yang dikonfigurasi di <code>.env.local</code>.
        </div>
      )}
      <HeroFanning
        projects={heroProjects.length > 0 ? heroProjects : allProjects}
        settings={settings}
      />
      <SpotlightHeroShowcase
        settings={settings}
        leftTopCardTitle={`${allProjects.length}+ live projects`}
      />
      <ClotheslineMetrics metrics={metrics} />
      <StaggeredPillars pillars={pillars} />
      <SpotlightSlider
        projects={spotlightProjects.length > 0 ? spotlightProjects : allProjects}
      />
      <InteractiveDeck projects={allProjects} />
      <SkillMosaic items={stacks} />
      <BentoStorytelling projects={allProjects} />
      <DockMasonryWall projects={allProjects} />
      <ServicesPackages packages={packages} />
      <PhysicsMarquee items={stacks} />
    </>
  );
}