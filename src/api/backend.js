// The app's backend client: a thin browser wrapper around this Worker's own
// JSON API (src/routes/api/*), backed by Cloudflare D1 and R2. It keeps the call
// shape the pages already use (`entities.Product.list(...)`, `auth.me()`), so
// the components stayed as they were when the app moved off Base44.
//
// The session is an HttpOnly cookie, so the browser never reads a token.

async function request(path, { method = "GET", body, headers } = {}) {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const response = await fetch(path, {
    method,
    credentials: "include",
    headers: {
      ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (!response.ok) {
    const error = new Error(payload?.message || payload?.detail || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = payload;
    throw error;
  }
  return payload;
}

function queryString({ q, sort, limit } = {}) {
  const params = new URLSearchParams();
  if (q && Object.keys(q).length) params.set("q", JSON.stringify(q));
  if (sort) params.set("sort", String(sort));
  if (limit) params.set("limit", String(limit));
  const value = params.toString();
  return value ? `?${value}` : "";
}

// `list` and `filter` accept both call styles the app uses:
//   list({ sort, limit })      list("-created_date", 20)
//   filter({ active: true }, { sort, limit })
function optionsFrom(first, second) {
  const options = {};
  if (typeof first === "string") options.sort = first;
  else if (typeof first === "number") options.limit = first;
  else if (first && typeof first === "object") Object.assign(options, first);
  if (typeof second === "number") options.limit = second;
  else if (second && typeof second === "object") Object.assign(options, second);
  return options;
}

function entityClient(entity) {
  const base = `/api/data/${encodeURIComponent(entity)}`;
  return {
    list: (sortOrOptions, limit) => {
      const { sort, limit: max } = optionsFrom(sortOrOptions, limit);
      return request(`${base}${queryString({ sort, limit: max })}`);
    },
    filter: (query, sortOrOptions) => {
      const { sort, limit } = optionsFrom(sortOrOptions);
      return request(`${base}${queryString({ q: query, sort, limit })}`);
    },
    get: (id) => request(`${base}/${encodeURIComponent(id)}`),
    create: (data) => request(base, { method: "POST", body: data }),
    update: (id, data) => request(`${base}/${encodeURIComponent(id)}`, { method: "PATCH", body: data }),
    delete: (id) => request(`${base}/${encodeURIComponent(id)}`, { method: "DELETE" }),
  };
}

const entities = new Proxy(
  {},
  {
    get: (cache, entity) => {
      if (typeof entity !== "string") return undefined;
      cache[entity] ||= entityClient(entity);
      return cache[entity];
    },
  },
);

const notAvailable = (what) => async () => {
  throw new Error(`${what} is not available in this app`);
};

export const backend = {
  entities,
  auth: {
    // The session lives in an HttpOnly cookie, so there is no token to inspect;
    // /api/auth/me is the only honest answer and it is cheap.
    hasToken: () => true,
    me: () => request("/api/auth/me"),
    setToken: () => {},
    login: (email, password) => request("/api/auth/login", { method: "POST", body: { email, password } }),
    register: (data) => request("/api/auth/register", { method: "POST", body: data }),
    logout: async (redirectTo) => {
      await request("/api/auth/logout", { method: "POST" }).catch(() => {});
      if (typeof window !== "undefined") window.location.href = redirectTo || "/";
    },
    redirectToLogin: (returnTo) => {
      if (typeof window === "undefined") return;
      const search = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
      window.location.href = `/login${search}`;
    },
    resetPasswordRequest: (email) => request("/api/auth/password-reset-request", { method: "POST", body: { email } }),
    resetPassword: ({ resetToken, newPassword }) =>
      request("/api/auth/password-reset", { method: "POST", body: { token: resetToken, newPassword } }),
    verifyOtp: notAvailable("Email code sign-in"),
    resendOtp: notAvailable("Email code sign-in"),
    loginWithProvider: notAvailable("Social sign-in"),
  },
  integrations: {
    Core: {
      UploadPublicFile: ({ file }) => {
        const form = new FormData();
        form.append("file", file);
        return request("/api/files/upload", { method: "POST", body: form });
      },
    },
  },
};
