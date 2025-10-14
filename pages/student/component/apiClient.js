// /pages/student/component/apiClient.js
import { fetchDummy, USE_DUMMY_API as _USE_DUMMY_API } from "./dummyApi";

export const USE_DUMMY_API = _USE_DUMMY_API;
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

/**
 * Generic fetch wrapper. If dummy mode enabled, delegates to fetchDummy(path).
 * Path may be:
 *  - relative API path starting with /api (e.g. "/api/auth/me")
 *  - or just a path fragment passed to fetchDummy in dev
 */
export async function apiFetch(path, opts = {}) {
  // ensure we return a fetch-like Response-like object when using fetchDummy
  if (USE_DUMMY_API) {
    // fetchDummy expects the path used by your components, so pass path as-is
    return fetchDummy(path);
  }

  // resolve full URL
  const url = /^https?:\/\//i.test(path) ? path : (path.startsWith("/api") ? `${API_BASE}${path}` : `${API_BASE}/api${path}`);
  const defaultOpts = { credentials: "include" };
  return fetch(url, { ...defaultOpts, ...opts });
}

/**
 * convenience: GET and POST that return parsed JSON (or throw)
 */
export async function apiGet(path) {
  const res = await apiFetch(path, { method: "GET" });
  const json = await res.json();
  return { ok: res.ok, json };
}

export async function apiPost(path, body) {
  const res = await apiFetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json();
  return { ok: res.ok, json };
}
