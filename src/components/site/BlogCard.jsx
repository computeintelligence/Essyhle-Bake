import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { formatPostDate } from "@/lib/blog";

export default function BlogCard({ post }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="group flex flex-col overflow-hidden rounded-[22px] border border-sand bg-cream/70 transition hover:border-gold/70"
    >
      {post.cover_image ? (
        <Image
          src={post.cover_image}
          alt={post.title}
          className="h-[180px] w-full"
          fittingType="fill"
        />
      ) : (
        <div className="h-[180px] w-full bg-[#F6EBDC]" />
      )}

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] uppercase tracking-[0.18em] text-terracotta">
          {post.category || "Journal"}
        </p>
        <h3 className="mt-2 font-display text-[20px] leading-snug text-chocolate transition group-hover:text-terracotta">
          {post.title}
        </h3>
        <p className="mt-2 text-[12.5px] leading-[1.75] text-chocolate/60">
          {post.excerpt}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-4 text-[10.5px] uppercase tracking-[0.14em] text-chocolate/40">
          <span>{formatPostDate(post.published_date)}</span>
          {post.reading_time ? <span>· {post.reading_time} min read</span> : null}
        </div>
      </div>
    </Link>
  );
}