// Small helpers shared by the API routes.

export const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers });

export const fail = (status, message) => json({ message, detail: message }, status);

export async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : {};
  } catch {
    return {};
  }
}

// Errors thrown by the data/auth helpers carry a status; anything else is a 500.
export function errorResponse(error) {
  const status = Number(error?.status);
  if (Number.isInteger(status) && status >= 400 && status <= 599) return fail(status, error.message);
  console.error(error);
  return fail(500, "Something went wrong");
}
