import { useState } from "react";
import { backend } from "@/api/backend";
import { Image } from "@/components/ui/image";
import { slugify } from "@/lib/blog";

const CATEGORIES = ["Baking guides", "Recipes", "Behind the bake", "Ordering", "News"];

const FIELD =
  "w-full rounded-lg border border-sand px-2.5 py-2 text-[12.5px] outline-none focus:border-terracotta";
const LABEL = "eb-label";

export default function BlogPostForm({ value, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    title: value?.title || "",
    slug: value?.slug || "",
    category: value?.category || "Baking guides",
    author: value?.author || "The Essyhle Bake kitchen",
    published_date:
      value?.published_date || new Date().toISOString().slice(0, 10),
    reading_time: value?.reading_time ?? 5,
    excerpt: value?.excerpt || "",
    content: value?.content || "",
    cover_image: value?.cover_image || "",
    seo_title: value?.seo_title || "",
    seo_description: value?.seo_description || "",
    published: value?.published !== false,
  });
  const [uploading, setUploading] = useState(false);

  const set = (key, next) =>
    setForm((prev) => {
      const updated = { ...prev, [key]: next };
      if (key === "title" && (!prev.slug || prev.slug === slugify(prev.title))) {
        updated.slug = slugify(next);
      }
      return updated;
    });

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await backend.integrations.Core.UploadPublicFile({ file });
      set("cover_image", file_url);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({
          title: form.title.trim(),
          slug: slugify(form.slug || form.title),
          category: form.category,
          author: form.author.trim(),
          published_date: form.published_date,
          reading_time: Number(form.reading_time) || 0,
          excerpt: form.excerpt.trim(),
          content: form.content,
          cover_image: form.cover_image.trim(),
          seo_title: form.seo_title.trim(),
          seo_description: form.seo_description.trim(),
          published: form.published,
        });
      }}
      className="grid gap-3 rounded-[18px] border border-sand bg-[#FBF5EA] p-4 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <label className={LABEL}>Title</label>
        <input
          className={FIELD}
          value={form.title}
          onChange={(event) => set("title", event.target.value)}
          placeholder="Blueberry muffins that dome every time"
          required
        />
      </div>

      <div>
        <label className={LABEL}>URL slug</label>
        <input
          className={FIELD}
          value={form.slug}
          onChange={(event) => set("slug", event.target.value)}
          placeholder="blueberry-muffins-that-dome"
        />
      </div>
      <div>
        <label className={LABEL}>Category</label>
        <select
          className={FIELD}
          value={form.category}
          onChange={(event) => set("category", event.target.value)}
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={LABEL}>Author</label>
        <input
          className={FIELD}
          value={form.author}
          onChange={(event) => set("author", event.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL}>Published date</label>
          <input
            type="date"
            className={FIELD}
            value={form.published_date}
            onChange={(event) => set("published_date", event.target.value)}
          />
        </div>
        <div>
          <label className={LABEL}>Read time (min)</label>
          <input
            type="number"
            className={FIELD}
            value={form.reading_time}
            onChange={(event) => set("reading_time", event.target.value)}
          />
        </div>
      </div>

      <div className="sm:col-span-2">
        <label className={LABEL}>Excerpt</label>
        <textarea
          rows={2}
          className={`${FIELD} resize-none`}
          value={form.excerpt}
          onChange={(event) => set("excerpt", event.target.value)}
          placeholder="One or two lines shown on the journal page and in search results."
        />
      </div>

      <div className="sm:col-span-2">
        <label className={LABEL}>Body (Markdown)</label>
        <textarea
          rows={12}
          className={`${FIELD} font-mono text-[11.5px] leading-relaxed`}
          value={form.content}
          onChange={(event) => set("content", event.target.value)}
          placeholder={"## A heading\n\nA paragraph of the story…"}
        />
      </div>

      <div className="sm:col-span-2">
        <label className={LABEL}>Cover image URL</label>
        <div className="flex items-center gap-2">
          <input
            className={FIELD}
            value={form.cover_image}
            onChange={(event) => set("cover_image", event.target.value)}
            placeholder="https://…"
          />
          <label className="shrink-0 cursor-pointer rounded-full border border-sand px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-chocolate/60 transition hover:border-gold">
            {uploading ? "Uploading…" : "Upload"}
            <input
              type="file"
              accept="image/*"
              onChange={upload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
        {form.cover_image && (
          <Image
            src={form.cover_image}
            alt="Cover preview"
            className="mt-2 h-24 w-full rounded-xl"
            fittingType="fill"
          />
        )}
      </div>

      <div>
        <label className={LABEL}>SEO title</label>
        <input
          className={FIELD}
          value={form.seo_title}
          onChange={(event) => set("seo_title", event.target.value)}
          placeholder="Best banana loaf recipe | Essyhle Bake"
        />
      </div>
      <div>
        <label className={LABEL}>SEO description</label>
        <input
          className={FIELD}
          value={form.seo_description}
          onChange={(event) => set("seo_description", event.target.value)}
          placeholder="155 characters that describe the post."
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button
          type="button"
          onClick={() => set("published", !form.published)}
          className={
            form.published
              ? "rounded-full bg-[#EFE4CE] px-3 py-1.5 text-[10px] uppercase tracking-[0.1em] text-[#8A5A1E]"
              : "rounded-full bg-chocolate/8 px-3 py-1.5 text-[10px] uppercase tracking-[0.1em] text-chocolate/45"
          }
        >
          {form.published ? "Published" : "Draft"}
        </button>
        <button
          type="submit"
          disabled={submitting || uploading}
          className="rounded-full bg-terracotta px-5 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-cream disabled:opacity-50"
        >
          {submitting ? "Saving…" : value ? "Save changes" : "Publish post"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-sand px-4 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-chocolate/55"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}