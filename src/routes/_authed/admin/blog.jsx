import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { backend } from "@/api/backend";
import BlogPostForm from "@/components/admin/BlogPostForm";
import BlogPostPreview from "@/components/admin/BlogPostPreview";
import { Image } from "@/components/ui/image";
import { formatPostDate } from "@/lib/blog";
import { toList } from "@/lib/admin-utils";

export const Route = createFileRoute("/_authed/admin/blog")({
  component: BlogAdminPage,
});

function BlogAdminPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewFor, setPreviewFor] = useState(null);

  const load = async () => {
    const result = await backend.entities.BlogPost.list({
      sort: "-published_date",
      limit: 100,
    });
    setPosts(toList(result));
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  const create = async (data) => {
    setSubmitting(true);
    try {
      await backend.entities.BlogPost.create(data);
      setCreating(false);
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const update = async (data) => {
    setSubmitting(true);
    try {
      await backend.entities.BlogPost.update(editing.id, data);
      setEditing(null);
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const toggle = async (post) => {
    const patch = { published: !post.published };
    await backend.entities.BlogPost.update(post.id, patch);
    setPosts((prev) =>
      prev.map((row) => (row.id === post.id ? { ...row, ...patch } : row)),
    );
  };

  const remove = async (post) => {
    await backend.entities.BlogPost.delete(post.id);
    setPosts((prev) => prev.filter((row) => row.id !== post.id));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-none text-chocolate">
            Journal
          </h1>
          <p className="mt-2 text-[12px] text-chocolate/50">
            Blog posts shown on the website. Published posts appear on /blog and
            the homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreating((value) => !value);
            setEditing(null);
          }}
          className="rounded-full bg-terracotta px-4 py-2 text-[10.5px] uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f]"
        >
          {creating ? "Close" : "New post"}
        </button>
      </div>

      {creating && (
        <BlogPostForm
          onSubmit={create}
          onCancel={() => setCreating(false)}
          submitting={submitting}
        />
      )}

      {loading ? (
        <p className="text-[13px] text-chocolate/50">Loading posts…</p>
      ) : posts.length === 0 ? (
        <p className="rounded-[18px] border border-dashed border-sand px-4 py-10 text-center text-[12.5px] text-chocolate/45">
          No posts yet. Write the first one to start the journal.
        </p>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div key={post.id}>
              <article className="rounded-[18px] border border-sand p-4">
                <div className="flex items-start gap-3">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-[12px] bg-[#F6EBDC]">
                    {post.cover_image ? (
                      <Image
                        src={post.cover_image}
                        alt={post.title}
                        className="h-14 w-20"
                        fittingType="fill"
                      />
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-terracotta">
                      {post.category || "Journal"}
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-chocolate">
                      {post.title}
                    </p>
                    <p className="mt-1 text-[10.5px] uppercase tracking-[0.1em] text-chocolate/40">
                      {formatPostDate(post.published_date)} · {post.reading_time || 0} min
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggle(post)}
                    className={
                      post.published
                        ? "shrink-0 rounded-full bg-[#EFE4CE] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#8A5A1E]"
                        : "shrink-0 rounded-full bg-chocolate/8 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-chocolate/45"
                    }
                  >
                    {post.published ? "Published" : "Draft"}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-sand pt-2.5">
                  <button
                    type="button"
                    onClick={() => setPreviewFor(post)}
                    className="text-[10px] uppercase tracking-[0.12em] text-chocolate/45 transition hover:text-terracotta"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(post);
                      setCreating(false);
                    }}
                    className="text-[10px] uppercase tracking-[0.12em] text-terracotta"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(post)}
                    className="text-[10px] uppercase tracking-[0.12em] text-chocolate/35 hover:text-destructive"
                  >
                    Delete
                  </button>
                </div>
              </article>

              {editing?.id === post.id && (
                <div className="mt-3">
                  <BlogPostForm
                    value={post}
                    onSubmit={update}
                    onCancel={() => setEditing(null)}
                    submitting={submitting}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <BlogPostPreview
        post={previewFor}
        open={Boolean(previewFor)}
        onOpenChange={(value) => {
          if (!value) setPreviewFor(null);
        }}
      />
    </div>
  );
}