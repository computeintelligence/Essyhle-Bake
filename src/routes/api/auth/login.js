import { createFileRoute } from "@tanstack/react-router";
import { errorResponse, fail, json, readJson } from "@/lib/api.server";
import { createSession, emailPattern, findUserByEmail, publicUser, sessionCookie, verifyPassword } from "@/lib/auth.server";

// POST /api/auth/login — email + password, then an HttpOnly session cookie.
export const Route = createFileRoute("/api/auth/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { email, password } = await readJson(request);
          if (!emailPattern.test(String(email ?? "").trim()) || typeof password !== "string" || !password) {
            return fail(400, "Enter a valid email and password");
          }
          const user = await findUserByEmail(email);
          if (!user || !(await verifyPassword(password, user.password_hash))) {
            return fail(401, "Invalid email or password");
          }
          const token = await createSession(user.id);
          return json({ user: publicUser(user) }, 200, { "Set-Cookie": sessionCookie(token, request) });
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
