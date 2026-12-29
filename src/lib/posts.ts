import { getCollection } from "astro:content";

export async function getPosts() {
  const posts = await getCollection("posts", (p) => import.meta.env.DEV || !p.data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

export function readingTime(text: string) {
  const cleaned = text
    .replace(/^---[\s\S]*?---\s*/m, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*import\s+.*$/gm, " ")
    .replace(/^\s*export\s+.*$/gm, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .trim();
  const words = cleaned ? cleaned.split(/\s+/).length : 0;
  return Math.max(1, Math.round(words / 220));
}
