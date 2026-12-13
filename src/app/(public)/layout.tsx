import type { ReactNode } from 'react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CursorNeonCanvas } from '@/components/layout/CursorNeonCanvas';
import { ContextualCursor } from '@/components/layout/ContextualCursor';
import type { SiteSettings } from '@/types/database.types';

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  const settings = (data as SiteSettings | null) ?? null;

  return (
    <LenisProvider>
      <CursorNeonCanvas>
        <ContextualCursor />
        <div className="relative z-10 flex min-h-screen flex-col bg-transparent text-ink-primary selection:bg-brand-lime selection:text-ink-black">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} />
        </div>
      </CursorNeonCanvas>
    </LenisProvider>
  );
}