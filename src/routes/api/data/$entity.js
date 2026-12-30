import { createFileRoute } from "@tanstack/react-router";
import { authorize } from "@/lib/access.server";
import { errorResponse, json, readJson } from "@/lib/api.server";
import { createRecord, listRecords } from "@/lib/db.server";

// GET  /api/data/:entity?q=<json filter>&sort=-created_date&limit=50
// POST /api/data/:entity   { ...fields }
export const Route = createFileRoute("/api/data/$entity")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        try {
          await authorize(request, params.entity, "read");
          const url = new URL(request.url);
          let filter = {};
          if (url.searchParams.get("q")) {
            try {
              filter = JSON.parse(url.searchParams.get("q")) ?? {};
            } catch {
              filter = {};
            }
          }
          const records = await listRecords(params.entity, filter, {
            sort: url.searchParams.get("sort") ?? undefined,
            limit: url.searchParams.get("limit") ?? undefined,
          });
          return json(records);
        } catch (error) {
          return errorResponse(error);
        }
      },
      POST: async ({ request, params }) => {
        try {
          const user = await authorize(request, params.entity, "create");
          const data = await readJson(request);
          const record = await createRecord(params.entity, data, user?.id ?? null);
          return json(record, 201);
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
