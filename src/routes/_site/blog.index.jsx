import { createFileRoute } from "@tanstack/react-router";
import BlogCard from "@/components/site/BlogCard";
import { getBlogPosts } from "@/lib/server-fns";

const SITE_URL = "https://essyhle-bake.base44.app";

export const Route = createFileRoute("/_site/blog/")({
  loader: async () => await getBlogPosts(),
  head: ({ loaderData }) => {
    const url = `${SITE_URL}/blog`;
    const description =
      "Recipes, baking guides and stories from the Essyhle Bake kitchen — how we bake scones, muffins, biscuits and loaves fresh to order.";
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Blog",
          name: "The Journal — Essyhle Bake",
          description,
          url,
          publisher: { "@type": "Organization", name: "Essyhle Bake" },
          inLanguage: "en-ZA",
          blogPost: (loaderData || []).map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: `${SITE_URL}/blog/${post.slug}`,
            datePublished: post.published_date,
            description: post.excerpt,
            image: post.cover_image || undefined,
          })),
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "The journal", item: url },
          ],
        },
      ],
    };

    return {
      meta: [
        {
          title: "The Journal — baking guides, recipes & stories | Essyhle Bake",
        },
        { name: "description", content: description },
        { name: "robots", content: "index, follow, max-image-preview:large" },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Essyhle Bake" },
        { property: "og:title", content: "The Journal — Essyhle Bake" },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(schema) },
      ],
    };
  },
  component: BlogPage,
});

function BlogPage() {
  const posts = Route.useLoaderData();

  return (
    <div className="px-7 pb-16 pt-28 sm:px-10 sm:pt-32">
      <p className="eb-eyebrow">The journal</p>
      <h1 className="mt-3 max-w-[22ch] font-display text-[40px] leading-[1.02] text-chocolate sm:text-[52px]">
        Baking notes from our kitchen.
      </h1>
      <p className="mt-4 max-w-[52ch] text-[13.5px] leading-[1.8] text-chocolate/60">
        Recipes we actually bake, the small decisions behind a good crumb, and
        the practical bits of ordering for a crowd.
      </p>

      {posts.length === 0 ? (
        <p className="mt-10 rounded-[20px] border border-dashed border-sand px-5 py-12 text-center text-[12.5px] text-chocolate/45">
          The first posts are on their way — check back soon.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}