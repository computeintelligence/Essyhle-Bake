import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";
import { errorResponse, fail, json } from "@/lib/api.server";
import { requireAdmin } from "@/lib/auth.server";

const MAX_BYTES = 10 * 1024 * 1024;
const EXTENSIONS = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

// POST /api/files/upload — an admin uploads an image into the R2 bucket.
// Answers the public URL the record stores.
export const Route = createFileRoute("/api/files/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          await requireAdmin(request);
          const form = await request.formData();
          const file = form.get("file");
          if (!file || typeof file === "string") return fail(400, "No file was uploaded");
          const extension = EXTENSIONS[file.type];
          if (!extension) return fail(415, "Upload a PNG, JPEG, WebP, GIF, AVIF or SVG image");
          if (file.size > MAX_BYTES) return fail(413, "Images must be 10MB or smaller");

          const key = `${crypto.randomUUID()}.${extension}`;
          await env.MEDIA.put(key, file.stream(), {
            httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
          });
          return json({ file_url: `/api/files/${key}`, file_name: file.name ?? key }, 201);
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
