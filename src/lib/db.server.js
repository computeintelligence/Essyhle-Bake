// Cloudflare D1 access for every entity. Server only: this module talks to the
// Worker's DB binding, so it never reaches the browser bundle.
//
// The API routes (src/routes/api/data/*) and the server functions
// (src/lib/server-fns.js) both go through here; the routes add the access
// checks, server functions act with full trust because their input is
// validated and they only expose what a visitor may see.

import { env } from "cloudflare:workers";
import { ENTITIES } from "@/lib/schema";

const MAX_LIMIT = 1000;
const now = () => new Date().toISOString();

export const newId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 24);

function db() {
  if (!env.DB) throw new Error("D1 binding DB is not configured");
  return env.DB;
}

const def = (entity) => {
  const found = ENTITIES[entity];
  if (!found) throw Object.assign(new Error(`Unknown entity: ${entity}`), { status: 404 });
  return found;
};

function toColumn(type, value) {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  switch (type) {
    case "bool":
      return value === true || value === 1 || value === "true" ? 1 : 0;
    case "real":
    case "int": {
      const n = Number(value);
      return Number.isFinite(n) ? n : null;
    }
    case "json":
      return JSON.stringify(value);
    default:
      return String(value);
  }
}

function fromColumn(type, value) {
  if (value === null || value === undefined) return null;
  if (type === "bool") return value === 1 || value === true;
  if (type === "json") {
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  }
  return value;
}

export function fromRow(entity, row) {
  const { fields } = def(entity);
  const record = {
    id: row.id,
    created_date: row.created_date,
    updated_date: row.updated_date,
    created_by_id: row.created_by ?? null,
  };
  for (const [name, field] of Object.entries(fields)) {
    record[name] = fromColumn(field.type, row[name]);
  }
  return record;
}

function payloadColumns(entity, data) {
  const { fields } = def(entity);
  const columns = {};
  for (const [name, field] of Object.entries(fields)) {
    if (data == null || !(name in data)) continue;
    const value = toColumn(field.type, data[name]);
    if (value !== undefined) columns[name] = value;
  }
  return columns;
}

const SORTABLE = new Set(["id", "created_date", "updated_date", "created_by"]);

export async function listRecords(entity, filter = {}, options = {}) {
  const { table, fields } = def(entity);
  const where = [];
  const binds = [];

  for (const [key, value] of Object.entries(filter ?? {})) {
    if (key !== "id" && !(key in fields)) continue;
    if (value === null || value === undefined) {
      where.push(`${key} IS NULL`);
      continue;
    }
    where.push(`${key} = ?`);
    binds.push(key === "id" ? String(value) : toColumn(fields[key]?.type ?? "text", value));
  }

  const sortRaw = String(options?.sort ?? "-created_date");
  const desc = sortRaw.startsWith("-");
  const sortColumn = (desc ? sortRaw.slice(1) : sortRaw).trim() || "created_date";
  const safeSort = SORTABLE.has(sortColumn) || sortColumn in fields ? sortColumn : "created_date";

  const requested = Number(options?.limit);
  const limit = Number.isFinite(requested) && requested > 0 ? Math.min(Math.floor(requested), MAX_LIMIT) : 100;

  const sql = `SELECT * FROM ${table}${where.length ? ` WHERE ${where.join(" AND ")}` : ""} ORDER BY ${safeSort} ${desc ? "DESC" : "ASC"} LIMIT ${limit}`;
  const { results } = await db().prepare(sql).bind(...binds).all();
  return (results ?? []).map((row) => fromRow(entity, row));
}

export async function getRecord(entity, id) {
  const { table } = def(entity);
  const row = await db().prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(String(id)).first();
  return row ? fromRow(entity, row) : null;
}

export async function createRecord(entity, data, userId = null) {
  const { table } = def(entity);
  const columns = payloadColumns(entity, data);
  const stamp = now();
  const row = { id: newId(), created_by: userId, created_date: stamp, updated_date: stamp, ...columns };
  const names = Object.keys(row);
  const sql = `INSERT INTO ${table} (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})`;
  await db().prepare(sql).bind(...names.map((name) => row[name])).run();
  return getRecord(entity, row.id);
}

export async function updateRecord(entity, id, patch, userId = null) {
  const { table } = def(entity);
  const columns = payloadColumns(entity, patch);
  const names = Object.keys(columns);
  const stamp = now();
  if (names.length === 0) {
    await db().prepare(`UPDATE ${table} SET updated_date = ? WHERE id = ?`).bind(stamp, String(id)).run();
  } else {
    const sql = `UPDATE ${table} SET ${names.map((name) => `${name} = ?`).join(", ")}, updated_date = ? WHERE id = ?`;
    await db().prepare(sql).bind(...names.map((name) => columns[name]), stamp, String(id)).run();
  }
  return getRecord(entity, id);
}

export async function deleteRecord(entity, id) {
  const { table } = def(entity);
  await db().prepare(`DELETE FROM ${table} WHERE id = ?`).bind(String(id)).run();
  return { id: String(id), deleted: true };
}
