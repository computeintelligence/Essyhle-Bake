import { useSyncExternalStore } from "react";

const KEY = "essyhle_cart_v1";
const listeners = new Set();
const EMPTY = {};

let items = {};
let hydrated = false;

function readStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function ensure() {
  if (!hydrated && typeof window !== "undefined") {
    items = readStorage();
    hydrated = true;
  }
}

function commit(next) {
  items = next;
  hydrated = true;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable — keep the in-memory cart */
    }
  }
  listeners.forEach((listener) => listener());
}

export function addToCart(productId, quantity = 1) {
  ensure();
  const current = Number(items[productId]) || 0;
  commit({ ...items, [productId]: Math.min(50, current + quantity) });
}

export function setCartQuantity(productId, quantity) {
  ensure();
  const next = { ...items };
  if (quantity > 0) next[productId] = Math.min(50, quantity);
  else delete next[productId];
  commit(next);
}

export function removeFromCart(productId) {
  ensure();
  const next = { ...items };
  delete next[productId];
  commit(next);
}

export function clearCart() {
  commit({});
}

export function cartCount(cart) {
  return Object.values(cart || {}).reduce(
    (total, quantity) => total + (Number(quantity) || 0),
    0,
  );
}

function subscribe(listener) {
  ensure();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  ensure();
  return items;
}

function getServerSnapshot() {
  return EMPTY;
}

export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}