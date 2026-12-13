import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

function getMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw && (raw.startsWith('http://') || raw.startsWith('https://'))) {
    return new URL(raw);
  }
  return new URL('https://wijiprianto.vercel.app');
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: 'Wiji Prianto — Creative Engineer & UI/UX Designer',
    template: '%s | Wiji Prianto',
  },
  description:
    'Interactive portfolio showcasing fullstack web applications, modular Bento design systems, and 60fps digital experiences.',
  keywords: [
    'Wiji Prianto',
    'Fullstack Developer',
    'UI/UX Designer',
    'Creative Engineer',
    'Next.js Portfolio',
    'Purwokerto',
  ],
  authors: [{ name: 'Wiji Prianto' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Wiji Prianto Portfolio',
    title: 'Wiji Prianto — Creative Engineer & UI/UX Designer',
    description:
      'Hybrid fullstack developer and interface designer crafting 60fps web applications, modular design systems, and tactile interactive playgrounds.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wiji Prianto — Creative Engineer & UI/UX Designer',
    description:
      'Hybrid fullstack developer and interface designer crafting 60fps web applications and modular Bento systems.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-canvas-primary font-sans text-ink-primary antialiased selection:bg-brand-lime selection:text-ink-black">
        {children}
      </body>
    </html>
  );
}