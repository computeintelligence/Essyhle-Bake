import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/lib/api.server";

// GET /api/auth/app-info — the sign-in settings the auth pages read: which
// methods exist and the password rules. This app signs in with email + password.
export const Route = createFileRoute("/api/auth/app-info")({
  server: {
    handlers: {
      GET: async () =>
        json({
          app_name: "Essyhle Bake",
          auth_config: {
            enable_username_password: true,
            enable_email_code_login: false,
            enable_google_login: false,
            mfa_policy: "off",
          },
          password_policy: {
            min_length: 8,
            max_length: 72,
            require_uppercase: false,
            require_lowercase: false,
            require_digit: false,
            require_symbol: false,
          },
        }),
    },
  },
});
