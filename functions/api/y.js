// Cloudflare Pages Function at /api/y — lets the Windows/web edition of Mahfazati read stock prices.
// Browsers can't call Yahoo Finance directly (no CORS), so this forwards only Yahoo's chart and search
// endpoints, nothing else, and caches answers for a minute.
const HOSTS = new Set(['query1.finance.yahoo.com', 'query2.finance.yahoo.com']);
const PATHS = /^\/(v8\/finance\/chart\/[A-Za-z0-9.^=\-%]{1,40}|v1\/finance\/search)$/;

export async function onRequestGet({ request }) {
  const raw = new URL(request.url).searchParams.get('u') || '';
  let t;
  try { t = new URL(raw); } catch { return new Response('bad url', { status: 400 }); }
  if (t.protocol !== 'https:' || !HOSTS.has(t.hostname) || !PATHS.test(t.pathname) || raw.length > 400)
    return new Response('not allowed', { status: 403 });
  const cache = caches.default, key = new Request(t.toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const r = await fetch(t.toString(), { headers: { 'User-Agent': 'Mozilla/5.0 (Mahfazati)', Accept: 'application/json' } });
  const out = new Response(await r.text(), {
    status: r.status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' },
  });
  if (r.ok) await cache.put(key, out.clone());
  return out;
}
