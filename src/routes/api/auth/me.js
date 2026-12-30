import { createFileRoute } from "@tanstack/react-router";
import { errorResponse, json } from "@/lib/api.server";
import { sessionUser } from "@/lib/auth.server";

// GET /api/auth/me — the signed-in visitor, or 401.
export const Route = createFileRoute("/api/auth/me")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const user = await sessionUser(request);
          if (!user) return json({ message: "Unauthorized" }, 401);
          return json(user);
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
