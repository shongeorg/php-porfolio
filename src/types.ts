export type AdminRow = {
  id: number;
  username: string;
  password_hash: string;
  created_at: string;
};

export type ProjectRow = {
  id: number;
  title: string;
  slug: string;
  description: string;
  url: string;
  repo_url: string;
  image: string;
  tags: string;
  featured: number;
  is_active: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ActivityRow = {
  id: number;
  actor: string;
  action: string;
  entity: string;
  entity_id: number | null;
  details: string;
  created_at: string;
};

export type SettingRow = {
  key: string;
  value: string;
};

export type PageResult<T> = {
  items: T[];
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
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
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
};

export type GithubRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  updated_at: string;
  fork: boolean;
};

export type GithubBundle = {
  user: GithubUser | null;
  repos: GithubRepo[];
  fetchedAt: number;
  stale: boolean;
};
