// /pages/student/component/apiClient.js
import { fetchDummy, USE_DUMMY_API as _USE_DUMMY_API } from "./dummyApi";

export const USE_DUMMY_API = _USE_DUMMY_API;
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");


export async function apiFetch(path, opts = {}) {
  if (USE_DUMMY_API) {
    return fetchDummy(path);
  }

  const url = /^https?:\/\//i.test(path) ? path : (path.startsWith("/api") ? `${API_BASE}${path}` : `${API_BASE}/api${path}`);
  const defaultOpts = { credentials: "include" };
  return fetch(url, { ...defaultOpts, ...opts });
}

 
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
