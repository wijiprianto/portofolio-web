import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'MISSING_URL';
  const hasAnonKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.from('projects').select('id, title');

    return NextResponse.json({
      supabaseUrl: url,
      hasAnonKey,
      projectsCount: data?.length ?? 0,
      error: error ? { message: error.message, code: error.code, details: error.details } : null,
      sampleData: data?.slice(0, 2) ?? [],
    });
  } catch (err) {
    return NextResponse.json({
      supabaseUrl: url,
      hasAnonKey,
      crash: String(err),
    });
  }
}