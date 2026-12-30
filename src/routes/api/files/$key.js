import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";

// GET /api/files/:key — serves an object from the R2 bucket (MEDIA).
export const Route = createFileRoute("/api/files/$key")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const object = await env.MEDIA.get(params.key);
        if (!object) return new Response("Not found", { status: 404 });
        const headers = new Headers();
        object.writeHttpMetadata(headers);
        headers.set("ETag", object.httpEtag);
        headers.set("Cache-Control", "public, max-age=31536000, immutable");
        return new Response(object.body, { headers });
      },
    },
  },
});
