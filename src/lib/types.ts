export type ArticleStatus =
  | "draft"
  | "in_review"
  | "changes_requested"
  | "approved"
  | "published"
  | "rejected"
  | "archived";

export type ReviewDecision = "approved" | "changes_requested" | "rejected";

export type ImageSource = "unsplash" | "pexels" | "pixabay" | "generated" | "own";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
}

export interface ImageRecord {
  id: string;
  url: string;
  alt: string;
  source: ImageSource;
  source_url: string | null;
  credit: string | null;
  license: string | null;
  depicts_identifiable_person: boolean;
}

export interface Article {
  id: string;
  slug: string;
  headline: string;
  dek: string | null;
  body_md: string;
  category_id: string | null;
  image_id: string | null;
  image_brief: string | null;
  tags: string[];
  byline: string;
  seo_title: string | null;
  seo_description: string | null;
  status: ArticleStatus;
  generation_run_id: string | null;
  submitted_at: string | null;
  approved_at: string | null;
  published_at: string | null;
  /** Set = this story was Breaking News; it is labelled as such until this time passes. */
  breaking_until: string | null;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  image?: ImageRecord | null;
}

export interface ArticleReview {
  id: string;
  article_id: string;
  reviewer_id: string;
  decision: ReviewDecision;
  notes: string | null;
  created_at: string;
}
