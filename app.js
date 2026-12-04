/* Lacné letenky – hľadanie najlacnejších leteniek Ryanair + Wizz Air */
(() => {
  'use strict';

  // ---------- Konštanty ----------
  const RY_API = 'https://services-api.ryanair.com/farfnd/v4';
  const RY_LOCATE = 'https://www.ryanair.com/api/views/locate';
  const PAGE_SIZE = 30;
  const MAX_RANGE_DAYS = 180;
  const MAX_TASKS = 400;
  const STORE_KEY = 'letenky.form.v1';
  const PROXY_KEY = 'letenky.proxy';

  const SK_NAMES = {
    BTS: 'Bratislava', VIE: 'Viedeň', BUD: 'Budapešť', KSC: 'Košice', PRG: 'Praha', BRQ: 'Brno', OSR: 'Ostrava',
    KRK: 'Krakov', KTW: 'Katovice', WAW: 'Varšava Chopin', WMI: 'Varšava Modlin', GDN: 'Gdansk', WRO: 'Vroclav',
    POZ: 'Poznaň', DEB: 'Debrecín', STN: 'Londýn Stansted', LTN: 'Londýn Luton', LGW: 'Londýn Gatwick',
    LON: 'Londýn (všetky)', FCO: 'Rím Fiumicino', CIA: 'Rím Ciampino', ROM: 'Rím (všetky)', MXP: 'Miláno Malpensa',
    BGY: 'Miláno Bergamo', LIN: 'Miláno Linate', NAP: 'Neapol', VCE: 'Benátky', TSF: 'Benátky Treviso',
    ATH: 'Atény', SKG: 'Solún', CFU: 'Korfu', CHQ: 'Chania (Kréta)', HER: 'Heraklion (Kréta)', RHO: 'Rodos',
    JSI: 'Skiathos', KGS: 'Kos', ZTH: 'Zakynthos', JMK: 'Mykonos', JTR: 'Santorini', DUB: 'Dublin',
    EDI: 'Edinburgh', MAN: 'Manchester', LBA: 'Leeds', CRL: 'Brusel Charleroi', BRU: 'Brusel', EIN: 'Eindhoven',
    AMS: 'Amsterdam', CPH: 'Kodaň', OSL: 'Oslo', TRF: 'Oslo Torp', ARN: 'Štokholm', LIS: 'Lisabon', OPO: 'Porto',
    FAO: 'Faro', MAD: 'Madrid', BCN: 'Barcelona', GRO: 'Girona (Barcelona)', PMI: 'Mallorca', AGP: 'Málaga',
    ALC: 'Alicante', VLC: 'Valencia', SVQ: 'Sevilla', TFS: 'Tenerife', ACE: 'Lanzarote', LPA: 'Gran Canaria',
    FUE: 'Fuerteventura', IBZ: 'Ibiza', MLA: 'Malta', PFO: 'Pafos (Cyprus)', LCA: 'Larnaka (Cyprus)',
    TLV: 'Tel Aviv', AUH: 'Abu Dhabi', DXB: 'Dubaj', BER: 'Berlín', MUC: 'Mníchov', DTM: 'Dortmund',
    BVA: 'Paríž Beauvais', CDG: 'Paríž CDG', NCE: 'Nice', MRS: 'Marseille', TIA: 'Tirana', SPU: 'Split',
    DBV: 'Dubrovník', ZAD: 'Zadar', PUY: 'Pula', BEG: 'Belehrad', SOF: 'Sofia', VAR: 'Varna', BOJ: 'Burgas',
    OTP: 'Bukurešť', CLJ: 'Kluž', SKP: 'Skopje', HRG: 'Hurghada', RMO: 'Kišiňov', KUT: 'Kutaisi', TBS: 'Tbilisi',
    EVN: 'Jerevan', GYD: 'Baku', PMO: 'Palermo', CTA: 'Katánia (Sicília)', BRI: 'Bari', TRN: 'Turín',
    PSA: 'Pisa (Florencia)', BLQ: 'Bologna', TPS: 'Trapani', AHO: 'Alghero', CAG: 'Cagliari', SUF: 'Lamezia Terme',
    AGA: 'Agadir', RAK: 'Marakéš', BSL: 'Bazilej', GVA: 'Ženeva', TGD: 'Podgorica', TZL: 'Tuzla', SJJ: 'Sarajevo',
    PDV: 'Plovdiv', OHD: 'Ochrid'
  };
  const COUNTRY_SK = {
    es: 'Španielsko', it: 'Taliansko', gr: 'Grécko', gb: 'Veľká Británia', pt: 'Portugalsko', fr: 'Francúzsko',
    de: 'Nemecko', hr: 'Chorvátsko', cy: 'Cyprus', mt: 'Malta', ma: 'Maroko', ie: 'Írsko', be: 'Belgicko',
    nl: 'Holandsko', pl: 'Poľsko', at: 'Rakúsko', hu: 'Maďarsko', sk: 'Slovensko', cz: 'Česko', al: 'Albánsko',
    bg: 'Bulharsko', ro: 'Rumunsko', no: 'Nórsko', se: 'Švédsko', dk: 'Dánsko', fi: 'Fínsko', ch: 'Švajčiarsko',
    il: 'Izrael', eg: 'Egypt', ge: 'Gruzínsko', am: 'Arménsko', az: 'Azerbajdžan', ae: 'Spojené arabské emiráty',
    md: 'Moldavsko', mk: 'Severné Macedónsko', rs: 'Srbsko', ba: 'Bosna a Hercegovina', me: 'Čierna Hora',
    lt: 'Litva', lv: 'Lotyšsko', ee: 'Estónsko', is: 'Island', jo: 'Jordánsko', sa: 'Saudská Arábia',
    tr: 'Turecko', ua: 'Ukrajina', si: 'Slovinsko', lu: 'Luxembursko', kz: 'Kazachstan', uz: 'Uzbekistan',
    xk: 'Kosovo', dz: 'Alžírsko', tn: 'Tunisko', om: 'Omán', kw: 'Kuvajt', bh: 'Bahrajn', mv: 'Maldivy'
  };
  const DOW_SHORT = ['ne', 'po', 'ut', 'st', 'št', 'pi', 'so'];
  const DOW_RY = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const AL_NAME = { FR: 'Ryanair', W6: 'Wizz Air' };

  // ---------- Pomocné funkcie ----------
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const s2d = (s) => new Date(s + 'T00:00:00Z');
  const d2s = (d) => d.toISOString().slice(0, 10);
  const addDays = (s, n) => { const d = s2d(s); d.setUTCDate(d.getUTCDate() + n); return d2s(d); };
  const diffDays = (a, b) => Math.round((s2d(b) - s2d(a)) / 86400000);
  const todayStr = () => { const n = new Date(); return d2s(new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()))); };
  const dow = (s) => s2d(s).getUTCDay();
  const hhmm = (iso) => (iso && iso.length >= 16 ? iso.slice(11, 16) : '');
  const fmtEur = (v) => (Math.round(v * 100) / 100).toLocaleString('sk-SK', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const fmtDay = (s) => { const d = s2d(s); return `${DOW_SHORT[d.getUTCDay()]} ${d.getUTCDate()}. ${d.getUTCMonth() + 1}.${d.getUTCFullYear() !== new Date().getFullYear() ? ' ' + d.getUTCFullYear() : ''}`; };
  const nightsWord = (n) => (n === 1 ? '1 noc' : n < 5 ? `${n} noci` : `${n} nocí`);
  const yymmdd = (s) => s.slice(2, 4) + s.slice(5, 7) + s.slice(8, 10);
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

  async function fetchJson(url, opts = {}, timeoutMs = 20000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, { ...opts, signal: ctrl.signal });
      const text = await r.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch { /* not json */ }
      if (!r.ok) { const e = new Error(`HTTP ${r.status}`); e.status = r.status; e.data = data; throw e; }
      return data;
    } finally { clearTimeout(t); }
  }

  async function pool(items, limit, worker) {
    let i = 0;
    const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) { const idx = i++; await worker(items[idx], idx); }
    });
    await Promise.all(runners);
  }

  function proxyUrl() {
    const v = (lsGet(PROXY_KEY) || (window.LETENKY_CONFIG || {}).wizzProxyUrl || '').trim();
    return v.replace(/\/+$/, '');
  }

  // ---------- Letiská ----------
  const airports = new Map(); // code -> {code,name,city,cc,country,ry,wz}
  const wzRoutes = new Map(); // code -> Set
  const ryRoutes = new Map(); // code -> Promise<Set>
  let wzMapState = { status: 'idle', error: null, promise: null };

  function upsertAirport(a) {
    const cur = airports.get(a.code) || { code: a.code, name: '', city: '', cc: '', country: '', ry: false, wz: false };
    for (const k of ['name', 'city', 'cc', 'country']) if (!cur[k] && a[k]) cur[k] = a[k];
    if (a.ry) cur.ry = true;
    if (a.wz) cur.wz = true;
    airports.set(a.code, cur);
  }
  const apName = (code) => SK_NAMES[code] || airports.get(code)?.name || code;

  async function loadRyAirports() {
    const list = await fetchJson(`${RY_LOCATE}/5/airports/en/active`);
    for (const a of list || []) {
      upsertAirport({ code: a.code, name: a.name, city: a.city?.name, cc: (a.country?.code || '').toLowerCase(), country: a.country?.name, ry: true });
    }
  }

  function loadWzMap() {
    const p = proxyUrl();
    if (!p) { wzMapState = { status: 'noproxy', error: null, promise: Promise.resolve() }; return wzMapState.promise; }
    if (wzMapState.promise && wzMapState.status !== 'error') return wzMapState.promise;
    wzMapState = { status: 'loading', error: null, promise: null };
    wzMapState.promise = fetchJson(`${p}/wizz/map`, {}, 30000).then((list) => {
      wzRoutes.clear();
      for (const c of list || []) {
        upsertAirport({ code: c.iata, name: c.name, city: c.name, cc: (c.cc || '').toLowerCase(), country: c.country, wz: true });
        wzRoutes.set(c.iata, new Set(c.conns || []));
      }
      wzMapState.status = 'ok';
      refreshChipLabels();
    }).catch((e) => { wzMapState.status = 'error'; wzMapState.error = e; });
    return wzMapState.promise;
  }

  function getRyRoutes(code) {
    if (!ryRoutes.has(code)) {
      ryRoutes.set(code, fetchJson(`${RY_LOCATE}/searchWidget/routes/en/airport/${code}`)
        .then((list) => new Set((list || []).filter((r) => !r.connectingAirport).map((r) => r.arrivalAirport?.code).filter(Boolean)))
        .catch(() => new Set()));
    }
    return ryRoutes.get(code);
  }

  // ---------- Chip input ----------
  function ChipInput(box, { allowCountries = false, onChange = () => {} } = {}) {
    const input = $('input', box);
    const chipsEl = $('.chips', box);
    const list = $('.suggest', box);
    let values = [];
    let items = [];
    let active = -1;

    function label(v) {
      if (v.startsWith('country:')) { const cc = v.slice(8); return { main: '🌍 ' + (COUNTRY_SK[cc] || cc.toUpperCase()), sub: 'všetky letiská' }; }
      return { main: v, sub: apName(v) };
    }
    function render() {
      chipsEl.innerHTML = values.map((v) => {
        const l = label(v);
        return `<span class="chip">${esc(l.main)} <small>${esc(l.sub)}</small><button type="button" data-v="${esc(v)}" aria-label="Odstrániť ${esc(l.main)}">×</button></span>`;
      }).join('');
    }
    function add(v) { if (v && !values.includes(v)) { values.push(v); render(); onChange(); } input.value = ''; hide(); }
    function remove(v) { values = values.filter((x) => x !== v); render(); onChange(); }
    function hide() { list.hidden = true; active = -1; }
    function search(q) {
      const nq = norm(q).trim();
      if (!nq) return [];
      const out = [];
      if (allowCountries) {
        const seen = new Set();
        for (const a of airports.values()) {
          if (!a.cc || seen.has(a.cc)) continue;
          const names = [COUNTRY_SK[a.cc], a.country].map(norm);
          if (names.some((n) => n && n.startsWith(nq))) { seen.add(a.cc); out.push({ v: 'country:' + a.cc, score: 0.5, html: `<span class="code">🌍</span><span>${esc(COUNTRY_SK[a.cc] || a.country)} <span class="muted">– všetky letiská</span></span>` }); }
        }
      }
      for (const a of airports.values()) {
        const code = a.code.toLowerCase();
        const hay = [SK_NAMES[a.code], a.name, a.city].map(norm);
        const ctry = [COUNTRY_SK[a.cc], a.country].map(norm);
        let score = null;
        if (code === nq) score = 0;
        else if (hay.some((h) => h.startsWith(nq))) score = 1;
        else if (code.startsWith(nq)) score = 2;
        else if (nq.length >= 3 && hay.some((h) => h.includes(nq))) score = 3;
        else if (nq.length >= 3 && ctry.some((h) => h.startsWith(nq))) score = 4;
        if (score === null) continue;
        const tags = (a.ry ? '<span class="badge fr">FR</span>' : '') + (a.wz ? '<span class="badge w6">W6</span>' : '');
        out.push({ v: a.code, score, html: `<span class="code">${esc(a.code)}</span><span>${esc(apName(a.code))} <span class="muted">${esc(COUNTRY_SK[a.cc] || a.country || '')}</span></span><span class="tags">${tags}</span>` });
      }
      out.sort((x, y) => x.score - y.score);
      return out.slice(0, 10);
    }
    function show() {
      items = search(input.value);
      if (!items.length) { hide(); return; }
      active = 0;
      list.innerHTML = items.map((it, i) => `<li role="option" data-i="${i}" class="${i === active ? 'active' : ''}">${it.html}</li>`).join('');
      list.hidden = false;
    }
    function setActive(i) {
      active = (i + items.length) % items.length;
      [...list.children].forEach((li, j) => li.classList.toggle('active', j === active));
      list.children[active]?.scrollIntoView({ block: 'nearest' });
    }

    input.addEventListener('input', show);
    input.addEventListener('focus', () => { if (input.value) show(); });
    input.addEventListener('blur', () => setTimeout(hide, 150));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' && !list.hidden) { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp' && !list.hidden) { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter' || e.key === ',' || e.key === 'Tab') {
        if (!list.hidden && items[active]) { e.preventDefault(); add(items[active].v); }
        else if (/^[a-z]{3}$/i.test(input.value.trim())) { e.preventDefault(); add(input.value.trim().toUpperCase()); }
        else if (e.key === 'Enter') e.preventDefault();
      } else if (e.key === 'Backspace' && !input.value && values.length) remove(values[values.length - 1]);
      else if (e.key === 'Escape') hide();
    });
    list.addEventListener('mousedown', (e) => {
      const li = e.target.closest('li'); if (!li) return;
      e.preventDefault(); add(items[+li.dataset.i].v);
    });
    chipsEl.addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b) remove(b.dataset.v); });
    box.addEventListener('click', (e) => { if (e.target === box) input.focus(); });

    return {
      get values() { return values.slice(); },
      set(v) { values = [...new Set(v)]; render(); onChange(); },
      render,
      setDisabled(d) { box.classList.toggle('disabled', d); input.disabled = d; }
    };
  }

  // ---------- Formulár ----------
  const form = $('#searchForm');
  const origins = ChipInput($('#originBox'), { onChange: saveForm });
  const dests = ChipInput($('#destBox'), { allowCountries: true, onChange: saveForm });
  const returns = ChipInput($('#returnBox'), { onChange: saveForm });
  const pickers = { origins, dests, returns };
  function refreshChipLabels() {
    origins.render(); dests.render(); returns.render();
    // ak používateľ práve píše, obnov návrhy s novým zoznamom letísk
    const a = document.activeElement;
    if (a && a.matches('.chips-input input') && a.value) a.dispatchEvent(new Event('input'));
  }

  function readForm() {
    return {
      trip: form.trip.value,
      origins: origins.values,
      dests: dests.values,
      anywhere: $('#anywhere').checked,
      diffReturn: $('#diffReturn').checked,
      returns: returns.values,
      dateFrom: $('#dateFrom').value,
      dateTo: $('#dateTo').value,
      nMin: parseInt($('#nightsMin').value, 10),
      nMax: parseInt($('#nightsMax').value, 10),
      days: [...document.querySelectorAll('#days input:checked')].map((i) => +i.value),
      adults: Math.max(1, Math.min(9, parseInt($('#adults').value, 10) || 1)),
      maxPrice: parseFloat($('#maxPrice').value) || null,
      useRy: $('#useRy').checked,
      useWz: $('#useWz').checked
    };
  }
  function saveForm() { lsSet(STORE_KEY, JSON.stringify(readForm())); }
  function applyTripMode() { document.body.classList.toggle('oneway', form.trip.value === 'oneway'); }
  function applyAnywhere() {
    const on = $('#anywhere').checked;
    dests.setDisabled(on);
    $('#anywhereHint').hidden = !on;
    applyDiffReturn();
  }
  function applyDiffReturn() {
    $('#returnField').hidden = !$('#diffReturn').checked || $('#anywhere').checked;
  }

  function loadForm() {
    const t = todayStr();
    let s = null;
    try { s = JSON.parse(lsGet(STORE_KEY) || 'null'); } catch { s = null; }
    s = s || {};
    form.trip.value = s.trip || 'round';
    origins.set(s.origins?.length ? s.origins : ['BTS', 'VIE', 'BUD']);
    dests.set(s.dests || []);
    $('#anywhere').checked = !!s.anywhere;
    $('#diffReturn').checked = !!s.diffReturn;
    returns.set(s.returns || []);
    $('#dateFrom').value = s.dateFrom && s.dateFrom >= t ? s.dateFrom : addDays(t, 14);
    $('#dateTo').value = s.dateTo && s.dateTo >= $('#dateFrom').value ? s.dateTo : addDays($('#dateFrom').value, 30);
    $('#nightsMin').value = s.nMin || 5;
    $('#nightsMax').value = s.nMax || 7;
    document.querySelectorAll('#days input').forEach((i) => { i.checked = (s.days || []).includes(+i.value); });
    $('#adults').value = s.adults || 1;
    $('#maxPrice').value = s.maxPrice || '';
    $('#useRy').checked = s.useRy !== false;
    $('#useWz').checked = s.useWz !== false;
    $('#dateFrom').min = t; $('#dateTo').min = t;
    applyTripMode(); applyAnywhere();
  }

  form.addEventListener('change', (e) => {
    if (e.target.name === 'trip') applyTripMode();
    if (e.target.id === 'anywhere') applyAnywhere();
    if (e.target.id === 'diffReturn') applyDiffReturn();
    if (e.target.id === 'dateFrom' && $('#dateTo').value < e.target.value) $('#dateTo').value = addDays(e.target.value, 14);
    saveForm();
  });
  document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    pickers[b.dataset.preset].set(b.dataset.codes.split(','));
  }));

  // ---------- Status ----------
  const statusArea = $('#statusArea');
  const statuses = {};
  function setStatus(key, kind, html) {
    statuses[key] = { kind, html };
    renderStatus();
  }
  function clearStatus() { for (const k of Object.keys(statuses)) delete statuses[k]; renderStatus(); }
  function renderStatus() {
    const ico = { load: '<span class="spinner"></span>', ok: '✓', warn: '⚠', err: '⛔', info: 'ℹ' };
    statusArea.innerHTML = Object.values(statuses).map((s) =>
      `<div class="status ${s.kind}"><span class="ico">${ico[s.kind] || ''}</span><div>${s.html}</div></div>`).join('');
  }

  // ---------- Kurzy mien (pre Wizz Air) ----------
  let ratesPromise = null;
  function getRates() {
    if (!ratesPromise) {
      ratesPromise = fetchJson('https://open.er-api.com/v6/latest/EUR').then((d) => d.rates)
        .catch(() => fetchJson('https://api.frankfurter.app/latest?from=EUR').then((d) => ({ EUR: 1, ...d.rates })))
        .catch(() => { ratesPromise = null; return null; });
    }
    return ratesPromise;
  }

  // ---------- Dáta letov ----------
  // legs: "FROM-TO" -> Map(day -> [{al, price, times, arr}])
  function addLegOption(legs, from, to, day, opt) {
    const k = `${from}-${to}`;
    if (!legs.has(k)) legs.set(k, new Map());
    const m = legs.get(k);
    if (!m.has(day)) m.set(day, []);
    m.get(day).push(opt);
  }
  function bestOption(legs, from, to, day) {
    const opts = legs.get(`${from}-${to}`)?.get(day);
    if (!opts || !opts.length) return null;
    return opts.reduce((a, b) => (b.price < a.price ? b : a));
  }

  function monthsBetween(a, b) {
    const out = [];
    let d = s2d(a.slice(0, 7) + '-01');
    while (d2s(d) <= b) { out.push(d2s(d)); d.setUTCMonth(d.getUTCMonth() + 1); }
    return out;
  }

  async function fetchRyLeg(legs, from, to, month, range) {
    const data = await fetchJson(`${RY_API}/oneWayFares/${from}/${to}/cheapestPerDay?outboundMonthOfDate=${month}&currency=EUR`);
    for (const f of data?.outbound?.fares || []) {
      if (!f.price || f.soldOut || f.unavailable) continue;
      if (f.day < range[0] || f.day > range[1]) continue;
      addLegOption(legs, from, to, f.day, { al: 'FR', price: f.price.value, times: [hhmm(f.departureDate)], arr: hhmm(f.arrivalDate) });
    }
  }

  async function fetchWzLeg(legs, from, to, start, end, rates) {
    const data = await fetchJson(`${proxyUrl()}/wizz/timetable`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dep: from, arr: to, from: start, to: end })
    }, 30000);
    for (const f of data?.outboundFlights || []) {
      if (f.priceType !== 'price' || !f.price?.amount) continue;
      const day = (f.departureDate || '').slice(0, 10);
      let eur = f.price.amount;
      const cur = f.price.currencyCode;
      if (cur && cur !== 'EUR') {
        if (!rates || !rates[cur]) continue;
        eur = f.price.amount / rates[cur];
      }
      addLegOption(legs, from, to, day, { al: 'W6', price: Math.round(eur * 100) / 100, times: (f.departureDates || []).map(hhmm), arr: '', origCur: cur !== 'EUR' ? `${Math.round(f.price.amount)} ${cur}` : '' });
    }
  }

  function chunks(start, end, size) {
    const out = [];
    let s = start;
    while (s <= end) { const e = addDays(s, size - 1) < end ? addDays(s, size - 1) : end; out.push([s, e]); s = addDays(e, 1); }
    return out;
  }

  async function expandDests(p) {
    const out = new Set();
    const countries = p.dests.filter((d) => d.startsWith('country:')).map((d) => d.slice(8));
    p.dests.filter((d) => !d.startsWith('country:')).forEach((d) => out.add(d));
    if (countries.length) {
      const reach = new Set();
      if (p.useRy) for (const o of p.origins) (await getRyRoutes(o)).forEach((c) => reach.add(c));
      if (p.useWz) for (const o of p.origins) (wzRoutes.get(o) || []).forEach((c) => reach.add(c));
      for (const c of reach) { const a = airports.get(c); if (a && countries.includes(a.cc)) out.add(c); }
    }
    return [...out];
  }

  // ---------- Hľadanie ----------
  let lastResults = [];
  let lastParams = null;
  let shown = 0;
  let searching = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (searching) return;
    const p = readForm();
    const err = validate(p);
    clearStatus();
    $('#fallbackArea').hidden = true;
    if (err) { setStatus('form', 'err', err); return; }
    searching = true;
    const btn = $('#searchBtn'); btn.disabled = true; btn.textContent = 'Hľadám…';
    try { await runSearch(p); }
    catch (ex) { console.error(ex); setStatus('fatal', 'err', 'Nastala neočakávaná chyba: ' + esc(ex.message)); }
    finally { searching = false; btn.disabled = false; btn.textContent = '🔍 Hľadať najlacnejšie'; }
  });

  function validate(p) {
    if (!p.origins.length) return 'Vyber aspoň jedno letisko odletu.';
    if (!p.anywhere && !p.dests.length) return 'Vyber aspoň jedno letisko príletu, alebo zaškrtni <b>Kamkoľvek</b>.';
    if (!p.useRy && !p.useWz) return 'Zaškrtni aspoň jednu aerolinku.';
    if (!p.dateFrom || !p.dateTo || p.dateTo < p.dateFrom) return 'Skontroluj dátumy odletu.';
    if (p.dateFrom < todayStr()) return 'Dátum odletu nemôže byť v minulosti.';
    if (diffDays(p.dateFrom, p.dateTo) > MAX_RANGE_DAYS) return `Rozsah dátumov môže byť najviac ${MAX_RANGE_DAYS} dní.`;
    if (p.trip === 'round') {
      if (!(p.nMin >= 1) || !(p.nMax >= p.nMin)) return 'Skontroluj počet nocí (od ≤ do).';
      if (p.nMax > 30) return 'Najviac 30 nocí.';
    }
    if (p.anywhere && !p.useRy) return 'Kamkoľvek funguje iba s Ryanairom – zaškrtni Ryanair.';
    return null;
  }

  async function runSearch(p) {
    lastParams = p;
    const round = p.trip === 'round';
    const outRange = [p.dateFrom, p.dateTo];
    const backRange = round ? [addDays(p.dateFrom, p.nMin), addDays(p.dateTo, p.nMax)] : null;
    const dayOk = (d) => !p.days.length || p.days.includes(dow(d));

    setStatus('prep', 'load', 'Pripravujem vyhľadávanie…');
    await airportsReady;
    if (p.useWz && !p.anywhere) await loadWzMap();

    if (p.anywhere) { await runAnywhere(p); return; }

    const dests = (await expandDests(p)).filter((d) => !p.origins.includes(d));
    if (!dests.length) { setStatus('prep', 'err', 'Pre zvolené krajiny sa nenašli žiadne letiská, kam sa dá zo zvolených letísk letieť.'); return; }
    const returnList = p.diffReturn ? (p.returns.length ? p.returns : p.origins) : null;
    const returnTo = (o) => (round ? (returnList || [o]) : []);
    const homeAirports = [...new Set([...p.origins, ...(round && returnList ? returnList : [])])];

    const legs = new Map();
    const tasksRy = [];
    const tasksWz = [];
    const ryPairs = new Set();
    const wzPairs = new Set();
    const fallbackPairs = [];

    // Ryanair trasy
    if (p.useRy) {
      const rs = Object.fromEntries(await Promise.all(homeAirports.map(async (o) => [o, await getRyRoutes(o)])));
      for (const o of p.origins) for (const d of dests) {
        if (!rs[o].has(d)) continue;
        ryPairs.add(`${o}-${d}`);
        for (const m of monthsBetween(outRange[0], outRange[1])) tasksRy.push([o, d, m, outRange]);
        for (const r of returnTo(o)) {
          if (r === d || !rs[r].has(d) || ryPairs.has(`${d}-${r}`)) continue;
          ryPairs.add(`${d}-${r}`);
          for (const m of monthsBetween(backRange[0], backRange[1])) tasksRy.push([d, r, m, backRange]);
        }
      }
    }

    // Wizz Air trasy
    let wzProblem = null;
    if (p.useWz) {
      if (wzMapState.status === 'noproxy') wzProblem = 'noproxy';
      else if (wzMapState.status !== 'ok') wzProblem = 'blocked';
      if (!wzProblem) {
        for (const o of p.origins) for (const d of dests) {
          if (!wzRoutes.get(o)?.has(d)) continue;
          wzPairs.add(`${o}-${d}`);
          for (const [s, e] of chunks(outRange[0], outRange[1], 40)) tasksWz.push([o, d, s, e]);
          for (const r of returnTo(o)) {
            if (r === d || !wzRoutes.get(r)?.has(d) || wzPairs.has(`${d}-${r}`)) continue;
            wzPairs.add(`${d}-${r}`);
            for (const [s, e] of chunks(backRange[0], backRange[1], 40)) tasksWz.push([d, r, s, e]);
          }
        }
      } else {
        for (const o of p.origins) for (const d of dests) fallbackPairs.push([o, d]);
      }
    }

    if (tasksRy.length + tasksWz.length > MAX_TASKS) {
      setStatus('prep', 'err', `Príliš veľa kombinácií (${tasksRy.length + tasksWz.length} dopytov). Zúž letiská alebo dátumy.`);
      return;
    }
    delete statuses.prep; renderStatus();

    // Ryanair
    const ryJob = (async () => {
      if (!p.useRy) return;
      if (!tasksRy.length) { setStatus('ry', 'info', '<b>Ryanair</b>: medzi zvolenými letiskami nelieta.'); return; }
      let done = 0; let failed = 0;
      setStatus('ry', 'load', `<b>Ryanair</b>: načítavam ceny… 0 / ${tasksRy.length}`);
      await pool(tasksRy, 6, async ([f, t, m, rg]) => {
        try { await fetchRyLeg(legs, f, t, m, rg); } catch { failed++; }
        done++;
        setStatus('ry', 'load', `<b>Ryanair</b>: načítavam ceny… ${done} / ${tasksRy.length}`);
      });
      if (failed === tasksRy.length) setStatus('ry', 'err', '<b>Ryanair</b>: ceny sa nepodarilo načítať. Skús to o chvíľu znova.');
      else if (failed) setStatus('ry', 'warn', `<b>Ryanair</b>: načítané ${ryPairs.size} trás, ${failed} dopytov zlyhalo (výsledky môžu byť neúplné).`);
      else setStatus('ry', 'ok', `<b>Ryanair</b>: načítané ceny pre ${ryPairs.size} ${ryPairs.size === 1 ? 'smer' : 'smerov'}.`);
    })();

    // Wizz Air
    const wzJob = (async () => {
      if (!p.useWz) return;
      if (wzProblem === 'noproxy') {
        setStatus('wz', 'warn', '<b>Wizz Air</b>: ceny sa nedajú načítať, lebo nie je nastavená proxy (⚙ Nastavenia). Nižšie sú aspoň odkazy na wizzair.com.');
        return;
      }
      if (wzProblem === 'blocked') {
        const e = wzMapState.error || {};
        const why = e.status ? (e.data?.detail || e.message) : 'proxy nie je dostupná – skontroluj adresu v ⚙ Nastaveniach';
        setStatus('wz', 'err', `<b>Wizz Air zablokoval načítanie cien</b> (${esc(why)}). Nižšie sú trasy iba s odkazom na wizzair.com.`);
        return;
      }
      if (!tasksWz.length) { setStatus('wz', 'info', '<b>Wizz Air</b>: medzi zvolenými letiskami nelieta.'); return; }
      const rates = await getRates();
      let done = 0; let blocked = null; let failed = 0;
      const failedPairs = new Set();
      setStatus('wz', 'load', `<b>Wizz Air</b>: načítavam ceny… 0 / ${tasksWz.length}`);
      await pool(tasksWz, 2, async ([f, t, s, e]) => {
        if (blocked) { failedPairs.add(`${f}-${t}`); return; }
        try {
          try { await fetchWzLeg(legs, f, t, s, e, rates); }
          catch (first) {
            // dočasné odmietnutie (preťaženie) -> počkaj a skús ešte raz
            if (![429, 502, 503].includes(first.status)) throw first;
            await new Promise((r) => setTimeout(r, 2000));
            await fetchWzLeg(legs, f, t, s, e, rates);
          }
        }
        catch (ex) {
          failed++; failedPairs.add(`${f}-${t}`);
          if (ex.status === 403 || ex.status === 429 || ex.data?.error === 'blocked' || ex.status === 502) blocked = ex;
        }
        done++;
        setStatus('wz', 'load', `<b>Wizz Air</b>: načítavam ceny… ${done} / ${tasksWz.length}`);
      });
      if (blocked || failed) {
        const all = failedPairs.size >= wzPairs.size;
        setStatus('wz', all ? 'err' : 'warn',
          `<b>${all ? 'Wizz Air zablokoval načítanie cien' : 'Wizz Air čiastočne zablokoval načítanie cien'}</b> (${esc((blocked || {}).data?.detail || (blocked || {}).message || 'chyba')}). ` +
          'Trasy bez ceny sú nižšie s odkazom na wizzair.com.');
        for (const k of failedPairs) {
          const [f, t] = k.split('-');
          if (p.origins.includes(f)) fallbackPairs.push([f, t]);
        }
      } else {
        setStatus('wz', 'ok', `<b>Wizz Air</b>: načítané ceny pre ${wzPairs.size} ${wzPairs.size === 1 ? 'smer' : 'smerov'}.` + (rates ? '' : ' (Kurzy mien sa nenačítali – lety v inej mene ako EUR chýbajú.)'));
      }
    })();

    await Promise.all([ryJob, wzJob]);

    // Kombinácie
    const results = [];
    for (const o of p.origins) for (const d of dests) {
      for (let day = outRange[0]; day <= outRange[1]; day = addDays(day, 1)) {
        if (!dayOk(day)) continue;
        const out = bestOption(legs, o, d, day);
        if (!out) continue;
        if (!round) {
          results.push({ out: { from: o, to: d, day, opt: out }, back: null, nights: 0, total: out.price });
          continue;
        }
        for (let n = p.nMin; n <= p.nMax; n++) {
          const bday = addDays(day, n);
          for (const r of returnTo(o)) {
            const back = bestOption(legs, d, r, bday);
            if (!back) continue;
            results.push({ out: { from: o, to: d, day, opt: out }, back: { from: d, to: r, day: bday, opt: back }, nights: n, total: Math.round((out.price + back.price) * 100) / 100 });
          }
        }
      }
    }
    lastResults = p.maxPrice ? results.filter((r) => r.total <= p.maxPrice * (round ? 1 : 1)) : results;
    renderResults(true);
    renderFallback(fallbackPairs, p);
  }

  async function runAnywhere(p) {
    const round = p.trip === 'round';
    const notes = [];
    if (p.useWz) notes.push('Wizz Air sa pri „Kamkoľvek“ neprehľadáva.');
    if (round && p.diffReturn) notes.push('Návrat na iné letisko sa pri „Kamkoľvek“ nepoužije.');
    delete statuses.prep;
    setStatus('ry', 'load', '<b>Ryanair</b>: hľadám najlacnejšie destinácie…');
    const results = [];
    let failed = 0;
    await pool(p.origins, 3, async (o) => {
      const q = new URLSearchParams({
        departureAirportIataCode: o, outboundDepartureDateFrom: p.dateFrom, outboundDepartureDateTo: p.dateTo,
        currency: 'EUR', market: 'sk-sk', adultPaxCount: '1'
      });
      if (p.days.length) q.set('outboundDepartureDaysOfWeek', p.days.map((d) => DOW_RY[d]).join(','));
      if (p.maxPrice) q.set('priceValueTo', String(p.maxPrice));
      if (round) {
        q.set('inboundDepartureDateFrom', addDays(p.dateFrom, p.nMin));
        q.set('inboundDepartureDateTo', addDays(p.dateTo, p.nMax));
        q.set('durationFrom', String(p.nMin)); q.set('durationTo', String(p.nMax));
      }
      try {
        const data = await fetchJson(`${RY_API}/${round ? 'roundTripFares' : 'oneWayFares'}?${q}`);
        for (const f of data?.fares || []) {
          const ob = f.outbound; const ib = f.inbound;
          const leg = (x) => ({ from: x.departureAirport.iataCode, to: x.arrivalAirport.iataCode, day: x.departureDate.slice(0, 10), opt: { al: 'FR', price: x.price.value, times: [hhmm(x.departureDate)], arr: hhmm(x.arrivalDate) } });
          for (const x of [ob, ib]) if (x) upsertAirport({ code: x.arrivalAirport.iataCode, name: x.arrivalAirport.name, city: x.arrivalAirport.city?.name, cc: x.arrivalAirport.city?.countryCode, country: x.arrivalAirport.countryName, ry: true });
          const r = { out: leg(ob), back: ib ? leg(ib) : null, nights: 0, total: f.summary?.price?.value ?? ob.price.value };
          if (r.back) r.nights = diffDays(r.out.day, r.back.day);
          results.push(r);
        }
      } catch { failed++; }
    });
    if (failed === p.origins.length) setStatus('ry', 'err', '<b>Ryanair</b>: ceny sa nepodarilo načítať. Skús to o chvíľu znova.');
    else setStatus('ry', failed ? 'warn' : 'ok', `<b>Ryanair</b>: nájdených ${results.length} destinácií${failed ? ' (niektoré letiská zlyhali)' : ''}. Pre každú destináciu je zobrazený najlacnejší termín.`);
    if (notes.length) setStatus('note', 'info', notes.join(' '));
    lastResults = results;
    renderResults(true);
  }

  // ---------- Výsledky ----------
  const resultsEl = $('#results');
  $('#sortBy').addEventListener('change', () => renderResults(true));
  $('#onePerRoute').addEventListener('change', () => renderResults(true));
  $('#moreBtn').addEventListener('click', () => renderResults(false));

  function currentList() {
    let list = lastResults.slice();
    const sort = $('#sortBy').value;
    const routeKey = (r) => `${r.out.from}-${r.out.to}-${r.back ? r.back.to : ''}`;
    list.sort((a, b) => a.total - b.total || a.out.day.localeCompare(b.out.day));
    if ($('#onePerRoute').checked) {
      const seen = new Set();
      list = list.filter((r) => { const k = routeKey(r); if (seen.has(k)) return false; seen.add(k); return true; });
    }
    if (sort === 'date') list.sort((a, b) => a.out.day.localeCompare(b.out.day) || a.total - b.total);
    if (sort === 'route') list.sort((a, b) => routeKey(a).localeCompare(routeKey(b)) || a.total - b.total);
    return list;
  }

  function renderResults(reset) {
    const area = $('#resultsArea');
    area.hidden = false;
    const list = currentList();
    if (reset) { shown = 0; resultsEl.innerHTML = ''; }
    const minPrice = list.length ? Math.min(...list.map((r) => r.total)) : 0;
    $('#resultsTitle').textContent = list.length ? `Výsledky (${list.length})` : 'Výsledky';
    if (!list.length) {
      resultsEl.innerHTML = '<div class="card empty">Nenašli sa žiadne lety s cenou pre zvolené podmienky. Skús rozšíriť dátumy, počet nocí alebo letiská.</div>';
      $('#moreBtn').hidden = true;
      return;
    }
    const slice = list.slice(shown, shown + PAGE_SIZE);
    resultsEl.insertAdjacentHTML('beforeend', slice.map((r) => cardHtml(r, r.total === minPrice)).join(''));
    shown += slice.length;
    $('#moreBtn').hidden = shown >= list.length;
    $('#moreBtn').textContent = `Zobraziť ďalšie (${list.length - shown})`;
  }

  function legHtml(label, leg, showPrice) {
    const o = leg.opt;
    const times = o.times.filter(Boolean);
    const timeTxt = times.length ? (times.length > 1 ? `lety o ${times.join(', ')}` : times[0] + (o.arr ? `–${o.arr}` : '')) : '';
    return `<div class="leg">
      <span class="badge ${o.al === 'FR' ? 'fr' : 'w6'}">${AL_NAME[o.al]}</span>
      <span class="route">${label} ${esc(leg.from)} → ${esc(leg.to)}</span>
      <span class="city">${esc(apName(leg.from))} → ${esc(apName(leg.to))}</span>
      <span class="when">${fmtDay(leg.day)}${timeTxt ? ' · ' + esc(timeTxt) : ''}</span>
      ${showPrice ? `<span class="lp">${fmtEur(o.price)}${o.origCur ? ' (' + esc(o.origCur) + ')' : ''}</span>` : ''}
    </div>`;
  }

  function cardHtml(r, best) {
    const a = lastParams?.adults || 1;
    const back = r.back;
    const sameAl = back && back.opt.al === r.out.opt.al;
    const sameAirports = back && back.to === r.out.from;
    let links = '';
    if (!back) links += `<a class="book" href="${bookLink(r.out.opt.al, r.out.from, r.out.to, r.out.day, null, a)}" target="_blank" rel="noopener">Rezervovať</a>`;
    else if (sameAl && sameAirports) links += `<a class="book" href="${bookLink(r.out.opt.al, r.out.from, r.out.to, r.out.day, back.day, a)}" target="_blank" rel="noopener">Rezervovať</a>`;
    else {
      links += `<a class="book" href="${bookLink(r.out.opt.al, r.out.from, r.out.to, r.out.day, null, a)}" target="_blank" rel="noopener">Tam · ${AL_NAME[r.out.opt.al]}</a>`;
      links += `<a class="book" href="${bookLink(back.opt.al, back.from, back.to, back.day, null, a)}" target="_blank" rel="noopener">Späť · ${AL_NAME[back.opt.al]}</a>`;
    }
    links += `<a class="sky" href="${skyLink(r.out.from, r.out.to, r.out.day, sameAirports ? back.day : null, a)}" target="_blank" rel="noopener">Porovnaj na Skyscanneri</a>`;
    const totalAll = a > 1 ? `<small>za osobu · spolu ${fmtEur(r.total * a)}</small>` : '<small>za osobu</small>';
    return `<article class="card res${best ? ' best' : ''}">
      <div class="price">${fmtEur(r.total)}${totalAll}</div>
      <div class="legs">
        ${legHtml(back ? 'Tam' : '', r.out, !!back)}
        ${back ? legHtml('Späť', back, true) : ''}
        ${back ? `<span class="nights">${nightsWord(r.nights)}${!sameAirports ? ' · návrat na iné letisko' : ''}${!sameAl ? ' · kombinácia aeroliniek' : ''}</span>` : ''}
      </div>
      <div class="links">${links}</div>
    </article>`;
  }

  function bookLink(al, from, to, out, back, adults) {
    if (al === 'W6') return `https://wizzair.com/sk-sk/booking/select-flight/${from}/${to}/${out}/${back || 'null'}/${adults}/0/0/null`;
    const q = new URLSearchParams({
      adults, teens: 0, children: 0, infants: 0, dateOut: out, dateIn: back || '', isConnectedFlight: 'false',
      discount: 0, promoCode: '', isReturn: back ? 'true' : 'false', originIata: from, destinationIata: to,
      tpAdults: adults, tpTeens: 0, tpChildren: 0, tpInfants: 0, tpStartDate: out, tpEndDate: back || '',
      tpDiscount: 0, tpPromoCode: '', tpOriginIata: from, tpDestinationIata: to
    });
    return `https://www.ryanair.com/sk/sk/trip/flights/select?${q}`;
  }
  function skyLink(from, to, out, back, adults) {
    return `https://www.skyscanner.sk/transport/lety/${from.toLowerCase()}/${to.toLowerCase()}/${yymmdd(out)}/${back ? yymmdd(back) + '/' : ''}?adultsv2=${adults}&preferdirects=true`;
  }

  function renderFallback(pairs, p) {
    const el = $('#fallbackArea');
    const uniq = [...new Map(pairs.map(([o, d]) => [`${o}-${d}`, [o, d]])).values()];
    if (!uniq.length) { el.hidden = true; return; }
    const round = p.trip === 'round';
    const out = p.days.length ? (() => { let d = p.dateFrom; for (let i = 0; i < 7; i++, d = addDays(d, 1)) if (p.days.includes(dow(d))) return d; return p.dateFrom; })() : p.dateFrom;
    const back = round ? addDays(out, p.nMin) : null;
    const known = wzMapState.status === 'ok';
    el.innerHTML = `<div class="card fallback">
      <h3>Wizz Air – ceny nedostupné</h3>
      <p class="hint">Tieto trasy over priamo na wizzair.com (otvorí sa vyhľadávanie od ${fmtDay(out)}${back ? ` s návratom ${fmtDay(back)}` : ''}).${known ? '' : ' Nevieme overiť, či Wizz Air každú z nich lieta.'}</p>
      <ul>${uniq.map(([o, d]) => `<li><span><span class="badge w6">Wizz Air</span> <b>${esc(o)} → ${esc(d)}</b> <span class="muted">${esc(apName(o))} → ${esc(apName(d))}</span></span>
        <span><a href="${bookLink('W6', o, d, out, back, p.adults)}" target="_blank" rel="noopener">Otvoriť na wizzair.com</a> · <a href="${skyLink(o, d, out, back, p.adults)}" target="_blank" rel="noopener">Skyscanner</a></span></li>`).join('')}</ul>
    </div>`;
    el.hidden = false;
  }

  // ---------- Nastavenia ----------
  const dlg = $('#settingsDlg');
  $('#settingsBtn').addEventListener('click', () => { $('#proxyUrl').value = proxyUrl(); dlg.showModal(); });
  dlg.addEventListener('close', () => {
    if (dlg.returnValue !== 'save') return;
    lsSet(PROXY_KEY, $('#proxyUrl').value.trim());
    wzMapState = { status: 'idle', error: null, promise: null };
    loadWzMap();
  });

  // ---------- Štart ----------
  // Zabudovaný základný zoznam, aby návrhy fungovali hneď (aj kým sa nenačíta celý zoznam)
  for (const [code, name] of Object.entries(SK_NAMES)) {
    if (code !== 'LON' && code !== 'ROM') upsertAirport({ code, city: name });
  }
  const airportsReady = loadRyAirports().catch(() => {
    setStatus('ap', 'warn', 'Zoznam letísk Ryanair sa nenačítal – letiská môžeš zadať aj kódom (napr. BTS) a Enter.');
  }).then(() => refreshChipLabels());
  loadWzMap();
  loadForm();
})();
