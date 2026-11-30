"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireEditor } from "@/lib/auth";
import { site } from "@/lib/site";
import { createSessionClient } from "@/lib/supabase/server";

export async function sendMagicLink(formData: FormData) {
  const email = z.string().email().parse(formData.get("email"));
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${site.url}/admin/auth/callback`, shouldCreateUser: false },
  });
  if (error) redirect("/admin/login?error=link");
  redirect("/admin/login?sent=1");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

function revalidatePublic(slug: string) {
  revalidatePath("/");
  revalidatePath(`/articles/${slug}`);
  revalidatePath("/category/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");
}

const ReviewInput = z.object({
  id: z.string().uuid(),
  decision: z.enum(["approve_publish", "approve", "changes_requested", "rejected"]),
  notes: z.string().max(5000).optional(),
});

/** The only path to publication: an editor's approving review. */
export async function reviewArticle(formData: FormData) {
  const input = ReviewInput.parse({
    id: formData.get("id"),
    decision: formData.get("decision"),
    notes: formData.get("notes") || undefined,
  });
  const { supabase, user } = await requireEditor();
  const approving = input.decision === "approve" || input.decision === "approve_publish";

  const { error: reviewError } = await supabase.from("article_reviews").insert({
    article_id: input.id,
    reviewer_id: user.id,
    decision: approving ? "approved" : input.decision,
    notes: input.notes ?? null,
  });
  if (reviewError) throw reviewError;

  const status =
    input.decision === "approve_publish" ? "published" : input.decision === "approve" ? "approved" : input.decision;
  const { data, error } = await supabase
    .from("articles")
    .update({
      status,
      ...(approving ? { approved_by: user.id, approved_at: new Date().toISOString() } : {}),
    })
    .eq("id", input.id)
    .select("slug")
    .single();
  if (error) throw error;

  revalidatePublic(data.slug);
  redirect(`/admin/articles/${input.id}`);
}

export async function setPublished(formData: FormData) {
  const id = z.string().uuid().parse(formData.get("id"));
  const publish = formData.get("publish") === "1";
  const { supabase } = await requireEditor();
  // The database refuses 'published' unless the article carries an editor approval.
  const { data, error } = await supabase
    .from("articles")
    .update({ status: publish ? "published" : "archived" })
    .eq("id", id)
    .select("slug")
    .single();
  if (error) throw error;
  revalidatePublic(data.slug);
  redirect(`/admin/articles/${id}`);
}

const EditInput = z.object({
  id: z.string().uuid(),
  headline: z.string().min(5).max(200),
  dek: z.string().max(300).optional(),
  body_md: z.string().min(20),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  category_id: z.string().uuid().optional(),
});

/** Editing approved or live text sends the article back to review (DB trigger). */
export async function updateArticle(formData: FormData) {
  const input = EditInput.parse({
    id: formData.get("id"),
    headline: formData.get("headline"),
    dek: formData.get("dek") || undefined,
    body_md: formData.get("body_md"),
    slug: formData.get("slug"),
    category_id: formData.get("category_id") || undefined,
  });
  const { supabase } = await requireEditor();
  const { id, ...fields } = input;
  const { error } = await supabase
    .from("articles")
    .update({ ...fields, dek: fields.dek ?? null, category_id: fields.category_id ?? null })
    .eq("id", id);
  if (error) throw error;
  revalidatePublic(input.slug);
  redirect(`/admin/articles/${id}`);
}

const ImageInput = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  alt: z.string().min(3),
  source: z.enum(["unsplash", "pexels", "pixabay", "generated", "own"]),
  source_url: z.string().url().optional(),
  credit: z.string().optional(),
  license: z.string().optional(),
  generation_prompt: z.string().optional(),
  depicts_identifiable_person: z.boolean(),
});

export async function attachImage(formData: FormData) {
  const input = ImageInput.parse({
    id: formData.get("id"),
    url: formData.get("url"),
    alt: formData.get("alt"),
    source: formData.get("source"),
    source_url: formData.get("source_url") || undefined,
    credit: formData.get("credit") || undefined,
    license: formData.get("license") || undefined,
    generation_prompt: formData.get("generation_prompt") || undefined,
    depicts_identifiable_person: formData.get("depicts_identifiable_person") === "on",
  });
  const { supabase } = await requireEditor();
  const { id, ...image } = input;
  const { data: img, error } = await supabase.from("images").insert(image).select("id").single();
  if (error) throw error;
  const { data, error: linkError } = await supabase
    .from("articles")
    .update({ image_id: img.id })
    .eq("id", id)
    .select("slug")
    .single();
  if (linkError) throw linkError;
  revalidatePublic(data.slug);
  redirect(`/admin/articles/${id}`);
}
