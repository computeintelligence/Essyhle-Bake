import { createFileRoute } from "@tanstack/react-router";
import { authorize } from "@/lib/access.server";
import { errorResponse, fail, json, readJson } from "@/lib/api.server";
import { deleteRecord, getRecord, updateRecord } from "@/lib/db.server";

// GET / PATCH / DELETE /api/data/:entity/:id
export const Route = createFileRoute("/api/data/$entity/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        try {
          await authorize(request, params.entity, "read");
          const record = await getRecord(params.entity, params.id);
          return record ? json(record) : fail(404, "Record not found");
        } catch (error) {
          return errorResponse(error);
        }
      },
      PATCH: async ({ request, params }) => {
        try {
          const user = await authorize(request, params.entity, "update");
          const record = await updateRecord(params.entity, params.id, await readJson(request), user?.id ?? null);
          return record ? json(record) : fail(404, "Record not found");
        } catch (error) {
          return errorResponse(error);
        }
      },
      PUT: async ({ request, params }) => {
        try {
          const user = await authorize(request, params.entity, "update");
          const record = await updateRecord(params.entity, params.id, await readJson(request), user?.id ?? null);
          return record ? json(record) : fail(404, "Record not found");
        } catch (error) {
          return errorResponse(error);
        }
      },
      DELETE: async ({ request, params }) => {
        try {
          await authorize(request, params.entity, "delete");
          return json(await deleteRecord(params.entity, params.id));
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
