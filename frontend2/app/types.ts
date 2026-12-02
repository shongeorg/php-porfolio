export type PageMeta = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
};

export type Project = {
  id: number;
  title: string;
  slug: string;
  description: string;
  url: string | null;
  repo_url: string | null;
  image: string | null;
  tags: string[];
  featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type AdminProject = {
  id: number;
  title: string;
  slug: string;
  description: string;
  url: string;
  repo_url: string;
  image: string;
  tags: string;
  featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ProjectFormValues = {
  title: string;
  slug: string;
  description: string;
  url: string;
  repo_url: string;
  image: string;
  tags: string;
  featured: boolean;
  is_active: boolean;
  sort_order: number;
};

export type Activity = {
  id: number;
  actor: string;
  action: string;
  entity: string;
  entity_id: number | null;
  details: string;
  created_at: string;
};

export type SessionData = {
  admin: { id: number; username: string } | null;
  csrfToken: string;
  theme: string;
};

export type Stats = {
  total: number;
  active: number;
  featured: number;
};

export type SiteData = {
  settings: Record<string, string>;
  session: SessionData;
};

export type GithubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
};

export type GithubRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  updated_at: string;
};

export type GithubPayload = {
  user: GithubUser;
  repos: GithubRepo[];
  languages: Array<{ language: string; count: number }>;
  top: Array<{ name: string; html_url: string; stars: number }>;
};
