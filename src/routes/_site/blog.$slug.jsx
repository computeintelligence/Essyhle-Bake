import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { ArrowLeft } from "lucide-react";
import { Image } from "@/components/ui/image";
import { formatPostDate } from "@/lib/blog";
import { getBlogPost } from "@/lib/server-fns";

const SITE_URL = "https://essyhle-bake.base44.app";

export const Route = createFileRoute("/_site/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getBlogPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => {
    const post = loaderData;
    const url = post ? `${SITE_URL}/blog/${post.slug}` : `${SITE_URL}/blog`;
    const title = post?.seo_title || `${post?.title} — Essyhle Bake`;
    const description = post?.seo_description || post?.excerpt || "";
    const schema = post
      ? {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: post.title,
              description,
              image: post.cover_image ? [post.cover_image] : undefined,
              datePublished: post.published_date,
              dateModified: post.updated_date || post.published_date,
              author: { "@type": "Organization", name: "Essyhle Bake" },
              publisher: { "@type": "Organization", name: "Essyhle Bake" },
              mainEntityOfPage: { "@type": "WebPage", "@id": url },
              articleSection: post.category,
              inLanguage: "en-ZA",
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "The journal",
                  item: `${SITE_URL}/blog`,
                },
                { "@type": "ListItem", position: 3, name: post.title, item: url },
              ],
            },
          ],
        }
      : null;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: "index, follow, max-image-preview:large" },
        { property: "og:type", content: "article" },
        { property: "og:site_name", content: "Essyhle Bake" },
        {
          property: "og:title",
          content: post?.seo_title || post?.title || "The Journal",
        },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        ...(post?.cover_image
          ? [{ property: "og:image", content: post.cover_image }]
          : []),
        ...(post?.published_date
          ? [
              {
                property: "article:published_time",
                content: post.published_date,
              },
            ]
          : []),
        ...(post?.category
          ? [{ property: "article:section", content: post.category }]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: schema
        ? [{ type: "application/ld+json", children: JSON.stringify(schema) }]
        : [],
    };
  },
  component: BlogPostPage,
});

const MD = {
  h2: ({ children }) => (
    <h2 className="mt-9 font-display text-[26px] leading-tight text-chocolate">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-7 font-display text-[21px] leading-snug text-chocolate">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mt-4 text-[14px] leading-[1.9] text-chocolate/70">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-2 pl-5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-4 list-decimal space-y-2 pl-5">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="text-[14px] leading-[1.9] text-chocolate/70 marker:text-terracotta">
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-medium text-chocolate">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  hr: () => <div className="eb-rule mt-8" />,
  a: ({ href = "", children }) => {
    const className =
      "text-terracotta underline decoration-terracotta/30 underline-offset-2 transition hover:decoration-terracotta";
    return href.startsWith("/") ? (
      <Link to={href} className={className}>
        {children}
      </Link>
    ) : (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  },
  blockquote: ({ children }) => (
    <blockquote className="mt-5 border-l-2 border-gold pl-4 font-display text-[19px] leading-relaxed text-chocolate/80">
      {children}
    </blockquote>
  ),
};

function BlogPostPage() {
  const post = Route.useLoaderData();

  return (
    <article className="px-7 pb-16 pt-28 sm:px-10 sm:pt-32">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.16em] text-chocolate/45 transition hover:text-terracotta"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> The journal
      </Link>

      <div className="mx-auto mt-5 max-w-[760px]">
        <p className="eb-eyebrow">{post.category || "Journal"}</p>
        <h1 className="mt-3 font-display text-[34px] leading-[1.05] text-chocolate sm:text-[46px]">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="mt-3 text-[13.5px] leading-[1.8] text-chocolate/60">
            {post.excerpt}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[10.5px] uppercase tracking-[0.14em] text-chocolate/40">
          <span>{post.author || "Essyhle Bake"}</span>
          <span>·</span>
          <span>{formatPostDate(post.published_date)}</span>
          {post.reading_time ? (
            <>
              <span>·</span>
              <span>{post.reading_time} min read</span>
            </>
          ) : null}
        </div>

        {post.cover_image && (
          <div className="mt-6 overflow-hidden rounded-[26px]">
            <Image
              src={post.cover_image}
              alt={post.title}
              className="h-[220px] w-full sm:h-[360px]"
              fittingType="fill"
            />
          </div>
        )}

        <ReactMarkdown components={MD}>{post.content || ""}</ReactMarkdown>

        <div className="mt-10 rounded-[24px] bg-[#2A1A0F] p-7 text-cream sm:p-9">
          <h2 className="font-display text-[26px] leading-tight">
            Baked fresh, to order.
          </h2>
          <p className="mt-2 max-w-[46ch] text-[13px] leading-[1.8] text-cream/65">
            Order scones, muffins, biscuits or loaves with a 50% deposit and
            collect or have it delivered.
          </p>
          <Link
            to="/menu"
            className="mt-5 inline-flex rounded-full bg-terracotta px-6 py-3 text-[11px] uppercase tracking-[0.16em] text-cream transition hover:bg-[#c2693f]"
          >
            Start an order
          </Link>
        </div>
      </div>
    </article>
  );
}