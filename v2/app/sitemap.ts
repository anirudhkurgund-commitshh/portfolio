import type { MetadataRoute } from "next";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://anirudhkurgund.dpdns.org";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  let projectRoutes: MetadataRoute.Sitemap = [];

  try {
    const supabase = getSupabaseServerClient();
    const { data } = await supabase
      .from("projects")
      .select("slug, updated_at")
      .eq("is_draft", false);

    if (data) {
      projectRoutes = data.map((project) => ({
        url: `${SITE_URL}/projects/${project.slug}`,
        lastModified: project.updated_at ? new Date(project.updated_at) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.9,
      }));
    }
  } catch {
    // Supabase vars not set — return static routes only
  }

  return [...staticRoutes, ...projectRoutes];
}
