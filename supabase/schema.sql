-- ============================================================================
-- 1. EXTENSIONS & CUSTOM ENUMS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE project_category AS ENUM (
  'web_dev',
  'ui_ux',
  'iot_ai',
  'graphic_design'
);

CREATE TYPE experience_type AS ENUM (
  'organization',
  'tech_stack'
);

CREATE TYPE inquiry_status AS ENUM (
  'unread',
  'replied',
  'archived'
);

-- ============================================================================
-- 2. TABLES DEFINITION
-- ============================================================================

-- 2.1 Projects Table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(150) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  tagline TEXT NOT NULL,
  category project_category NOT NULL DEFAULT 'web_dev',
  thumbnail_url TEXT NOT NULL,
  demo_video_url TEXT,
  tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  accent_color VARCHAR(20) NOT NULL DEFAULT '#2563EB',
  is_featured_hero BOOLEAN NOT NULL DEFAULT false,
  is_spotlight_slider BOOLEAN NOT NULL DEFAULT false,
  is_masonry_highlight BOOLEAN NOT NULL DEFAULT false,
  likes_count INTEGER NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_category ON public.projects(category);
CREATE INDEX idx_projects_display_order ON public.projects(display_order ASC);
CREATE INDEX idx_projects_slug ON public.projects(slug);

-- 2.2 Project Case Studies (1-to-1 Detail Page)
CREATE TABLE public.project_case_studies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL UNIQUE REFERENCES public.projects(id) ON DELETE CASCADE,
  problem_statement TEXT NOT NULL,
  solution_architecture TEXT NOT NULL,
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  live_url TEXT,
  github_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.3 Clothesline Metrics
CREATE TABLE public.clothesline_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label VARCHAR(100) NOT NULL,
  metric_value VARCHAR(30) NOT NULL,
  icon_name VARCHAR(50) NOT NULL,
  clip_color VARCHAR(20) NOT NULL DEFAULT '#2563EB',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_metrics_order ON public.clothesline_metrics(display_order ASC);

