import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/posts";
import { getPublishedProjects } from "@/lib/projects";
import { getSiteUrl } from "@/lib/site-url";
import { getPublishedUpdates } from "@/lib/updates";

// Lists every public page so Google can find them. Served at /sitemap.xml
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const [posts, projects, updates] = await Promise.all([getPublishedPosts(), getPublishedProjects(), getPublishedUpdates()]);
  const latest = posts[0]?.updatedAt;

  const profilePaths = ["/about", "/experience", "/skills", "/it-technology", "/business-leadership", "/companies", "/education", "/contact"];

  return [
    { url: base, lastModified: latest, changeFrequency: "weekly", priority: 1 },
    ...profilePaths.map((path) => ({
      url: `${base}${path}`,
      changeFrequency: "monthly" as const,
      priority: path === "/about" || path === "/experience" ? 0.9 : 0.8,
    })),
    { url: `${base}/blog`, lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    ...posts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${base}/cv`, changeFrequency: "monthly", priority: 0.8 },
    ...(updates.length ? [{ url: `${base}/updates`, lastModified: updates[0].createdAt, changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    { url: `${base}/projects`, lastModified: projects[0]?.updatedAt, changeFrequency: "weekly", priority: 0.8 },
    ...projects.map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
