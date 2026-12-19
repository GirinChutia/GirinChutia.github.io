import rss from "@astrojs/rss";
import { getPosts } from "../lib/posts";
import { site } from "../data/site";

export async function GET(context) {
  const posts = await getPosts();
  return rss({
    title: `${site.name} — Writing`,
    description: "Notes and write-ups on computer vision and deep learning.",
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `/writing/${p.id}/`,
    })),
  });
}
