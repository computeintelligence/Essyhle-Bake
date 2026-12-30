// Entity access rules: a public action lets anyone through (the storefront reads
// the catalog), an admin action needs a signed-in user whose role is "admin".

import { ENTITIES } from "@/lib/schema";
import { sessionUser } from "@/lib/auth.server";

export async function authorize(request, entity, action) {
  const definition = ENTITIES[entity];
  if (!definition) throw Object.assign(new Error(`Unknown entity: ${entity}`), { status: 404 });
  const rule = definition.access[action];
  if (rule === "public") return sessionUser(request);
  const user = await sessionUser(request);
  if (!user) throw Object.assign(new Error("Unauthorized"), { status: 401 });
  if (user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
  return user;
}
