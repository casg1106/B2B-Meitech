// lib/http.js

// ---- Helpers de servidor (rutas API) ----
export const json = (data, init = {}) =>
  new Response(JSON.stringify(data), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
    ...init,
  });

export const badRequest = (msg = "Bad Request") =>
  json({ error: msg }, { status: 400 });

export const unauthorized = () =>
  json({ error: "Unauthenticated" }, { status: 401 });

export const serverError = (e) => {
  console.error(e);
  return json({ error: "Error interno" }, { status: 500 });
};

// ---- Helpers de cliente (consumir fetch) ----
export async function safeJson(res) {
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  if (!ct.includes("application/json")) {
    try {
      const raw = await res.text();
      return raw ? { _raw: raw } : null;
    } catch {
      return null;
    }
  }
  try {
    const txt = await res.text();
    return txt ? JSON.parse(txt) : null; // 👈 evita “Unexpected end...”
  } catch {
    return null;
  }
}

export async function fetchJson(input, init) {
  const res = await fetch(input, init);
  const data = await safeJson(res);
  return { ok: res.ok, status: res.status, data };
}