-- 2.4 Core Pillars (Staggered Numbered Cards 01/ - 04/)
CREATE TABLE public.core_pillars (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  step_number VARCHAR(10) NOT NULL,
  category_tag VARCHAR(80) NOT NULL,
  title VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  preview_image_url TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pillars_order ON public.core_pillars(display_order ASC);

-- 2.5 Experiences & Tech Stacks (Skill Mosaic & Physics Marquee)
CREATE TABLE public.experiences_and_stacks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  logo_svg_url TEXT NOT NULL,
  type experience_type NOT NULL DEFAULT 'tech_stack',
  accent_bg VARCHAR(20) DEFAULT '#FFFFFF',
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.6 Services & Collaboration Packages
CREATE TABLE public.services_packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(120) NOT NULL,
  rate_label VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_highlighted BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.7 Inquiries (Contact & Collaboration Messages)
CREATE TABLE public.inquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_name VARCHAR(120) NOT NULL,
  sender_email VARCHAR(160) NOT NULL,
  service_interest VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  status inquiry_status NOT NULL DEFAULT 'unread',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_inquiries_status ON public.inquiries(status, created_at DESC);

-- ============================================================================
-- 3. FUNCTIONS & TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_case_studies_updated_at
  BEFORE UPDATE ON public.project_case_studies
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Atomic Like Increment RPC (Aman dari race condition & tanpa public UPDATE RLS)
CREATE OR REPLACE FUNCTION public.increment_project_likes(target_project_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_likes INTEGER;
BEGIN
  UPDATE public.projects
  SET likes_count = likes_count + 1
  WHERE id = target_project_id
  RETURNING likes_count INTO new_likes;

  RETURN COALESCE(new_likes, 0);
END;
$$;

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_case_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clothesline_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences_and_stacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Public Read Access Policies
CREATE POLICY "Public can read projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public can read case studies" ON public.project_case_studies FOR SELECT USING (true);
CREATE POLICY "Public can read clothesline metrics" ON public.clothesline_metrics FOR SELECT USING (true);
CREATE POLICY "Public can read core pillars" ON public.core_pillars FOR SELECT USING (true);
CREATE POLICY "Public can read active experiences and stacks" ON public.experiences_and_stacks FOR SELECT USING (is_active = true);
CREATE POLICY "Public can read services packages" ON public.services_packages FOR SELECT USING (true);

-- Public Insert Policy for Contact Form
CREATE POLICY "Public can submit inquiries"
  ON public.inquiries FOR INSERT
  WITH CHECK (
    char_length(trim(sender_name)) > 0 AND
    char_length(trim(sender_email)) > 3 AND
    char_length(trim(message)) > 5
  );

-- Authenticated Admin Full Access Policies
CREATE POLICY "Admins have full access to projects" ON public.projects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to case studies" ON public.project_case_studies FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to metrics" ON public.clothesline_metrics FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to core pillars" ON public.core_pillars FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to experiences and stacks" ON public.experiences_and_stacks FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins have full access to services" ON public.services_packages FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can view and manage inquiries" ON public.inquiries FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================================
-- 5. SUPABASE STORAGE BUCKET & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-media', 'portfolio-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for portfolio media"
  ON storage.objects FOR SELECT USING (bucket_id = 'portfolio-media');

CREATE POLICY "Authenticated users can upload portfolio media"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'portfolio-media');

CREATE POLICY "Authenticated users can update/delete portfolio media"
  ON storage.objects FOR ALL TO authenticated USING (bucket_id = 'portfolio-media');

-- ============================================================================
-- 6. REALISTIC SEED DATA
-- ============================================================================

WITH inserted_projects AS (
  INSERT INTO public.projects (
    title, slug, tagline, category, thumbnail_url, demo_video_url,
    tech_stack, accent_color, is_featured_hero, is_spotlight_slider,
    is_masonry_highlight, likes_count, display_order
  ) VALUES
  (
    'WijiOS Personal Workspace',
    'wijios-personal-workspace',
    'Bento-styled digital OS & portfolio featuring dual visitor/admin modes and interactive analytics.',
    'web_dev',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    'https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-code-monitor-close-up-1728-large.mp4',
    '["Next.js 15", "TypeScript", "Tailwind CSS", "Framer Motion", "Supabase"]'::jsonb,
    '#2563EB',
    true, true, true, 184, 1
  ),
  (
    'Moneca Habit & Finance App',
    'moneca-habit-finance',
    'Gamified personal finance tracker with automated weekday savings streaks and lime-accented Bento UI.',
    'ui_ux',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    'https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-man-playing-on-a-computer-43527-large.mp4',
    '["Figma", "React 19", "Firebase", "Capacitor", "Tailwind CSS"]'::jsonb,
    '#10B981',
    true, true, false, 142, 2
  ),
  (
    'Smart Lanyard IoT Library',
    'smart-lanyard-iot',
    'ESP32-powered RFID & OLED timer lanyard regulating campus library visit durations in real time.',
    'iot_ai',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    NULL,
    '["ESP32", "C++", "MQTT", "Next.js", "PostgreSQL"]'::jsonb,
    '#F97316',
    true, true, false, 119, 3
  ),
  (
    'GDGoC Tel-U Event Identity',
    'gdgoc-telu-brand-system',
    'Modular visual identity, halftone motion posters, and interactive web showcase for campus developers.',
    'graphic_design',
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80',
    NULL,
    '["Figma", "Illustrator", "SVG Motion", "Design Tokens"]'::jsonb,
    '#EF4444',
    true, true, false, 96, 4
  ),
  (
    'Gemini Vertex Study Companion',
    'gemini-vertex-study-companion',
    'Multi-agent AI learning assistant built on Cloud Run & Vertex AI for structured syllabus synthesis.',
    'iot_ai',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
    'https://assets.mixkit.co/videos/preview/mixkit-abstract-technology-network-lines-27667-large.mp4',
    '["Python", "Gemini API", "Vertex AI", "Cloud Run", "Streamlit"]'::jsonb,
    '#8B5CF6',
    true, false, false, 163, 5
  ),
  (
    'IF-02 Class Portal & Hub',
    'if02-class-portal',
    'Collaborative academic schedule, resource repository, and announcement board for Informatics students.',
    'web_dev',
    'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
    NULL,
    '["Next.js", "Go", "Tailwind CSS", "Supabase"]'::jsonb,
    '#0EA5E9',
    false, false, false, 88, 6
  )
  RETURNING id, slug
)
INSERT INTO public.project_case_studies (
  project_id, problem_statement, solution_architecture, gallery_images, live_url, github_url
)
SELECT
  id,
  CASE slug
    WHEN 'wijios-personal-workspace' THEN 'Traditional developer portfolios often feel static and fail to demonstrate real-time engineering craftsmanship alongside visual design sensibility.'
    WHEN 'moneca-habit-finance' THEN 'University students struggle to maintain consistent daily micro-savings due to overly complex, spreadsheet-heavy finance apps.'
    WHEN 'smart-lanyard-iot' THEN 'Peak-hour overcrowding in campus reading rooms caused seating bottlenecks due to the absence of automated visit duration tracking.'
    WHEN 'gdgoc-telu-brand-system' THEN 'Needed a cohesive, high-energy visual language capable of scaling across physical stage banners, Instagram carousels, and web event portals.'
    WHEN 'gemini-vertex-study-companion' THEN 'Students reviewing dense discrete math and algorithm lecture notes needed contextual, citation-backed Q&A rather than generic LLM summaries.'
    ELSE 'Scattered assignment deadlines and lecture materials across multiple chat groups led to missed updates among 40+ classmates.'
  END,
  CASE slug
    WHEN 'wijios-personal-workspace' THEN 'Engineered a hybrid SSR/Client architecture using Next.js 15 App Router, Supabase PostgreSQL with Row Level Security, Framer Motion spring physics, and a custom Matter.js 2D canvas.'
    WHEN 'moneca-habit-finance' THEN 'Designed a bright Bento UI system in Figma with tactile weekday check-in states, compiled into a cross-platform Android APK using Capacitor and Firebase Realtime sync.'
    WHEN 'smart-lanyard-iot' THEN 'Built a low-power ESP32 firmware communicating via MQTT to a Supabase backend, paired with a live dashboard displaying seat turnover metrics.'
    WHEN 'gdgoc-telu-brand-system' THEN 'Created a parametric halftone grid system, standardized viewfinder crop-mark components, and reusable Figma token libraries for rapid campaign delivery.'
    WHEN 'gemini-vertex-study-companion' THEN 'Deployed a containerized Python & Agent Development Kit pipeline on Google Cloud Run with grounded document retrieval via Vertex AI.'
    ELSE 'Developed a lightweight REST API in Go connected to a responsive Next.js frontend with role-based class representative controls.'
  END,
  '["https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80", "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80"]'::jsonb,
  'https://wijios.vercel.app',
  'https://github.com/wijiprianto'
FROM inserted_projects;

-- Seed Clothesline Metrics (5 hanging cards)
INSERT INTO public.clothesline_metrics (label, metric_value, icon_name, clip_color, display_order) VALUES
  ('Projects Shipped', '28+', 'FolderGit2', '#2563EB', 1),
  ('Tech Stacks', '16', 'Layers', '#EF4444', 2),
  ('Cloud & AI Labs', '45+', 'Cpu', '#F59E0B', 3),
  ('GitHub Commits', '1,240+', 'GitCommitHorizontal', '#10B981', 4),
  ('UI Explorations', '90+', 'Figma', '#8B5CF6', 5);

-- Seed Core Pillars (01/ - 04/ Staggered Cards)
INSERT INTO public.core_pillars (step_number, category_tag, title, description, preview_image_url, display_order) VALUES
  ('01/', 'Product Discovery', 'Find Your Solution', 'Translating ambiguous ideas and user pain points into clear technical specifications, user flows, and measurable product goals.', 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1000&q=80', 1),
  ('02/', 'Interface Craft', 'Design with Purpose', 'Crafting bright, modular Bento layouts, tactile micro-interactions, and accessible design systems in Figma before writing a single line of CSS.', 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1000&q=80', 2),
  ('03/', 'Fullstack Engineering', 'Build Scalable Systems', 'Architecting type-safe web and cloud applications with Next.js, Go, Supabase, and Google Cloud Platform engineered for 60fps responsiveness.', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80', 3),
  ('04/', 'Creative Experimentation', 'Create Something New', 'Blending 2D physics simulations, generative AI agents, and hardware IoT prototypes to turn ordinary screens into memorable playgrounds.', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80', 4);

-- Seed Experiences & Tech Stacks (16 items for Radial Skill Mosaic & Matter.js Physics Marquee)
INSERT INTO public.experiences_and_stacks (name, logo_svg_url, type, accent_bg, display_order) VALUES
  ('Next.js', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg', 'tech_stack', '#FFFFFF', 1),
  ('React', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', 'tech_stack', '#EFF6FF', 2),
  ('TypeScript', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg', 'tech_stack', '#DBEAFE', 3),
  ('Tailwind CSS', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg', 'tech_stack', '#ECFEFF', 4),
  ('Supabase', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg', 'tech_stack', '#ECFDF5', 5),
  ('Figma', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg', 'tech_stack', '#FEF2F2', 6),
  ('Go', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original-wordmark.svg', 'tech_stack', '#F0F9FF', 7),
  ('Google Cloud', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/googlecloud/googlecloud-original.svg', 'tech_stack', '#FEFCE8', 8),
  ('Python', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', 'tech_stack', '#FEF9C3', 9),
  ('PostgreSQL', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg', 'tech_stack', '#EFF6FF', 10),
  ('Firebase', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg', 'tech_stack', '#FFF7ED', 11),
  ('Docker', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg', 'tech_stack', '#F0F9FF', 12),
  ('Git', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', 'tech_stack', '#FEF2F2', 13),
  ('R Studio', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/r/r-original.svg', 'tech_stack', '#EEF2FF', 14),
  ('GDGoC Tel-U', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg', 'organization', '#FFFFFF', 15),
  ('HIMA IF', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg', 'organization', '#F8FAFC', 16);

-- Seed Services & Collaboration Packages
INSERT INTO public.services_packages (title, rate_label, description, deliverables, is_highlighted, display_order) VALUES
  ('UI/UX & Design Systems', 'Starting at $350', 'End-to-end interface design, interactive prototypes, and scalable Bento component libraries crafted in Figma.', '["User Flow & Wireframing", "High-Fidelity Figma UI", "Interactive Motion Prototype", "Design Token Documentation"]'::jsonb, false, 1),
  ('Fullstack Interactive Web', 'Most Popular • Custom Scope', 'High-performance Next.js & Supabase web applications enriched with custom GSAP/Framer Motion choreography and CMS.', '["Next.js 15 App Router & SSR", "Custom Motion & Physics UI", "Supabase DB + Admin CMS", "SEO & 90+ Lighthouse Optimization"]'::jsonb, true, 2),
  ('AI & Cloud Prototyping', 'Sprint Based', 'Rapid MVP engineering integrating Gemini API, Vertex AI workflows, or IoT dashboards deployed on Google Cloud.', '["Gemini / LLM Integration", "Cloud Run & API Architecture", "Interactive Data Visualization", "Technical Handoff & Docs"]'::jsonb, false, 3);