import type { ReactNode } from 'react';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        backgroundImage: 'radial-gradient(#CBD5E1 1.25px, transparent 1.25px)',
        backgroundSize: '26px 26px',
      }}
      className="min-h-screen bg-canvas-primary text-ink-primary antialiased selection:bg-brand-lime selection:text-ink-black"
    >
      {children}
    </div>
  );
}