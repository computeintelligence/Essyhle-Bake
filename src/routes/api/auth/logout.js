import { createFileRoute } from "@tanstack/react-router";
import { clearedSessionCookie, destroySession, SESSION_COOKIE } from "@/lib/auth.server";
import { json } from "@/lib/api.server";

const tokenFrom = (request) => {
  const header = request.headers.get("cookie") ?? "";
  const part = header.split(";").map((value) => value.trim()).find((value) => value.startsWith(`${SESSION_COOKIE}=`));
  return part ? decodeURIComponent(part.slice(SESSION_COOKIE.length + 1)) : null;
};

// POST /api/auth/logout — drops the session row and clears the cookie.
export const Route = createFileRoute("/api/auth/logout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        await destroySession(tokenFrom(request));
        return json({ ok: true }, 200, { "Set-Cookie": clearedSessionCookie() });
      },
    },
  },
});
