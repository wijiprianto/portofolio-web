import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Wiji Prianto — Creative Fullstack Developer & UI/UX Designer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAFAFA',
          backgroundImage:
            'radial-gradient(#CBD5E1 1.5px, transparent 1.5px)',
          backgroundSize: '28px 28px',
          padding: '64px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '999px',
              backgroundColor: '#0F172A',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              fontWeight: 800,
            }}
          >
            W.
          </div>
          <div
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              backgroundColor: '#D9F99D',
              color: '#0F172A',
              fontSize: '20px',
              fontWeight: 700,
            }}
          >
            Available for Creative Engineering & UI/UX
          </div>
        </div>

        {/* Center Title */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: '72px',
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              color: '#0F172A',
            }}
          >
            Wiji Prianto
          </div>
          <div
            style={{
              fontSize: '34px',
              fontWeight: 600,
              color: '#2563EB',
            }}
          >
            Fullstack Web Developer &amp; UI/UX Motion Engineer
          </div>
        </div>

        {/* Bottom Tags */}
        <div style={{ display: 'flex', gap: '14px' }}>
          {['Next.js 15', 'TypeScript', 'Supabase', 'Framer Motion', 'Bento UI'].map(
            (tag) => (
              <div
                key={tag}
                style={{
                  padding: '12px 24px',
                  borderRadius: '999px',
                  backgroundColor: '#FFFFFF',
                  border: '2px solid #E2E8F0',
                  color: '#334155',
                  fontSize: '20px',
                  fontWeight: 700,
                }}
              >
                {tag}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}