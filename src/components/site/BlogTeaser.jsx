import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import BlogCard from "@/components/site/BlogCard";

export default function BlogTeaser({ posts }) {
  if (!posts?.length) return null;

  return (
    <section className="px-7 pb-14 sm:px-10 sm:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eb-eyebrow">The journal</p>
          <h2 className="mt-3 max-w-[24ch] font-display text-[32px] leading-[1.05] text-chocolate sm:text-[38px]">
            Notes, recipes and mornings in the kitchen.
          </h2>
        </div>
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-terracotta transition hover:text-chocolate"
        >
          Read the journal <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, 3).map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}