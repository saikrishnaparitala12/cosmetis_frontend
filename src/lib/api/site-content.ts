import getApiClient, { type ApiResponse } from "./client";

export interface SiteFaq {
  category?: string;
  question: string;
  answer: string;
}

export interface SiteBlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category?: string;
  author?: string;
  image?: string;
  date?: string;
  published_at?: string;
  readMinutes?: number;
  read_minutes?: number;
  body: string | string[];
  published?: boolean;
}

export interface SiteStore {
  id: string;
  name: string;
  area?: string;
  address?: string;
  city: string;
  state?: string;
  pincode?: string;
  hours?: string;
  landmark?: string;
  phone?: string;
  map_url?: string;
}

export interface SitePage {
  title?: string;
  intro?: string;
  paragraphs?: string[];
  links?: { label: string; href: string }[];
}

export interface SiteContent {
  organizationName?: string;
  tagline?: string;
  supportEmail?: string;
  supportPhone?: string;
  support_hours?: string;
  address?: string;
  hero?: Record<string, unknown>;
  about?: Record<string, unknown>;
  footer?: Record<string, unknown>;
  socials?: Record<string, unknown>;
  announcement_bar?: string[];
  goodness_strip?: { icon: string; label: string }[];
  why_us?: { icon: string; title: string; desc: string }[];
  promo_cards?: { bg: string; emoji: string; title: string; sub: string; to: string }[];
  faqs?: SiteFaq[];
  blog_posts?: SiteBlogPost[];
  stores?: SiteStore[];
  pages?: Record<string, SitePage>;
  trending_searches?: string[];
  serviceable_pincodes?: string[];
  free_shipping_threshold?: number;
  standard_shipping_fee?: number;
}

const siteContentApi = {
  async get(): Promise<SiteContent> {
    const { data } = await getApiClient().get<ApiResponse<SiteContent & { content?: SiteContent }>>(
      "/api/site-content",
    );
    const record = data.data ?? {};
    const { content, ...columns } = record;
    return content && typeof content === "object" ? { ...columns, ...content } : columns;
  },
};

export default siteContentApi;
