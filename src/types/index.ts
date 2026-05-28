export interface TechStack {
  id?: string;
  name: string;
  category: string;
  iconType: string;
  iconName: string;
  order: number;
  visible: boolean;
  createdAt?: any;
  updatedAt?: any;
}

export interface Project {
  id?: string;
  title: string;
  slug: string;
  category: string;
  status: string;
  year: string;
  role: string;
  shortDescription: string;
  longDescription: string;
  techStacks: string[];
  features: string[];
  achievements: string[];
  thumbnailUrl: string;
  galleryUrls: string[];
  demoUrl: string;
  repoUrl: string;
  featured: boolean;
  visible: boolean;
  createdAt?: any;
  updatedAt?: any;
}

export interface Award {
  id?: string;
  title: string;
  type: string;
  issuer: string;
  year: string;
  date: string;
  description: string;
  imageUrl: string;
  credentialUrl: string;
  tags: string[];
  visible: boolean;
  createdAt?: any;
  updatedAt?: any;
}

export interface Blog {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  coverImageUrl: string;
  readingTime: string;
  published: boolean;
  publishedAt: any;
  views?: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface Comment {
  id?: string;
  name: string;
  message: string;
  avatarUrl: string | null;
  status: 'pending' | 'approved' | 'hidden';
  pinned: boolean;
  createdAt?: any;
  approvedAt?: any;
  pinnedAt?: any;
  updatedAt?: any;
}

export interface SiteSettings {
  ownerName: string;
  headline: string;
  subheadline: string;
  description: string;
  focusWords?: string[];
  aboutDescription?: string;
  aboutTags?: string[];
  yearsExperience?: string | number;
  profileImageUrl: string;
  email: string;
  socialLinks: {
    github: string;
    linkedin: string;
    discord: string;
    twitter: string;
    instagram: string;
    tiktok: string;
    whatsapp: string;
  };
  footerText: string;
  themeConfig: {
    mode: string;
    accent: string;
  };
  updatedAt?: any;
}
