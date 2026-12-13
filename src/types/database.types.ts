export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProjectCategory =
  | 'web_dev'
  | 'ui_ux'
  | 'iot_ai'
  | 'graphic_design';

export type ExperienceType = 'organization' | 'tech_stack';

export type InquiryStatus = 'unread' | 'replied' | 'archived';

export interface Project {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  category: ProjectCategory;
  thumbnail_url: string;
  demo_video_url: string | null;
  tech_stack: string[];
  accent_color: string;
  is_featured_hero: boolean;
  is_spotlight_slider: boolean;
  is_masonry_highlight: boolean;
  likes_count: number;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectCaseStudy {
  id: string;
  project_id: string;
  problem_statement: string;
  solution_architecture: string;
  gallery_images: string[];
  live_url: string | null;
  github_url: string | null;
  created_at: string;
  updated_at: string;
}

export type ProjectWithCaseStudy = Project & {
  project_case_studies: ProjectCaseStudy | ProjectCaseStudy[] | null;
};

export interface ClotheslineMetric {
  id: string;
  label: string;
  metric_value: string;
  icon_name: string;
  clip_color: string;
  display_order: number;
  created_at: string;
}

export interface CorePillar {
  id: string;
  step_number: string;
  category_tag: string;
  title: string;
  description: string;
  preview_image_url: string;
  display_order: number;
  created_at: string;
}

export interface ExperienceOrStack {
  id: string;
  name: string;
  logo_svg_url: string;
  type: ExperienceType;
  accent_bg: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface ServicePackage {
  id: string;
  title: string;
  rate_label: string;
  description: string;
  deliverables: string[];
  is_highlighted: boolean;
  display_order: number;
  created_at: string;
}

export interface Inquiry {
  id: string;
  sender_name: string;
  sender_email: string;
  service_interest: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  hero_badge: string;
  hero_title_line1: string;
  hero_title_highlight: string;
  hero_title_line2: string;
  hero_subtitle: string;
  hero_cta_primary: string;
  hero_cta_secondary: string;
  showcase_badge: string;
  showcase_heading: string;
  showcase_description: string;
  portrait_url: string;
  showcase_cta_label: string;
  showcase_social_count: string;
  showcase_left_top_sub: string;
  showcase_right_author: string;
  showcase_right_message: string;
  showcase_left_bottom_label: string;
  showcase_left_bottom_value: string;
  contact_email: string;
  location_label: string;
  github_url: string;
  linkedin_url: string;
  instagram_url: string;
  community_badges: string[];
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: Project;
        Insert: Partial<Project> & Pick<Project, 'title' | 'slug' | 'tagline' | 'thumbnail_url'>;
        Update: Partial<Project>;
        Relationships: [];
      };
      project_case_studies: {
        Row: ProjectCaseStudy;
        Insert: Partial<ProjectCaseStudy> & Pick<ProjectCaseStudy, 'project_id' | 'problem_statement' | 'solution_architecture'>;
        Update: Partial<ProjectCaseStudy>;
        Relationships: [
          {
            foreignKeyName: 'project_case_studies_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: true;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          }
        ];
      };
      clothesline_metrics: {
        Row: ClotheslineMetric;
        Insert: Partial<ClotheslineMetric> & Pick<ClotheslineMetric, 'label' | 'metric_value' | 'icon_name'>;
        Update: Partial<ClotheslineMetric>;
        Relationships: [];
      };
      core_pillars: {
        Row: CorePillar;
        Insert: Partial<CorePillar> & Pick<CorePillar, 'step_number' | 'category_tag' | 'title' | 'description' | 'preview_image_url'>;
        Update: Partial<CorePillar>;
        Relationships: [];
      };
      experiences_and_stacks: {
        Row: ExperienceOrStack;
        Insert: Partial<ExperienceOrStack> & Pick<ExperienceOrStack, 'name' | 'logo_svg_url'>;
        Update: Partial<ExperienceOrStack>;
        Relationships: [];
      };
      services_packages: {
        Row: ServicePackage;
        Insert: Partial<ServicePackage> & Pick<ServicePackage, 'title' | 'rate_label' | 'description'>;
        Update: Partial<ServicePackage>;
        Relationships: [];
      };
      inquiries: {
        Row: Inquiry;
        Insert: Partial<Inquiry> & Pick<Inquiry, 'sender_name' | 'sender_email' | 'service_interest' | 'message'>;
        Update: Partial<Inquiry>;
        Relationships: [];
      };

      site_settings: {
        Row: SiteSettings;
        Insert: Partial<SiteSettings>;
        Update: Partial<SiteSettings>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_project_likes: {
        Args: { target_project_id: string };
        Returns: number;
      };
    };
    Enums: {
      project_category: ProjectCategory;
      experience_type: ExperienceType;
      inquiry_status: InquiryStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}