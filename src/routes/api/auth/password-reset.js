import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";
import { errorResponse, fail, json, readJson } from "@/lib/api.server";
import { destroyUserSessions, setUserPassword } from "@/lib/auth.server";

const toB64 = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const digest = async (value) =>
  toB64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));

// POST /api/auth/password-reset — spends a reset token and sets the new password.
export const Route = createFileRoute("/api/auth/password-reset")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { token, newPassword } = await readJson(request);
          if (typeof token !== "string" || !token) return fail(400, "This reset link is invalid or has expired");
          if (typeof newPassword !== "string" || newPassword.length < 8) {
            return fail(400, "Your password must be at least 8 characters");
          }
          const row = await env.DB.prepare("SELECT * FROM password_resets WHERE token_hash = ? AND expires_date > ?")
            .bind(await digest(token), new Date().toISOString())
            .first();
          if (!row) return fail(400, "This reset link is invalid or has expired");
          await setUserPassword(row.user_id, newPassword);
          await env.DB.prepare("DELETE FROM password_resets WHERE token_hash = ?").bind(row.token_hash).run();
          await destroyUserSessions(row.user_id);
          return json({ ok: true });
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
