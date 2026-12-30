import ReactMarkdown from "react-markdown";
import { Image } from "@/components/ui/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPostDate } from "@/lib/blog";

const MD = {
  h2: ({ children }) => (
    <h2 className="mt-7 font-display text-[23px] leading-tight text-chocolate">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-6 font-display text-[19px] leading-snug text-chocolate">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mt-3.5 text-[13.5px] leading-[1.85] text-chocolate/70">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mt-3.5 list-disc space-y-1.5 pl-5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-3.5 list-decimal space-y-1.5 pl-5">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="text-[13.5px] leading-[1.85] text-chocolate/70 marker:text-terracotta">
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-medium text-chocolate">{children}</strong>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-4 border-l-2 border-gold pl-4 font-display text-[17px] leading-relaxed text-chocolate/80">
      {children}
    </blockquote>
  ),
};

export default function BlogPostPreview({ post, open, onOpenChange }) {
  if (!post) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-[700px] gap-0 overflow-y-auto rounded-[24px] border-sand bg-cream p-0">
        {post.cover_image ? (
          <div className="h-[190px] w-full overflow-hidden bg-[#F6EBDC]">
            <Image
              src={post.cover_image}
              alt={post.title}
              className="h-[190px] w-full"
              fittingType="fill"
            />
          </div>
        ) : null}

        <div className="px-5 pb-8 pt-5 sm:px-7">
          <DialogHeader className="text-left">
            <p className="text-[10px] uppercase tracking-[0.16em] text-terracotta">
              {post.category || "Journal"}
            </p>
            <DialogTitle className="mt-2 font-display text-[26px] leading-tight text-chocolate">
              {post.title}
            </DialogTitle>
            <DialogDescription className="mt-2 text-[10.5px] uppercase tracking-[0.1em] text-chocolate/40">
              {formatPostDate(post.published_date)} · {post.reading_time || 0} min
              read{post.published ? "" : " · Draft"}
            </DialogDescription>
          </DialogHeader>

          {post.excerpt && (
            <p className="mt-4 font-display text-[18px] leading-relaxed text-chocolate/70">
              {post.excerpt}
            </p>
          )}

          <ReactMarkdown components={MD}>{post.content || ""}</ReactMarkdown>
        </div>
      </DialogContent>
    </Dialog>
  );
}