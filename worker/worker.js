/**
 * Lacné letenky – Wizz Air proxy pre Cloudflare Workers.
 *
 * Prehliadač nemôže volať Wizz Air API priamo (CORS), preto tento Worker
 * prepošle iba dva presne definované dopyty:
 *   GET  /wizz/map        – zoznam letísk a liniek Wizz Air (zjednodušený)
 *   POST /wizz/timetable  – najlacnejšie ceny na každý deň pre 1 smer
 *        body: {"dep":"BUD","arr":"BCN","from":"2027-03-01","to":"2027-04-09"}
 *
 * Proxy odpovedá iba stránkam z DEFAULT_ALLOWED_ORIGIN (viac adries oddeľ čiarkou,
 * "*" = hocijaká stránka). Dá sa prepísať premennou prostredia ALLOWED_ORIGIN.
 */

const DEFAULT_ALLOWED_ORIGIN = 'https://ncenomy.github.io';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0 Safari/537.36';
const IATA = /^[A-Z]{3}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

let version = null;
let versionAt = 0;

async function getVersion(force = false) {
  if (!force && version && Date.now() - versionAt < 6 * 3600 * 1000) return version;
  const r = await fetch('https://wizzair.com/en-gb', { headers: { 'User-Agent': UA, Accept: 'text/html' } });
  if (!r.ok) throw upstreamError(r.status, 'Wizz Air homepage');
  const html = await r.text();
  const m = html.match(/be\.wizzair\.com\/(\d+\.\d+\.\d+)/);
  if (!m) throw upstreamError(502, 'Nepodarilo sa zistiť verziu Wizz Air API');
  version = m[1];
  versionAt = Date.now();
  return version;
}

function upstreamError(status, detail) {
  const e = new Error(detail);
  e.upstream = status;
  return e;
}

function wizzHeaders(extra = {}) {
  return {
    'User-Agent': UA,
    Accept: 'application/json, text/plain, */*',
    Origin: 'https://wizzair.com',
    Referer: 'https://wizzair.com/',
    ...extra
  };
}

async function wizzFetch(path, init = {}) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const v = await getVersion(attempt > 0);
    const r = await fetch(`https://be.wizzair.com/${v}/Api${path}`, init);
    // 404 = pravdepodobne zmenená verzia API -> načítaj verziu znova a skús ešte raz
    if (r.status === 404 && attempt === 0) continue;
    return r;
  }
}

async function handleMap(ctx) {
  const cache = caches.default;
  const key = new Request('https://cache.letenky/wizz/map');
  const hit = await cache.match(key);
  if (hit) return hit.json();
  const r = await wizzFetch('/asset/map?languageCode=en-gb', { headers: wizzHeaders() });
  if (!r.ok) throw upstreamError(r.status, 'Wizz Air map');
  const data = await r.json();
  const list = (data.cities || [])
    .filter((c) => !c.isFakeStation)
    .map((c) => ({
      iata: c.iata,
      name: c.shortName,
      country: c.countryName,
      cc: c.countryCode,
      cur: c.currencyCode,
      conns: (c.connections || []).filter((x) => x.isDirectFlight && !x.isConnected).map((x) => x.iata)
    }));
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify(list), { headers: { 'Cache-Control': 'max-age=43200' } })));
  return list;
}

async function handleTimetable(body, ctx) {
  const { dep, arr, from, to } = body || {};
  if (!IATA.test(dep || '') || !IATA.test(arr || '') || !DATE.test(from || '') || !DATE.test(to || '')) {
    throw Object.assign(new Error('Neplatné parametre'), { client: true });
  }
  const cache = caches.default;
  const key = new Request(`https://cache.letenky/wizz/tt/${dep}/${arr}/${from}/${to}`);
  const hit = await cache.match(key);
  if (hit) return hit.json();
  const payload = {
    flightList: [{ departureStation: dep, arrivalStation: arr, from, to }],
    priceType: 'regular',
    adultCount: 1,
    childCount: 0,
    infantCount: 0
  };
  const r = await wizzFetch('/search/timetable', {
    method: 'POST',
    headers: wizzHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload)
  });
  if (!r.ok) throw upstreamError(r.status, 'Wizz Air timetable');
  const data = await r.json();
  const slim = { outboundFlights: data.outboundFlights || [] };
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify(slim), { headers: { 'Cache-Control': 'max-age=1800' } })));
  return slim;
}

function corsHeaders(req, env) {
  const allowed = (env.ALLOWED_ORIGIN || DEFAULT_ALLOWED_ORIGIN).trim();
  const origin = req.headers.get('Origin') || '';
  const allowOrigin = allowed === '*' ? '*' : (allowed.split(',').map((s) => s.trim()).includes(origin) ? origin : 'null');
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' } });
}

export default {
  async fetch(req, env, ctx) {
    const cors = corsHeaders(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    try {
      if (url.pathname === '/wizz/map' && req.method === 'GET') {
        return json(await handleMap(ctx), 200, cors);
      }
      if (url.pathname === '/wizz/timetable' && req.method === 'POST') {
        let body = null;
        try { body = await req.json(); } catch { /* invalid */ }
        return json(await handleTimetable(body, ctx), 200, cors);
      }
      if (url.pathname === '/') return json({ ok: true, service: 'letenky-proxy' }, 200, cors);
      return json({ error: 'not_found' }, 404, cors);
    } catch (e) {
      if (e.client) return json({ error: 'bad_request', detail: e.message }, 400, cors);
      const blocked = [401, 403, 429].includes(e.upstream);
      return json({ error: blocked ? 'blocked' : 'upstream', status: e.upstream || 0, detail: `${e.message}${e.upstream ? ' – HTTP ' + e.upstream : ''}` }, 502, cors);
    }
  }
};
