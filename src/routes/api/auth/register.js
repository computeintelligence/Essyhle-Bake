import { createFileRoute } from "@tanstack/react-router";
import { errorResponse, fail, json, readJson } from "@/lib/api.server";
import { createSession, createUser, emailPattern, findUserByEmail, publicUser, sessionCookie } from "@/lib/auth.server";

// POST /api/auth/register — creates a customer account and signs it in.
export const Route = createFileRoute("/api/auth/register")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { email, password, full_name: fullName } = await readJson(request);
          if (!emailPattern.test(String(email ?? "").trim())) return fail(400, "Enter a valid email address");
          if (typeof password !== "string" || password.length < 8) {
            return fail(400, "Your password must be at least 8 characters");
          }
          if (await findUserByEmail(email)) return fail(409, "An account with that email already exists");
          const user = await createUser({
            email,
            password,
            fullName: String(fullName ?? "").slice(0, 120),
            role: "user",
          });
          const token = await createSession(user.id);
          return json({ user: publicUser(user) }, 201, { "Set-Cookie": sessionCookie(token, request) });
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
