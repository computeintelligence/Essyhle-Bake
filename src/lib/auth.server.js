// Cloudflare-native accounts and sessions: passwords are PBKDF2-SHA256 hashes in
// D1, a session is an opaque random token in an HttpOnly cookie, and the token
// itself is never stored — only its SHA-256 digest.
//
// Server only (`.server.js`): it uses the Worker's D1 binding and Web Crypto.

import { env } from "cloudflare:workers";

export const SESSION_COOKIE = "eb_session";
const SESSION_DAYS = 30;
const ITERATIONS = 100_000;
const encoder = new TextEncoder();

const toB64 = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const fromB64 = (value) => {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(padded + "=".repeat((4 - (padded.length % 4)) % 4)), (c) => c.charCodeAt(0));
};

const db = () => {
  if (!env.DB) throw new Error("D1 binding DB is not configured");
  return env.DB;
};

async function derive(password, salt) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" }, key, 256);
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await derive(password, salt);
  return `pbkdf2$${ITERATIONS}$${toB64(salt)}$${toB64(bits)}`;
}

export async function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  const [scheme, iterations, salt, expected] = stored.split("$");
  if (scheme !== "pbkdf2" || !salt || !expected) return false;
  const bits = await derive(password, fromB64(salt));
  const actual = toB64(bits);
  // Constant-time compare: the whole string is walked whatever the first difference.
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i += 1) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0 && Number(iterations) === ITERATIONS;
}

const digest = async (value) => toB64(await crypto.subtle.digest("SHA-256", encoder.encode(value)));

export function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name ?? "",
    role: row.role ?? "user",
    created_date: row.created_date,
  };
}

export async function findUserByEmail(email) {
  const row = await db().prepare("SELECT * FROM users WHERE lower(email) = lower(?)").bind(String(email ?? "").trim()).first();
  return row ?? null;
}

export async function createUser({ email, password, fullName = "", role = "user" }) {
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  const stamp = new Date().toISOString();
  const passwordHash = await hashPassword(password);
  await db()
    .prepare("INSERT INTO users (id, email, full_name, role, password_hash, created_date, updated_date) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(id, String(email).trim().toLowerCase(), fullName, role, passwordHash, stamp, stamp)
    .run();
  return db().prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
}

export async function setUserPassword(userId, password) {
  await db()
    .prepare("UPDATE users SET password_hash = ?, updated_date = ? WHERE id = ?")
    .bind(await hashPassword(password), new Date().toISOString(), userId)
    .run();
}

export async function createSession(userId) {
  const token = toB64(crypto.getRandomValues(new Uint8Array(32)));
  const created = new Date();
  const expires = new Date(created.getTime() + SESSION_DAYS * 86_400_000);
  await db()
    .prepare("INSERT INTO sessions (token_hash, user_id, created_date, expires_date) VALUES (?, ?, ?, ?)")
    .bind(await digest(token), userId, created.toISOString(), expires.toISOString())
    .run();
  return token;
}

export async function destroySession(token) {
  if (!token) return;
  await db().prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await digest(token)).run();
}

export async function destroyUserSessions(userId) {
  await db().prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId).run();
}

function readCookie(request, name) {
  const header = request?.headers?.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) return decodeURIComponent(part.slice(index + 1).trim());
  }
  return null;
}

export async function sessionUser(request) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const row = await db()
    .prepare(
      "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_date > ?",
    )
    .bind(await digest(token), new Date().toISOString())
    .first();
  return row ? publicUser(row) : null;
}

export async function requireUser(request) {
  const user = await sessionUser(request);
  if (!user) throw Object.assign(new Error("Unauthorized"), { status: 401 });
  return user;
}

export async function requireAdmin(request) {
  const user = await requireUser(request);
  if (user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
  return user;
}

export function sessionCookie(token, request) {
  const host = (request?.headers?.get("host") ?? "").split(":")[0];
  const local = host === "localhost" || host === "127.0.0.1";
  const secure = local ? "" : "; Secure";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86_400}${secure}`;
}

export function clearedSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
