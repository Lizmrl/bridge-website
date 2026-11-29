// Shared helpers for the Bridge prototype functions.
export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export const env = (k, d = "") => (globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? d);

export const validCase = (c) => /^BR-[A-Z0-9]{5,8}$/.test(String(c || ""));
