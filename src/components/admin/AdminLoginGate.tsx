'use client';

import { useState } from 'react';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function AdminLoginGate({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    onAuthenticated();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas-secondary/60 px-4">
      <div className="w-full max-w-md rounded-bento-lg border border-slate-200/90 bg-white p-8 shadow-bento">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink-black text-white shadow-sm">
            <ShieldCheck className="h-5 w-5 text-brand-emerald" />
          </span>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-blue">
              Portfolio CMS Portal
            </p>
            <h1 className="text-xl font-extrabold text-ink-primary">Admin Sign In</h1>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-xs font-semibold text-ink-secondary">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="wijiprianto211@gmail.com"
              className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3.5 py-2.5 text-sm text-ink-primary outline-none transition focus:border-brand-blue"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs font-semibold text-ink-secondary">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-canvas-primary px-3.5 py-2.5 pr-10 text-sm text-ink-primary outline-none transition focus:border-brand-blue"
              />
              <Lock className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-ink-muted" />
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-600">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-pill bg-ink-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-blue disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? 'Signing in...' : 'Enter Dashboard'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}