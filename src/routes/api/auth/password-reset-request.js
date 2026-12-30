import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";
import { errorResponse, json, readJson } from "@/lib/api.server";
import { emailPattern, findUserByEmail } from "@/lib/auth.server";

const toB64 = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const digest = async (value) =>
  toB64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));

// POST /api/auth/password-reset-request — always answers the same way, so it
// never reveals whether an address has an account. The token it stores is what
// a reset link carries; no mail provider is connected yet, so the link is not
// delivered until one is.
export const Route = createFileRoute("/api/auth/password-reset-request")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { email } = await readJson(request);
          if (emailPattern.test(String(email ?? "").trim())) {
            const user = await findUserByEmail(email);
            if (user) {
              const token = toB64(crypto.getRandomValues(new Uint8Array(32)));
              const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
              await env.DB.prepare("INSERT INTO password_resets (token_hash, user_id, expires_date) VALUES (?, ?, ?)")
                .bind(await digest(token), user.id, expires)
                .run();
            }
          }
          return json({ ok: true });
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
