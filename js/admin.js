// Panel de administración: inicio de sesión, revisión, promociones, equipo, actividad y ajustes.
// Los permisos reales los aplica la base de datos (ver supabase/schema.sql); aquí solo se ocultan opciones.
{
const PG = window.CZ.pg;
const { db, ready, esc, safeUrl, money, live, expTxt, pic, toast, $, formHTML, readForm, fillForm, humanError, daysLeft } = window.CZ;
const ROLE = { owner: 'Dueño', admin: 'Administrador', editor: 'Editor' };
const strong = p => p.length >= 10 && /\d/.test(p) && /[a-záéíóúñ]/i.test(p);
const ADMIN_URL = location.origin + location.pathname;
// Si la foto de un producto importado no carga, muestra la caja (sin onerror en el HTML: Cloudflare lo bloquea por seguridad).
addEventListener('error', e => { const i = e.target; if (i && i.matches && i.matches('img[data-noimg]')) i.replaceWith(Object.assign(document.createElement('span'), { className: 'imp-noimg', textContent: '📦' })); }, true);
let igOk = true, igShared = new Set(), igpOk = true, igPosted = new Map();
let cals = [], calOk = true;
let sharesOk = false, statsSig = '';
let me = null, role = null, deals = [], profiles = [], invites = [], logs = [], settings = {}, comments = [], dstats = {}, socialOk = true, flys = [], flyOk = true, sec = 'res', undo = null, editing = null, booted = false;
let liveCh = null;
const notifyLive = ev => { try { if (liveCh) liveCh.send({ type: 'broadcast', event: ev || 'settings', payload: { t: Date.now() } }); } catch (e) {} };
let mineAt = 0, seenIds = null, liveOn = false;
// Avisa a los otros paneles abiertos y a la tienda que cambió una promoción.
const notifyDeals = () => { mineAt = Date.now(); notifyLive('deals'); };
/* ---------- Apariencia (tema del panel y, si se elige, de la tienda) ---------- */
const TH = window.CZ.theme; let themeSaved = null, themeMissing = false, apDraft = null;
const localTheme = () => { try { return JSON.parse(localStorage.getItem('ofx-theme-local') || 'null'); } catch (e) { return null; } };
TH.apply(TH.cached() || localTheme(), 'panel');
async function loadTheme() {
  const r = await TH.get().catch(() => ({ missing: true, theme: null }));
  themeMissing = r.missing; themeSaved = r.missing ? localTheme() : r.theme;
  TH.apply(themeSaved, 'panel'); if (!$('app').hidden) menuStyle();
}
/* Apariencia: separada en pestañas (Colores, Botones y menú, Tienda y avisos, Instagram) y el ejemplo de la opción que se toca. */
let apExK = 'how', apTab = 'col';
function apTabSet(k) {
  apTab = k;
  for (const b of $('ap-tabs').children) b.setAttribute('aria-selected', b.dataset.t === k);
  for (const x of $('ap').querySelectorAll('.ap-sec')) x.hidden = x.dataset.t !== k;
  if (k === 'ig') { if (apExK !== 'igp') apExK = 'ig'; } else if (k === 'tie' && (apExK === 'ig' || apExK === 'igp')) apExK = 'how';
  $('ap').dataset.tab = k;
}
const AX_PTR = '<svg class="hw-ptr" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5v10.2l-2.2-2.1a1.6 1.6 0 0 0-2.3 2.2l4.6 5a4 4 0 0 0 2.9 1.2h3.6a4 4 0 0 0 4-4v-4.5a1.5 1.5 0 0 0-3 0V11a1.5 1.5 0 0 0-3 0v-.6a1.5 1.5 0 0 0-3 0V3.5a1.5 1.5 0 0 0-3 0z"/></svg>';
const AX_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>';
function apHowEx(v) {
  const S = [['Copia el código y abre Amazon', 'Toca el <b>código</b> para copiarlo y luego <b>«Abrir en Amazon»</b>.'], ['Agrega el producto al carrito', 'Toca <b>Agregar al carrito</b> y luego <b>Proceder al pago</b>.'], ['Pega el código al pagar', 'En <b>«Código de regalo o promocional»</b> pégalo y toca <b>Aplicar</b>.']];
  const ill = '<div class="hw-ill hw-1"><div class="hw-card"><span class="hw-ph"></span><div class="hw-lines"><i></i><i class="s"></i><b>US$19,99</b></div></div><span class="hw-chip">✂ AHORRA20' + AX_PTR + '</span><span class="hw-btn">Abrir en Amazon ↗</span></div>';
  const st = (cmp, only) => '<ol class="hw-steps' + (cmp ? ' cmp' : '') + '">' + S.map((x, i) => only !== undefined && i !== only ? '' : '<li class="hw-st on"><div class="hw-h"><span class="hw-n">' + (i + 1) + '</span><div><b>' + x[0] + '</b><p>' + x[1] + '</p></div></div>' + (!cmp && i === 0 ? ill : '') + '</li>').join('') + '</ol>';
  if (v === 'b') return '<div class="apx-pd"><div class="pd-cuph"><span>Código de descuento</span><span class="howto">' + AX_I + 'Cómo aplicar</span></div><span class="cupon"><i class="cs">✂</i><span>AHORRA20</span></span><div class="howin">' + st(true) + '</div></div>';
  return '<div class="apx-dlg hv-' + v + '"><div class="hw-top"><div><h2>Cómo usar el código</h2><p>3 pasos para que el descuento te salga en Amazon.</p></div><span class="x">✕</span></div><div class="hw-body">' + st(false, v === 'c' ? 0 : undefined) + '</div>' +
    '<div class="hw-foot">' + (v === 'c' ? '<div class="hw-dots"><i class="on"></i><i></i><i></i></div><span class="btn alt">Atrás</span><span class="btn">Siguiente</span>' : '<span class="btn alt">Entendido</span><span class="go hw-go">Abrir en Amazon ↗</span>') + '</div></div>';
}
function apEx(t) {
  const ex = $('ap-ex'); if (!ex) return;
  if (apExK === 'igp') {
    const C = TH.IGCOVS.find(x => x[0] === t.igCov), K = TH.IGTHS.find(x => x[0] === t.igTh);
    ex.style.cssText = TH.varsCss(t);
    ex.innerHTML = '<div class="ap-exh"><b>Ejemplo</b><em>Publicación · portada ' + esc(C ? C[1] : '') + ' · ' + esc(K ? K[1] : '') + '</em><small>carrusel</small></div><div class="ap-exb ap-igx ap-igpx"><canvas id="ap-igcv" width="1080" height="1350"></canvas></div><p class="ap-exc">Así sale la portada con tus promociones más candentes. Al guardar, queda como la portada elegida; en la ventana de la publicación todavía puedes cambiarla.</p>';
    const L = deals.filter(x => x.status === 'pub' && live(x)).sort((x, y) => (y.image_url ? 1 : 0) - (x.image_url ? 1 : 0) || String(y.published_at || y.created_at).localeCompare(String(x.published_at || x.created_at))).slice(0, Number(t.igN) || 5);
    if (window.IG && window.IG.sampleCover) window.IG.sampleCover($('ap-igcv'), L.length ? L : [{ id: '__ej', title: 'Audífonos inalámbricos con cancelación de ruido', price_was: 90, price_now: 55, category: 'audio', store: 'Amazon', shipping: 'prime' }], { cover: t.igCov, lay: t.igLay, theme: t.igTh, bg: t.igBg, settings });
    const row = $('ap-ign').closest('.ap-row');
    if (matchMedia('(max-width:900px)').matches) { if (ex.previousElementSibling !== row) row.after(ex); } else if (ex.parentNode !== $('ap-side')) $('ap-side').appendChild(ex);
    return;
  }
  if (apExK === 'ig') {
    const L = TH.IGLAYS.find(x => x[0] === t.igLay), C = TH.IGTHS.find(x => x[0] === t.igTh), F = TH.IGBGS.find(x => x[0] === t.igBg);
    ex.style.cssText = TH.varsCss(t);
    ex.innerHTML = '<div class="ap-exh"><b>Ejemplo</b><em>Instagram · ' + esc(L ? L[1] : '') + ' · ' + esc(C ? C[1] : '') + (t.igLay === 'clasico' ? '' : ' · fondo ' + esc(F ? F[1].toLowerCase() : '')) + '</em><small>historia</small></div><div class="ap-exb ap-igx"><canvas id="ap-igcv" width="1080" height="1920"></canvas></div><p class="ap-exc">Así sale la historia con una de tus promociones. Al guardar, este queda como el estilo elegido; en la ventana de Instagram todavía puedes cambiarlo para una sola imagen.</p>';
    const d = deals.filter(x => x.status === 'pub' && live(x)).sort((x, y) => (y.image_url ? 1 : 0) - (x.image_url ? 1 : 0) || String(y.published_at || y.created_at).localeCompare(String(x.published_at || x.created_at)))[0] || { id: '__ej', title: 'Audífonos inalámbricos con cancelación de ruido', price_was: 90, price_now: 55, category: 'audio', store: 'Amazon', shipping: 'prime', code: 'AHORRA20' };
    if (window.IG && window.IG.sample) window.IG.sample($('ap-igcv'), d, { lay: t.igLay, theme: t.igTh, bg: t.igBg, dock: t.igDock, dockC: t.igDockC, settings });
    const row = $('ap-igdc').closest('.ap-row');
    if (matchMedia('(max-width:900px)').matches) { if (ex.previousElementSibling !== row) row.after(ex); } else if (ex.parentNode !== $('ap-side')) $('ap-side').appendChild(ex);
    return;
  }
  const how = apExK === 'how', opt = how ? TH.HOWTOS.find(x => x[0] === t.howto) : TH.NOTICES.find(x => x[0] === t.notice);
  ex.style.cssText = TH.varsCss(t);
  ex.innerHTML = '<div class="ap-exh"><b>Ejemplo</b><em>' + (how ? 'Guía «Cómo aplicar»' : 'Aviso al publicar') + ' · ' + esc(opt ? opt[1] : '') + '</em><small>' + (how ? 'en la tienda' : 'en el panel') + '</small></div>' +
    '<div class="ap-exb' + (how ? '' : ' ntc') + '" id="ap-exb">' + (how ? '<div class="apx-ph"><div class="apx-in">' + apHowEx(t.howto) + '</div></div>' : '') + '</div>' +
    '<p class="ap-exc">' + (how ? 'Así lo ve el cliente al tocar «Cómo aplicar». Toca otra opción y el ejemplo cambia.' : 'Este aviso sale al publicar una promoción.') + '</p>';
  if (!how) {
    const d = deals.filter(x => x.status === 'pub').sort((x, y) => String(y.published_at || y.created_at).localeCompare(String(x.published_at || x.created_at)))[0] || { id: '__ej', title: 'Ejemplo: audífonos inalámbricos', price_now: 19.99 };
    if (d.id === '__ej') deals.push(d);
    igOffer(d.id, t.notice, true); const o = $('igoffer');
    if (d.id === '__ej') deals.splice(deals.indexOf(d), 1);
    if (o) { const c = o.cloneNode(true); c.removeAttribute('id'); c.removeAttribute('role'); c.classList.add('igo-ex'); c.setAttribute('aria-hidden', 'true'); $('ap-exb').appendChild(c); o.remove(); }
  }
  // En celular y tablet el ejemplo va debajo de la opción tocada; en PC, al lado, bajo la vista previa.
  const row = $('ap-ntc').closest('.ap-row');
  if (matchMedia('(max-width:900px)').matches) { if (ex.previousElementSibling !== row) row.after(ex); } else if (ex.parentNode !== $('ap-side')) $('ap-side').appendChild(ex);
}
function apRender() {
  if (!$('ap')) return;
  const sp = TH.split(themeSaved), t = apDraft = TH.clean(apDraft || Object.assign({}, sp.panel || sp.store || {}, { scope: 'panel' }));
  const segs = (id, list, val) => { $(id).innerHTML = list.map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === val) + '">' + o[1] + '</button>').join(''); };
  for (const b of $('ap-scope').children) b.setAttribute('aria-pressed', b.dataset.v === t.scope);
  $('ap-th').innerHTML = TH.THEMES.map(p => '<button type="button" data-k="' + p.k + '" aria-pressed="' + (t.main === p.m && t.accent === p.a) + '"><span class="ap-sw"><i style="background:' + p.m + '"></i><i style="background:' + p.a + '"></i></span>' + p.n + '</button>').join('');
  $('ap-m').value = t.main; $('ap-a').value = t.accent;
  segs('ap-mode', TH.MODES, t.mode); segs('ap-btn', TH.BTNS, t.btn); segs('ap-cor', TH.CORNERS, t.corner); segs('ap-ntc', TH.NOTICES, t.notice); segs('ap-menu', TH.MENUS, t.menu); segs('ap-how', TH.HOWTOS, t.howto); segs('ap-igl', TH.IGLAYS, t.igLay); segs('ap-igt', TH.IGTHS, t.igTh); segs('ap-igb', TH.IGBGS, t.igBg); segs('ap-igd', TH.IGDOCKS, t.igDock); segs('ap-igdc', TH.IGDOCKCS, t.igDockC); segs('ap-igc', TH.IGCOVS, t.igCov); segs('ap-ige', TH.IGENDS, t.igEnd); segs('ap-ign', TH.IGNS, t.igN); $('ap-igdc').closest('.ap-row').hidden = t.igDock === 'no';
  for (const b of $('ap-cor').children) b.disabled = t.btn === 'pill';
  $('ap-pv').style.cssText = TH.varsCss(t) + (t.mode === 'auto' ? '' : ';color-scheme:' + t.mode);
  const bc = TH.btnCss(t); $('ap-pv').querySelector('.ap-bt').style.cssText = bc; $('ap-pv').querySelector('.ap-go').style.cssText = bc;
  $('ap-ps-note').textContent = { all: 'Se aplicará al panel y a la tienda (encabezado, botones e "Ir a la oferta").', store: 'Se aplicará solo a la tienda. El panel conserva su tema.', panel: 'Se aplicará solo al panel. La tienda conserva su tema.' }[t.scope] + ' Ahora: panel ' + (sp.panel ? 'personalizado' : 'original') + ' · tienda ' + (sp.store ? 'personalizada' : 'original') + '.';
  $('ap-note').innerHTML = themeMissing ? 'Para guardarlo en la base y usarlo en la tienda, corre <a href="https://github.com/gervipex/gerviofertas/blob/main/supabase/apariencia.sql" target="_blank" rel="noopener">apariencia.sql</a> en Supabase › SQL Editor. Mientras tanto se guarda solo en este navegador.' : 'Cambia los colores y los botones. La vista previa se actualiza sola; nada cambia hasta que toques Guardar.';
  if (!$('ap').dataset.tab) apTabSet(apTab);
  apEx(t);
  const ok = isAdmin(); for (const el of $('ap').querySelectorAll('button,input')) if (!el.closest('.ap-pv') && !el.closest('.ap-ex')) el.disabled = (!ok && !el.closest('#ap-tabs')) || (el.closest('#ap-cor') && t.btn === 'pill');
}

/* ---------- Resumen: tableros y gráficas ---------- */
/* GerviOfertas · tableros y gráficas del Resumen del panel.
   Usa las variables del panel (deals, dstats, comments, logs, igRows…) que define admin.js. */
const DASH = { range: 30, metric: 'clicks', top: 'clicks', daily: null, ranged: null, rangedFor: 0 };
const dDay = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
const dFmt = n => Number(n || 0).toLocaleString('es-CO');
const dEsc = s => esc(String(s == null ? '' : s));
// Paleta categórica validada (orden fijo; cada grupo de categorías conserva su color).
const dPal = () => TH.isDark()
  ? ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263']
  : ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const SV = p => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const DM = [
  { k: 'clicks', l: 'Clics a la tienda', s: 'clics', db: 1, ic: SV('<path d="M9 3v10l3-3 2 5 2-1-2-5h4z"/>') },
  { k: 'views', l: 'Vistas de promociones', s: 'vistas', db: 1, ic: SV('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>') },
  { k: 'likes', l: 'Me gusta', s: 'me gusta', db: 1, ic: SV('<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>') },
  { k: 'comments', l: 'Comentarios', s: 'comentarios', ic: SV('<path d="M4 5h16v11H9l-5 4z"/>') },
  { k: 'pub', l: 'Promociones publicadas', s: 'publicadas', ic: SV('<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>') },
  { k: 'ig', l: 'Historias en Instagram', s: 'historias', ic: SV('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>') }
];

async function dashLoad(onlyRange) {
  if (!db) return;
  const safe = p => p.then(r => r, e => ({ error: e }));
  const [a, b] = await Promise.all([onlyRange ? { data: DASH.daily } : safe(db.rpc('admin_daily', { days: 180 })), safe(db.rpc('admin_deal_range', { days: DASH.range }))]);
  if (!onlyRange) DASH.daily = a.error ? null : a.data || [];
  DASH.ranged = b.error ? null : Object.fromEntries((b.data || []).map(r => [r.deal_id, r]));
  DASH.rangedFor = DASH.range;
}
// Días de la ventana (actual y anterior) en hora de Colombia.
function dDays(n, back = 0) {
  const out = [], now = Date.now();
  for (let i = n - 1 + back; i >= back; i--) out.push(dDay(now - i * 864e5));
  return out;
}
function dCounts(k) {
  const m = {};
  const add = (t, v = 1) => { if (!t) return; const d = dDay(t); m[d] = (m[d] || 0) + v; };
  if (DM.find(x => x.k === k).db) { if (!DASH.daily) return null; for (const r of DASH.daily) m[r.day] = Number(r[k]) || 0; return m; }
  if (k === 'comments') { if (DASH.daily) { for (const r of DASH.daily) m[r.day] = Number(r.comments) || 0; return m; } comments.filter(c => !c.hidden).forEach(c => add(c.created_at)); }
  if (k === 'pub') deals.filter(d => d.status === 'pub').forEach(d => add(d.published_at || d.created_at));
  if (k === 'ig') (window.igRows || []).forEach(r => add(r.shared_at));
  return m;
}
const dTotal = k => { const s = Object.values(dstats); if (k === 'pub') return deals.filter(d => d.status === 'pub' && live(d)).length; if (k === 'ig') return (window.igRows || []).length; return s.reduce((a, r) => a + Number(r[k] || 0), 0); };

function spark(vals, w = 120, h = 34) {
  const mx = Math.max(1, ...vals), st = w / Math.max(1, vals.length - 1);
  const pts = vals.map((v, i) => (i * st).toFixed(1) + ',' + (h - 3 - v / mx * (h - 6)).toFixed(1)).join(' ');
  return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,' + h + ' ' + pts + ' ' + w + ',' + h + '" class="sa"/><polyline points="' + pts + '" class="sl"/></svg>';
}

function renderDash() {
  if (!$('d-line') || !$('kpis')) return; // página vieja en caché: sin tableros
  const n = DASH.range, cur = dDays(n), prev = dDays(n, n);
  for (const b of document.querySelectorAll('#d-range [data-r]')) b.setAttribute('aria-pressed', +b.dataset.r === n);
  $('d-hello').textContent = 'Hola, ' + ((me && me.name) || 'equipo').split(' ')[0];
  // Indicadores
  $('kpis').innerHTML = DM.map(m => {
    const c = dCounts(m.k);
    if (!c) return '<button type="button" class="dk" data-m="' + m.k + '" aria-pressed="' + (DASH.metric === m.k) + '"><span class="dk-i">' + m.ic + '</span><span class="dk-l">' + m.l + '</span><b>' + dFmt(dTotal(m.k)) + '</b><small class="dk-n">en total · activa estadisticas.sql para verlo por día</small></button>';
    const v = cur.map(d => c[d] || 0), a = v.reduce((x, y) => x + y, 0), b = prev.reduce((x, d) => x + (c[d] || 0), 0);
    const ch = b ? Math.round((a - b) / b * 100) : a ? null : 0;
    const delta = ch === null ? '<small class="dk-d up">▲ nuevo</small>' : '<small class="dk-d ' + (ch > 0 ? 'up' : ch < 0 ? 'down' : '') + '">' + (ch > 0 ? '▲ ' : ch < 0 ? '▼ ' : '') + Math.abs(ch) + '% vs. ' + n + ' días antes</small>';
    return '<button type="button" class="dk" data-m="' + m.k + '" aria-pressed="' + (DASH.metric === m.k) + '"><span class="dk-i">' + m.ic + '</span><span class="dk-l">' + m.l + '</span><b>' + dFmt(a) + '</b>' + delta + spark(v) + '</button>';
  }).join('');
  dLine();
  dDonut();
  dTop();
  dFunnel();
  dBars('d-off', [[0, 20, 'Menos de 20%'], [20, 40, '20 a 39%'], [40, 60, '40 a 59%'], [60, 80, '60 a 79%'], [80, 101, '80% o más']].map(r => [r[2], deals.filter(d => d.status === 'pub' && live(d) && window.CZ.pct(d) >= r[0] && window.CZ.pct(d) < r[1]).length]), 'col');
  const stores = {}; for (const d of deals.filter(d => d.status === 'pub' && live(d))) { const s = d.store || 'Amazon'; stores[s] = (stores[s] || 0) + 1; }
  dBars('d-store', Object.entries(stores).sort((a, b) => b[1] - a[1]).slice(0, 6));
  dTodo();
  dSoon();
}

// Gráfica de línea con área: un indicador a la vez, con guía y tooltip al pasar el dedo o el mouse.
function dLine() {
  const box = $('d-line'), m = DM.find(x => x.k === DASH.metric), c = dCounts(m.k), days = dDays(DASH.range);
  $('d-line-h').textContent = m.l + ' por día';
  $('d-line-tabs').innerHTML = DM.map(x => '<button type="button" data-m="' + x.k + '" aria-pressed="' + (x.k === m.k) + '">' + x.s[0].toUpperCase() + x.s.slice(1) + '</button>').join('');
  if (!c) { box.innerHTML = '<div class="d-empty"><b>Falta activar las estadísticas por día.</b><span>Corre <a href="https://github.com/gervipex/gerviofertas/blob/main/supabase/estadisticas.sql" target="_blank" rel="noopener">estadisticas.sql</a> en Supabase › SQL Editor. Desde ese momento se empiezan a contar las vistas y los clics de cada día.</span></div>'; return; }
  const v = days.map(d => c[d] || 0), W = Math.max(280, box.clientWidth), H = 240, L = 36, R = 12, T = 14, B = 28;
  let mx = Math.max(4, ...v); const stp = Math.pow(10, Math.floor(Math.log10(mx))) / (mx / Math.pow(10, Math.floor(Math.log10(mx))) > 5 ? 1 : 2); mx = Math.ceil(mx / stp) * stp;
  const x = i => L + i * (W - L - R) / Math.max(1, v.length - 1), y = val => T + (H - T - B) * (1 - val / mx);
  const grid = [0, .25, .5, .75, 1].map(f => { const val = Math.round(mx * f); return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(val) + '" y2="' + y(val) + '" class="gl"/><text x="' + (L - 8) + '" y="' + (y(val) + 4) + '" text-anchor="end" class="ax">' + dFmt(val) + '</text>'; }).join('');
  const every = Math.ceil(v.length / Math.max(2, Math.floor((W - L) / 64)));
  const xl = days.map((d, i) => (i % every && i !== v.length - 1) || (i !== v.length - 1 && v.length - 1 - i < every * .7) ? '' : '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === v.length - 1 ? 'end' : 'middle') + '" class="ax">' + dShort(d) + '</text>').join('');
  const pts = v.map((val, i) => x(i).toFixed(1) + ',' + y(val).toFixed(1)).join(' ');
  const tot = v.reduce((a, b) => a + b, 0), best = v.indexOf(Math.max(...v));
  $('d-line-sum').innerHTML = '<b>' + dFmt(tot) + '</b> ' + m.s + ' en ' + DASH.range + ' días' + (tot ? ' · mejor día: <b>' + dShort(days[best]) + '</b> (' + dFmt(v[best]) + ')' : '');
  box.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="' + dEsc(m.l) + ' por día"><defs><linearGradient id="dgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--d1)" stop-opacity=".28"/><stop offset="1" stop-color="var(--d1)" stop-opacity="0"/></linearGradient></defs>' + grid + xl +
    '<polygon points="' + x(0) + ',' + y(0) + ' ' + pts + ' ' + x(v.length - 1) + ',' + y(0) + '" fill="url(#dgr)"/><polyline points="' + pts + '" class="ln"/>' +
    '<line class="cx" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" hidden/><circle class="cd" r="5" hidden/><rect class="hit" x="' + L + '" y="0" width="' + (W - L - R) + '" height="' + H + '" fill="transparent"/></svg><div class="tip" hidden></div>';
  const svg = box.querySelector('svg'), tip = box.querySelector('.tip'), cx = svg.querySelector('.cx'), cd = svg.querySelector('.cd');
  const show = ev => {
    const r = svg.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
    const i = Math.max(0, Math.min(v.length - 1, Math.round((px - L) / ((W - L - R) / Math.max(1, v.length - 1)))));
    cx.setAttribute('x1', x(i)); cx.setAttribute('x2', x(i)); cx.hidden = false; cd.setAttribute('cx', x(i)); cd.setAttribute('cy', y(v[i])); cd.hidden = false;
    tip.innerHTML = '<small>' + dLong(days[i]) + '</small><b>' + dFmt(v[i]) + ' ' + m.s + '</b>'; tip.hidden = false;
    tip.style.left = Math.min(W - tip.offsetWidth - 4, Math.max(4, x(i) - tip.offsetWidth / 2)) + 'px'; tip.style.top = Math.max(0, y(v[i]) - tip.offsetHeight - 12) + 'px';
  };
  const hide = () => { tip.hidden = cx.hidden = cd.hidden = true; };
  const hit = svg.querySelector('.hit');
  hit.addEventListener('mousemove', show); hit.addEventListener('touchstart', show, { passive: true }); hit.addEventListener('touchmove', show, { passive: true });
  hit.addEventListener('mouseleave', hide); hit.addEventListener('touchend', () => setTimeout(hide, 1500));
}
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const dShort = d => +d.slice(8) + ' ' + MES[+d.slice(5, 7) - 1];
const dLong = d => new Date(d + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

// Dona: promociones activas por grupo de categorías.
function dDonut() {
  const G = window.CZ.GROUPS, pal = dPal(), act = deals.filter(d => d.status === 'pub' && live(d));
  const rows = G.map((g, i) => ({ l: g[1], n: act.filter(d => window.CZ.groupOf(d.category) === g).length, c: pal[i], subs: g[3] })).filter(r => r.n);
  const tot = rows.reduce((a, r) => a + r.n, 0), C = 2 * Math.PI * 62;
  let off = 0;
  const segs = rows.map((r, i) => { const len = r.n / tot * C, s = '<circle class="sg" data-i="' + i + '" r="62" cx="80" cy="80" stroke="' + r.c + '" stroke-dasharray="' + Math.max(0, len - (rows.length > 1 ? 2 : 0)).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>'; off += len; return s; }).join('');
  $('d-donut').innerHTML = tot ? '<div class="dn"><svg viewBox="0 0 160 160" role="img" aria-label="Promociones activas por categoría"><g transform="rotate(-90 80 80)">' + segs + '</g></svg><div class="dn-c"><b id="dn-v">' + tot + '</b><span id="dn-l">activas</span></div></div><ul class="lg">' +
    rows.map((r, i) => '<li data-i="' + i + '"><i style="background:' + r.c + '"></i><span>' + dEsc(r.l) + '</span><b>' + r.n + '</b><small>' + Math.round(r.n / tot * 100) + '%</small></li>').join('') + '</ul>' : '<div class="d-empty">Aún no hay promociones activas.</div>';
  const pick = i => {
    for (const el of document.querySelectorAll('#d-donut [data-i]')) el.classList.toggle('dim', i !== null && +el.dataset.i !== i);
    $('dn-v').textContent = i === null ? tot : rows[i].n; $('dn-l').textContent = i === null ? 'activas' : rows[i].l;
  };
  for (const el of document.querySelectorAll('#d-donut [data-i]')) { el.addEventListener('mouseenter', () => pick(+el.dataset.i)); el.addEventListener('mouseleave', () => pick(null)); el.addEventListener('click', () => pick(+el.dataset.i)); }
}

// Top 6 promociones según el indicador elegido.
function dTop() {
  const k = DASH.top, R = DASH.ranged, useR = (k === 'clicks' || k === 'views') && R;
  for (const b of document.querySelectorAll('#d-top-tabs [data-t]')) b.setAttribute('aria-pressed', b.dataset.t === k);
  const val = d => useR ? Number((R[d.id] || {})[k] || 0) : Number((dstats[d.id] || {})[k] || 0);
  const v = deals.filter(d => d.status === 'pub').map(d => [d, val(d)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6);
  $('d-top-note').textContent = useR ? 'En los últimos ' + DASH.range + ' días' : k === 'views' ? 'Activa estadisticas.sql para contar vistas' : 'Desde que se publicaron';
  const mx = v.length ? v[0][1] : 1;
  $('d-top').innerHTML = v.length ? v.map((x, i) => '<a class="tr" href="./#p-' + dEsc(x[0].id) + '" target="_blank" rel="noopener" title="Ver en la tienda"><span class="tr-n">' + (i + 1) + '</span><span class="tr-t">' + dEsc(x[0].title) + '</span><span class="tr-b"><i style="width:' + Math.max(3, x[1] / mx * 100) + '%"></i></span><b>' + dFmt(x[1]) + '</b></a>').join('') : '<div class="d-empty">Todavía no hay datos para este ranking.</div>';
}

// Embudo: vistas → clics → me gusta en el rango.
function dFunnel() {
  const c = dCounts('views'), n = DASH.range, days = dDays(n);
  const sum = k => { const m = dCounts(k); return m ? days.reduce((a, d) => a + (m[d] || 0), 0) : null; };
  const vw = c ? sum('views') : null, cl = c ? sum('clicks') : dTotal('clicks'), lk = c ? sum('likes') : dTotal('likes');
  const rows = [['Vieron una promoción', vw], ['Fueron a la tienda', cl], ['Dieron me gusta', lk]].filter(r => r[1] !== null), mx = Math.max(1, ...rows.map(r => r[1]));
  $('d-fun').innerHTML = rows.map(r => '<div class="fr"><span>' + r[0] + '</span><div class="fb"><i style="width:' + Math.max(2, r[1] / mx * 100) + '%"></i><b>' + dFmt(r[1]) + '</b></div></div>').join('') +
    (vw ? '<p class="conv"><b>' + (cl / vw * 100).toFixed(1).replace('.', ',') + '%</b> de las vistas terminan en un clic a la tienda</p>' : '<p class="meta">' + (c ? 'Aún no hay vistas en este rango.' : 'Con estadisticas.sql verás cuántas vistas se vuelven clics.') + '</p>');
}

function dBars(id, rows, mode) {
  const mx = Math.max(1, ...rows.map(r => r[1]));
  $(id).innerHTML = !rows.length ? '<div class="d-empty">Sin datos todavía.</div>' : mode === 'col'
    ? '<div class="cols5">' + rows.map(r => '<div class="cc" title="' + dEsc(r[0]) + ': ' + r[1] + '"><b>' + r[1] + '</b><i style="height:' + (r[1] ? Math.max(3, r[1] / mx * 100) : 0) + '%"></i><span>' + dEsc(r[0]) + '</span></div>').join('') + '</div>'
    : rows.map(r => '<div class="hb"><span>' + dEsc(r[0]) + '</span><div><i style="width:' + Math.max(3, r[1] / mx * 100) + '%"></i></div><b>' + r[1] + '</b></div>').join('');
}

// Pendientes del día, con atajos.
function dTodo() {
  const act = deals.filter(d => d.status === 'pub' && live(d)), pend = deals.filter(d => d.status === 'pend');
  const noIg = act.filter(d => !igShared.has(d.id)).length, old = deals.filter(d => d.status === 'pub' && !live(d)).length, noExp = act.filter(d => !d.expires_on).length;
  const rows = [
    [pend.length, 'envíos esperando tu revisión', 'Revisar', 'data-go="rev"', 'hot'],
    [noIg, 'promociones sin compartir en Instagram', 'Compartir', 'data-dig', 'ig'],
    [old, 'promociones vencidas que siguen guardadas', 'Ver', 'data-go="pro" data-pst="exp"', ''],
    [noExp, 'activas sin fecha de vencimiento', 'Ver', 'data-go="pro"', '']
  ].filter(r => r[0]);
  $('d-todo').innerHTML = rows.length ? rows.map(r => '<div class="td ' + r[4] + '"><b>' + r[0] + '</b><span>' + r[1] + '</span><button type="button" class="btn alt" ' + r[3] + '>' + r[2] + '</button></div>').join('') : '<div class="d-ok">Todo al día. No hay nada pendiente.</div>';
}

function dSoon() {
  const v = deals.filter(d => d.status === 'pub' && live(d) && d.expires_on && daysLeft(d.expires_on) <= 14).sort((a, b) => a.expires_on.localeCompare(b.expires_on)).slice(0, 6);
  $('res-exp').innerHTML = v.length ? v.map(d => { const n = daysLeft(d.expires_on), t = n <= 1 ? 'crit' : n <= 3 ? 'warn' : ''; return '<li><span>' + dEsc(d.title) + '</span><time class="dd ' + t + '">' + (n <= 0 ? 'Vence hoy' : n === 1 ? 'Mañana' : 'En ' + n + ' días') + '</time></li>'; }).join('') : '<li><span class="meta">Ninguna promoción vence en las próximas dos semanas.</span></li>';
}

document.addEventListener('click', async e => {
  const k = e.target.closest('#kpis [data-m], #d-line-tabs [data-m]'); if (k) { DASH.metric = k.dataset.m; renderDash(); if (k.closest('#kpis')) $('d-line-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
  const r = e.target.closest('#d-range [data-r]'); if (r) { DASH.range = +r.dataset.r; renderDash(); await dashLoad(true); renderDash(); return; }
  const t = e.target.closest('#d-top-tabs [data-t]'); if (t) { DASH.top = t.dataset.t; dTop(); return; }
  if (e.target.closest('[data-dig]')) { $('ig-batch').click(); return; }
  const p = e.target.closest('[data-pst]'); if (p) { $('pst').value = p.dataset.pst; $('pst').dispatchEvent(new Event('change')); }
});
let dRz; addEventListener('resize', () => { clearTimeout(dRz); dRz = setTimeout(() => { if (sec === 'res' && !$('s-res').hidden) dLine(); }, 150); });


if (!ready) { $('boot').hidden = true; $('login').hidden = true; $('setup').hidden = false; $('setup-url').textContent = ADMIN_URL; }

/* ---------- Inicio de sesión ---------- */
let mode = 'in';
const MODES = {
  in: ['Entrar al panel', 'Acceso solo para el equipo.', 'Entrar'],
  up: ['Crear tu cuenta', 'Usa el mismo correo con el que te invitaron.', 'Crear cuenta'],
  forgot: ['Recuperar contraseña', 'Te enviaremos un enlace a tu correo para elegir una nueva.', 'Enviar enlace'],
  recover: ['Elige una nueva contraseña', 'Mínimo 10 caracteres, con letras y números.', 'Guardar contraseña'],
  mfa: ['Verificación en dos pasos', 'Abre tu app autenticadora y escribe el código.', 'Verificar'],
  noaccess: ['Tu cuenta no tiene acceso', 'Esta cuenta no está en el equipo. Pide al dueño que te invite con este correo.', '']
};
function setMode(m, msg) {
  mode = m; const [t, h, b] = MODES[m];
  $('ltitle').textContent = m === 'in' ? greet() : t; $('lhelp').textContent = m === 'in' ? 'Entra con tu correo del equipo.' : h; $('lbtn-t').textContent = b; $('lbtn').hidden = !b;
  loginMsg(msg);
  for (const el of document.querySelectorAll('#fl [data-m]')) el.hidden = !el.dataset.m.split(' ').includes(m);
  $('l-pass').autocomplete = m === 'in' ? 'current-password' : 'new-password';
  $('boot').hidden = true; $('login').hidden = false; $('app').hidden = true;
  if (m === 'in' && !$('l-email').value) { try { $('l-email').value = localStorage.getItem('ofx-login-email') || ''; } catch (e) {} }
  const f = document.querySelector('#fl label:not([hidden]) input' + (m === 'in' && $('l-email').value ? ':not(#l-email)' : '')); if (f) f.focus();
  loginExtras();
}
// Detalles de la pantalla de entrada: saludo según la hora, colores de Apariencia y cifras de la tienda.
function greet() { const h = new Date().getHours(); return (h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches') + ' 👋'; }
let lpDone = false;
function loginExtras() {
  if (lpDone || !db) return; lpDone = true;
  loadTheme().catch(() => {});
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const n = q => q.then(r => (r.error ? null : r.count), () => null);
  const base = () => db.from('deals').select('id', { count: 'exact', head: true }).eq('status', 'pub');
  Promise.all([n(base()), n(base().neq('code', '').not('code', 'is', null)), n(base().gte('published_at', since))]).then(([a, c, w]) => {
    const fmt = x => x >= 1000 ? (x / 1000).toFixed(1).replace('.0', '').replace('.', ',') + ' mil' : String(x);
    const items = [[a, 'promociones activas'], [c, 'con código de descuento'], [w, 'nuevas esta semana']].filter(x => x[0] != null);
    if (!items.length) return;
    $('lp-stats').innerHTML = items.map(x => '<div><b>' + fmt(x[0]) + '</b><span>' + x[1] + '</span></div>').join('');
    $('lp-stats').hidden = false;
  });
}
// La parte de color sigue al mouse (luz y etiquetas que se mueven un poco).
{
  const art = document.querySelector('.lp-art'); let raf = 0, ev = null;
  if (art && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    art.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ev = e; if (!raf) raf = requestAnimationFrame(() => {
      raf = 0; const r = art.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      art.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); art.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      art.style.setProperty('--px', (x - .5).toFixed(3)); art.style.setProperty('--py', (y - .5).toFixed(3));
    }); });
    art.addEventListener('pointerleave', () => { art.style.setProperty('--px', 0); art.style.setProperty('--py', 0); });
  }
}
document.querySelectorAll('[data-eye]').forEach(b => b.addEventListener('click', () => {
  const i = $(b.dataset.eye), show = i.type === 'password';
  i.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña'); i.focus();
}));
for (const id of ['l-pass', 'l-pass2']) for (const ev of ['keydown', 'keyup']) $(id).addEventListener(ev, e => { if (e.getModifierState) $('lp-caps').hidden = !e.getModifierState('CapsLock'); });
document.querySelectorAll('[data-to]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.to)));
$('l-out').addEventListener('click', () => logout());
// Al escribir (o pegar) los 6 dígitos del segundo paso, se verifica solo.
$('l-code').addEventListener('input', e => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); if (v !== e.target.value) e.target.value = v; if (v.length === 6 && mode === 'mfa' && !$('lbtn').disabled) $('fl').requestSubmit(); });

$('fl').addEventListener('submit', async e => {
  e.preventDefault(); if (!db) return;
  const err = m => { loginMsg(m); };
  const email = $('l-email').value.trim().toLowerCase(), p = $('l-pass').value;
  $('lbtn').disabled = true;
  try {
    if (mode === 'in') {
      busy('Entrando…');
      const { error } = await again(() => db.auth.signInWithPassword({ email, password: p }));
      if (error) return err(error);
      try { $('l-remember').checked ? localStorage.setItem('ofx-login-email', email) : localStorage.removeItem('ofx-login-email'); } catch (e) {}
      await afterSignIn();
    } else if (mode === 'up') {
      if (!email) return err('Escribe tu correo.');
      if (!strong(p)) return err('Usa al menos 10 caracteres, con letras y números.');
      if (p !== $('l-pass2').value) return err('Las contraseñas no coinciden.');
      const { data, error } = await db.auth.signUp({ email, password: p, options: { data: { name: $('l-name').value.trim() }, emailRedirectTo: ADMIN_URL } });
      if (error) return err(error);
      if (data.session) await afterSignIn();
      else setMode('in', 'Te enviamos un correo para confirmar tu cuenta. Ábrelo y luego entra aquí.');
    } else if (mode === 'forgot') {
      const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: ADMIN_URL });
      if (error) return err(error);
      setMode('in', 'Si ese correo está registrado, te llegará un enlace para cambiar la contraseña.');
    } else if (mode === 'recover') {
      if (!strong(p)) return err('Usa al menos 10 caracteres, con letras y números.');
      if (p !== $('l-pass2').value) return err('Las contraseñas no coinciden.');
      const { error } = await db.auth.updateUser({ password: p });
      if (error) return err(error);
      toast('Contraseña actualizada'); await afterSignIn();
    } else if (mode === 'mfa') {
      const code = $('l-code').value.replace(/\D/g, '');
      if (code.length !== 6) return err('Escribe los 6 dígitos que muestra tu app.');
      busy('Verificando…');
      const fid = await (mfaFactor || mfaPrefetch());
      if (!fid) return err('No encontramos tu verificación en dos pasos.');
      const { error } = await again(() => db.auth.mfa.challengeAndVerify({ factorId: fid, code }));
      if (error) return err(isNet(error) ? error : { message: 'Código incorrecto o vencido. Espera el siguiente código de tu app e intenta otra vez.', raw: error });
      $('l-code').value = ''; mfaFactor = null; await afterSignIn();
    }
  } finally { busy(''); $('lbtn').disabled = false; $('l-pass').value = ''; $('l-pass2').value = ''; $('lp-caps').hidden = true; for (const id of ['l-pass', 'l-pass2']) $(id).type = 'password'; }
});

// Entrada más rápida: el factor del segundo paso se busca apenas se pide el código, el usuario sale de la sesión guardada
// (sin otra consulta) y mientras carga el panel se ve «Cargando el panel…» en vez del formulario quieto.
let mfaFactor = null;
// Errores de conexión pasajeros (datos móviles, Wi-Fi que se cae): se reintenta una vez antes de mostrar el error.
const isNet = e => !!e && /Failed to fetch|NetworkError|Load failed|AuthRetryableFetchError|network|timed? ?out|ECONN|50[234]/i.test((e.message || e.error_description || '') + ' ' + (e.name || '') + ' ' + (e.status || ''));
async function again(fn) { let r; try { r = await fn(); } catch (e) { r = { error: e }; } if (!r || !isNet(r.error)) return r; await new Promise(ok => setTimeout(ok, 900)); try { return await fn(); } catch (e) { return { error: e }; } }
// Mensaje de la pantalla de entrada: en palabras simples y, debajo, el detalle técnico para poder mandarlo en una captura.
function loginMsg(m) {
  const el = $('lerr'); if (!m) { el.textContent = ''; return; }
  if (typeof m === 'string') { el.textContent = m; return; }
  const raw = m.raw || m, rt = String((raw && (raw.message || raw.error_description)) || raw || ''), t = m.raw ? m.message : humanError(m);
  el.innerHTML = esc(t) + (rt && rt !== t ? '<small class="lerr-d">Detalle: ' + esc(rt.slice(0, 160)) + (raw && raw.status ? ' (' + esc(raw.status) + ')' : '') + '</small>' : '');
  try { localStorage.setItem('ofx-login-err', JSON.stringify({ at: new Date().toISOString(), t, d: rt })); } catch (e) {}
}
const mfaPrefetch = () => (mfaFactor = db.auth.mfa.listFactors().then(({ data: f }) => { const x = f && f.totp && (f.totp.find(t => t.status === 'verified') || f.totp[0]); return x ? x.id : null; }, () => null));
function busy(t) { const b = $('lbtn'); b.classList.toggle('busy', !!t); if (t) $('lbtn-t').textContent = t; else if (MODES[mode]) $('lbtn-t').textContent = MODES[mode][2]; }
async function afterSignIn() {
  const { data: aal } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') { mfaPrefetch(); return setMode('mfa'); }
  let [{ data: r, error }, { data: ss }] = await Promise.all([again(() => db.rpc('touch_login')), db.auth.getSession()]);
  // Sesión vieja (token vencido o usado en otra pestaña): se renueva una vez; si no sirve, se sale y se pide entrar de nuevo.
  if (error && !isNet(error)) {
    const rf = await db.auth.refreshSession().catch(e => ({ error: e }));
    if (!rf.error) ({ data: r, error } = await db.rpc('touch_login'));
    if (error) { await db.auth.signOut({ scope: 'local' }).catch(() => {}); return setMode('in', { message: 'Tu sesión venció. Vuelve a entrar.', raw: error }); }
  }
  if (error) return setMode('in', error);
  if (!r) return setMode('noaccess');
  role = r;
  me = ss && ss.session && ss.session.user;
  if (!me) { const { data: u } = await db.auth.getUser(); me = u.user; }
  $('login').hidden = true; $('boot').hidden = false;
  try { await loadAll(); boot(); } catch (e) { setMode('in', e); }
}
async function logout(msg) {
  try { sessionStorage.removeItem('ofx-last'); } catch (e) {}
  await db.auth.signOut(); me = null; role = null; booted = false; clearTimeout(idle);
  setMode('in', msg || '');
}
let idle;
const IDLE = 30 * 60000;
const bump = () => { if (!role) return; try { sessionStorage.setItem('ofx-last', Date.now()); } catch (e) {} clearTimeout(idle); idle = setTimeout(() => logout('Sesión cerrada por inactividad'), IDLE); };
for (const ev of ['click', 'keydown', 'scroll', 'touchstart']) addEventListener(ev, bump, { passive: true });
// Si el computador estuvo suspendido o la pestaña en segundo plano más de 30 minutos, cerrar al volver.
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !role) return; const last = Number(sessionStorage.getItem('ofx-last') || 0); if (last && Date.now() - last > IDLE) logout('Sesión cerrada por inactividad'); });
$('a-out').addEventListener('click', () => logout('Sesión cerrada'));

/* ---------- Datos ---------- */
const isAdmin = () => role === 'owner' || role === 'admin';
// Orden de los banners que se acaba de cambiar aquí: manda sobre lo que llegue de la base hasta que quede guardado.
let flyOrder = null, flyVer = 0, flySaving = false;
const flySorted = rows => { const at = new Map(flyOrder.map((id, i) => [id, i])), n = f => at.has(f.id) ? at.get(f.id) : 1e6; return rows.slice().sort((a, b) => n(a) - n(b)); };
async function loadAll() {
  const flyV0 = flyVer;
  const q = [
    db.from('deals').select('*').order('created_at', { ascending: false }).limit(1000),
    db.from('activity').select('*').order('at', { ascending: false }).limit(150),
    window.CZ.getSettings(),
    db.from('profiles').select('*').order('created_at')
  ];
  if (isAdmin()) q.push(db.from('invitations').select('*').order('created_at', { ascending: false }));
  const soc = Promise.all([
    db.from('comments').select('id,deal_id,name,body,hidden,created_at').order('created_at', { ascending: false }).limit(300),
    db.rpc('deal_stats'),
    db.rpc('share_counts').then(r => r, e => ({ error: e }))
  ]).catch(e => [{ error: e }, { error: e }, { error: e }]);
  const igq = db.from('ig_shares').select('deal_id,shared_at').then(r => r, e => ({ error: e }));
  const igpq = db.from('ig_posts').select('deal_id,posted_at').then(r => r, e => ({ error: e }));
  const flq = db.from('flyers').select('*').order('position').order('created_at').then(r => r, e => ({ error: e }));
  const caq = db.from('calendario').select('*').order('day').then(r => r, e => ({ error: e }));
  const [[d, a, s, p, i], [c, st, shq], fl, ig, ca, igp] = await Promise.all([Promise.all(q), soc, flq, igq, caq, igpq, dashLoad().catch(() => {}), loadTheme()]);
  calOk = !ca.error; cals = ca.data || [];
  igOk = !ig.error; igShared = new Set((ig.data || []).map(r => r.deal_id)); window.igRows = ig.data || [];
  igpOk = !(igp && igp.error); igPosted = new Map(((igp && igp.data) || []).map(r => [r.deal_id, r.posted_at]));
  flyOk = !fl.error; flys = fl.data || [];
  if (flyOrder && (flySaving || flyV0 !== flyVer)) flys = flySorted(flys); // esta lectura empezó antes de guardar el orden
  // Franjas de promo cuyo día ya pasó: se apagan solas (la tienda ya no las muestra desde la medianoche).
  const old = flys.filter(f => f.active && window.FLY && window.FLY.isStrip(f) && !window.FLY.stripLive(f));
  if (old.length) { for (const f of old) f.active = false; db.from('flyers').update({ active: false }).in('id', old.map(f => f.id)).then(() => {}, () => {}); }
  socialOk = !c.error;
  comments = c.data || [];
  dstats = {}; for (const r of (st.data || [])) dstats[r.deal_id] = r;
  sharesOk = !!shq && !shq.error; for (const r of ((shq && shq.data) || [])) { (dstats[r.deal_id] = dstats[r.deal_id] || {}).shares = r.shares; }
  statsSig = JSON.stringify(st.data || []) + JSON.stringify((shq && shq.data) || []);
  if (d.error) toast(humanError(d.error));
  deals = (d.data || []).map(x => x.shipping === 'prime' ? Object.assign(x, { shipping: 'gratis' }) : x); logs = a.data || []; settings = s.data || {}; profiles = p.data || []; invites = (i && i.data) || [];
  if (['Codigazo', 'Ofertix'].includes(settings.site) && (role === 'owner' || role === 'admin')) { const u = await db.from('settings').update({ site: 'GerviOfertas' }).eq('id', 1); if (!u.error) settings.site = 'GerviOfertas'; }
  if (!settings.site || ['Codigazo', 'Ofertix'].includes(settings.site)) settings.site = 'GerviOfertas';
  for (const el of document.querySelectorAll('.site-name')) window.CZ.brandName(el, settings.site || 'GerviOfertas');
  document.title = 'Panel · ' + (settings.site || 'GerviOfertas');
}
let reloadT;
// Me gusta, comentarios y clics desde la tienda: recarga en silencio sin cerrar lo que estés editando.
let socialT = null;
const socialSoon = () => { if (!role) return; clearTimeout(socialT); socialT = setTimeout(async () => { await loadAll(); if (!document.querySelector('dialog[open]')) renderAdmin(); }, 800); };
const reloadSoon = () => { if (!role) return; clearTimeout(reloadT); reloadT = setTimeout(async () => { await loadAll(); renderAdmin(); newDealsCheck(); }, 600); };
// Cuando otra cuenta publica o envía una promoción, la avisamos aquí sin recargar.
function newDealsCheck() {
  const ids = new Set(deals.map(d => d.id));
  if (seenIds && Date.now() - mineAt > 4000) {
    const fresh = deals.filter(d => !seenIds.has(d.id));
    if (fresh.length) { const d = fresh[0]; toast(fresh.length > 1 ? '🆕 Llegaron ' + fresh.length + ' promociones nuevas' : (d.status === 'pend' ? '🆕 Nueva para revisar: ' : '🆕 Nueva promoción: ') + (d.title || '').slice(0, 50)); }
  }
  seenIds = ids;
}

/* ---------- Navegación ---------- */
const IC = { res: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>', rev: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', pro: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>', new: '<path d="M12 5v14M5 12h14"/>', usr: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6"/>', act: '<path d="M3 12h4l3 8 4-16 3 8h4"/>', com: '<path d="M4 5h16v11H9l-5 4z"/>', fly: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>', me: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', cfg: '<circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M1 12h4M19 12h4M4.2 19.8 7 17M17 7l2.8-2.8"/>' };
const SECS = [['res', 'Resumen', 'Cómo va todo hoy'], ['rev', 'Por revisar', 'Envíos de visitantes esperando aprobación'], ['pro', 'Promociones', 'Todas las promociones, en cualquier estado'], ['new', 'Publicar', 'Monta una promoción sin pasar por revisión'], ['cal', 'Calendario', 'Días de bancos y eventos de Amazon para Colombia, para que no se te pase ninguno'], ['usr', 'Equipo', 'Quién puede entrar al panel y qué puede hacer', 1], ['fly', 'Banners', 'Los anuncios que rotan arriba en la página'], ['com', 'Comentarios', 'Lo que escriben los visitantes. Oculta o borra lo que no sirva'], ['act', 'Actividad', 'Quién hizo qué, y cuándo'], ['me', 'Mi cuenta', 'Tu perfil, tu contraseña y la verificación en dos pasos'], ['cfg', 'Ajustes', 'General, precios, apariencia y respaldo', 1]];
function go(s) {
  { const io = $('igoffer'); if (io) io.remove(); const ad = $('a-done'); if (ad) ad.hidden = true; }
  if (s !== 'cfg') menuStyle();
  let d = SECS.find(x => x[0] === s); if (!d || (d[3] && !isAdmin())) d = SECS[0];
  sec = d[0]; $('a-h').textContent = d[1]; $('a-sub').textContent = d[2];
  for (const x of SECS) $('s-' + x[0]).hidden = x[0] !== sec;
  for (const b of $('anav').querySelectorAll('button')) b.setAttribute('aria-current', b.dataset.s === sec);
  mobileNavSync();
  if (sec !== 'new' && editing) resetA();
  renderAdmin(); scrollTo(0, 0);
}
$('anav').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) go(b.dataset.s); });

/* ---------- Menú en celular: barra inferior + cajón "Más" ---------- */
const MAIN = ['res', 'pro', 'new', 'rev'];
function mobileNav() {
  if ($('mnav')) return;
  const ico = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';
  const lab = k => SECS.find(x => x[0] === k)[1];
  const nav = document.createElement('nav'); nav.id = 'mnav'; nav.setAttribute('aria-label', 'Menú');
  nav.innerHTML = MAIN.map(k => '<button type="button" data-ms="' + k + '"' + (k === 'new' ? ' class="fab"' : '') + '><span class="mi">' + ico(k) + (k === 'rev' ? '<b class="mbadge" id="nb2" hidden>0</b>' : '') + '</span><span class="ml">' + (k === 'new' ? 'Publicar' : lab(k)) + '</span></button>').join('') +
    '<button type="button" data-ms="more" aria-haspopup="dialog"><span class="mi"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></span><span class="ml">Más</span></button>';
  document.body.appendChild(nav);
  const dr = document.createElement('div'); dr.id = 'mdrawer'; dr.hidden = true;
  dr.innerHTML = '<div class="mback" data-mclose></div><div class="msheet" role="dialog" aria-modal="true" aria-label="Más opciones"><span class="mgrip" aria-hidden="true"></span>' +
    '<div class="mwho"><span class="mav" id="m-av"></span><div><b id="m-name"></b><small id="m-role"></small></div><a class="btn alt" href="./" target="_blank" rel="noopener">Ver tienda ↗</a></div>' +
    '<div class="mgrid" id="m-grid"></div><button type="button" class="btn alt mout" id="m-out">Cerrar sesión</button></div>';
  document.body.appendChild(dr);
  nav.addEventListener('click', e => {
    const b = e.target.closest('[data-ms]'); if (!b) return;
    if (navigator.vibrate) navigator.vibrate(8);
    if (b.dataset.ms === 'more') return openDrawer();
    go(b.dataset.ms);
  });
  dr.addEventListener('click', e => {
    if (e.target.closest('[data-mclose]')) return closeDrawer();
    const b = e.target.closest('[data-s]'); if (b) { closeDrawer(); go(b.dataset.s); }
  });
  $('m-out').addEventListener('click', () => { closeDrawer(); logout('Sesión cerrada'); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !dr.hidden) closeDrawer(); });
  // Deslizar hacia abajo para cerrar
  let y0 = null; const sh = dr.querySelector('.msheet');
  sh.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  sh.addEventListener('touchmove', e => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
  sh.addEventListener('touchend', e => { const dy = (e.changedTouches[0].clientY - (y0 || 0)); sh.style.transform = ''; y0 = null; if (dy > 90) closeDrawer(); });
}
function openDrawer() {
  const dr = $('mdrawer');
  $('m-grid').innerHTML = SECS.filter(x => !MAIN.includes(x[0]) && (!x[3] || isAdmin())).map(x => '<button type="button" data-s="' + x[0] + '"' + (x[0] === sec ? ' aria-current="true"' : '') + '><span class="mi">' + '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[x[0]] + '</svg></span><b>' + x[1] + '</b><small>' + x[2] + '</small></button>').join('');
  $('m-name').textContent = $('me-name').textContent; $('m-role').textContent = $('me-role').textContent;
  paintAv($('m-av'));
  dr.hidden = false; requestAnimationFrame(() => dr.classList.add('on')); document.body.classList.add('mlock');
}
function closeDrawer() {
  const dr = $('mdrawer'); if (!dr || dr.hidden) return;
  dr.classList.remove('on'); document.body.classList.remove('mlock'); setTimeout(() => { if (!dr.classList.contains('on')) dr.hidden = true; }, 260);
}
function mobileNavSync() {
  const nav = $('mnav'); if (!nav) return;
  for (const b of nav.querySelectorAll('[data-ms]')) b.setAttribute('aria-current', b.dataset.ms === sec || (b.dataset.ms === 'more' && !MAIN.includes(sec)));
}


/* ---------- Menú del panel: efectos al pasar el mouse (solo PC con mouse; el CSS los apaga si se pide menos movimiento) ---------- */
{
  const nav = $('anav'), fine = matchMedia('(hover:hover) and (pointer:fine) and (min-width:821px) and (prefers-reduced-motion:no-preference)');
  let hl = null, cur = null;
  const grpOf = b => { let n = b.previousElementSibling; while (n && !n.classList.contains('ngrp')) n = n.previousElementSibling; return n; };
  const light = b => { for (const g of nav.querySelectorAll('.ngrp.lit')) g.classList.remove('lit'); const g = b && grpOf(b); if (g) g.classList.add('lit'); };
  const moveTo = b => {
    if (!hl || !hl.isConnected) { hl = document.createElement('i'); hl.className = 'nav-hl'; hl.setAttribute('aria-hidden', 'true'); nav.appendChild(hl); }
    const first = !hl.classList.contains('on');
    if (first) hl.style.transition = 'none';
    nav.style.setProperty('--hc', getComputedStyle(b).color);
    hl.style.width = b.offsetWidth + 'px'; hl.style.height = b.offsetHeight + 'px'; hl.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
    if (first) { hl.offsetWidth; hl.style.transition = ''; }
    hl.classList.add('on');
  };
  nav.addEventListener('pointermove', e => {
    if (!fine.matches) return;
    const b = e.target.closest('button'); if (!b || b.hidden) return;
    const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    b.style.setProperty('--mx', x + 'px'); b.style.setProperty('--my', y + 'px');
    const ic = b.querySelector('.ni'); if (ic) { const c = ic.getBoundingClientRect(); b.style.setProperty('--ix', Math.max(-3, Math.min(3, (e.clientX - c.left - c.width / 2) / 6)) + 'px'); b.style.setProperty('--iy', Math.max(-3, Math.min(3, (e.clientY - c.top - c.height / 2) / 6)) + 'px'); }
    if (b !== cur) { cur = b; moveTo(b); light(b); }
  });
  nav.addEventListener('pointerleave', () => { cur = null; if (hl) hl.classList.remove('on'); light(null); });
  nav.addEventListener('scroll', () => { if (cur) moveTo(cur); }, { passive: true });
  nav.addEventListener('pointerdown', e => {
    if (!fine.matches) return;
    const b = e.target.closest('button'); if (!b) return;
    const r = b.getBoundingClientRect(), rp = document.createElement('i'); rp.className = 'nav-rp'; rp.setAttribute('aria-hidden', 'true');
    rp.style.left = (e.clientX - r.left) + 'px'; rp.style.top = (e.clientY - r.top) + 'px'; b.appendChild(rp); setTimeout(() => rp.remove(), 650);
  });
}

/* ---------- Estilo del menú: sale de Apariencia ---------- */
const menuSaved = () => TH.clean(TH.split(themeSaved || TH.cached() || localTheme()).panel || {}).menu;
function menuStyle(v) {
  if (v == null) v = menuSaved();
  const B = document.body; for (const c of [...B.classList]) if (/^mv(-\d)?$/.test(c)) B.classList.remove(c);
  if (!v || v === '0') return;
  B.classList.add('mv', 'mv-' + v);
  const me = document.querySelector('.side .me');
  if (me && !me.querySelector('.mav')) { const av = document.createElement('span'); av.className = 'mav'; me.prepend(av); }
  const av = me && me.querySelector('.mav'); if (av) paintAv(av);
  if (v === '2' && !$('nav-q')) {
    const w = document.createElement('label'); w.className = 'nav-q';
    w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="nav-q" type="search" placeholder="Buscar en el menú" aria-label="Buscar en el menú"><kbd>/</kbd>';
    $('anav').before(w);
    const q = $('nav-q');
    q.addEventListener('input', () => { const t = q.value.trim().toLowerCase(); for (const b of $('anav').querySelectorAll('button')) b.hidden = !!t && !b.textContent.toLowerCase().includes(t); for (const g of $('anav').querySelectorAll('.ngrp')) { let n = g.nextElementSibling, any = false; while (n && n.tagName === 'BUTTON') { if (!n.hidden) any = true; n = n.nextElementSibling; } g.hidden = !!t && !any; } });
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = [...$('anav').querySelectorAll('button')].find(x => !x.hidden); if (b) { b.click(); q.value = ''; q.dispatchEvent(new Event('input')); q.blur(); } } });
    addEventListener('keydown', e => { if (e.key === '/' && B.classList.contains('mv-2') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });
  }
  for (const b of $('anav').querySelectorAll('button')) b.title = v === '3' ? b.textContent.trim() : '';
}

function boot() {
  $('boot').hidden = true; $('login').hidden = true; $('app').hidden = false;
  if (location.hash === '#crear') history.replaceState(null, '', location.pathname);
  // Menú lateral agrupado.
  const NAVG = [['Principal', ['res', 'rev', 'pro', 'new', 'cal']], ['Contenido', ['fly', 'com']], ['Equipo', ['usr', 'act']], ['Tu cuenta', ['me', 'cfg']]];
  $('anav').innerHTML = NAVG.map(g => { const v = SECS.filter(x => g[1].includes(x[0]) && (!x[3] || isAdmin())); return v.length ? '<small class="ngrp">' + g[0] + '</small>' + v.map(x => '<button type="button" data-s="' + x[0] + '"><span class="ni"><svg viewBox="0 0 24 24">' + IC[x[0]] + '</svg></span>' + x[1] + (x[0] === 'rev' ? '<span class="badge" id="nb">0</span>' : '') + '</button>').join('') : ''; }).join('');
  $('adm-url').textContent = ADMIN_URL + '#crear';
  menuStyle();
  mobileNav();
  bump(); go(sec);
  if (!booted) { booted = true; seenIds = new Set(deals.map(d => d.id)); }
  // Canales en vivo y revisiones periódicas: una sola vez por carga de página. Al volver a entrar
  // (p. ej. tras cerrar sesión por inactividad) el canal 'panel' ya está suscrito y no se puede volver a armar.
  if (!liveOn) {
    liveOn = true;
    db.channel('panel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deals' }, reloadSoon)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity' }, reloadSoon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, reloadSoon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'flyers' }, reloadSoon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calendario' }, reloadSoon)
      .subscribe();
    // Aviso en vivo a la tienda (y a otros paneles abiertos) cuando cambian los ajustes o la apariencia.
    liveCh = db.channel('gervi-live', { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'settings' }, () => { loadTheme().then(() => { if (sec === 'cfg') apRender(); }); reloadSoon(); })
      .on('broadcast', { event: 'deals' }, reloadSoon)
      .on('broadcast', { event: 'social' }, m => { const k = m && m.payload && m.payload.k; if (k === 'comment') toast('💬 Nuevo comentario en la tienda'); socialSoon(); })
      .subscribe();
    // Respaldo: si el aviso en vivo no llega, revisa al volver a la pestaña y cada 30 segundos.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reloadSoon(); });
    setInterval(() => { if (!document.hidden && !document.querySelector('dialog[open]') && !editing) reloadSoon(); }, 30000);
    // Me gusta, comentarios, clics y compartidos: revisa cada 8 s (muy liviano) por si el aviso en vivo no llega.
    setInterval(async () => { if (document.hidden || !role) return; const [a, b] = await Promise.all([db.rpc('deal_stats'), sharesOk ? db.rpc('share_counts') : Promise.resolve({ data: [] })]); if (a.error) return; const g = JSON.stringify(a.data || []) + JSON.stringify((b && b.data) || []); if (statsSig && g !== statsSig) socialSoon(); }, 8000);
  }
}

/* ---------- Publicar / editar ---------- */
$('fa').innerHTML = formHTML('a', 'Nueva promoción', 'Publicar ahora', '', true);
/* Código de banco (temporal): se suma al código de la tienda si se paga con esa tarjeta. */
const BANKS = ['Bancolombia', 'Davivienda', 'Daviplata'];
const BK_IC = '<span class="bk-bank" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18M12 3l9 5H3z"/></svg></span>';
(() => {
  const html = '<div class="bkp" id="a-bank" data-on="0"><div class="bkp-h">' + BK_IC + '<div><b>Código de banco</b><small>Temporal. Actívalo solo mientras dure la promo del banco.</small></div>' +
    '<label class="bkp-sw"><input type="checkbox" id="a-bank-on" aria-label="Activar código de banco"><span></span></label></div>' +
    '<div class="bkp-body" id="a-bank-b" hidden><div class="bkp-banks" role="radiogroup" aria-label="Banco">' + BANKS.map((b, i) => '<button type="button" role="radio" data-bank="' + b + '" aria-checked="' + (i ? 'false' : 'true') + '">' + b + '</button>').join('') + '<button type="button" role="radio" data-bank="" aria-checked="false">+ Otro banco</button></div>' +
    '<label id="a-bank-n-l" hidden>Nombre del banco<input id="a-bank-n" maxlength="30" placeholder="Ej. Banco de Bogotá"></label>' +
    '<div class="bkp-g"><label>Nombre de la promo <small>opcional</small><input id="a-bank-promo" maxlength="40" placeholder="Ej. BANCOLMARTES"></label><label>Código del banco<input id="a-bank-code" maxlength="40" placeholder="Ej. BANCOLMARTES" autocapitalize="characters"></label>' +
    '<label>Descuento<span class="pwrow"><input id="a-bank-off" type="number" min="0" step="0.5" inputmode="decimal" placeholder="Ej. 10"><select id="a-bank-type" aria-label="Tipo de descuento del banco"><option value="usd">US$</option><option value="pct">%</option></select></span></label>' +
    '<label>Compra mínima <small>US$, opcional</small><input id="a-bank-min" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Ej. 60"></label><label>Vence el <small>opcional</small><input id="a-bank-until" type="date"></label></div>' +
    '<div class="bkp-cards"><span class="bkp-cl">Tarjetas que sirven <small>toca las que apliquen</small></span><div class="bkp-banks" id="a-bank-cards"></div><input id="a-bank-card2" maxlength="60" placeholder="Otra tarjeta (opcional), ej. Débito Bancolombia" aria-label="Otra tarjeta"></div>' +
    '<p class="bkp-sum" id="a-bank-sum"></p></div></div>';
  const row = $('a-coff').closest('.row');
  row.insertAdjacentHTML('afterend', html);
  // Marcas de la promoción en una sola fila de botones: Oferta flash ⚡, Solo Prime y Envío por casillero 📮.
  // Cada una se enciende con un toque y sale con su sello en la tienda, la ficha e Instagram.
  row.insertAdjacentHTML('afterend', '<div class="mk-row" id="a-marks" role="group" aria-label="Marcas de la promoción"><span class="mk-l">Marcar como</span><label class="mk mk-fl" title="Oferta flash: dura poco. Sale con el rayo en la tienda y en Instagram."><input type="checkbox" id="a-flash"><span class="mk-ic" aria-hidden="true"><svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4 13.6h6.6L9.6 22 20 9.8h-6.9z"/></svg></span><span>Flash</span></label><label class="mk mk-pr" title="El precio de oferta es solo para miembros Prime."><input type="checkbox" id="a-prime"><span class="mk-ic" aria-hidden="true"><svg class="pchk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 21.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8 12.3l2.7 2.7L16.2 9.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="pchk-m"/></svg></span><span>Solo Prime</span></label><label class="mk mk-cas" title="Envío por casillero: Amazon no lo envía directo a Colombia."><input type="checkbox" id="a-cas"><span class="mk-ic" aria-hidden="true">📮</span><span>Casillero</span></label></div>');
  // En computador la fila va debajo de «Importar desde un enlace», al lado de la imagen, para no dejar ese espacio vacío.
  // En celular se queda en su lugar, debajo del link de la promoción.
  const mkHome = $('a-marks').nextElementSibling, mkWide = matchMedia('(min-width:700px)');
  const mkPlace = () => { const pick = $('fa').querySelector('.imgpick'); if (mkWide.matches && pick) pick.after($('a-marks')); else mkHome.before($('a-marks')); $('fa').classList.toggle('mk-side', mkWide.matches && !!pick); };
  mkPlace(); mkWide.addEventListener('change', mkPlace);
})();
let bankSel = BANKS[0], bankCards = ['Tarjetas Bancolombia', 'Tarjeta Nequi'];
const BANK_CARDS = { Bancolombia: ['Tarjetas Bancolombia', 'Tarjeta Nequi'], Davivienda: ['Tarjetas Davivienda', 'Daviplata'], Daviplata: ['Tarjeta Daviplata'] };
// Promo fija de Bancolombia: al activar el código de banco ya queda lista (solo hay que poner la fecha si se quiere).
const BANK_PRESET = { Bancolombia: { promo: 'BANCOLMARTES', code: 'BANCOLMARTES', off: 10, type: 'usd', min: 60, cards: ['Tarjetas Bancolombia', 'Tarjeta Nequi'] } };
const nequiFix = a => [...new Set((a || []).map(x => /nequi/i.test(x) ? 'Tarjeta Nequi' : x))];
function bankPreset() {
  const pr = BANK_PRESET[bankSel]; if (!pr || $('a-bank-code').value.trim()) return;
  $('a-bank-promo').value = pr.promo; $('a-bank-code').value = pr.code; $('a-bank-off').value = pr.off; $('a-bank-type').value = pr.type; $('a-bank-min').value = pr.min; bankCards = pr.cards.slice();
}
const cardOpts = () => [...new Set((BANK_CARDS[bankSel] || []).concat(bankCards))];
const bankName = () => bankSel || $('a-bank-n').value.trim() || 'tu banco';
function bankUI() {
  const on = $('a-bank-on').checked;
  $('a-bank').dataset.on = on ? '1' : '0'; $('a-bank-b').hidden = !on;
  $('a-bank').querySelectorAll('[data-bank]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.bank === bankSel && !(bankSel === '' && b.dataset.bank !== ''))));
  $('a-bank-n-l').hidden = bankSel !== '';
  $('a-bank-cards').innerHTML = cardOpts().map(c => '<button type="button" data-card="' + esc(c) + '" aria-pressed="' + bankCards.includes(c) + '">💳 ' + esc(c) + '</button>').join('');
  const c = $('a-bank-code').value.trim(), store = $('a-store').value === 'Otra tienda' ? ($('a-store2').value.trim() || 'la tienda') : $('a-store').value;
  const o = bankOut(true), cards = o ? o.cards : [];
  $('a-bank-sum').textContent = !c ? 'Escribe el código del banco.' : '✓ En la tienda saldrá: ' + (o.promo || 'Promo ' + bankName()) + (o.off ? ' · ahorra ' + (o.type === 'usd' ? 'US$' + o.off : o.off + '%') : '') + (o.min ? ' en compras desde US$' + o.min : '') + (cards.length ? ' · ' + cards.join(', ') : '') + ($('a-code').value.trim() ? ' · junto al código de ' + store : '') + '.' + ($('a-bank-until').value ? ' Se oculta solo después del vencimiento.' : ' Sin fecha: dirá «Hasta agotar existencias».');
}
function bankSet(b) {
  b = b && b.code ? b : null;
  $('a-bank-on').checked = !!b;
  const n = b ? b.name || '' : BANKS[0];
  bankSel = BANKS.includes(n) ? n : ''; $('a-bank-n').value = BANKS.includes(n) ? '' : n;
  $('a-bank-code').value = b ? b.code : ''; $('a-bank-off').value = b && b.off ? b.off : ''; $('a-bank-until').value = b && b.until ? b.until : '';
  $('a-bank-promo').value = b && b.promo ? b.promo : ''; $('a-bank-min').value = b && b.min ? b.min : ''; $('a-bank-type').value = b ? (b.type === 'usd' ? 'usd' : 'pct') : 'usd';
  const bc = b && Array.isArray(b.cards) ? nequiFix(b.cards) : null, known = [...new Set(Object.values(BANK_CARDS).flat())];
  bankCards = bc ? bc.filter(x => known.includes(x)) : (BANK_CARDS[bankSel] || []).slice(0, 2); $('a-bank-card2').value = bc ? bc.filter(x => !known.includes(x)).join(', ') : '';
  bankUI();
}
// bank = { name, promo, code, off, type: 'usd' | 'pct', min, cards: [...], until }
const bankOut = any => {
  const c = $('a-bank-code').value.trim().toUpperCase().replace(/\s+/g, '');
  if (!any && (!$('a-bank-on').checked || !c)) return null;
  const off = Number($('a-bank-off').value), type = $('a-bank-type').value === 'pct' ? 'pct' : 'usd', min = Number($('a-bank-min').value);
  const cards = bankCards.filter(x => cardOpts().includes(x)).concat($('a-bank-card2').value.split(',').map(x => x.trim()).filter(Boolean)).slice(0, 6);
  return { name: bankName() === 'tu banco' ? '' : bankName(), promo: $('a-bank-promo').value.trim().toUpperCase() || null, code: c, off: off > 0 ? (type === 'pct' ? Math.min(off, 100) : off) : null, type, min: min > 0 ? min : null, cards, until: $('a-bank-until').value || null };
};
$('a-bank').addEventListener('click', e => {
  const k = e.target.closest('[data-card]'); if (k) { const v = k.dataset.card; bankCards = bankCards.includes(v) ? bankCards.filter(x => x !== v) : bankCards.concat(v); return bankUI(); }
  const b = e.target.closest('[data-bank]'); if (!b) return; bankSel = b.dataset.bank; bankCards = (BANK_CARDS[bankSel] || []).slice(0, 2); bankPreset(); bankUI(); if (bankSel === '') $('a-bank-n').focus();
});
$('a-bank-type').addEventListener('change', bankUI);
$('a-bank-on').addEventListener('change', () => { if ($('a-bank-on').checked) bankPreset(); bankUI(); if ($('a-bank-on').checked) $('a-bank-code').focus(); });
$('fa').addEventListener('input', e => { if (e.target.closest('#a-bank') || /a-code|a-store/.test(e.target.id)) bankUI(); });
bankUI();
/* Cupón de Amazon: el que el cliente activa marcando la casilla en la página del producto. */
$('a-now').closest('label').insertAdjacentHTML('afterend', '<label class="cupf" for="a-cup">Cupón de Amazon <small>¿tiene casilla «Aplicar cupón»? El monto es opcional</small><span class="pwrow cupw"><span class="cupsw" title="Márcalo si el producto tiene (o puede tener) cupón en Amazon"><input type="checkbox" id="a-cupon" aria-label="Tiene cupón de Amazon"><i aria-hidden="true">✂</i><b>Sí</b></span><input id="a-cup" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Monto" aria-label="Cuánto descuenta el cupón (opcional)"><select id="a-cuptype" aria-label="Tipo de cupón"><option value="pct">%</option><option value="usd">US$</option></select></span></label>');
// Basta con marcar «Sí»: si no sabes de cuánto es, la tienda solo explica cómo marcar la casilla en Amazon.
const cupSync = () => { const on = $('a-cupon').checked; $('a-cup').closest('.cupf').classList.toggle('on', on); };
$('a-cupon').addEventListener('change', () => { if (!$('a-cupon').checked) $('a-cup').value = ''; cupSync(); window.CZ.calcBox('a'); });
$('a-cup').addEventListener('input', () => { if (Number($('a-cup').value) > 0 && !$('a-cupon').checked) { $('a-cupon').checked = true; cupSync(); } });
$('a-cup').closest('.cupf').addEventListener('click', e => { if (e.target.closest('.cupsw') && e.target.id !== 'a-cupon') { e.preventDefault(); $('a-cupon').click(); } });
const cupOut = () => { const off = Number($('a-cup').value), t = $('a-cuptype').value === 'usd' ? 'usd' : 'pct'; return off > 0 ? { on: true, off: t === 'usd' ? off : Math.min(off, 100), type: t } : $('a-cupon').checked ? { on: true, off: null, type: t } : null; };
/* Título traducido del inglés: aviso debajo del título con opción de volver al original. */
function trNote(t) {
  let n = $('a-tr'); if (!t) { if (n) n.remove(); return; }
  if (!n) { $('a-title').insertAdjacentHTML('afterend', '<span class="tr-note" id="a-tr"></span>'); n = $('a-tr'); }
  n.dataset.tr = t.tr; n.dataset.orig = t.orig; n.dataset.on = 'tr';
  n.innerHTML = '🌐 Traducido del inglés <button type="button" class="linkbtn" id="a-tr-b">Usar el original</button>';
  n.title = 'Original: ' + t.orig;
}
document.addEventListener('click', e => {
  if (e.target.id !== 'a-tr-b') return; e.preventDefault();
  const n = $('a-tr'), useOrig = n.dataset.on === 'tr';
  $('a-title').value = useOrig ? n.dataset.orig : n.dataset.tr; window.CZ.fitTitle('a'); $('a-title').dispatchEvent(new Event('input', { bubbles: true })); n.dataset.on = useOrig ? 'orig' : 'tr';
  e.target.textContent = useOrig ? 'Usar la traducción' : 'Usar el original'; flash('a-title'); if (typeof visPreview === 'function') visPreview();
});
/* ---------- Importar una oferta desde un enlace (ofertu, Amazon u otra página) ---------- */
$('fa').querySelector('h2').insertAdjacentHTML('afterend', '<div class="imp" id="imp"><div class="imp-h"><span class="imp-bolt" aria-hidden="true">⚡</span><div><b>Importar desde un enlace</b><small>Pega el link de compartir de ofertu u otra página de ofertas y llenamos el formulario.</small></div></div>' +
  '<div class="imp-row"><input id="imp-url" type="url" inputmode="url" placeholder="https://www.ofertu.co/ofertas/..." aria-label="Enlace de la oferta"><button type="button" class="btn" id="imp-go">Traer datos</button><button type="button" class="btn alt" id="imp-clr" title="Vaciar el link y el formulario" aria-label="Limpiar">🧹 <span>Limpiar</span></button></div><div id="imp-out" aria-live="polite"></div></div>');
const IMP_STEPS = ['Abriendo la página…', 'Buscando título y foto…', 'Leyendo precios y código…', 'Convirtiendo pesos a dólares…'];
let impT = null, impBusy = false;
const flash = id => { const el = $(id); if (!el) return; el.classList.remove('filled'); void el.offsetWidth; el.classList.add('filled'); };
// dealseek.com: el link trae en "dealHash" el ASIN, los precios, el código y el vencimiento.
function dealseekParse(u) {
  let raw = ''; try { const x = new URL(u.replace(/&amp;/g, '&')); if (!/(^|\.)dealseek\.com$/i.test(x.hostname)) return null; raw = x.searchParams.get('dealHash') || ''; } catch (e) { return null; }
  let txt = ''; try { txt = atob(raw.replace(/-/g, '+').replace(/_/g, '/')); } catch (e) { return null; }
  const f = txt.split('-'), asin = (f[0] || '').toUpperCase(); if (!/^[A-Z0-9]{10}$/.test(asin)) return null;
  const n = v => /^\d+(\.\d+)?$/.test(v || '') ? Number(v) : null, was = n(f[2]), now = n(f[3]);
  const fin = f.map(x => /^=\d+(\.\d+)?$/.test(x) ? Number(x.slice(1)) : null).find(x => x !== null) ?? null;
  const code = f.slice(4).find(x => /^[A-Z0-9]{4,20}$/.test(x) && !/^\d+$/.test(x)) || '';
  const ts = f.map(x => /^\d{10}$/.test(x) ? Number(x) : 0).find(x => x > 1.6e9) || 0;
  const price = fin && fin > 0 ? fin : now, top = Math.max(was || 0, now || 0);
  return { ok: true, asin, store: 'Amazon', currency: 'USD', link: 'https://www.amazon.com/dp/' + asin, price_now: price, price_was: top && price && top > price ? top : null,
    code, code_included: !!(code && fin && now && fin <= now), expires_on: ts ? new Date(ts * 1000 - 5 * 3600e3).toISOString().slice(0, 10) : '' };
}
async function importLink() {
  const url = $('imp-url').value.trim(), out = $('imp-out');
  if (!/^https:\/\/\S+\.\S+/i.test(url)) { out.innerHTML = '<p class="imp-msg bad">Pega un link completo que empiece por https://</p>'; $('imp-url').focus(); return; }
  if (impBusy) return; impBusy = true; $('imp-go').disabled = true; $('imp').classList.add('busy');
  let i = 0; out.innerHTML = '<div class="imp-mini imp-wait"><span class="imp-spin"></span><span id="imp-step">' + IMP_STEPS[0] + '</span></div>';
  clearInterval(impT); impT = setInterval(() => { i = Math.min(i + 1, IMP_STEPS.length - 1); const st = $('imp-step'); if (st) st.textContent = IMP_STEPS[i]; }, 1400);
  let r = null, err = '';
  try {
    const res = await Promise.race([db.functions.invoke('product-info', { body: { url } }), new Promise(ok => setTimeout(() => ok({ error: { message: 'timeout' } }), 30000))]);
    if (res.error) {
      let code = ''; const ctx = res.error.context;
      if (ctx && ctx.status === 404) code = 'nofn';
      else { try { const j = ctx && await ctx.json(); code = j && j.error; } catch (e) {} }
      err = code || (/timeout/.test(res.error.message) ? 'timeout' : /Failed to send|fetch|404|not found/i.test(res.error.message + ' ' + (res.error.name || '')) ? 'nofn' : 'fail');
    } else r = res.data;
  } catch (e) { err = 'nofn'; }
  clearInterval(impT); impBusy = false; $('imp-go').disabled = false; $('imp').classList.remove('busy');
  if (!err && (!r || !r.ok)) err = (r && r.error) || 'parse';
  // dealseek: aunque el lector falle o no lo conozca, los datos del enlace sirven.
  const ds = dealseekParse(url);
  if (ds) {
    const keep = r && r.ok ? r : {};
    // Los enlaces nuevos no traen precios: lo que venga vacío no borra lo que sí leyó el servidor.
    const has = Object.fromEntries(Object.entries(ds.price_now ? ds : { asin: ds.asin, link: ds.link, store: ds.store }).filter(([, v]) => v !== null && v !== undefined && v !== ''));
    r = Object.assign({}, keep, has, { title: keep.title || '', image: keep.image || '', title_orig: keep.title_orig, translated: keep.translated });
    if (ds.price_now || keep.title || keep.price_now) err = ''; else err = err || 'parse';
  }
  if (err) {
    const M = {
      nofn: 'Falta activar el lector en Supabase (se hace una sola vez). <a href="https://github.com/gervipex/gerviofertas/blob/main/supabase/functions/product-info/LEEME.md" target="_blank" rel="noopener">Ver los pasos</a>.',
      blocked: 'Esa página no deja leer sus datos desde un servidor. Llena los campos a mano.',
      fetch: 'No se pudo abrir esa página. Revisa el link o intenta de nuevo.',
      timeout: 'La página tardó demasiado. Intenta de nuevo.',
      auth: 'Tu sesión venció. Recarga el panel e inicia sesión.',
      url: 'Ese link no es válido.',
      parse: 'No encontramos los datos del producto en esa página. Llena los campos a mano.'
    };
    out.innerHTML = '<p class="imp-msg bad">⚠️ ' + (M[err] || 'No se pudieron traer los datos. Llena los campos a mano.') + '</p>'; return;
  }
  // Moneda: pesos → dólares con la misma tasa que usa la tienda.
  const cur = (r.currency || '').toUpperCase();
  let rate = adminRate || await window.CZ.copRate(settings).catch(() => null);
  if (!rate && cur === 'COP') rate = (await window.CZ.fetchRate().catch(() => null)) || Number(settings.cop_rate) || 4000;
  adminRate = adminRate || rate;
  const toUsd = v => v === null || v === undefined ? null : cur === 'COP' ? Math.round(v / rate * 100) / 100 : v;
  const now = cur === 'COP' || cur === 'USD' || !cur ? toUsd(r.price_now) : null, was = cur === 'COP' || cur === 'USD' || !cur ? toUsd(r.price_was) : null;
  const put = (id, v) => { if (v === null || v === undefined || v === '') return false; $(id).value = v; flash(id); if (id === 'a-title') $(id).dispatchEvent(new Event('input', { bubbles: true })); return true; };
  const filled = [];
  if (put('a-title', (r.title || '').slice(0, 200))) { filled.push('título'); window.CZ.fitTitle('a'); }
  trNote(r.translated && r.title_orig ? { tr: (r.title || '').slice(0, 200), orig: r.title_orig.slice(0, 200) } : null);
  if (r.image && put('a-imgurl', r.image)) { window.CZ.imgPreview('a'); flash('a-prev'); filled.push('foto'); }
  if (Array.isArray(r.images) && r.images.length > 1) { gal = r.images.filter(u => /^https:\/\//.test(u)); galRender(); filled.push(galAll().length + ' fotos'); }
  if (put('a-was', was)) filled.push('precio antes');
  if (put('a-now', now)) filled.push('precio ahora');
  if (r.code) { put('a-code', r.code); filled.push('código'); if (r.code_included) { $('a-coff').value = ''; } }
  if (r.coupon && r.coupon.on) { $('a-cupon').checked = true; if (r.coupon.off > 0) { $('a-cup').value = r.coupon.off; $('a-cuptype').value = r.coupon.type === 'usd' ? 'usd' : 'pct'; } cupSync(); window.CZ.calcBox('a'); filled.push('cupón de Amazon'); }
  if (r.store) { const known = window.CZ.STORES.includes(r.store); $('a-store').value = known ? r.store : 'Otra tienda'; $('a-store2').value = known ? '' : r.store; $('a-store2-l').hidden = known; flash('a-store'); filled.push('tienda'); }
  if (r.expires_on && /^\d{4}-\d{2}-\d{2}$/.test(r.expires_on) && put('a-exp', r.expires_on)) { expLink = r.expires_on; filled.push('vencimiento'); }
  expSrcPaint();
  if (r.shipping) { $('a-ship').value = r.shipping === 'prime' ? 'gratis' : r.shipping; flash('a-ship'); filled.push('envío'); }
  const amzSrc = r.link && /amazon\./i.test(r.link) ? r.link : (r.url || url);
  const isAmz = /(^|\.)amazon\./i.test((() => { try { return new URL(amzSrc).hostname; } catch (e) { return ''; } })());
  // El link de la promoción lo pone el dueño (con su propio link de afiliado): no se toca.
  copHint(); window.CZ.calcBox('a');
  const pct = r.price_was && r.price_now ? Math.round((1 - r.price_now / r.price_was) * 100) : (r.pct ? Math.round(r.pct) : 0);
  const fmtCop = v => '$' + Math.round(v).toLocaleString('es-CO');
  const line = (lab, orig, usd) => orig ? '<div><span>' + lab + '</span><b>' + (cur === 'COP' ? fmtCop(orig) + ' COP <i>→</i> ' + window.CZ.money(usd) : window.CZ.money(usd || orig) + (rate ? ' <i>≈</i> ' + window.CZ.cop(usd || orig, rate) + ' COP' : '')) + '</b></div>' : '';
  const priceTxt = now ? window.CZ.money(now) : was ? window.CZ.money(was) : '';
  const tip = [cur === 'COP' ? 'Tasa usada: 1 USD = ' + fmtCop(rate) + ' COP' : '', r.code && r.code_included ? 'El precio ya incluye el código' : ''].filter(Boolean).join(' · ');
  // Resultado compacto y de alto fijo: así el formulario no salta al importar.
  out.innerHTML = '<div class="imp-mini"' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + (r.image ? '<img src="' + esc(r.image) + '" alt="" data-noimg>' : '<span class="imp-noimg">📦</span>') +
    '<div class="imp-info"><b class="imp-t">' + esc(r.title || 'Sin título') + '</b>' +
    '<div class="imp-chips">' + (pct ? '<span class="c-off' + (pct > 50 ? ' fire' : '') + '">' + (pct > 50 ? '🔥 ' : '') + '-' + pct + '%</span>' : '') + (r.code ? '<span class="c-code">🎟️ ' + esc(r.code) + '</span>' : '') + (r.translated ? '<span class="c-tr" title="Original: ' + esc(r.title_orig || '') + '">🌐 Traducido</span>' : '') + (priceTxt ? '<span class="c-pr">' + priceTxt + '</span>' : '') + (r.shipping ? '<span class="c-ship">🚚 ' + esc(window.CZ.shipTxt(r.shipping)) + '</span>' : '') + '</div>' +
    (cur && cur !== 'COP' && cur !== 'USD' ? '<p class="imp-msg bad">Precios en ' + esc(cur) + ': escríbelos en dólares.</p>'
      : !r.title ? '<p class="imp-msg warn">✅ Llenamos: ' + (filled.join(', ') || 'nada') + '. ✍️ Falta el título y tu link.</p>'
      : '<p class="imp-msg warn">👉 Pega tu link de Amazon con tu ID en <b>Link de la promoción</b>.</p>') + '</div></div>';
  if (!$('a-link').value.trim()) { flash('a-link'); $('a-link').classList.add('need'); }
}
// Limpiar: vacía el link y lo que se llenó, para meter otra oferta sin recargar.
function clearImport(keepFocus) {
  impBusy = false; clearInterval(impT); trNote(null);
  if (!editing) resetA();
  else {
    for (const id of ['a-title', 'a-link', 'a-code', 'a-coff', 'a-was', 'a-now', 'a-imgurl', 'a-desc']) if ($(id)) $(id).value = '';
    $('a-ship').value = ''; $('a-store').value = 'Amazon'; $('a-store2').value = ''; $('a-store2-l').hidden = true;
    window.CZ.imgPreview('a'); $('a-calc').hidden = true; $('a-cop').textContent = ''; $('a-link').classList.remove('need');
  }
  $('imp-url').value = ''; $('imp-out').innerHTML = ''; $('imp').classList.remove('busy'); $('imp-go').disabled = false;
  if ($('a-desc-n')) $('a-desc-n').textContent = '0 / 2000';
  if (keepFocus) $('imp-url').focus();
}
$('imp-clr').addEventListener('click', () => { clearImport(true); toast('Formulario limpio'); });
$('imp-url').addEventListener('input', () => { if (!$('imp-url').value.trim() && $('imp-out').innerHTML) clearImport(true); });
$('imp-go').addEventListener('click', importLink);
$('imp-url').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); importLink(); } });
$('imp-url').addEventListener('paste', () => setTimeout(importLink, 60));
$('a-link').addEventListener('input', () => $('a-link').classList.remove('need'));
let adminRate = null;
const copHint = async () => {
  const w = $('a-was').value, n = $('a-now').value; if (w === '' && n === '') { $('a-cop').textContent = ''; return; }
  if (settings.currency === 'usd' || settings.noCurrency) { $('a-cop').textContent = ''; return; }
  adminRate = adminRate || await window.CZ.copRate(settings);
  if (!adminRate) return;
  window.CZ.CALC.rate = adminRate; window.CZ.calcBox('a');
  const tx = window.CZ.taxOf(Object.assign(visDraft(), { price_now: n === '' ? null : Number(n), link: $('a-link').value, casillero: !!($('a-cas') && $('a-cas').checked) }), $('a-ship').value === 'costo' && !($('a-cas') && $('a-cas').checked) ? $('a-shipc').value : 0), at = v => tx ? tx.at(Number(v)) : v;
  $('a-cop').textContent = 'En la tienda se verá aprox.: ' + (w !== '' ? 'antes ' + window.CZ.cop(at(w), adminRate) + ' · ' : '') + (n !== '' ? 'ahora ' + window.CZ.cop(at(n), adminRate) : '') + ' COP' + (tx ? ', con impuesto' : '');
};
$('fa').addEventListener('input', e => { if (e.target.id === 'a-was' || e.target.id === 'a-now') copHint(); });
const pubDone = t => {
  if (igoV() === 'c') return;
  let b = $('a-done'); if (!b) { b = document.createElement('div'); b.id = 'a-done'; b.className = 'a-done'; b.setAttribute('role', 'status'); $('s-new').prepend(b); }
  b.innerHTML = '<i class="a-done-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg></i><span><b>' + esc(t.length > 60 ? t.slice(0, 60) + '…' : t) + '</b> quedó publicada. Ya puedes montar la siguiente.</span><button type="button" class="linkbtn" data-go="pro">Ver en Promociones →</button><button type="button" class="a-done-x" aria-label="Cerrar">✕</button>';
  b.hidden = false; b.querySelector('.a-done-x').onclick = () => { b.hidden = true; };
  clearTimeout(pubDone.t); pubDone.t = setTimeout(() => { b.hidden = true; }, 12000);
};
/* ---------- Vencimiento: ¿la fecha salió del link o la puso alguien? ---------- */
// exp_src: 'link' = la trajo el lector del link (suele ser cuando vence el código), 'manual' = la puso el equipo.
const srcOk = () => !!deals.length && 'exp_src' in deals[0];
const SRC = { link: ['📎', 'Fecha del link', 'Esta fecha la trajo el link: suele ser el día en que vence el código.'], manual: ['✍️', 'Fecha puesta por ti', 'Esta fecha la puso alguien del equipo: se puede renovar si la oferta sigue.'] };
const srcOf = d => d && d.expires_on && SRC[d.exp_src] ? d.exp_src : '';
const srcTag = (d, cls) => { const k = srcOf(d); return k ? '<i class="xsrc ' + k + (cls ? ' ' + cls : '') + '" title="' + SRC[k][2] + '">' + SRC[k][0] + (cls === 'long' ? ' ' + (k === 'link' ? 'del link' : 'puesta por ti') : '') + '</i>' : ''; };
let expLink = '', expOrig = null;
const expSrcNow = () => { const v = $('a-exp') ? $('a-exp').value : ''; return !v ? null : v === expLink ? 'link' : expOrig && v === expOrig.date ? expOrig.src : 'manual'; };
const expSrcPaint = () => {
  const inp = $('a-exp'); if (!inp) return; let h = $('a-expsrc');
  if (!h) { h = document.createElement('span'); h.id = 'a-expsrc'; h.className = 'xsrc-h'; inp.closest('label').appendChild(h); h.parentElement.style.position = 'relative'; }
  const k = expSrcNow(); h.className = 'xsrc-h ' + (k || ''); h.textContent = k ? SRC[k][0] + ' ' + SRC[k][1] : ''; h.title = k ? SRC[k][2] : '';
  if (!k && inp.value && expOrig && srcOk()) { h.className = 'xsrc-h ask'; h.title = '¿De dónde salió esta fecha? Márcalo y guarda'; h.innerHTML = 'Marcar: <b data-xs="link">📎 Link</b> · <b data-xs="manual">✍️ Yo</b>'; }
};
document.addEventListener('input', e => { if (e.target && e.target.id === 'a-exp') expSrcPaint(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-xs]'); if (!b || !expOrig) return; e.preventDefault(); e.stopPropagation(); expOrig.src = b.dataset.xs; expSrcPaint(); }, true);
document.addEventListener('change', e => { if (e.target && e.target.id === 'a-exp') expSrcPaint(); });
const resetA = () => { expLink = ''; expOrig = null; setTimeout(expSrcPaint, 0); $('fa').reset(); cupSync(); bankSet(null); trNote(null); editing = null; visHide = Object.assign({}, window.CZ.HIDE_NEW); visRender(); $('a-save').textContent = 'Publicar ahora'; $('fa').querySelector('h2').textContent = 'Nueva promoción'; $('a-cancel').hidden = true; $('a-err').textContent = ''; $('a-cop').textContent = ''; $('a-calc').hidden = true; $('a-auto').hidden = true; $('imp-url').value = ''; $('imp-out').innerHTML = ''; $('a-link').classList.remove('need'); window.CZ.imgPreview('a'); gal = []; galRender(); };
$('a-cancel').addEventListener('click', () => { const back = editing && deals.find(x => x.id === editing); resetA(); go(back && back.status === 'pend' ? 'rev' : 'pro'); });

async function uploadImage(file) {
  const img = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = r.result; }; r.onerror = no; r.readAsDataURL(file); });
  const k = Math.min(1, 900 / img.width), cv = document.createElement('canvas');
  cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.82));
  const path = crypto.randomUUID() + '.jpg';
  const { error } = await db.storage.from('deal-images').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;
  return db.storage.from('deal-images').getPublicUrl(path).data.publicUrl;
}

/* ---------- Publicar: varias fotos (galería). La principal es la del recuadro grande ---------- */
let gal = [];
const galMain = () => { const u = $('a-imgurl').value.trim(); return /^https:\/\/\S+$/i.test(u) ? u : ''; };
const galAll = () => [...new Set([galMain(), ...gal].filter(Boolean))].slice(0, 12);
const galOut = () => { const a = galAll(); return a.length > 1 ? a : null; };
function galRender() {
  let box = $('a-gal');
  if (!box) { box = document.createElement('div'); box.id = 'a-gal'; box.className = 'galx'; $('a-prev').closest('.imgrow').after(box); }
  const all = galAll(), main = galMain();
  box.innerHTML = '<div class="galx-h"><b>Fotos del producto</b><small>' + (all.length > 1 ? all.length + ' fotos · toca una para hacerla la principal' : 'agrega más fotos para que salgan en la ficha') + '</small></div>' +
    '<div class="galx-row">' + all.map((u, i) => '<div class="galx-it' + (u === main ? ' main' : '') + '"><button type="button" class="galx-pick" data-gal="' + i + '" title="' + (u === main ? 'Foto principal' : 'Hacer principal') + '"><img src="' + esc(u) + '" alt="" loading="lazy">' + (u === main ? '<span>Principal</span>' : '') + '</button><button type="button" class="galx-x" data-galx="' + i + '" aria-label="Quitar foto">×</button></div>').join('') +
    (all.length < 12 ? '<label class="galx-add" title="Agregar foto"><input type="file" accept="image/*" multiple hidden id="a-galf"><span>＋</span><small>Agregar</small></label>' : '') + '</div>';
}
document.addEventListener('cz-images', e => { if (e.detail.p !== 'a') return; gal = (e.detail.images || []).filter(u => /^https:\/\//.test(u)); if (!e.detail.fill && !galMain() && gal[0]) { $('a-imgurl').value = gal[0]; window.CZ.imgPreview('a'); } galRender(); visPreview && setTimeout(visPreview, 60); });
$('fa').addEventListener('click', e => {
  const pk = e.target.closest('[data-gal]'), x = e.target.closest('[data-galx]');
  if (pk) { const u = galAll()[+pk.dataset.gal]; if (u) { const m = galMain(); gal = [...new Set([u, m, ...gal].filter(Boolean))]; if ($('a-img')) $('a-img').value = ''; $('a-imgurl').value = u; window.CZ.imgPreview('a'); galRender(); setTimeout(visPreview, 60); } }
  if (x) { const all = galAll(), u = all[+x.dataset.galx]; gal = all.filter(v => v !== u); if (u === galMain()) { $('a-imgurl').value = gal[0] || ''; window.CZ.imgPreview('a'); } galRender(); setTimeout(visPreview, 60); }
});
$('fa').addEventListener('change', async e => {
  if (e.target.id !== 'a-galf') return;
  const files = [...e.target.files].slice(0, 12); if (!files.length) return;
  const box = $('a-gal'); box.classList.add('busy');
  try { for (const f of files) { const u = await uploadImage(f); if (!galMain()) { $('a-imgurl').value = u; window.CZ.imgPreview('a'); } else gal.push(u); } }
  catch (er) { toast('No se pudo subir la foto: ' + humanError(er)); }
  finally { box.classList.remove('busy'); galRender(); setTimeout(visPreview, 60); }
});
$('fa').addEventListener('input', e => { if (e.target.id === 'a-imgurl') galRender(); });
galRender();

/* ---------- Mi perfil: nombre de usuario y foto (se guardan en la cuenta, sin tablas nuevas) ---------- */
const meta = () => (me && me.user_metadata) || {};
function meName(mine) { const u = (meta().username || '').trim(); return u ? '@' + u : ((mine && mine.name) || meta().name || 'Mi cuenta'); }
function paintAv(el, src, name) {
  if (!el) return; const a = src !== undefined ? src : meta().avatar;
  const n = (name || meta().username || $('me-name').textContent || 'G').replace(/^@/, '').trim();
  el.classList.toggle('img', !!a);
  if (a) { el.textContent = ''; const im = document.createElement('img'); im.src = a; im.alt = ''; el.appendChild(im); }
  else el.textContent = n.charAt(0).toUpperCase();
}
let pfAv; // foto elegida y aún sin guardar: undefined = sin cambio, '' = quitarla
function renderProf() {
  if (!$('fprof') || $('fprof').dataset.dirty) return;
  pfAv = undefined; $('pf-user').value = meta().username || ''; $('pf-err').textContent = '';
  paintAv($('pf-av')); $('pf-del').hidden = !meta().avatar;
}
async function uploadAvatar(file) {
  const img = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = r.result; }; r.onerror = no; r.readAsDataURL(file); });
  const s = Math.min(img.width, img.height), cv = document.createElement('canvas'); cv.width = cv.height = 256;
  cv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.86));
  const path = 'avatar-' + crypto.randomUUID() + '.jpg';
  const { error } = await db.storage.from('deal-images').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;
  return db.storage.from('deal-images').getPublicUrl(path).data.publicUrl;
}
if ($('fprof')) {
  const f = $('fprof'), dirty = () => { f.dataset.dirty = '1'; };
  $('pf-user').addEventListener('input', () => { const v = $('pf-user').value, c = v.replace(/^@/, '').replace(/\s+/g, '_').replace(/[^\w.áéíóúñü-]/gi, ''); if (c !== v) $('pf-user').value = c; dirty(); });
  $('pf-file').addEventListener('change', async () => {
    const file = $('pf-file').files[0]; $('pf-file').value = ''; if (!file) return;
    if (!/^image\//.test(file.type)) return ($('pf-err').textContent = 'Elige una imagen (JPG, PNG o WEBP).');
    $('pf-err').textContent = ''; f.classList.add('busy');
    try { pfAv = await uploadAvatar(file); paintAv($('pf-av'), pfAv, $('pf-user').value); $('pf-del').hidden = false; dirty(); }
    catch (e) { $('pf-err').textContent = 'No se pudo subir la foto: ' + humanError(e); }
    finally { f.classList.remove('busy'); }
  });
  $('pf-del').addEventListener('click', () => { pfAv = ''; paintAv($('pf-av'), '', $('pf-user').value); $('pf-del').hidden = true; dirty(); });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const u = $('pf-user').value.trim().replace(/^@/, '');
    if (u && u.length < 3) return ($('pf-err').textContent = 'Usa al menos 3 letras para el nombre de usuario.');
    const data = { username: u }; if (pfAv !== undefined) data.avatar = pfAv;
    const btn = f.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const { data: r, error } = await db.auth.updateUser({ data });
      if (error) return ($('pf-err').textContent = humanError(error));
      if (r && r.user) me = r.user; else me.user_metadata = Object.assign({}, meta(), data);
      delete f.dataset.dirty; toast('Perfil guardado'); renderAdmin();
    } finally { btn.disabled = false; }
  });
}

/* ---------- Publicar: qué se muestra y vista previa ---------- */
let visHide = Object.assign({}, window.CZ.HIDE_NEW);
const VIS_IC = { heart: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>', chat: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>', share: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4M8.6 13.4l6.8 4"/></svg>' };
function visDraft() {
  const v = id => $('a-' + id) ? $('a-' + id).value : '';
  const num = id => v(id) === '' ? null : Number(v(id));
  const im = $('a-prev') && $('a-prev').querySelector('img');
  return { title: v('title').trim() || 'Título del producto', code: v('code').trim().toUpperCase(), code_off: v('code').trim() && Number(v('coff')) > 0 ? Number(v('coff')) : null, code_type: v('ctype') === 'usd' ? 'usd' : 'pct', coupon: $('a-cup') ? cupOut() : null,
    price_was: num('was'), price_now: num('now'), category: v('cat') || 'otros', subcat: v('sub') || null, expires_on: v('exp') || null, description: v('desc').trim(), shipping: v('ship'), ship_cost: v('ship') === 'costo' && Number(v('shipc')) > 0 ? Number(v('shipc')) : null,
    image_url: im && /^(https:|blob:)/.test(im.src) ? im.src : '', store: v('store') === 'Otra tienda' ? (v('store2').trim() || 'Otra tienda') : (v('store') || 'Amazon'), hide: visHide };
}
// Código: si la promoción tiene código, el interruptor lo muestra u oculta. Si no tiene, arranca apagado
// y al encenderlo la tienda muestra «Sin código».
const visHasCode = () => !!($('a-code') && $('a-code').value.trim());
const visCodeOn = () => visHasCode() ? !visHide.code : !!visHide.sinc;
// Cada opción de "Mostrar en la publicación" se apaga sola si su dato está vacío y se enciende al llenarlo.
const visVal = id => $('a-' + id) ? String($('a-' + id).value || '').trim() : '';
const VIS_DATA = { was: () => Number(visVal('was')) > 0, now: () => Number(visVal('now')) > 0, off: () => Number(visVal('was')) > Number(visVal('now')) && Number(visVal('now')) > 0, code: visHasCode, ship: () => !!visVal('ship'), exp: () => !!visVal('exp'), desc: () => !!visVal('desc') };
const VIS_FIELD = { was: 'was', now: 'now', off: 'was', code: 'code', ship: 'ship', exp: 'exp', desc: 'desc' };
const visHas = k => !VIS_DATA[k] || VIS_DATA[k]();
const visSig = () => window.CZ.HIDE.map(([k]) => visHas(k) ? 1 : 0).join('');
let visSigLast = '';
function visRender() {
  if (!$('vis-l')) return;
  const hc = visHasCode();
  visSigLast = visSig();
  $('vis-l').innerHTML = window.CZ.HIDE.map(([k, l]) => { const nd = k !== 'code' && !visHas(k);
    return '<label class="sw' + (nd ? ' nd' : '') + '"' + (nd ? ' title="Sin dato: llena el campo y se enciende solo"' : '') + '>' + (k === 'code' && !hc ? l + ' <small class="vis-nc">' + (visHide.sinc ? '«Sin código»' : 'sin código') + '</small>' : nd ? l + ' <small class="vis-nc">sin dato</small>' : l) + '<input type="checkbox" data-vis="' + k + '"' + ((k === 'code' ? visCodeOn() : !nd && !visHide[k]) ? ' checked' : '') + '></label>'; }).join('');
  visPreview();
}
function visPreview() {
  const box = $('vis-pv'); if (!box) return;
  const d = window.CZ.showDeal(visDraft()), p = window.CZ.pct(d), n = daysLeft(d.expires_on);
  const fmt = x => adminRate && settings.currency !== 'usd' && !settings.noCurrency ? window.CZ.cop(x, adminRate) : money(x);
  const ship = $('a-cas') && $('a-cas').checked && !visHide.ship ? '📮 Envío por casillero' : d.shipping === 'prime' ? '🚚 Gratis si tienes Prime' : d.shipping === 'gratis' ? '🚚 Elegible para envío gratis' : d.shipping === 'costo' ? '📦 ' + (Number(d.ship_cost) > 0 ? 'Envío ' + fmt(Number(d.ship_cost)) : 'Con costo') : '';
  const meta = [d._hmeta ? '' : window.CZ.subName(d), d._hmeta ? '' : esc(d.store), ship, !d._hexp && n !== null ? '<b class="dc-exp">⏰ ' + (n <= 0 ? 'Vence hoy' : n === 1 ? 'Vence mañana' : 'Vence en ' + n + ' días') + '</b>' : ''].filter(Boolean).join(' · ');
  const hasP = d.price_now !== null && d.price_now !== undefined;
  const img = d.image_url ? '<img src="' + esc(d.image_url) + '" alt="">' : (window.CZ.ICON[d.category] || window.CZ.ICON.otros);
  box.innerHTML = '<article class="deal dc">' +
    '<div class="dc-pic">' + img + '<span class="dc-tags">' + ($('a-flash') && $('a-flash').checked ? '<span class="dc-fl"><svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4 13.6h6.6L9.6 22 20 9.8h-6.9z"/></svg>Flash</span>' : '') + ($('a-prime') && $('a-prime').checked ? '<span class="dc-pr"><svg class="pchk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 21.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8 12.3l2.7 2.7L16.2 9.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="pchk-m"/></svg>Solo Prime</span>' : '') + ($('a-cas') && $('a-cas').checked && !(visHide && visHide.ship) ? '<span class="dc-cas">📮 Casillero</span>' : '') + (p ? '<span class="dc-off">' + (p > 50 ? '🔥' : '') + '-' + p + '%</span>' : '') + '<span class="dc-nw">Nuevo</span></span></div>' +
    '<div class="dc-b"><h3><span class="ttl">' + esc(d.title) + '</span></h3><span class="dc-meta">' + meta + '</span>' +
    '<div class="dc-price"><div class="dp-row">' + (hasP && d.price_was > d.price_now ? '<s>' + fmt(d.price_was) + '</s>' : '<s></s>') + (hasP ? '<b>' + fmt(d.price_now) + '</b>' : '') + '</div>' + (hasP && d.price_was > d.price_now ? '<div class="dp-save">💰 Ahorras ' + fmt(d.price_was - d.price_now) + (window.CZ.withTxt(d) ? ' <small>' + window.CZ.withTxt(d) + '</small>' : '') + '</div>' : '') + (d._tax ? '<div class="dp-tax">🧾 Incluye ' + fmt(d._tax.tax) + ' de impuesto</div>' : '') + '</div>' +
    '<div class="dc-cl">' + (d.code ? '<span class="cupon"><i class="cs" aria-hidden="true">✂</i><span>' + esc(d.code) + '</span></span>' : window.CZ.cupOf(d) ? '<span class="cupchip">✂ Cupón −' + window.CZ.cupTxt(window.CZ.cupOf(d)) + ' en Amazon</span>' : d._sinc ? '<span class="cupon none"><i class="cs">✓</i><span>Sin código</span></span>' : '<span class="cupon ghost" aria-hidden="true"><i class="cs">✂</i><span>SIN CODIGO</span></span>') + '</div>' +
    '<div class="dc-act"><span class="dc-go">Ir a la oferta →</span></div><div class="dc-bar">' +
    (d._hsoc ? '' : '<button type="button" tabindex="-1">' + VIS_IC.heart + '<span>0</span></button><button type="button" tabindex="-1">' + VIS_IC.chat + '<span>0</span></button>') +
    '<button type="button" tabindex="-1">' + VIS_IC.share + '<span>Compartir</span></button></div></div></article>' +
    (d.description ? '<p class="vis-desc"><b>Descripción:</b> ' + esc(d.description.slice(0, 140)) + (d.description.length > 140 ? '…' : '') + '</p>' : '');
  $('vis-miss').hidden = !(deals.length && !('hide' in deals[0]));
}
// Al editar una promoción ya publicada, cada interruptor se guarda al instante (la tienda se actualiza sola).
let visSaveT = null;
const visAutoSave = () => {
  if (!editing) return; clearTimeout(visSaveT);
  visSaveT = setTimeout(async () => {
    const id = editing, h = visHideOut(); const { error } = await db.from('deals').update({ hide: h }).eq('id', id);
    if (error) return toast(window.CZ.noStoreCol(error) ? '⚠️ No se pudo guardar: corre supabase/visibilidad.sql en Supabase › SQL Editor' : humanError(error));
    const o = deals.find(x => x.id === id); if (o) o.hide = h; notifyDeals(); toast('👁 Guardado: la tienda ya lo muestra así');
  }, 350);
};
$('vis-l').addEventListener('change', e => { const k = e.target.dataset.vis; if (!k) return;
  if (k === 'code') { delete visHide.code; delete visHide.sinc; if (visHasCode()) { if (!e.target.checked) visHide.code = true; } else if (e.target.checked) visHide.sinc = true; visRender(); }
  else if (!visHas(k)) { e.target.checked = false; const f = $('a-' + VIS_FIELD[k]); if (f) { f.focus(); f.scrollIntoView({ block: 'center', behavior: 'smooth' }); } toast('Primero llena ese dato: el interruptor se enciende solo'); return; }
  else { if (e.target.checked) delete visHide[k]; else visHide[k] = true; visPreview(); }
  visAutoSave(); });
$('vis-all').addEventListener('click', () => { visHide = visHasCode() ? {} : { sinc: true }; visRender(); visAutoSave(); });
// Al pegar o borrar el código, el interruptor se ajusta solo (con código: encendido; sin código: apagado).
const visSync = () => { const g = visSig(); if (g === visSigLast) return; if (visHasCode()) delete visHide.sinc; visRender(); };
$('fa').addEventListener('input', visSync); $('fa').addEventListener('change', () => setTimeout(visSync, 0));
let visT = null;
$('fa').addEventListener('input', () => { clearTimeout(visT); visT = setTimeout(visPreview, 120); });
$('fa').addEventListener('change', () => setTimeout(visPreview, 60));
visRender();
const visHideOut = () => { const h = {}; for (const k in visHide) if (visHide[k]) h[k] = true; return h; };
$('fa').addEventListener('submit', async e => {
  e.preventDefault(); const d = readForm('a'); if (!d) return;
  d.hide = visHideOut();
  if (srcOk()) d.exp_src = expSrcNow();
  d.bank = bankOut(); d.coupon = cupOut(); d.images = galOut(); d.flash = $('a-flash').checked; d.prime_only = $('a-prime').checked; d.casillero = $('a-cas').checked;
  if ($('a-bank-on').checked && !d.bank) { $('a-err').textContent = 'Escribe el código del banco o apaga «Código de banco».'; $('a-bank-code').focus(); return; }
  $('a-save').disabled = true;
  try {
    const f = $('a-img').files[0];
    if (f) { d.image_url = await uploadImage(f); if (d.images) d.images = [...new Set([d.image_url, ...d.images])].slice(0, 12); }
    let r;
    if (editing) { const o = deals.find(x => x.id === editing); const wasPend = o && o.status === 'pend'; d.status = 'pub'; r = await window.CZ.saveDeal(x => db.from('deals').update(x).eq('id', editing), d); if (!r.error) toast(wasPend ? 'Revisada y publicada' : 'Cambios guardados'); }
    else { d.status = 'pub'; r = await window.CZ.saveDeal(x => db.from('deals').insert(x).select('id'), d); if (!r.error && !(r.data && r.data[0])) toast('Promoción publicada'); }
    if (r.error) { $('a-err').textContent = humanError(r.error); return; }
    if (r.dropped && r.dropped.includes('subcat')) setTimeout(() => toast('⚠️ La subcategoría no se guardó: corre supabase/subcategorias.sql en Supabase › SQL Editor'), 1400);
    if (r.dropped && r.dropped.includes('title')) setTimeout(() => toast('⚠️ El título se recortó a 120 letras: corre supabase/titulo-largo.sql para permitir hasta 200'), 1200);
    if (r.dropped && r.dropped.includes('images') && d.images) setTimeout(() => toast('⚠️ Se publicó con una sola foto: corre supabase/fotos.sql en Supabase › SQL Editor para guardar varias'), 2300);
    if (r.dropped && r.dropped.includes('casillero') && d.casillero) setTimeout(() => toast('⚠️ Se publicó, pero la marca «Envío por casillero» no se guardó: corre supabase/casillero.sql en Supabase › SQL Editor'), 3500);
    if (r.dropped && r.dropped.includes('prime_only') && d.prime_only) setTimeout(() => toast('⚠️ Se publicó, pero la marca «Solo Prime» no se guardó: corre supabase/prime.sql en Supabase › SQL Editor'), 3200);
    if (r.dropped && r.dropped.includes('flash') && d.flash) setTimeout(() => toast('⚠️ Se publicó, pero la marca de oferta flash no se guardó: corre supabase/flash.sql en Supabase › SQL Editor'), 2900);
    if (r.dropped && r.dropped.includes('coupon') && d.coupon) setTimeout(() => toast('⚠️ Se publicó, pero el cupón de Amazon no se guardó: corre supabase/cupon.sql en Supabase › SQL Editor'), 2600);
    if (r.dropped && r.dropped.includes('bank') && d.bank) setTimeout(() => toast('⚠️ Se publicó, pero el código de banco no se guardó: corre supabase/banco.sql en Supabase › SQL Editor'), 2000);
    if (r.dropped && r.dropped.includes('hide') && Object.keys(d.hide || {}).length) setTimeout(() => toast('⚠️ Se publicó, pero lo que ocultaste no se guardó: corre supabase/visibilidad.sql en Supabase › SQL Editor'), 1600);
    notifyDeals();
    const newId = !editing && r.data && r.data[0] && r.data[0].id, wasEdit = !!editing, ttl = d.title;
    resetA(); await loadAll();
    // Nueva: te quedas en Publicar con el formulario limpio para montar la siguiente. Al editar sí vuelves a Promociones.
    if (wasEdit) go('pro'); else { pubDone(ttl); renderAdmin(); window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => { const t = $('a-title') || $('a-link'); if (t) t.focus({ preventScroll: true }); }, 400); }
    if (newId) igOffer(newId);
  } catch (er) { $('a-err').textContent = humanError(er); }
  finally { $('a-save').disabled = false; }
});

/* ---------- Listas ---------- */
const stOf = d => d.status === 'pub' && !live(d) ? 'exp' : d.status;
const PILL = { pub: 'Publicada', pend: 'Por revisar', rej: 'Rechazada', exp: 'Vencida', ret: 'Retirada' };
const actions = d => {
  const id = esc(d.id), s = stOf(d);
  if (s === 'pend') return '<button class="ap" data-a="ok" data-id="' + id + '">Aprobar</button><button data-a="ed" data-id="' + id + '">Revisar y editar</button><button class="rj" data-a="rj" data-id="' + id + '">Rechazar</button>';
  if (s === 'ret') return '<button class="ap" data-a="ok" data-id="' + id + '">Publicar de nuevo</button><button data-a="ed" data-id="' + id + '">Editar</button><button class="rj" data-a="del" data-id="' + id + '">Borrar</button>';
  if (s === 'rej') return '<button data-a="back" data-id="' + id + '">Volver a revisar</button><button class="rj" data-a="del" data-id="' + id + '">Borrar</button>';
  return (s === 'pub' ? '<button data-a="pin" data-id="' + id + '" title="' + (d.pinned_at ? 'Quitar de las fijadas' : 'Dejarla arriba en la tienda (puedes fijar varias)') + '">' + (d.pinned_at ? '📌 Desfijar' : '📌 Fijar') + '</button>' : '') + '<button data-a="igq" data-id="' + id + '" title="Copia el link y abre compartir con la imagen lista">📤 Compartir en IG</button><button data-a="ig" data-id="' + id + '" title="Elegir diseño de la imagen">📸 Diseño</button><button data-a="ed" data-id="' + id + '">Editar</button>' + (s === 'pub' ? '<button data-a="hide" data-id="' + id + '">Retirar</button>' : '') + '<button class="rj" data-a="del" data-id="' + id + '">Borrar</button>';
};
const item = (d, pill) => {
  const [et] = expTxt(d.expires_on), s = stOf(d);
  return '<div class="item"><div class="thumb">' + pic(d) + '</div><div><b>' + (d.pinned_at ? '📌 ' : '') + esc(d.title) + '</b><span class="meta">' + (pill ? '<span class="pill ' + s + '">' + PILL[s] + '</span>' : '') + (d.store ? esc(d.store) + ' · ' : '') + (d.code ? 'Código <b style="display:inline">' + esc(d.code) + '</b>' : 'Sin código') + ' · ' + (d.price_now !== null ? money(d.price_now) + ' · ' : '') + et + srcTag(d, 'long') + '</span><span class="meta">' + (d.submitted_by ? 'Enviada por ' + esc(d.submitted_by) + ' · ' : '') + '<a href="' + esc(safeUrl(d.link)) + '" target="_blank" rel="noopener">Abrir link para verificar</a>' + (d.reject_reason ? ' · Motivo: ' + esc(d.reject_reason) : '') + '</span>' + socLine(d) + '</div><div class="mini">' + actions(d) + '</div></div>';
};
/* Promociones en celular y tablet: tarjetas con foto, chips y acciones a la mano. */
const MQ_PC = matchMedia('(max-width: 1099px)');
MQ_PC.addEventListener('change', () => { if (sec === 'pro') renderAdmin(); });
const PSV = d => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const PI = {
  ok: ['Aprobar', PSV('<path d="M5 12.5l4.5 4.5L19 7.5"/>')],
  ed: ['Editar', PSV('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>')],
  rj: ['Rechazar', PSV('<path d="M6 6l12 12M18 6L6 18"/>')],
  back: ['Volver a revisar', PSV('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>')],
  del: ['Borrar', PSV('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')],
  pin: ['Fijar', PSV('<path d="M12 17v5M8 3h8l-1 6 3 3v2H6v-2l3-3-1-6z"/>')],
  igq: ['Historia', PSV('<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/>')],
  ig: ['Diseño', PSV('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>')],
  hide: ['Retirar', PSV('<path d="M3 3l18 18M10.6 6.1A10 10 0 0122 12a17 17 0 01-3 3.6M6.5 6.6A17 17 0 002 12s3.5 7 10 7a9.6 9.6 0 004.4-1"/>')],
  link: ['Abrir link', PSV('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>')],
  more: ['Más', PSV('<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>')],
  clk: ['Clics', PSV('<path d="M9 9l11 4-5 2-2 5z"/><path d="M5 3v3M3 5h3M5.5 9.5l-2 2M9.5 5.5l2-2"/>')],
  like: ['Me gusta', PSV('<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>')],
  com: ['Comentarios', PSV('<path d="M4 5h16v11H9l-5 4z"/>')],
  shr: ['Compartida', PSV('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4M8.6 13.4l6.8 4"/>')],
  copy: ['Copiar', PSV('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>')]
};
const PRIMARY = { pend: ['ok', 'ed'], rej: ['back'], pub: ['igq', 'ed'], exp: ['ed'], ret: ['ok', 'ed'] };
const pcBtn = (d, a, cls) => { const s = stOf(d), lab = a === 'pin' ? (d.pinned_at ? 'Desfijar' : 'Fijar') : a === 'ok' && s === 'ret' ? 'Publicar de nuevo' : PI[a][0]; return '<button type="button" class="' + cls + (a === 'del' || a === 'rj' ? ' rj' : '') + '" data-a="' + a + '" data-id="' + esc(d.id) + '" title="' + lab + '">' + PI[a][1] + '<span>' + lab + '</span></button>'; };
const pcMax = () => Math.max(1, ...deals.map(d => Number((dstats[d.id] || {}).clicks || 0)));
const pcard = d => {
  const s = stOf(d), [et, ec] = expTxt(d.expires_on), x = dstats[d.id] || {}, p = window.CZ.pct(d), n = k => Number(x[k] || 0);
  const all = (actions(d).match(/data-a="(\w+)"/g) || []).map(m => m.slice(8, -1));
  const prim = (PRIMARY[s] || []).filter(a => all.includes(a)), rest = all.filter(a => !prim.includes(a));
  const heat = Math.round(n('clicks') / pcMax() * 100);
  const hasPrice = d.price_now !== null && d.price_now !== undefined;
  return '<article class="pc pc-' + s + (d.pinned_at ? ' pinned' : '') + '">' +
    '<div class="pc-pic">' + pic(d) + (p ? '<span class="pc-off">−' + p + '%</span>' : '') + '</div>' +
    '<div class="pc-info">' +
      '<div class="pc-head"><span class="pc-st ' + s + '"><i></i>' + PILL[s] + '</span>' + (d.pinned_at ? '<span class="pc-tag">Fijada</span>' : '') + (d.flash ? '<span class="pc-fl"><svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4 13.6h6.6L9.6 22 20 9.8h-6.9z"/></svg>Flash</span>' : '') + (d.prime_only ? '<span class="pc-pr"><svg class="pchk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 21.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8 12.3l2.7 2.7L16.2 9.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="pchk-m"/></svg>Solo Prime</span>' : '') + (d.casillero ? '<span class="pc-cas">📮 Casillero</span>' : '') + '<span class="pc-exp ' + (ec || '') + '">' + (/^Sin fecha/.test(et) ? 'Sin fecha' : et) + srcTag(d) + '</span></div>' +
      '<b class="pc-t" title="' + esc(d.title) + '">' + esc(d.title) + '</b>' +
      '<div class="pc-price">' + (hasPrice ? '<b>' + money(d.price_now) + '</b>' : '') + (hasPrice && d.price_was ? '<s>' + money(d.price_was) + '</s>' : '') + (d.code ? '<span class="pc-code" title="Código de descuento">' + esc(d.code) + '</span>' : '') + '</div>' +
      (d.submitted_by || d.reject_reason ? '<small class="pc-by">' + (d.submitted_by ? 'Enviada por ' + esc(d.submitted_by) : '') + (d.reject_reason ? (d.submitted_by ? ' · ' : '') + 'Motivo: ' + esc(d.reject_reason) : '') + '</small>' : '') +
    '</div>' +
    '<div class="pc-foot">' +
      '<div class="pc-stats" title="' + n('clicks') + ' clics · ' + n('likes') + ' me gusta · ' + n('comments') + ' comentarios"><span class="ps-c">' + PI.clk[1] + '<b>' + n('clicks') + '</b><em>clics</em></span><span class="ps-l">' + PI.like[1] + '<b>' + n('likes') + '</b><em>me gusta</em></span><span class="ps-m">' + PI.com[1] + '<b>' + n('comments') + '</b><em>coment.</em></span><i class="pc-heat"><i style="width:' + heat + '%"></i></i></div>' +
      '<div class="pc-act">' + prim.map((a, i) => pcBtn(d, a, i === 0 ? 'pcb pcb-1' : 'pcb')).join('') +
        '<div class="pc-mw"><button type="button" class="pcb pcb-i" data-pcmore aria-expanded="false" title="Más acciones">' + PI.more[1] + '</button>' +
        '<div class="pc-menu" role="menu">' + rest.map(a => pcBtn(d, a, 'pcm')).join('') + '<a class="pcm" href="' + esc(safeUrl(d.link)) + '" target="_blank" rel="noopener">' + PI.link[1] + '<span>Abrir link</span></a></div></div>' +
      '</div>' +
    '</div></article>';
};
// Filtro por categoría como el menú de la tienda: grupos con ícono y, al elegir uno, sus subcategorías. Cada botón dice cuántas hay.
const PCF = { g: '', s: '' };
const pcfIn = (d, g, s) => { const C = window.CZ; if (g && C.groupOf(d.category)[0] !== g) return false; if (!s) return true; const k = C.subOf(d); return s === '_' ? !C.SUBS[g].some(x => x[0] === k) : k === s; };
const pcfRender = base => {
  const C = window.CZ, gc = {}, sc = {}; let none = 0;
  for (const d of base) { const g = C.groupOf(d.category)[0]; gc[g] = (gc[g] || 0) + 1; if (g === PCF.g) { const k = C.subOf(d); if (C.SUBS[g].some(x => x[0] === k)) sc[k] = (sc[k] || 0) + 1; else none++; } }
  const n = v => '<em>' + (v || 0) + '</em>';
  const gb = C.GROUPS.map(g => '<button type="button" class="pcf-b' + (gc[g[0]] ? '' : ' z') + '" data-pcfg="' + g[0] + '" aria-pressed="' + (PCF.g === g[0]) + '"><span class="ci">' + (C.ICON[g[2]] || C.ICON.otros) + '</span><span>' + esc(g[1]) + '</span>' + n(gc[g[0]]) + '</button>').join('');
  let sub = '';
  if (PCF.g) {
    const G = C.GROUPS.find(g => g[0] === PCF.g), list = C.SUBS[PCF.g].filter(x => sc[x[0]] || PCF.s === x[0]);
    sub = '<div class="pcf-s"><button type="button" class="pcf-c" data-pcfs="" aria-pressed="' + !PCF.s + '">Todo ' + esc(G[1]) + n(gc[PCF.g]) + '</button>' +
      list.map(x => '<button type="button" class="pcf-c" data-pcfs="' + x[0] + '" aria-pressed="' + (PCF.s === x[0]) + '"><span class="cp-e">' + x[2] + '</span>' + esc(x[1]) + n(sc[x[0]]) + '</button>').join('') +
      (none || PCF.s === '_' ? '<button type="button" class="pcf-c" data-pcfs="_" aria-pressed="' + (PCF.s === '_') + '"><span class="cp-e">·</span>Sin subcategoría' + n(none) + '</button>' : '') +
      (list.length || none ? '' : '<span class="meta">Aún no hay promociones en ' + esc(G[1]) + '.</span>') + '</div>';
  }
  $('pro-cats').innerHTML = '<div class="pcf-g"><button type="button" class="pcf-b" data-pcfg="" aria-pressed="' + !PCF.g + '"><span class="ci">🏷️</span><span>Todas</span>' + n(base.length) + '</button>' + gb + '</div>' + sub;
  $('pro-cats').querySelectorAll('.pcf-g,.pcf-s').forEach(r => { const b = r.querySelector('[aria-pressed=true]'); if (b && r.scrollWidth > r.clientWidth) r.scrollLeft = Math.max(0, b.offsetLeft - r.offsetLeft - 24); });
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pcfg],[data-pcfs]'); if (!b || !b.closest('#pro-cats')) return;
  if ('pcfg' in b.dataset) { const g = b.dataset.pcfg; PCF.g = PCF.g === g ? '' : g; PCF.s = ''; }
  else { const s = b.dataset.pcfs; PCF.s = PCF.s === s ? '' : s; }
  renderAdmin();
});
const proKpi = () => {
  const c = { pub: 0, pend: 0, soon: 0, clicks: 0 }, now = Date.now();
  for (const d of deals) { const s = stOf(d); if (s === 'pub') c.pub++; if (s === 'pend') c.pend++; if (s === 'pub' && d.expires_on && (new Date(d.expires_on + 'T23:59:59') - now) < 3 * 864e5) c.soon++; c.clicks += Number((dstats[d.id] || {}).clicks || 0); }
  const t = (v, l, sub, attr, cls) => '<button type="button" class="pk' + (cls ? ' ' + cls : '') + '"' + (attr || '') + '><span>' + l + '</span><b>' + v + '</b><small>' + sub + '</small></button>';
  return t(c.pub, 'Activas', 'en la tienda', ' data-pst="pub"') + t(c.pend, 'Por revisar', c.pend ? 'esperan tu visto bueno' : 'todo al día', ' data-pst="pend"', c.pend ? 'warn' : '') + t(c.soon, 'Vencen pronto', 'en 3 días o menos', ' data-pst="pub"', c.soon ? 'hot' : '') + t(c.clicks.toLocaleString('es-CO'), 'Clics', 'a la tienda, en total', ' data-pst="all"');
};
const proChips = () => {
  const f = $('pst').value, c = { all: deals.length }; for (const d of deals) { const k = stOf(d); c[k] = (c[k] || 0) + 1; }
  return [['all', 'Todas'], ['pub', 'Publicadas'], ['pend', 'Por revisar'], ['exp', 'Vencidas'], ['ret', 'Retiradas'], ['rej', 'Rechazadas']].filter(o => o[0] === 'all' || c[o[0]]).map(o => '<button type="button" class="pch' + (f === o[0] ? ' on' : '') + '" data-pst="' + o[0] + '">' + o[1] + ' <i>' + (c[o[0]] || 0) + '</i></button>').join('');
};
document.addEventListener('click', e => { const c = e.target.closest('[data-copy]'); if (!c) return; e.preventDefault(); navigator.clipboard && navigator.clipboard.writeText(c.dataset.copy).catch(() => {}); c.classList.add('done'); setTimeout(() => c.classList.remove('done'), 1200); toast('Código copiado: ' + c.dataset.copy); });
document.addEventListener('click', e => { if (!e.target.closest('.pc-mw')) document.querySelectorAll('.pc.open').forEach(x => { x.classList.remove('open'); x.querySelector('[data-pcmore]').setAttribute('aria-expanded', 'false'); }); });
document.addEventListener('click', e => { const b = e.target.closest('[data-pcmore]'); if (!b) return; const c = b.closest('.pc'), on = !c.classList.contains('open'); document.querySelectorAll('.pc.open').forEach(x => { x.classList.remove('open'); x.querySelector('[data-pcmore]').setAttribute('aria-expanded', 'false'); }); if (on) { c.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } });
const socLine = d => { const x = dstats[d.id]; return x && (+x.likes || +x.comments || +x.clicks || +x.ok || +x.ko) ? '<span class="meta">♥ ' + x.likes + ' · 💬 ' + x.comments + ' · ' + x.clicks + ' clics' + (+x.ok || +x.ko ? ' · Código: 👍 ' + x.ok + ' 👎 ' + x.ko : '') + '</span>' : ''; };
const emptyBox = t => '<div class="empty">' + t + '</div>';
const ago = t => { if (!t) return 'Nunca'; const m = Math.round((Date.now() - new Date(t)) / 60000); if (m < 1) return 'Ahora'; if (m < 60) return 'Hace ' + m + ' min'; const h = Math.round(m / 60); if (h < 24) return 'Hace ' + h + ' h'; return new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }); };
const logRows = a => a.length ? a.map(l => '<li><span><b>' + esc(l.actor_name) + '</b> ' + esc(l.action) + '</span><time>' + ago(l.at) + '</time></li>').join('') : '<li><span class="meta">Todavía no hay actividad.</span></li>';

const sum = k => Object.values(dstats).reduce((n, r) => n + Number(r[k] || 0), 0);
// Cambiar de página en cualquier listado del panel y subir al inicio del listado.
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pgk]'); if (!b || b.disabled || !b.closest('#app')) return;
  PG.set(b.dataset.pgk, +b.dataset.pg); renderAdmin();
  const top = document.querySelector('#s-' + sec + ' .cardx, #s-' + sec + ' .list') || $('s-' + sec);
  if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
function renderAdmin() {
  if (!role) return;
  const pend = deals.filter(d => d.status === 'pend'), pub = deals.filter(d => d.status === 'pub' && live(d));
  const nb = $('nb'); if (nb) { nb.textContent = pend.length; nb.hidden = !pend.length; }
  const nb2 = $('nb2'); if (nb2) { nb2.textContent = pend.length; nb2.hidden = !pend.length; }
  const mine = profiles.find(p => p.id === me.id);
  $('me-name').textContent = meName(mine); $('me-role').textContent = ROLE[role];
  const sm = document.querySelector('.side .me');
  if (sm && !sm.querySelector('.mav')) { const a = document.createElement('span'); a.className = 'mav'; sm.prepend(a); }
  for (const av of document.querySelectorAll('.side .me .mav, #m-av')) paintAv(av);
  $('undo').hidden = !undo;
  if (sec === 'res') {
    // Avisa qué archivos SQL faltan por correr en Supabase.
    const miss = [];
    if (settings.noCurrency) miss.push(['precios.sql', 'precios en pesos']);
    if (settings.noTax && !settings.noCurrency) miss.push(['impuesto.sql', 'prender, apagar o cambiar el impuesto a las compras del exterior']);
    if (deals.length && !('store' in deals[0])) miss.push(['tiendas.sql', 'tienda de cada promoción']);
    if (deals.length && !('shipping' in deals[0])) miss.push(['envio.sql', 'tipo de envío']);
    else if (deals.length && !('ship_cost' in deals[0])) miss.push(['envio-costo.sql', 'costo del envío']);
    if (!socialOk) miss.push(['social.sql', 'me gusta y comentarios']);
    if (!flyOk) miss.push(['flyers.sql', 'banners de la portada']);
    if (!igOk || (deals.length && !('code_off' in deals[0]))) miss.push(['codigo-historias.sql', 'descuento del código e historias compartidas']);
    if (!igpOk) miss.push(['publicaciones.sql', 'promociones que ya salieron en publicaciones de Instagram']);
    if (db && DASH.daily === null) miss.push(['estadisticas.sql', 'gráficas por día: vistas y clics']);
    if (deals.length && !('hide' in deals[0])) miss.push(['visibilidad.sql', 'ocultar datos de cada promoción (Mostrar en la publicación)']);
    if (deals.length && 'prime_only' in deals[0] && !('casillero' in deals[0])) miss.push(['casillero.sql', 'envío por casillero']);
    if (deals.length && !('pinned_at' in deals[0])) miss.push(['fijar.sql', 'fijar una promoción de primera']);
    if (deals.length && !('exp_src' in deals[0])) miss.push(['vence-origen.sql', 'saber qué fechas vienen del link y cuáles pusiste tú']);
    if (db && themeMissing) miss.push(['apariencia.sql', 'colores y botones guardados (Apariencia)']);
    if (db && !calOk) miss.push(['calendario.sql', 'fechas que agregues al Calendario de promociones']);
    $('migr').hidden = !miss.length;
    $('migr').innerHTML = miss.length ? '<b>Falta activar algo en la base de datos.</b> Abre cada archivo, toca <b>Raw</b>, copia todo, pégalo en Supabase › SQL Editor y dale <b>Run</b>:<ul>' + miss.map(m => '<li><a href="https://github.com/gervipex/gerviofertas/blob/main/supabase/' + m[0] + '" target="_blank" rel="noopener">' + m[0] + '</a> · ' + m[1] + '</li>').join('') + '</ul>' : '';
    $('res-pend').innerHTML = pend.length ? '<div class="pc-grid">' + pend.slice(0, 2).map(pcard).join('') + '</div>' : emptyBox('Nada pendiente.');
    $('res-log').innerHTML = logRows(logs.slice(0, 6));
    // Las gráficas nunca deben tumbar el panel: si algo falla, se ocultan y el resto sigue.
    try { renderDash(); } catch (e) { console.error('Resumen', e); }
  }
  if (sec === 'rev') $('rev-list').innerHTML = pend.length ? (PG.of('rev', pend.length), '<div class="pc-grid">' + PG.slice('rev', pend).map(pcard).join('') + '</div>' + PG.html('rev', pend.length)) : emptyBox('No hay envíos por revisar. Cuando un visitante envíe una promoción, aparecerá aquí.');
  if (sec === 'pro') { if ($('pro-chips')) $('pro-chips').innerHTML = proChips(); if ($('pro-kpi')) $('pro-kpi').innerHTML = proKpi(); const q = $('pq').value.trim().toLowerCase(), f = $('pst').value, base = deals.filter(d => (f === 'all' || stOf(d) === f) && (!q || (d.title + ' ' + (d.code || '') + ' ' + window.CZ.subName(d) + ' ' + window.CZ.groupOf(d.category)[1]).toLowerCase().includes(q))); pcfRender(base); const cf = PCF.g + '/' + PCF.s; const v = base.filter(d => pcfIn(d, PCF.g, PCF.s)).sort((a, b) => (b.pinned_at ? 1 : 0) - (a.pinned_at ? 1 : 0)); PG.of('pro', v.length, q + '|' + f + '|' + cf); $('pro-list').innerHTML = v.length ? '<div class="pc-grid">' + PG.slice('pro', v).map(pcard).join('') + '</div>' + PG.html('pro', v.length) : emptyBox(deals.length ? 'No hay promociones con ese filtro.' : 'Aún no hay promociones. Usa "Publicar" para montar la primera.'); }
  if (sec === 'fly') renderFlyAdmin();
  if (sec === 'cal') renderCal();
  if (sec === 'com') {
    const f = $('cst').value;
    const v = comments.filter(c => f === 'all' || (f === 'hid' ? c.hidden : !c.hidden));
    const t = id => { const d = deals.find(x => x.id === id); return d ? d.title : 'Promoción borrada'; };
    $('com-list').innerHTML = !socialOk ? emptyBox('Falta activar los comentarios en la base de datos: corre el archivo <b>supabase/social.sql</b> en Supabase › SQL Editor.')
      : v.length ? (PG.of('com', v.length, f), '') + PG.slice('com', v).map(c => '<div class="item"><div class="thumb" style="font-weight:700;font-size:20px">' + esc((c.name || 'A').charAt(0).toUpperCase()) + '</div><div><b>' + esc(c.name || 'Anónimo') + (c.hidden ? ' <span class="pill rej">Oculto</span>' : '') + '</b><span class="meta" style="white-space:pre-line;color:var(--ink)">' + esc(c.body) + '</span><span class="meta">' + ago(c.created_at) + ' · en ' + esc(t(c.deal_id)) + '</span></div><div class="mini">' + (c.hidden ? '<button data-ch="0" data-cid="' + esc(c.id) + '">Mostrar</button>' : '<button data-ch="1" data-cid="' + esc(c.id) + '">Ocultar</button>') + '<button class="rj" data-cdel="' + esc(c.id) + '">Borrar</button></div></div>').join('') + PG.html('com', v.length)
      : emptyBox('No hay comentarios todavía.');
  }
  if (sec === 'act') { PG.of('act', logs.length); $('act-log').innerHTML = logRows(PG.slice('act', logs)) + PG.html('act', logs.length, 'li'); }
  if (sec === 'usr') {
    PG.of('usr', profiles.length); $('u-pg').innerHTML = PG.html('usr', profiles.length); $('u-body').innerHTML = PG.slice('usr', profiles).map(u => { const self = u.id === me.id, own = u.role === 'owner'; return '<tr><td><b>' + esc(u.name || '(sin nombre)') + '</b>' + (self ? ' <span class="pill pub">Tú</span>' : '') + '<br><span class="meta">' + esc(u.email) + '</span></td><td>' + (own || self ? ROLE[u.role] : '<select data-role="' + esc(u.id) + '" aria-label="Rol"><option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>Administrador</option><option value="editor"' + (u.role === 'editor' ? ' selected' : '') + '>Editor</option></select>') + '</td><td>' + ago(u.last_seen) + '</td><td><div class="mini">' + (own && !self ? '' : '<button data-pw="' + esc(u.id) + '">Cambiar contraseña</button>') + (own || self ? '' : '<button class="rj" data-rm="' + esc(u.id) + '">Quitar</button>') + '</div></td></tr>'; }).join('');
    $('inv-wrap').hidden = !invites.length;
    $('inv-list').innerHTML = invites.length ? invites.map(i => '<li><span><b>' + esc(i.name || i.email) + '</b> ' + esc(i.email) + ' · ' + ROLE[i.role] + '</span><button class="linkbtn" data-uninv="' + esc(i.email) + '">Cancelar</button></li>').join('') : '<li><span class="meta">No hay invitaciones pendientes.</span></li>';
  }
  if (sec === 'new') visPreview();
  if (sec === 'cfg') { apRender(); $('c-site').value = settings.site || ''; $('c-tag').value = settings.tagline || ''; $('c-aff').value = settings.affiliate_tag || ''; $('c-rev').checked = !!settings.require_review; $('c-price').checked = !!settings.show_prices;
    $('c-cur').value = settings.currency || 'cop'; $('c-auto').checked = settings.cop_auto !== false; $('c-rate').value = Math.round(settings.cop_rate || 4000);
    $('c-tax').checked = !settings.noTax && settings.tax_on !== false; $('c-taxr').value = settings.tax_rate ?? 19; $('c-taxs').value = settings.tax_ship ?? 13;
    for (const id of ['c-tax', 'c-taxr', 'c-taxs']) $(id).disabled = !!settings.noTax;
    $('c-tax-hint').textContent = settings.noTax ? 'falta activar: corre supabase/impuesto.sql en Supabase › SQL Editor' : 'hoy es 19';
    for (const id of ['c-cur', 'c-auto', 'c-rate']) $(id).disabled = !!settings.noCurrency;
    $('c-rate-hint').textContent = settings.noCurrency ? 'falta activar: corre supabase/precios.sql en Supabase › SQL Editor' : 'se usa si apagas la automática o si no se puede consultar';
    window.CZ.fetchRate().then(r => { if (r && !settings.noCurrency) $('c-rate-hint').textContent = 'tasa de hoy: 1 USD = $' + Math.round(r).toLocaleString('es-CO') + ' COP. La fija se usa si apagas la automática'; });
  }
  if (sec === 'me') { renderMfa(); renderProf(); }
}
$('pq').addEventListener('input', renderAdmin); $('pst').addEventListener('change', renderAdmin);
$('cst').addEventListener('change', renderAdmin);
$('com-list').addEventListener('click', async e => {
  const h = e.target.closest('[data-ch]'), x = e.target.closest('[data-cdel]');
  if (h) {
    const hide = h.dataset.ch === '1';
    const { error } = await db.from('comments').update({ hidden: hide }).eq('id', h.dataset.cid);
    if (error) return toast(humanError(error));
    toast(hide ? 'Comentario oculto' : 'Comentario visible otra vez');
    db.rpc('log_action', { msg: (hide ? 'Ocultó' : 'Mostró') + ' un comentario' });
    await loadAll(); renderAdmin();
  }
  if (x) {
    if (!(await confirmBox('¿Borrar este comentario?', 'Se borra para siempre y deja de verse en la página.'))) return;
    const { error } = await db.from('comments').delete().eq('id', x.dataset.cdel);
    if (error) return toast(humanError(error));
    toast('Comentario borrado'); db.rpc('log_action', { msg: 'Borró un comentario' });
    await loadAll(); renderAdmin();
  }
});

const igMarks = {
  mark: async id => { igShared.add(id); if (!igOk) return; const r = await db.from('ig_shares').upsert({ deal_id: id, shared_at: new Date().toISOString() }); if (r.error) toast(humanError(r.error)); },
  unmark: async id => { igShared.delete(id); if (igOk) await db.from('ig_shares').delete().eq('deal_id', id); }
};
if (window.IG) window.IG.config(Object.assign({}, igMarks, { pref: () => { const sp = TH.split(themeSaved || TH.cached() || localTheme()), t = TH.clean(sp.panel || sp.store || {}); return { lay: t.igLay, theme: t.igTh, bg: t.igBg, dock: t.igDock, dockC: t.igDockC, cov: t.igCov, end: t.igEnd, n: t.igN }; } }));
// Las marcas que quedaron guardadas solo en este navegador pasan a la base de datos.
let igMigrated = false;
async function igMigrate() {
  if (igMigrated || !igOk || !window.IG) return; igMigrated = true;
  const ids = [...window.IG.localDone()].filter(id => !igShared.has(id) && deals.some(d => d.id === id));
  if (!ids.length) return;
  const r = await db.from('ig_shares').upsert(ids.map(id => ({ deal_id: id }))); if (!r.error) { ids.forEach(id => igShared.add(id)); try { localStorage.removeItem('ofx-ig-done'); } catch (e) {} }
}
// Sugerencias de subcategoría por palabras del título: las reglas viven en common.js.
const subGuess = t => window.CZ.subGuess(t);
// Solo las que están en «Otros» de cada categoría (Otra tecnología, Otros del hogar…): son las que no tienen subcategoría real.
const SUB_GEN = new Set(Object.values(window.CZ.SUBS).flat().filter(x => /^Otr[ao]s?\b/.test(x[1])).map(x => x[0]));
let subRows = [];
const subOpts = sel => (sel ? '' : '<option value="" selected>Elige una…</option>') + window.CZ.GROUPS.map(g => '<optgroup label="' + esc(g[1]) + '">' + window.CZ.SUBS[g[0]].map(x => '<option value="' + x[0] + '"' + (x[0] === sel ? ' selected' : '') + '>' + x[2] + ' ' + esc(x[1]) + '</option>').join('') + '</optgroup>').join('');
const subPaint = () => {
  subRows.forEach(r => { if (!r.k) r.on = false; }); const n = subRows.filter(r => r.on).length;
  $('sub-save').textContent = n ? 'Guardar ' + n + (n === 1 ? ' cambio' : ' cambios') : 'Guardar';
  $('sub-save').disabled = !n; $('sub-all').checked = n && n === subRows.filter(r => r.k).length;
};
$('sub-fix').addEventListener('click', () => {
  const C = window.CZ; subRows = [];
  for (const d of deals) { const cur = C.subOf(d); if (!SUB_GEN.has(cur)) continue; let k = subGuess(d.title); if (k === cur) k = ''; subRows.push({ d, cur, k: k || '', on: !!k }); }
  subRows.sort((a, b) => (b.on - a.on) || String(a.d.title).localeCompare(String(b.d.title), 'es'));
  const gen = subRows.filter(r => r.on).length, rest = subRows.length - gen;
  $('sub-note').textContent = subRows.length ? 'Hay ' + subRows.length + (subRows.length === 1 ? ' promoción' : ' promociones') + ' en «Otros». ' + (gen ? gen + (gen === 1 ? ' ya lleva una sugerencia según su título y va marcada. ' : ' ya llevan una sugerencia según su título y van marcadas. ') : '') + (rest ? rest + (rest === 1 ? ' no tiene sugerencia: elígela tú en la lista. ' : ' no tienen sugerencia: elígelas tú en la lista. ') : '') + 'Revisa y toca Guardar.' : 'Ninguna promoción está en «Otros». Todas ya tienen su subcategoría.';
  $('sub-list').innerHTML = subRows.map((r, i) => '<div class="dsub-r' + (r.on ? ' on' : '') + '"><input type="checkbox" data-sfi="' + i + '"' + (r.on ? ' checked' : '') + ' aria-label="Cambiar esta"><div class="dsub-t"><b>' + esc(r.d.title) + '</b><small>Ahora: ' + esc(C.SUBK[r.cur] ? C.SUBK[r.cur].name : C.subName(r.d)) + '</small></div><select data-sfs="' + i + '" aria-label="Subcategoría nueva">' + subOpts(r.k) + '</select></div>').join('');
  $('sub-all').closest('label').hidden = !subRows.length; $('sub-save').hidden = !subRows.length;
  subPaint(); const dl = $('dlg-sub'); dl.returnValue = ''; dl.showModal();
});
$('sub-list').addEventListener('change', e => {
  const c = e.target.closest('[data-sfi]'), s = e.target.closest('[data-sfs]');
  if (c) { const r = subRows[+c.dataset.sfi]; r.on = c.checked && !!r.k; c.checked = r.on; c.parentNode.classList.toggle('on', r.on); }
  if (s) { const r = subRows[+s.dataset.sfs]; r.k = s.value; r.on = !!s.value; const cb = s.parentNode.querySelector('[data-sfi]'); cb.checked = r.on; s.parentNode.classList.toggle('on', r.on); }
  subPaint();
});
$('sub-all').addEventListener('change', e => { subRows.forEach(r => r.on = e.target.checked && !!r.k); $('sub-list').querySelectorAll('.dsub-r').forEach((el, i) => { el.classList.toggle('on', subRows[i].on); el.querySelector('[data-sfi]').checked = subRows[i].on; }); subPaint(); });
$('dlg-sub').addEventListener('close', async () => {
  if ($('dlg-sub').returnValue !== 'ok') return;
  const todo = subRows.filter(r => r.on); if (!todo.length) return;
  toast('Guardando ' + todo.length + '…'); let ok = 0, err = null;
  for (const r of todo) { const x = window.CZ.SUBK[r.k]; const { error } = await db.from('deals').update({ category: x.cat, subcat: x.k === x.cat ? null : x.k }).eq('id', r.d.id); if (error) { err = error; break; } ok++; }
  if (err) toast((ok ? 'Se guardaron ' + ok + '. ' : '') + (/subcat/i.test(err.message || '') ? 'Falta correr supabase/subcategorias.sql en Supabase › SQL Editor.' : humanError(err)));
  else toast('🗂️ ' + ok + (ok === 1 ? ' promoción ordenada' : ' promociones ordenadas'));
  if (ok) { db.rpc('log_action', { msg: 'Ordenó la subcategoría de ' + ok + (ok === 1 ? ' promoción' : ' promociones') }); notifyDeals(); await loadAll(); renderAdmin(); }
});
// ---------- Renovar fechas: vencidas o por vencer que siguen activas ----------
// Opción 1: el dueño marca las que ya revisó y les pone una fecha nueva a todas de una vez.
// Opción 2: «Revisar en Amazon» abre cada link con el lector (product-info) y marca solas las que siguen al mismo precio o menos.
const REN = { tab: 'exp', src: 'all', rows: [], busy: false };
const renYmd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const renPlus = n => { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() + n); return renYmd(t); };
const renEnd = () => { const t = new Date(); return renYmd(new Date(t.getFullYear(), t.getMonth() + 1, 0, 12)); };
const REN_Q = [['+7 días', () => renPlus(7)], ['+15 días', () => renPlus(15)], ['+1 mes', () => renPlus(30)], ['Fin de mes', renEnd]];
const renWhen = d => { const n = daysLeft(d.expires_on); return n < 0 ? 'Venció ' + (n === -1 ? 'ayer' : 'hace ' + -n + ' días') : n === 0 ? 'Vence hoy' : n === 1 ? 'Vence mañana' : 'Vence en ' + n + ' días'; };
const REN_ST = {
  wait: ['wait', '⏳ Revisando…'], ok: ['ok', ''], up: ['warn', ''], gone: ['bad', '❌ Ya no aparece el precio en Amazon (agotado o sin oferta)'],
  na: ['na', '❔ Amazon no dejó revisarla: ábrela con «Ver» y márcala tú'], skip: ['na', '❔ No es de Amazon: ábrela con «Ver» y márcala tú']
};
const renSrcIn = r => REN.src === 'all' || (REN.src === 'link' ? srcOf(r.d) === 'link' : srcOf(r.d) === 'manual');
const renInTab = r => REN.tab === 'mark' ? !srcOf(r.d) : REN.tab === 'today' ? daysLeft(r.d.expires_on) === 0 : REN.tab === 'all' ? r.tab !== 'later' : r.tab === REN.tab;
const renList = () => REN.rows.filter(r => renInTab(r) && (REN.tab === 'mark' || renSrcIn(r)));
// Adivina el origen de las fechas sin marca con lo que hay guardado:
// 1) si la fecha es una a la que se renovó desde «Renovar» (registro de actividad) → la pusiste tú;
// 2) si la promoción tiene código → del link (los links con fecha siempre traen el código);
// 3) si no tiene código → la pusiste tú.
const renGuess = () => {
  const ren = new Set(); for (const l of logs) { const m = /^Renovó la fecha .* hasta el (\d{4}-\d{2}-\d{2})/.exec(l.action || ''); if (m) ren.add(m[1]); }
  for (const r of REN.rows) { if (srcOf(r.d)) continue; const d = r.d;
    if (ren.has(d.expires_on)) { r.sug = 'manual'; r.why = 'la renovaste a esa fecha'; }
    else if (d.code) { r.sug = 'link'; r.why = 'tiene código, y las fechas del link llegan con el código'; }
    else { r.sug = 'manual'; r.why = 'no tiene código'; } }
};
// Marca a mano de dónde salió la fecha de una promoción que no la tenía.
const markSrc = async (id, k) => {
  const d = deals.find(x => x.id === id); if (!d || !SRC[k]) return false;
  const { error } = await db.from('deals').update({ exp_src: k }).eq('id', id);
  if (error) { toast(humanError(error)); return false; }
  d.exp_src = k; for (const r of REN.rows) if (r.d.id === id) r.d.exp_src = k; return true;
};
const renPaint = () => {
  const c = { exp: 0, soon: 0, later: 0 }; REN.rows.forEach(r => c[r.tab]++); c.today = REN.rows.filter(r => daysLeft(r.d.expires_on) === 0).length; const nm = REN.rows.filter(r => !srcOf(r.d)).length;
  $('ren-tabs').innerHTML = [['exp', 'Vencidas', c.exp], ['today', 'Vencen hoy', c.today], ['soon', 'Vencen pronto', c.soon], ['all', 'Todas', c.exp + c.soon]].concat(srcOk() && (nm || REN.tab === 'mark') ? [['mark', '❔ Sin marcar', nm]] : []).map(t => '<button type="button" role="tab" class="pch' + (REN.tab === t[0] ? ' on' : '') + '" data-rtab="' + t[0] + '" aria-selected="' + (REN.tab === t[0]) + '">' + t[1] + ' <i>' + t[2] + '</i></button>').join('');
  let sb = $('ren-src'); if (!sb) { sb = document.createElement('div'); sb.id = 'ren-src'; sb.className = 'ren-src'; $('ren-tabs').after(sb); }
  const inTab = REN.rows.filter(renInTab), cs = k => inTab.filter(r => srcOf(r.d) === k).length;
  if (REN.tab === 'mark') { const L0 = renList(), ns = L0.filter(r => r.sug).length; sb.hidden = !L0.length; sb.innerHTML = ns ? '<span>' + ns + (ns === 1 ? ' sugerencia lista.' : ' sugerencias listas.') + ' Revísalas y cambia la que no sea.</span><button type="button" class="ren-c on" data-sugok>✅ Guardar ' + ns + (ns === 1 ? ' sugerencia' : ' sugerencias') + '</button>' : '<span>¿No te acuerdas de dónde salió cada fecha?</span><button type="button" class="btn alt" data-sug>✨ Que el panel las adivine</button>'; }
  else { sb.hidden = !srcOk(); sb.innerHTML = '<span>Fecha:</span>' + [['all', 'Todas', inTab.length], ['manual', '✍️ Puestas por ti', cs('manual')], ['link', '📎 Del link (código)', cs('link')]].map(t => '<button type="button" class="ren-c' + (REN.src === t[0] ? ' on' : '') + '" data-rsrc="' + t[0] + '">' + t[1] + ' <i>' + t[2] + '</i></button>').join(''); }
  const v = $('ren-exp').value; $('ren-q').innerHTML = REN_Q.map(q => { const d = q[1](); return '<button type="button" class="ren-c' + (d === v ? ' on' : '') + '" data-rq="' + d + '">' + q[0] + '</button>'; }).join('');
  const L = renList();
  $('ren-list').innerHTML = L.length ? L.map(r => { const d = r.d, st = r.st && REN_ST[r.st], i = REN.rows.indexOf(r);
    return '<div class="dsub-r ren-r' + (r.on ? ' on' : '') + '"><input type="checkbox" data-rri="' + i + '"' + (r.on ? ' checked' : '') + ' aria-label="Renovar esta">' +
      '<div class="dsub-t"><b>' + esc(d.title) + '</b><small><span class="ren-w ' + r.tab + '">' + renWhen(d) + '</span>' + srcTag(d, 'long') + (d.price_now ? ' · ' + money(d.price_now) : '') + (d.code ? ' · código ' + esc(d.code) : '') + '</small>' +
      (st ? '<span class="ren-s ' + st[0] + '">' + (r.msg || st[1]) + '</span>' : '') + (srcOk() && !srcOf(d) ? '<span class="ren-mk">' + (r.sug ? '<em>Sugerido: ' + SRC[r.sug][0] + ' ' + (r.sug === 'link' ? 'del link' : 'puesta por ti') + ' · ' + r.why + '</em>' : '¿De dónde salió esta fecha?') + ' <button type="button" class="' + (r.sug === 'link' ? 'sug' : '') + '" data-mk="link" data-mid="' + esc(d.id) + '">📎 Del link</button><button type="button" class="' + (r.sug === 'manual' ? 'sug' : '') + '" data-mk="manual" data-mid="' + esc(d.id) + '">✍️ La puse yo</button></span>' : '') + (srcOf(d) === 'link' ? '<span class="ren-s warn">📎 Esta fecha vino con el link: el código probablemente venció ese día. Renuévala solo si comprobaste que el código sigue sirviendo.</span>' : '') + '</div>' +
      (d.link ? '<a class="btn alt ren-v" href="' + esc(safeUrl(d.link)) + '" target="_blank" rel="noopener">Ver ↗</a>' : '') + '</div>'; }).join('')
    : '<p class="meta ren-empty">' + (REN.tab === 'mark' ? 'Todas las fechas ya están marcadas. 🎉' : REN.tab === 'exp' ? 'No hay promociones vencidas. 🎉' : REN.tab === 'today' ? 'Ninguna vence hoy.' : REN.tab === 'soon' ? 'Ninguna vence en los próximos 3 días.' : 'No hay promociones vencidas ni por vencer.') + '</p>';
  const n = REN.rows.filter(r => r.on).length;
  $('ren-save').textContent = n ? 'Renovar ' + n + (n === 1 ? ' promoción' : ' promociones') : 'Renovar'; $('ren-save').disabled = !n || !v;
  $('ren-all').checked = !!L.length && L.every(r => r.on); $('ren-all').closest('label').hidden = !L.length; $('ren-chk').hidden = !L.length; $('ren-chk').disabled = REN.busy;
};
$('ren-open').addEventListener('click', () => {
  REN.rows = deals.filter(d => d.status === 'pub' && d.expires_on && (daysLeft(d.expires_on) <= 3 || (srcOk() && !srcOf(d))))
    .sort((a, b) => String(b.expires_on).localeCompare(String(a.expires_on)))
    .map(d => ({ d, tab: daysLeft(d.expires_on) < 0 ? 'exp' : daysLeft(d.expires_on) <= 3 ? 'soon' : 'later', on: false, st: '', msg: '' }));
  REN.tab = REN.rows.some(r => r.tab === 'exp') || !REN.rows.length ? 'exp' : 'soon'; REN.src = 'all';
  // Si el link guardado trae la fecha (enlaces de dealseek), y coincide, se marca sola como «del link».
  if (srcOk()) for (const r of REN.rows) { if (srcOf(r.d)) continue; let ds = null; try { ds = dealseekParse(r.d.link || ''); } catch (e) {} if (ds && ds.expires_on && ds.expires_on === r.d.expires_on) markSrc(r.d.id, 'link').then(ok => ok && renPaint()); }
  $('ren-note').textContent = 'Marca las que siguen activas y elige la fecha nueva. Si no estás seguro, «Revisar en Amazon» las abre una por una y marca solas las que siguen al mismo precio o más baratas.';
  $('ren-exp').value = renPlus(7); $('ren-prog').hidden = true;
  renPaint(); const dl = $('dlg-ren'); dl.returnValue = ''; dl.showModal();
});
$('ren-exp').addEventListener('change', renPaint);
$('dlg-ren').addEventListener('click', e => {
  const t = e.target.closest('[data-rtab]'); if (t) { REN.tab = t.dataset.rtab; renPaint(); return; }
  const sr = e.target.closest('[data-rsrc]'); if (sr) { REN.src = sr.dataset.rsrc; renPaint(); return; }
  if (e.target.closest('[data-sug]')) { renGuess(); renPaint(); return; }
  const so = e.target.closest('[data-sugok]'); if (so) { e.preventDefault(); so.disabled = true; const L = renList().filter(r => r.sug); (async () => { let ok = 0; for (const r of L) if (await markSrc(r.d.id, r.sug)) ok++; toast('Listo: ' + ok + (ok === 1 ? ' fecha marcada' : ' fechas marcadas')); renPaint(); })(); return; }
  const mk = e.target.closest('[data-mk]'); if (mk) { e.preventDefault(); mk.disabled = true; markSrc(mk.dataset.mid, mk.dataset.mk).then(ok => { if (ok) toast(mk.dataset.mk === 'link' ? '📎 Marcada: fecha del link' : '✍️ Marcada: fecha puesta por ti'); renPaint(); }); return; }
  const q = e.target.closest('[data-rq]'); if (q) { $('ren-exp').value = q.dataset.rq; renPaint(); }
});
$('ren-list').addEventListener('change', e => { const c = e.target.closest('[data-rri]'); if (!c) return; REN.rows[+c.dataset.rri].on = c.checked; renPaint(); });
$('ren-all').addEventListener('change', e => { renList().forEach(r => r.on = e.target.checked); renPaint(); });
// Revisa una promoción con el lector. Devuelve el estado para la fila.
const renCheck = async r => {
  const d = r.d; if (!d.link || !/amazon\.|amzn\.|a\.co\//i.test(d.link)) return { st: 'skip' };
  let res; try { res = await Promise.race([db.functions.invoke('product-info', { body: { url: d.link } }), new Promise(ok => setTimeout(() => ok({ error: { message: 'timeout' } }), 30000))]); } catch (e) { res = { error: { message: 'fail' } }; }
  if (res.error) { const ctx = res.error.context; return { st: ctx && ctx.status === 404 ? 'nofn' : 'na' }; }
  const x = res.data || {};
  if (srcOk() && !srcOf(d) && x.expires_on && x.expires_on === d.expires_on && await markSrc(d.id, 'link')) r.auto = true;
  if (!x.ok) return { st: x.error === 'blocked' || x.error === 'fetch' || x.error === 'timeout' ? 'na' : 'gone' };
  let p = Number(x.price_now) || null;
  if (p && String(x.currency || '').toUpperCase() === 'COP') { const rate = adminRate || await window.CZ.copRate(settings).catch(() => null) || Number(settings.cop_rate) || 4000; adminRate = adminRate || rate; p = Math.round(p / rate * 100) / 100; }
  if (!p) return { st: 'gone' };
  const was = Number(d.price_now) || null;
  if (!was) return { st: 'ok', msg: '✅ Sigue en Amazon a ' + money(p) };
  if (p <= was * 1.02) return { st: 'ok', msg: '✅ Sigue igual o más barata: ' + money(p) + (p < was - .01 ? ' (antes ' + money(was) + ')' : '') };
  return { st: 'up', msg: '⚠️ Subió a ' + money(p) + ' (la publicaste a ' + money(was) + ')' };
};
$('ren-chk').addEventListener('click', async () => {
  if (REN.busy) return; const L = renList().filter(r => r.st !== 'ok'); if (!L.length) return;
  REN.busy = true; L.forEach(r => { r.st = 'wait'; r.msg = ''; }); renPaint();
  const pr = $('ren-prog'); pr.hidden = false; let done = 0, nofn = false;
  const say = () => { pr.textContent = 'Revisando ' + done + ' de ' + L.length + '… puedes seguir marcando mientras tanto.'; }; say();
  const q = L.slice(); const work = async () => { while (q.length && !nofn && $('dlg-ren').open) { const r = q.shift(); const o = await renCheck(r); if (o.st === 'nofn') { nofn = true; r.st = ''; break; } r.st = o.st; r.msg = (o.msg || (REN_ST[o.st] || [])[1] || '') + (r.auto ? ' · 📎 La fecha coincide con la del link: quedó marcada.' : ''); if (o.st === 'ok' && srcOf(r.d) !== 'link') r.on = true; else if (o.st === 'gone' || o.st === 'up') r.on = false; done++; say(); renPaint(); } };
  await Promise.all([work(), work()]);
  REN.busy = false; L.forEach(r => { if (r.st === 'wait') r.st = ''; });
  if (nofn) pr.innerHTML = '⚠️ Falta activar el lector en Supabase (se hace una sola vez). <a href="https://github.com/gervipex/gerviofertas/blob/main/supabase/functions/product-info/LEEME.md" target="_blank" rel="noopener">Ver los pasos</a>.';
  else { const k = s => L.filter(r => r.st === s).length, ok = k('ok'), up = k('up'), gone = k('gone'), na = k('na') + k('skip');
    pr.textContent = 'Listo: ' + [ok && ok + (ok === 1 ? ' sigue' : ' siguen') + ' (ya quedaron marcadas)', up && up + (up === 1 ? ' subió' : ' subieron') + ' de precio', gone && gone + (gone === 1 ? ' ya no está' : ' ya no están'), na && na + ' para revisar a mano'].filter(Boolean).join(' · ') + '. El código de descuento no se puede revisar solo: si la promo lleva código, pruébalo tú.'; }
  renPaint();
});
$('dlg-ren').addEventListener('close', async () => {
  if ($('dlg-ren').returnValue !== 'ok') return;
  const todo = REN.rows.filter(r => r.on), exp = $('ren-exp').value; if (!todo.length || !exp) return;
  toast('Renovando ' + todo.length + '…'); let ok = 0, err = null;
  for (const r of todo) { const { error } = await db.from('deals').update(srcOk() ? { expires_on: exp, exp_src: 'manual' } : { expires_on: exp }).eq('id', r.d.id); if (error) { err = error; break; } ok++; }
  if (err) toast((ok ? 'Se renovaron ' + ok + '. ' : '') + humanError(err));
  else toast('📅 ' + ok + (ok === 1 ? ' promoción renovada' : ' promociones renovadas') + ' hasta el ' + dShort(exp));
  if (ok) { db.rpc('log_action', { msg: 'Renovó la fecha de ' + ok + (ok === 1 ? ' promoción' : ' promociones') + ' hasta el ' + exp }); notifyDeals(); await loadAll(); renderAdmin(); }
});
// Publicaciones: igual que las historias, se guarda en la base cuáles ya salieron para no repetirlas.
const igpMarks = {
  posted: () => igPosted, postOk: () => igpOk,
  markPost: async ids => { const t = new Date().toISOString(); ids.forEach(id => igPosted.set(id, t)); if (!igpOk) return; const r = await db.from('ig_posts').upsert(ids.map(id => ({ deal_id: id, posted_at: t }))); if (r.error) toast(humanError(r.error)); },
  unmarkPost: async id => { igPosted.delete(id); if (igpOk) await db.from('ig_posts').delete().eq('deal_id', id); },
  resetPosts: async ids => { ids.forEach(id => igPosted.delete(id)); if (igpOk && ids.length) await db.from('ig_posts').delete().in('deal_id', ids); }
};
$('ig-post').addEventListener('click', () => { if (window.IG && window.IG.autoPost) window.IG.autoPost(deals.filter(d => d.status === 'pub' && live(d)), settings, Object.assign({ stats: dstats }, igpMarks)); });
$('ig-batch').addEventListener('click', async () => { if (!window.IG) return; await igMigrate(); window.IG.batch(deals.filter(d => d.status === 'pub' && live(d)), settings, Object.assign({ shared: () => igShared, ok: igOk, stats: dstats, history: window.igRows || [] }, igMarks, igpMarks)); });
// Estilo del aviso después de publicar: sale de Apariencia (a, b o c).
const igoV = () => TH.clean(TH.split(themeSaved || TH.cached() || localTheme()).panel || {}).notice;
const IGI = {
  ok: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
  shr: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  pen: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.6"/><path d="M21 15l-5-5L5 21"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
const igOffer = (id, vv, demo) => {
  const d = deals.find(x => x.id === id); if (!d) return;
  let o = $('igoffer'); if (o) o.remove();
  const v = vv || igoV(), t = d.title || 'Promoción';
  o = document.createElement('div'); o.id = 'igoffer'; o.className = 'igoffer igv-' + v; o.setAttribute('role', 'status');
  const img = d.image_url ? '<img class="igo-img" src="' + esc(d.image_url) + '" alt="" loading="lazy">' : '<span class="igo-img igo-ni">' + IGI.pen + '</span>';
  const price = d.price_now != null && d.price_now !== '' ? '<span class="igo-pr">US$' + esc(String(d.price_now)) + '</span>' : '';
  const ig = window.IG ? '<button class="btn igo-sh" type="button">' + IGI.shr + '<span>Compartir historia</span></button><button class="btn alt igo-ds" type="button">' + IGI.pen + '<span>Diseñar</span></button>' : '';
  o.innerHTML = (v === 'a' ? '<span class="igo-ic">' + IGI.ok + '</span>' : img) +
    '<div class="igo-t"><b>' + (v === 'a' ? 'Promoción publicada' : '<span class="igo-ok">' + IGI.ok + '</span>Publicada') + '</b><small>' + esc(t.length > 70 ? t.slice(0, 70) + '…' : t) + '</small>' + (v !== 'a' ? price : '') + '</div>' +
    '<div class="igo-a">' + ig + (v === 'c' ? '<button type="button" class="linkbtn igo-go" data-go="pro">Ver en Promociones</button>' : '') + '</div>' +
    '<button class="x" type="button" aria-label="Cerrar">' + IGI.x + '</button><i class="igo-bar"></i>';
  const sh = o.querySelector('.igo-sh'), ds = o.querySelector('.igo-ds');
  if (sh) sh.onclick = () => { o.remove(); window.IG.quick(d, settings); };
  if (ds) ds.onclick = () => { o.remove(); window.IG.open(d, settings); };
  o.querySelector('.x').onclick = () => o.remove();
  if (v === 'c' && !demo) { const b = $('a-done'); if (b) b.hidden = true; $('s-new').prepend(o); }
  else if (v === 'c') { o.classList.add('igo-demo'); $('ap').prepend(o); }
  else document.body.appendChild(o);
  let left = 7000, last = Date.now(), tm;
  const tick = () => { if (!o.isConnected) return; const n = Date.now(); if (!o.matches(':hover')) left -= n - last; last = n; o.style.setProperty('--igo-p', Math.max(0, left / 7000)); if (left <= 0) { o.classList.add('igo-out'); setTimeout(() => o.remove(), 250); return; } tm = requestAnimationFrame(tick); };
  tm = requestAnimationFrame(tick);
};
const confirmBox = (t, m) => new Promise(ok => { const d = $('dlg-del'); $('del-t').textContent = t; $('del-m').textContent = m; d.returnValue = ''; d.onclose = () => ok(d.returnValue === 'ok'); d.showModal(); });
const run = async (p, okMsg) => { const { error } = await p; if (error) { toast(humanError(error)); return false; } if (okMsg) toast(okMsg); notifyDeals(); await loadAll(); renderAdmin(); return true; };
const pick = d => { const o = Object.assign({}, d); delete o.created_by; return o; };

$('app').addEventListener('click', async e => {
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
  const b = e.target.closest('[data-a]'); if (!b) return;
  const d = deals.find(x => x.id === b.dataset.id); if (!d) return; const a = b.dataset.a;
  if (a === 'igq') return window.IG && window.IG.quick(d, settings);
  if (a === 'ig') return window.IG && window.IG.open(d, settings);
  if (a === 'pin') {
    if (!('pinned_at' in d)) return toast('Para fijar promociones corre supabase/fijar.sql en Supabase › SQL Editor');
    const on = !d.pinned_at;
    if (await run(db.from('deals').update({ pinned_at: on ? new Date().toISOString() : null }).eq('id', d.id), on ? '📌 Fijada arriba en la tienda' + (deals.filter(x => x.pinned_at).length ? ' (con ' + deals.filter(x => x.pinned_at).length + ' más)' : '') : 'Ya no está fijada')) db.rpc('log_action', { msg: (on ? 'Fijó' : 'Desfijó') + ' la promoción: ' + d.title });
    return;
  }
  if (a === 'ed') { go('new'); editing = d.id; fillForm('a', d); expLink = ''; expOrig = { date: d.expires_on || '', src: d.exp_src || null }; expSrcPaint(); $('a-flash').checked = !!d.flash; $('a-prime').checked = !!d.prime_only; $('a-cas').checked = !!d.casillero; bankSet(d.bank); visHide = Object.assign({}, window.CZ.hideOf(d)); visRender(); copHint(); $('a-save').textContent = d.status === 'pend' ? 'Aprobar y publicar' : d.status === 'ret' ? 'Guardar y publicar de nuevo' : 'Guardar cambios'; $('fa').querySelector('h2').textContent = d.status === 'pend' ? 'Revisar promoción enviada' : 'Editar promoción'; $('a-cancel').hidden = false; $('a-title').focus(); return; }
  if (a === 'rj') { const dl = $('dlg'); $('r-why').value = ''; dl.returnValue = ''; dl.onclose = async () => { if (dl.returnValue !== 'ok') return; undo = { kind: 'upd', row: pick(d) }; await run(db.from('deals').update({ status: 'rej', reject_reason: $('r-why').value.trim() }).eq('id', d.id), 'Promoción rechazada'); }; dl.showModal(); return; }
  if (a === 'del' && !await confirmBox('¿Borrar esta promoción?', d.title + '. Podrás deshacerlo mientras sigas en esta pantalla.')) return;
  undo = { kind: a === 'del' ? 'del' : 'upd', row: pick(d) };
  if (a === 'ok') await run(db.from('deals').update({ status: 'pub' }).eq('id', d.id), d.status === 'ret' ? 'Publicada de nuevo en la tienda' : 'Aprobada y publicada');
  // Retirar: sale de la tienda y queda aparte como «Retirada», sin pasar por «Por revisar».
  if (a === 'hide') {
    const r = await db.from('deals').update({ status: 'ret' }).eq('id', d.id);
    if (r.error && /check|constraint|violates/i.test((r.error.message || '') + ' ' + (r.error.code || ''))) { undo = null; toast('⚠️ Para retirar sin mandar a revisión corre supabase/retirar.sql en Supabase › SQL Editor'); return; }
    await run(Promise.resolve(r), 'Retirada de la tienda. La encuentras en «Retiradas»');
  }
  if (a === 'back') await run(db.from('deals').update({ status: 'pend', reject_reason: '' }).eq('id', d.id), 'Devuelta a revisión');
  if (a === 'del') await run(db.from('deals').delete().eq('id', d.id), 'Promoción borrada');
});
$('undo').addEventListener('click', async () => {
  if (!undo) return; const u = undo; undo = null;
  if (u.kind === 'del') await run(db.from('deals').insert(u.row), 'Promoción restaurada');
  else { const r = Object.assign({}, u.row); const id = r.id; delete r.id; await run(db.from('deals').update(r).eq('id', id), 'Cambio deshecho'); }
});

/* ---------- Equipo ---------- */
// Crear usuario: la cuenta queda lista para entrar, con el rol elegido.
const genPass = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; const a = crypto.getRandomValues(new Uint32Array(12)); return Array.from(a, n => c[n % c.length]).join(''); };
$('u-gen').addEventListener('click', () => { $('u-pass').value = genPass(); });
const accessText = (name, email, pass, r) => 'Hola ' + name + ', ya tienes acceso al panel de ' + (settings.site || 'GerviOfertas') + ' como ' + ROLE[r] + '.\n\n' +
  'Entra aquí: ' + ADMIN_URL + '\nCorreo: ' + email + '\nContraseña: ' + pass + '\n\nCuando entres, cámbiala en "Mi cuenta".';
$('fu').addEventListener('submit', async e => {
  e.preventDefault(); const err = m => { $('u-err').textContent = m; };
  const name = $('u-name').value.trim(), email = $('u-email').value.trim().toLowerCase(), pass = $('u-pass').value, r = $('u-role').value;
  if (!name) return err('Escribe el nombre.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return err('Escribe un correo válido.');
  if (pass.length < 10) return err('La contraseña debe tener al menos 10 caracteres. Usa "Generar" si quieres una al azar.');
  if (profiles.some(p => p.email.toLowerCase() === email)) return err('Esa persona ya está en el equipo.');
  $('u-save').disabled = true;
  const { error } = await db.rpc('admin_create_user', { p_email: email, p_password: pass, p_name: name, p_role: r });
  $('u-save').disabled = false;
  if (error) return err(/admin_create_user/.test(error.message || '') ? 'Falta activar esta función: corre el archivo supabase/usuarios.sql en Supabase › SQL Editor.' : humanError(error));
  $('fu').reset(); err(''); toast('Usuario creado: ya puede entrar');
  const msg = accessText(name, email, pass, r);
  $('inv-share').hidden = false;
  $('inv-share').innerHTML = '<b>' + esc(name) + ' ya puede entrar.</b><span>Correo: <b style="display:inline">' + esc(email) + '</b> · Contraseña: <b style="display:inline">' + esc(pass) + '</b></span><span class="meta">Pásale estos datos. Esta contraseña no se vuelve a mostrar.</span>' +
    '<span class="mini"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">WhatsApp</a>' +
    '<a class="btn alt" href="mailto:' + encodeURIComponent(email) + '?subject=' + encodeURIComponent('Tu acceso al panel de ' + (settings.site || 'GerviOfertas')) + '&body=' + encodeURIComponent(msg) + '">Correo</a>' +
    '<button type="button" class="btn alt" id="u-copy">Copiar datos</button></span>';
  $('u-copy').onclick = async () => { try { await navigator.clipboard.writeText(msg); toast('Datos copiados'); } catch (x) { toast('No se pudo copiar'); } };
  await loadAll(); renderAdmin();
});
$('pw-gen').addEventListener('click', () => { $('pw-new').value = genPass(); });
const askPassword = name => new Promise(ok => {
  const d = $('dlg-pw'); $('pw-t').textContent = 'Nueva contraseña para ' + name; $('pw-new').value = ''; $('pw-err').textContent = ''; d.returnValue = '';
  $('pw-ok').onclick = ev => { if ($('pw-new').value.length < 10) { ev.preventDefault(); $('pw-err').textContent = 'Mínimo 10 caracteres.'; } };
  d.onclose = () => ok(d.returnValue === 'ok' ? $('pw-new').value : null); d.showModal();
});
$('s-usr').addEventListener('change', async e => {
  const s = e.target.closest('[data-role]'); if (!s) return;
  await run(db.from('profiles').update({ role: s.value }).eq('id', s.dataset.role), 'Rol actualizado');
});
$('s-usr').addEventListener('click', async e => {
  const pw = e.target.closest('[data-pw]');
  if (pw) {
    const p = profiles.find(x => x.id === pw.dataset.pw); if (!p) return;
    const np = await askPassword(p.name || p.email); if (!np) return;
    const { error } = await db.rpc('admin_set_password', { p_user: p.id, p_password: np });
    if (error) return toast(humanError(error));
    try { await navigator.clipboard.writeText(np); } catch (x) {}
    toast('Contraseña cambiada (copiada). Pásasela a ' + (p.name || p.email)); return;
  }
  const rm = e.target.closest('[data-rm]'), rs = e.target.closest('[data-reset]'), ui = e.target.closest('[data-uninv]');
  if (rm) { const p = profiles.find(x => x.id === rm.dataset.rm); if (p && await confirmBox('¿Quitar a ' + (p.name || p.email) + ' del equipo?', 'Se borra su cuenta y ya no podrá entrar al panel.')) { const { error } = await db.rpc('admin_delete_user', { p_user: p.id }); if (error) toast(humanError(error)); else { toast('Quitado del equipo'); await loadAll(); renderAdmin(); } } }
  if (rs) { const { error } = await db.auth.resetPasswordForEmail(rs.dataset.reset, { redirectTo: ADMIN_URL }); toast(error ? humanError(error) : 'Le enviamos un correo para cambiar su contraseña'); }
  if (ui) await run(db.from('invitations').delete().eq('email', ui.dataset.uninv), 'Invitación cancelada');
});

/* ---------- Mi cuenta ---------- */
$('fp').addEventListener('submit', async e => {
  e.preventDefault(); const err = m => { $('p-err').textContent = m; };
  const p = $('p-new').value;
  if (!strong(p)) return err('Usa al menos 10 caracteres, con letras y números.');
  if (p !== $('p-new2').value) return err('Las contraseñas no coinciden.');
  const { error } = await db.auth.updateUser({ password: p });
  if (error) return err(error);
  $('fp').reset(); err(''); await db.rpc('log_action', { msg: 'Cambió su contraseña' }); toast('Contraseña cambiada');
});
let enrolling = null;
async function renderMfa() {
  const box = $('mfa-box');
  if (enrolling) return;
  const { data } = await db.auth.mfa.listFactors();
  const f = data && data.totp && data.totp.find(x => x.status === 'verified');
  if (f) {
    box.innerHTML = '<p style="margin:0"><span class="pill pub">Activada</span> Te pedimos un código de tu app cada vez que entras.</p><div class="acts"><button class="btn alt" type="button" id="mfa-off">Desactivar</button></div>';
    $('mfa-off').onclick = async () => { if (role !== 'editor' && !await confirmBox('¿Desactivar la verificación en dos pasos?', 'Tu cuenta quedará protegida solo con la contraseña.')) return; const { error } = await db.auth.mfa.unenroll({ factorId: f.id }); if (error) return toast(humanError(error)); await db.rpc('log_action', { msg: 'Desactivó la verificación en dos pasos' }); toast('Verificación desactivada'); renderMfa(); };
  } else {
    box.innerHTML = '<p class="meta" style="margin:0">Además de la contraseña, se pedirá un código de 6 dígitos de una app como Google Authenticator o Microsoft Authenticator. Recomendado para el dueño y los administradores.</p><div class="acts"><button class="btn" type="button" id="mfa-on">Activar</button></div>';
    $('mfa-on').onclick = async () => {
      if (data && data.totp) for (const x of data.totp.filter(x => x.status !== 'verified')) await db.auth.mfa.unenroll({ factorId: x.id });
      const { data: en, error } = await db.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Panel ' + Date.now() });
      if (error) return toast(humanError(error));
      enrolling = en.id;
      box.innerHTML = '<p style="margin:0">1. Escanea este código con tu app autenticadora.</p><img class="qr" alt="Código QR para la app autenticadora" src="' + esc(en.totp.qr_code) + '"><p class="meta" style="margin:0">¿No puedes escanear? Escribe esta clave en la app: <code>' + esc(en.totp.secret) + '</code></p><label>2. Escribe el código de 6 dígitos que muestra la app<input id="mfa-code" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><p class="err" id="mfa-err"></p><div class="acts"><button class="btn" type="button" id="mfa-ok">Confirmar</button><button class="btn alt" type="button" id="mfa-x">Cancelar</button></div>';
      $('mfa-ok').onclick = async () => { const { error: er } = await db.auth.mfa.challengeAndVerify({ factorId: enrolling, code: $('mfa-code').value.trim() }); if (er) { $('mfa-err').textContent = 'Código incorrecto. Intenta con el siguiente que muestre la app.'; return; } enrolling = null; await db.rpc('log_action', { msg: 'Activó la verificación en dos pasos' }); toast('Verificación en dos pasos activada'); renderMfa(); };
      $('mfa-x').onclick = async () => { await db.auth.mfa.unenroll({ factorId: enrolling }); enrolling = null; renderMfa(); };
    };
  }
}

/* ---------- Ajustes ---------- */
/* ---------- Ajustes: pestañas (recuerda la última) ---------- */
// Al recargar la página todo vuelve al principio: Resumen, la primera pestaña de Ajustes y arriba del todo.
let cTab = 'gen';
try { localStorage.removeItem('ofx-ctab'); } catch (e) {}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
function cTabShow(k) {
  if (!['gen', 'pre', 'ap', 'bk'].includes(k)) k = 'gen'; cTab = k;
  for (const b of $('ctabs').children) { const on = b.dataset.ct === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && b.scrollIntoView && $('ctabs').scrollWidth > $('ctabs').clientWidth) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  $('fc').hidden = !(k === 'gen' || k === 'pre');
  for (const g of $('fc').querySelectorAll('[data-cg]')) g.hidden = g.dataset.cg !== k;
  $('ap').hidden = k !== 'ap'; $('bk').hidden = k !== 'bk';
}
$('ctabs').addEventListener('click', e => { const b = e.target.closest('[data-ct]'); if (b) cTabShow(b.dataset.ct); });
$('ctabs').addEventListener('keydown', e => { if (!/^Arrow(Left|Right)$/.test(e.key)) return; const L = [...$('ctabs').children], i = L.findIndex(b => b.dataset.ct === cTab), n = L[(i + (e.key === 'ArrowRight' ? 1 : L.length - 1)) % L.length]; cTabShow(n.dataset.ct); n.focus(); });
cTabShow(cTab);
$('fc').addEventListener('submit', async e => {
  e.preventDefault();
  const v = { site: $('c-site').value.trim() || 'GerviOfertas', tagline: $('c-tag').value.trim(), affiliate_tag: $('c-aff').value.trim(), require_review: $('c-rev').checked, show_prices: true, updated_at: new Date().toISOString() };
  if (!settings.noCurrency) { const r = Number($('c-rate').value); if (!(r >= 1000 && r <= 20000)) return toast('Escribe una tasa fija entre 1.000 y 20.000 pesos'); Object.assign(v, { currency: $('c-cur').value, cop_auto: $('c-auto').checked, cop_rate: r }); }
  if (!settings.noTax) { const r = Number($('c-taxr').value); if ($('c-taxr').value === '' || !(r >= 0 && r <= 100)) return toast('Escribe un porcentaje de IVA entre 0 y 100'); const f = Number($('c-taxs').value); if ($('c-taxs').value === '' || !(f >= 0 && f <= 200)) return toast('Escribe un envío entre 0 y 200 dólares'); Object.assign(v, { tax_on: $('c-tax').checked, tax_rate: r, tax_ship: f }); }
  if (await run(db.from('settings').update(v).eq('id', 1), 'Ajustes guardados')) { notifyLive(); await db.rpc('log_action', { msg: 'Actualizó los ajustes' }); }
});
$('ap').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || b.closest('.ap-pv') || b.closest('.ap-ex')) return;
  if (b.closest('#ap-tabs')) { apTabSet(b.dataset.t); apRender(); return; }
  const t = apDraft;
  if (b.closest('#ap-how')) apExK = 'how'; else if (b.closest('#ap-ntc')) apExK = 'ntc'; else if (b.closest('#ap-igl') || b.closest('#ap-igt') || b.closest('#ap-igb') || b.closest('#ap-igd') || b.closest('#ap-igdc')) apExK = 'ig'; else if (b.closest('#ap-igc') || b.closest('#ap-ige') || b.closest('#ap-ign')) apExK = 'igp';
  if (b.closest('#ap-scope')) t.scope = b.dataset.v;
  else if (b.closest('#ap-th')) { const p = TH.THEMES.find(x => x.k === b.dataset.k); Object.assign(t, { preset: p.k, main: p.m, accent: p.a }); }
  else if (b.closest('#ap-mode')) t.mode = b.dataset.v;
  else if (b.closest('#ap-btn')) t.btn = b.dataset.v;
  else if (b.closest('#ap-cor')) t.corner = b.dataset.v;
  else if (b.closest('#ap-how')) t.howto = b.dataset.v;
  else if (b.closest('#ap-menu')) { t.menu = b.dataset.v; menuStyle(t.menu); }
  else if (b.closest('#ap-ntc')) t.notice = b.dataset.v;
  else if (b.closest('#ap-igl')) t.igLay = b.dataset.v;
  else if (b.closest('#ap-igt')) t.igTh = b.dataset.v;
  else if (b.closest('#ap-igb')) t.igBg = b.dataset.v;
  else if (b.closest('#ap-igd')) t.igDock = b.dataset.v;
  else if (b.closest('#ap-igdc')) t.igDockC = b.dataset.v;
  else if (b.closest('#ap-igc')) t.igCov = b.dataset.v;
  else if (b.closest('#ap-ige')) t.igEnd = b.dataset.v;
  else if (b.closest('#ap-ign')) t.igN = b.dataset.v;
  else return;
  apRender();
});
for (const id of ['ap-m', 'ap-a']) $(id).addEventListener('input', () => { apDraft[id === 'ap-m' ? 'main' : 'accent'] = $(id).value; apDraft.preset = 'custom'; apRender(); });
async function saveTheme(nt, msg) {
  const sc = TH.clean(apDraft).scope, sp = TH.split(themeSaved);
  const pn = sc === 'store' ? sp.panel : nt, st = sc === 'panel' ? sp.store : nt;
  if (nt) nt = Object.assign({}, nt, { scope: undefined });
  const t = pn || st ? { panel: sc === 'store' ? sp.panel : nt, store: sc === 'panel' ? sp.store : nt } : null;
  // La guía de la tienda vale igual sin importar a qué se aplique el tema.
  if (t && nt) for (const k of ['panel', 'store']) if (t[k]) t[k] = Object.assign({}, t[k], { howto: nt.howto, igLay: nt.igLay, igTh: nt.igTh, igBg: nt.igBg, igDock: nt.igDock, igDockC: nt.igDockC, igCov: nt.igCov, igEnd: nt.igEnd, igN: nt.igN });
  if (themeMissing) { try { t ? localStorage.setItem('ofx-theme-local', JSON.stringify(t)) : localStorage.removeItem('ofx-theme-local'); } catch (e) {} }
  else {
    const { error } = await db.from('settings').update({ theme: t, updated_at: new Date().toISOString() }).eq('id', 1);
    if (error) return toast(humanError(error));
    try { t ? localStorage.setItem('ofx-theme', JSON.stringify(t)) : localStorage.removeItem('ofx-theme'); } catch (e) {}
    db.rpc('log_action', { msg: t ? 'Cambió la apariencia' : 'Restableció la apariencia' });
  }
  themeSaved = t; apDraft = Object.assign(TH.clean(nt || (sc === 'store' ? sp.store : sp.panel) || {}), { scope: sc }); if (!nt) apDraft = Object.assign(TH.clean({}), { scope: sc }); TH.apply(t, 'panel'); menuStyle(); apRender(); if (!themeMissing) notifyLive();
  toast(themeMissing ? msg + ' en este navegador. Corre apariencia.sql para guardarlo en la base' : msg);
}
$('ap-save').addEventListener('click', () => saveTheme(TH.clean(apDraft), 'Apariencia guardada'));
$('ap-reset').addEventListener('click', () => saveTheme(null, 'Apariencia restablecida'));
$('b-copy').addEventListener('click', async () => {
  const t = JSON.stringify({ app: 'gerviofertas', v: 2, deals: deals.map(pick) });
  try { await navigator.clipboard.writeText(t); toast('Respaldo copiado: ' + deals.length + ' promociones'); }
  catch (e) { $('b-in').value = t; $('b-in').select(); toast('Selecciona el texto y cópialo'); }
});
$('b-load').addEventListener('click', async () => {
  let o; try { o = JSON.parse($('b-in').value); } catch (e) { return toast('Ese texto no es un respaldo válido'); }
  if (!o || !Array.isArray(o.deals)) return toast('Ese texto no es un respaldo válido');
  const keys = ['id', 'status', 'title', 'link', 'code', 'price_was', 'price_now', 'category', 'expires_on', 'description', 'image_url', 'submitted_by', 'reject_reason'];
  const rows = o.deals.filter(d => d && d.title && d.link).map(d => Object.fromEntries(keys.filter(k => d[k] !== undefined).map(k => [k, d[k]])));
  const { error } = await db.from('deals').upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
  if (error) return toast(humanError(error));
  await db.rpc('log_action', { msg: 'Cargó un respaldo de ' + rows.length + ' promociones' });
  $('b-in').value = ''; toast('Respaldo cargado'); await loadAll(); renderAdmin();
});

/* ---------- Arranque ---------- */
if (db) {
  db.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') setTimeout(() => setMode('recover'), 0); });
  db.auth.getSession().then(async ({ data }) => {
    if (/type=recovery/.test(location.hash)) return setMode('recover');
    if (data.session) await afterSignIn();
    else setMode(location.hash === '#crear' ? 'up' : 'in');
  });
}

/* ---------- Flyers ---------- */
{
  const F = window.FLY;
  const DEST = [['#ofertas', 'Todas las ofertas'], ['#top', 'Las más populares'], ['#exp', 'Las que vencen pronto'], ['#enviar', 'Enviar promoción']].concat(Object.values(F.PROMO_STRIPS).map(S => ['#banco-' + S.code, 'Promociones con código ' + S.code])).concat(window.CZ.CATS.map(c => ['#cat-' + c[0], 'Categoría: ' + c[1]])).concat([['sel', 'Ofertas que yo elija'], ['url', 'Otro link (https://...)'], ['', 'Sin botón']]);
  $('ff-dest').innerHTML = DEST.map(d => '<option value="' + d[0] + '">' + d[1] + '</option>').join('');
  $('ff-theme').innerHTML = F.THEMES.map(t => '<option value="' + t[0] + '">' + t[1] + '</option>').join('');
  $('ff-art').innerHTML = F.ARTS.map(t => '<option value="' + t[0] + '">' + t[1] + '</option>').join('');
  for (const [id, L] of [['ff-ovf', F.OV_FONTS], ['ff-ovc', F.OV_COLORS], ['ff-ovp', F.OV_POS]]) $(id).innerHTML = L.map(t => '<option value="' + t[0] + '">' + t[1] + '</option>').join('');
  let fEdit = null, fImg = '', fMode = 'design';
  // "Ofertas que yo elija": hasta 15 ofertas; el link queda como #sel-<id>_<id> (ids sin guiones).
  const SEL_MAX = 15, hexId = id => String(id).replace(/-/g, '');
  let fSel = [];
  const selPaint = () => {
    const q = $('ff-sel-q').value.trim().toLowerCase(), L = deals.filter(d => d.status === 'pub' && window.CZ.live(d));
    const pick = L.filter(d => fSel.includes(hexId(d.id))), rest = L.filter(d => !fSel.includes(hexId(d.id)) && (!q || (d.title + ' ' + (d.store || '')).toLowerCase().includes(q)));
    $('ff-sel-n').textContent = fSel.length + ' de ' + SEL_MAX + (fSel.length ? ' elegidas' : '');
    $('ff-sel-list').innerHTML = pick.concat(rest.slice(0, 60)).map(d => { const on = fSel.includes(hexId(d.id)); return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" data-fsel="' + hexId(d.id) + '"' + (on ? ' checked' : '') + '>' + (d.image_url ? '<img src="' + esc(d.image_url) + '" alt="" loading="lazy">' : '<span class="ph"></span>') + '<span>' + esc(d.title) + '<small>' + esc(d.store || '') + '</small></span></label>'; }).join('') || '<small>No hay ofertas publicadas que coincidan.</small>';
  };
  $('ff-sel-q').addEventListener('input', e => { e.stopPropagation(); selPaint(); });
  $('ff-sel-list').addEventListener('change', e => {
    e.stopPropagation(); const c = e.target.closest('[data-fsel]'); if (!c) return;
    const id = c.dataset.fsel;
    if (c.checked) { if (fSel.length >= SEL_MAX) { c.checked = false; return toast('Máximo ' + SEL_MAX + ' ofertas por banner.'); } fSel.push(id); } else fSel = fSel.filter(x => x !== id);
    selPaint(); preview();
  });
  // Banner de imagen completa: una imagen para PC (obligatoria) y otra para celular (opcional).
  const fFull = { pc: null, cel: null }; // { file?, url, w?, h? }
  const FULL_KIND = { pc: { min: 1000, name: 'PC' }, cel: { min: 600, name: 'celular' } };
  // La franja de abajo es más delgada que el carrusel: medidas, plantilla y revisión cambian según "Dónde se ve".
  const fSize = k => ($('ff-place') && $('ff-place').value === 'strip' ? F.STRIP : F.FULL)[k];
  const fSizeTxt = () => { for (const k of ['pc', 'cel']) { const b = document.querySelector('#ff-' + k + '-drop .fd-sz b'); if (b) b.textContent = fSize(k).join(' × ') + ' px'; } };
  const fdSet = (k, st, cls) => { $('ff-' + k + '-st').textContent = st || ''; $('ff-' + k + '-st').className = 'fd-st' + (cls ? ' ' + cls : ''); };
  const fdPaint = k => {
    const x = fFull[k]; $('ff-' + k + '-ic').innerHTML = x ? '<img src="' + esc(x.url) + '" alt="">' : (k === 'pc' ? '🖥️' : '📱');
    $('ff-' + k + '-acts').innerHTML = x ? '<button type="button" data-fdx="' + k + '">Quitar</button>' : '';
  };
  const fdCheck = (k, w, h) => {
    const [iw, ih] = fSize(k), r = (w / h) / (iw / ih), dims = w + ' × ' + h + ' px';
    if (w < FULL_KIND[k].min) return ['✗ ' + dims + ': es muy pequeña y se vería borrosa. Usa una de al menos ' + FULL_KIND[k].min + ' px de ancho (ideal ' + iw + ' × ' + ih + ').', 'bad'];
    if (r > 1.15) return ['⚠ ' + dims + ': es más alargada que la ideal (' + iw + ' × ' + ih + '). No se recorta, pero quedarán bordes difuminados arriba y abajo.', 'warn'];
    if (r < 0.87) return ['⚠ ' + dims + ': es más alta que la ideal (' + iw + ' × ' + ih + '). No se recorta, pero quedarán bordes difuminados a los lados.', 'warn'];
    if (w < iw * 0.8) return ['⚠ ' + dims + ': la proporción está bien, pero es algo pequeña; en pantallas grandes puede verse un poco borrosa.', 'warn'];
    return ['✓ ' + dims + (w === iw && h === ih ? ': medida perfecta.' : ': la medida está bien.'), 'ok'];
  };
  const fdPick = async (k, file) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { fdSet(k, '✗ Ese archivo no es una imagen JPG, PNG o WEBP.', 'bad'); return; }
    if (file.size > 15 * 1024 * 1024) { fdSet(k, '✗ La imagen pesa más de 15 MB. Expórtala de nuevo como JPG.', 'bad'); return; }
    const url = URL.createObjectURL(file);
    const img = await new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = url; });
    if (!img || !img.naturalWidth) { URL.revokeObjectURL(url); fdSet(k, '✗ No se pudo abrir la imagen. Prueba exportarla de nuevo como JPG o PNG.', 'bad'); return; }
    const [msg, cls] = fdCheck(k, img.naturalWidth, img.naturalHeight);
    fdSet(k, msg, cls);
    if (cls === 'bad') { URL.revokeObjectURL(url); if (fFull[k]) fdSet(k, msg + ' Se mantiene la imagen anterior.', 'bad'); return; }
    fFull[k] = { file, url, w: img.naturalWidth, h: img.naturalHeight };
    if (!$('ff-title').value.trim()) $('ff-title').value = file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim().slice(0, 90);
    fdPaint(k); preview();
  };
  for (const k of ['pc', 'cel']) {
    const drop = $('ff-' + k + '-drop');
    $('ff-' + k).addEventListener('change', e => { e.stopPropagation(); fdPick(k, e.target.files[0]); e.target.value = ''; });
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); fdPick(k, e.dataTransfer.files[0]); });
    drop.addEventListener('click', e => { const b = e.target.closest('[data-fdx]'); if (!b) return; e.preventDefault(); fFull[k] = null; fdSet(k, ''); fdPaint(k); preview(); });
  }
  // Plantillas con la medida exacta y el margen seguro, para diseñar encima.
  const fdTpl = k => {
    const [w, h] = fSize(k), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3b1d5e'); g.addColorStop(1, '#e8293f');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const m = Math.round(Math.min(w, h) * 0.08); c.setLineDash([18, 12]); c.lineWidth = 4; c.strokeStyle = '#ffffffaa'; c.strokeRect(m, m, w - 2 * m, h - 2 * m);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 ' + Math.round(Math.min(h * 0.13, w * 0.04)) + 'px system-ui,sans-serif'; c.fillText('Tu banner para ' + FULL_KIND[k].name + ' · ' + w + ' × ' + h + ' px', w / 2, h / 2 - h * 0.07);
    c.font = '500 ' + Math.round(Math.min(h * 0.07, w * 0.025)) + 'px system-ui,sans-serif'; c.fillStyle = '#ffffffcc'; c.fillText('Pon los textos y el botón dentro de la línea punteada', w / 2, h / 2 + h * 0.1);
    cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'plantilla-banner-' + k + '-' + w + 'x' + h + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  };
  $('ff-place').addEventListener('change', () => {
    fSizeTxt(); ovShow();
    for (const k of ['pc', 'cel']) { const x = fFull[k]; if (x && x.w) fdSet(k, ...fdCheck(k, x.w, x.h)); } // la medida ideal cambia con el lugar
  });
  const ovShow = () => { $('ff-ov').hidden = !(fMode === 'full' && $('ff-place').value === 'strip'); };
  $('ff-tpl-pc').addEventListener('click', () => fdTpl('pc')); $('ff-tpl-cel').addEventListener('click', () => fdTpl('cel'));
  const setFMode = m => {
    fMode = m;
    for (const b of document.querySelectorAll('[data-fmode]')) b.setAttribute('aria-checked', b.dataset.fmode === m);
    for (const el of document.querySelectorAll('#ff .ff-d')) el.hidden = m === 'full';
    $('ff-rmimg-l').hidden = m === 'full' || !fImg;
    $('ff-full').hidden = m !== 'full';
    $('ff-title-t').innerHTML = m === 'full' ? 'Nombre del banner <small>no sale en la imagen: te sirve para ubicarlo y lo leen los lectores de pantalla</small>' : 'Título';
    $('ff-dest-t').textContent = m === 'full' ? 'Al tocar el banner lleva a' : 'El botón lleva a';
    ovShow(); preview();
  };
  document.querySelector('.ffmode').addEventListener('click', e => { const b = e.target.closest('[data-fmode]'); if (b && b.dataset.fmode !== fMode) setFMode(b.dataset.fmode); });
  // Sube la imagen del banner sin achicarla de más (máx. el ancho ideal) y por debajo del límite de 2 MB del almacenamiento.
  async function uploadBanner(file, maxW) {
    const src = URL.createObjectURL(file);
    const img = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('No se pudo leer la imagen.')); im.src = src; });
    const k = Math.min(1, maxW / img.naturalWidth), cv = document.createElement('canvas');
    cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
    const c = cv.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(src);
    let blob = null; for (const q of [0.9, 0.82, 0.72, 0.6]) { blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', q)); if (blob && blob.size < 1.9 * 1024 * 1024) break; }
    if (!blob || blob.size >= 2 * 1024 * 1024) throw new Error('La imagen quedó muy pesada. Expórtala de nuevo como JPG más liviano.');
    const path = 'banner-' + crypto.randomUUID() + '.jpg';
    const { error } = await db.storage.from('deal-images').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
    if (error) throw error;
    return db.storage.from('deal-images').getPublicUrl(path).data.publicUrl;
  }
  const formVal = () => {
    const dest = $('ff-dest').value;
    return { kicker: $('ff-kick').value.trim(), title: $('ff-title').value.trim(), body: $('ff-body').value.trim(), cta: $('ff-cta').value.trim(),
      link: dest === 'url' ? $('ff-url').value.trim() : dest === 'sel' ? (fSel.length ? '#sel-' + fSel.join('_') : '') : dest, theme: $('ff-theme').value, art: $('ff-art').value, active: $('ff-active').checked };
  };
  // En celular la barra del panel queda fija arriba: la vista previa de la franja se pega justo debajo.
  const sideH = () => { const sd = document.querySelector('.side'); document.documentElement.style.setProperty('--side-h', (sd && getComputedStyle(sd).position === 'sticky' && innerWidth <= 820 ? sd.offsetHeight + 6 : 8) + 'px'); };
  sideH(); addEventListener('resize', sideH);
  let ovB = { bp: null, bm: null, tp: null, tm: null }; // posición del botón arrastrado en la vista previa (PC y celular)
  const ovVal = () => ({ t: $('ff-ovt').value.trim(), f: $('ff-ovf').value, c: $('ff-ovc').value, p: $('ff-ovp').value, b: $('ff-ovb').value.trim(), bp: ovB.bp, bm: ovB.bm, tp: ovB.tp, tm: ovB.tm, ts: +$('ff-ovts').value, tsm: +$('ff-ovtsm').value, bs: +$('ff-ovbs').value });
  // Arrastrar el botón dentro de la vista previa de la franja.
  $('ff-prev').addEventListener('click', e => { if (e.target.closest('.pstrip-in')) e.preventDefault(); });
  $('ff-prev').addEventListener('pointerdown', e => {
    const btn = e.target.closest('.ps-btn, .ps-tx'), box = btn && btn.closest('.pstrip-in'); if (!btn || !box) return;
    const isTx = btn.classList.contains('ps-tx'), cel = !!btn.closest('.fbv-cel');
    if (e.target.closest('.ps-rz')) return txResize(e, btn, box, cel ? 'tm' : 'tp');
    e.preventDefault(); const k = isTx ? (cel ? 'tm' : 'tp') : (cel ? 'bm' : 'bp'), r = box.getBoundingClientRect(), br = btn.getBoundingClientRect();
    const dx = e.clientX - (br.left + br.width / 2), dy = e.clientY - (br.top + br.height / 2);
    const hw = br.width / 2 / r.width * 100, hh = br.height / 2 / r.height * 100;
    const at = ev => [Math.min(100 - hw, Math.max(hw, (ev.clientX - dx - r.left) / r.width * 100)), Math.min(100 - hh, Math.max(hh, (ev.clientY - dy - r.top) / r.height * 100))];
    if (!btn.classList.contains('ps-abs')) { const p0 = at(e); if (isTx) { btn.closest('.ps-ov').classList.add('ps-tfree'); btn.style.width = Math.ceil(br.width) + 'px'; } btn.classList.add('ps-abs'); btn.style.left = p0[0] + '%'; btn.style.top = p0[1] + '%'; }
    btn.classList.add('drag'); btn.setPointerCapture(e.pointerId);
    const mv = ev => { const p1 = at(ev); btn.style.left = p1[0] + '%'; btn.style.top = p1[1] + '%'; };
    const up = ev => { btn.removeEventListener('pointermove', mv); btn.removeEventListener('pointerup', up); btn.removeEventListener('pointercancel', up);
      ovB[k] = at(ev).map(n => Math.round(n)).concat(ovB[k] && ovB[k][2] ? [ovB[k][2]] : []); const km = k === 'bp' ? 'bm' : k === 'tp' ? 'tm' : ''; if (km && !ovB[km] && !fFull.cel) ovB[km] = ovB[k]; preview(); };
    btn.addEventListener('pointermove', mv); btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
  });
  // Manija del texto: cambia el ancho de la caja (el texto hace salto de línea) sin moverle el centro.
  const txResize = (e, el, box, k) => {
    e.preventDefault(); e.stopPropagation();
    const r = box.getBoundingClientRect(), er = el.getBoundingClientRect(), cx = er.left + er.width / 2;
    const c = [Math.round((cx - r.left) / r.width * 100), Math.round((er.top + er.height / 2 - r.top) / r.height * 100)];
    if (!el.classList.contains('ps-abs')) { el.closest('.ps-ov').classList.add('ps-tfree'); el.classList.add('ps-abs'); el.style.left = c[0] + '%'; el.style.top = c[1] + '%'; }
    el.style.translate = ''; el.style.maxWidth = 'none';
    const h = e.target; h.setPointerCapture(e.pointerId);
    const w = ev => Math.max(12, Math.min(98, Math.round(2 * Math.abs(ev.clientX - cx) / r.width * 100)));
    const mv = ev => { el.style.width = w(ev) + '%'; };
    const up = ev => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up);
      const p0 = ovB[k] || c; ovB[k] = [p0[0], p0[1], w(ev)]; if (k === 'tp' && !ovB.tm && !fFull.cel) ovB.tm = ovB.tp; preview(); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  };
  $('ff-breset').addEventListener('click', () => { ovB = { bp: null, bm: null, tp: null, tm: null }; preview(); });
  const preview = () => {
    $('ff-url-l').hidden = $('ff-dest').value !== 'url';
    const selOn = $('ff-dest').value === 'sel', wasOff = $('ff-sel-l').hidden; $('ff-sel-l').hidden = !selOn; if (selOn && wasOff) selPaint();
    $('ff-prev').classList.toggle('full', fMode === 'full');
    if (fMode === 'full' && $('ff-place').value === 'strip') {
      const v = formVal(), pc = fFull.pc && fFull.pc.url, cel = (fFull.cel && fFull.cel.url) || pc, ov = ovVal();
      // Las imágenes recién elegidas son blob:, que la franja no acepta: se arma con un link de relleno y se cambia por la imagen.
      $('ff-ovts-o').textContent = ov.ts + '%'; $('ff-ovtsm-o').textContent = ov.tsm + '%'; $('ff-ovbs-o').textContent = ov.bs + '%';
      $('ff-bhint').hidden = !ov.b && !ov.t; $('ff-breset').hidden = !(ovB.bp || ovB.bm || ovB.tp || ovB.tm);
      const one = u => F.stripHTML(Object.assign({}, v, { kicker: '', body: F.overlayBody(ov), cta: ov.b, image_url: F.fullUrl('https://preview.invalid/img', '', true) })).split('https://preview.invalid/img').join(esc(u));
      const box = (cls, lbl, u, empty) => '<div class="fbv ' + cls + ' fbv-strip"><small>' + lbl + '</small>' + (u ? '<div class="ps-view">' + one(u) + '</div>' : '<div class="fbv-empty">' + empty + '</div>') + '</div>';
      $('ff-prev').innerHTML = box('fbv-pc', 'Así se ve en PC', pc, 'Sube la imagen de PC para ver cómo queda') + box('fbv-cel', 'En celular' + (fFull.cel || !pc ? '' : ' (usa la de PC)'), cel, 'Vista en celular');
      for (const t of $('ff-prev').querySelectorAll('.ps-tx')) t.insertAdjacentHTML('beforeend', '<i class="ps-rz" title="Arrastra para hacer el texto más ancho o más angosto"></i>');
      F.fitStrip($('ff-prev')); if (document.fonts) document.fonts.ready.then(() => F.fitStrip($('ff-prev')));
      return;
    }
    if (fMode === 'full') {
      const v = formVal(), pc = fFull.pc && fFull.pc.url, cel = (fFull.cel && fFull.cel.url) || pc;
      const box = (cls, lbl, u, empty) => '<div class="fbv ' + cls + '"><small>' + lbl + '</small>' + (u ? F.fullSlide(v, { pc: u, cel: '' }, 1) : '<div class="fbv-empty">' + empty + '</div>') + '</div>';
      $('ff-prev').innerHTML = box('fbv-pc', 'Así se ve en PC', pc, 'Sube la imagen de PC para ver cómo queda') + box('fbv-cel', 'En celular' + (fFull.cel || !pc ? '' : ' (usa la de PC)'), cel, 'Vista en celular');
      return;
    }
    const v = formVal(); const fu = $('ff-imgurl').value.trim(); v.image_url = $('ff-rmimg').checked ? '' : (/^https:\/\//i.test(fu) ? fu : fImg);
    if (!v.title) v.title = 'Título del banner';
    $('ff-prev').innerHTML = F.slide(v, 1, 'h3');
  };
  const fill = f => {
    fEdit = f ? f.id : null; fImg = (f && f.image_url) || '';
    $('ff-h').textContent = f ? 'Editar banner' : 'Nuevo banner';
    $('ff-kick').value = f ? f.kicker : ''; $('ff-title').value = f ? f.title : ''; $('ff-body').value = f ? f.body : ''; $('ff-cta').value = f ? f.cta : 'Ver ofertas';
    const l = f ? f.link : '#ofertas', isSel = /^#sel-/.test(l), known = isSel || DEST.some(d => d[0] === l && d[0] !== 'url');
    fSel = isSel ? l.slice(5).split('_').filter(Boolean) : []; $('ff-sel-q').value = ''; $('ff-sel-l').hidden = true;
    $('ff-dest').value = isSel ? 'sel' : known ? l : 'url'; $('ff-url').value = known ? '' : l;
    const ov = F.overlayOf(f) || { t: '', f: 'moderna', c: '#ffffff', p: 'izq' };
    $('ff-ovt').value = ov.t; $('ff-ovf').value = ov.f; $('ff-ovc').value = ov.c; $('ff-ovp').value = ov.p; ovB = { bp: ov.bp || null, bm: ov.bm || null, tp: ov.tp || null, tm: ov.tm || null }; $('ff-ovts').value = ov.ts || 100; $('ff-ovtsm').value = ov.tsm || ov.ts || 100; $('ff-ovbs').value = ov.bs || 100; $('ff-ovb').value = f && F.isStrip(f) ? f.cta : '';
    $('ff-theme').value = f ? f.theme : 'morado'; $('ff-art').value = f ? f.art : 'regalo';
    $('ff-active').checked = f ? f.active : true; $('ff-img').value = ''; $('ff-imgurl').value = ''; $('ff-rmimg').checked = false; $('ff-rmimg-l').hidden = !fImg; $('ff-err').textContent = '';
    const fx = F.fullOf(f);
    for (const k of ['pc', 'cel']) { const u = fx && fx[k]; fFull[k] = u ? { url: u } : null; fdSet(k, u ? '✓ Imagen actual. Toca aquí si quieres cambiarla.' : '', u ? 'ok' : ''); fdPaint(k); }
    if (fx) { fImg = ''; $('ff-theme').value = 'morado'; $('ff-art').value = 'regalo'; $('ff-cta').value = 'Ver ofertas'; }
    $('ff-place').value = fx && fx.strip ? 'strip' : 'carrusel'; fSizeTxt();
    setFMode(fx ? 'full' : 'design');
  };
  $('ff').addEventListener('input', preview); $('ff').addEventListener('change', preview);
  $('fly-new').addEventListener('click', () => { fill(null); $('ff-title').focus(); });
  $('ff-cancel').addEventListener('click', () => fill(null));
  $('ff').addEventListener('submit', async e => {
    e.preventDefault();
    if (!flyOk) return ($('ff-err').textContent = 'Primero corre supabase/flyers.sql en Supabase › SQL Editor.');
    const v = formVal();
    if (v.title.length < 2) return ($('ff-err').textContent = fMode === 'full' ? 'Ponle un nombre al banner (mínimo 2 letras).' : 'Escribe el título.');
    if (fMode === 'full' && !fFull.pc) return ($('ff-err').textContent = 'Sube la imagen para PC: es la única obligatoria.');
    if ($('ff-dest').value === 'url' && !/^https:\/\/\S+\.\S+/i.test(v.link)) return ($('ff-err').textContent = 'El link debe empezar por https://');
    if ($('ff-dest').value === 'sel' && !fSel.length) return ($('ff-err').textContent = 'Elige al menos una oferta para el banner.');
    $('ff-save').disabled = true;
    try {
      if (fMode === 'full') {
        const up = async (k, w) => { const x = fFull[k]; if (!x) return ''; if (x.file) { if (!x.up) x.up = await uploadBanner(x.file, w); return x.up; } return x.url; };
        const pc = await up('pc', F.FULL.pc[0]), cel = await up('cel', F.FULL.cel[0]);
        const strip = $('ff-place').value === 'strip', ov = ovVal(), oldBody = (fEdit && (flys.find(f => f.id === fEdit) || {}).body) || '';
        Object.assign(v, { kicker: v.link.startsWith('#banco-') ? v.link.slice(7) : '', body: strip ? (oldBody.startsWith('hasta:') ? oldBody : F.overlayBody(ov)) : (oldBody.startsWith('tx:') ? '' : oldBody), cta: strip ? ov.b : '', theme: 'noche', art: '', image_url: F.fullUrl(pc, cel, $('ff-place').value === 'strip') });
        if (v.body.length > 180) { $('ff-err').textContent = 'El texto encima de la imagen es muy largo. Acórtalo un poco.'; return; }
        if (v.image_url.length > 1000) { $('ff-err').textContent = 'Los links de las imágenes son muy largos. Vuelve a subirlas desde tu equipo.'; return; }
      } else {
      const file = $('ff-img').files[0];
      const fu = $('ff-imgurl').value.trim();
      if (fu && !/^https:\/\/\S+$/i.test(fu)) { $('ff-err').textContent = 'El link de la imagen debe empezar por https://'; return; }
      v.image_url = file ? await uploadImage(file) : ($('ff-rmimg').checked ? '' : (fu || fImg));
      }
      if (!fEdit) v.position = flys.length ? Math.max(...flys.map(f => f.position)) + 1 : 0;
      const r = fEdit ? await db.from('flyers').update(v).eq('id', fEdit) : await db.from('flyers').insert(v);
      if (r.error) { $('ff-err').textContent = humanError(r.error); return; }
      db.rpc('log_action', { msg: (fEdit ? 'Editó el banner “' : 'Creó el banner “') + v.title + '”' });
      notifyLive('flyers'); // la tienda abierta se actualiza al instante
      toast(fEdit ? 'Banner actualizado' : 'Banner creado'); fill(null); await loadAll(); renderAdmin();
    } catch (er) { $('ff-err').textContent = humanError(er); }
    finally { $('ff-save').disabled = false; }
  });
  // El carrusel y la franja rotan por separado: cada banner cambia de puesto con el vecino de su mismo lugar.
  const flyNext = (i, d) => { for (let j = i + d; j >= 0 && j < flys.length; j += d) if (F.isStrip(flys[j]) === F.isStrip(flys[i])) return j; return -1; };
  // Guarda el orden en segundo plano, de a una tanda; si se mueve algo mientras guarda, repite con el orden nuevo.
  const flySave = async () => {
    if (flySaving) return; flySaving = true; let bad = null;
    try {
      for (let v = -1; v !== flyVer && !bad;) {
        v = flyVer;
        const todo = flyOrder.map((id, k) => [flys.find(f => f.id === id), k]).filter(([f, k]) => f && f.position !== k);
        const res = await Promise.all(todo.map(([f, k]) => db.from('flyers').update({ position: k }).eq('id', f.id).then(r => { if (!r.error) { const g = flys.find(x => x.id === f.id); if (g) g.position = k; } return r; })));
        bad = (res.find(r => r.error) || {}).error;
      }
    } catch (e) { bad = e; }
    flySaving = false; flyVer++;
    if (bad) { flyOrder = null; toast(humanError(bad)); await loadAll(); renderAdmin(); }
    notifyLive('flyers');
  };
  window.renderFlyAdmin = () => {
    if (!flyOk) { $('fly-note').innerHTML = 'Para manejar los banners desde aquí, corre el archivo <b>supabase/flyers.sql</b> en Supabase › SQL Editor. Mientras tanto la página muestra los banners de ejemplo.'; $('fly-list').innerHTML = ''; return; }
    const on = flys.filter(f => f.active && !F.isStrip(f)).length, st = flys.filter(f => f.active && F.isStrip(f) && F.stripLive(f)).length;
    $('fly-note').textContent = (on ? on + (on === 1 ? ' banner visible' : ' banners visibles') + '. Rotan solos cada 6 segundos, en este orden.' : 'No hay banners visibles en el carrusel, así que la página muestra los 6 de ejemplo.') + (st ? ' En la franja de abajo: ' + st + (st === 1 ? ' banner visible.' : ' banners visibles, rotan solos.') : '');
    PG.of('fly', flys.length); $('fly-list').innerHTML = (flys.length ? flys.map((f, i) => !PG.inPage('fly', i) ? '' : '<div class="item fitem' + (f.active ? '' : ' fhid') + '"><div class="thumb"><div class="fthumb t-' + esc(f.theme) + '">' + (f.image_url && /^https:\/\//.test(f.image_url) ? '<img src="' + esc(f.image_url) + '" alt="" style="width:90%;height:90%;object-fit:contain">' : (F.ART[f.art] || '')) + '</div></div><div><b>' + esc(f.title) + '</b><span class="meta">' + (f.active ? 'Visible' : 'Oculto') + (F.fullOf(f) ? (F.isStrip(f) ? ' · 📌 franja entre el carrusel y las promociones' : ' · 🖼️ imagen propia') + (F.fullOf(f).cel ? ' (PC y celular)' : '') : f.link ? ' · botón: ' + esc(f.cta) : '') + '</span></div><div class="mini">' +
      '<button data-fup="' + i + '" aria-label="Subir"' + (flyNext(i, -1) >= 0 ? '' : ' disabled') + '>↑</button><button data-fdown="' + i + '" aria-label="Bajar"' + (flyNext(i, 1) >= 0 ? '' : ' disabled') + '>↓</button>' +
      '<button data-fed="' + esc(f.id) + '">Editar</button><button data-ftog="' + esc(f.id) + '">' + (f.active ? 'Ocultar' : 'Mostrar') + '</button><button class="rj" data-fdel="' + esc(f.id) + '">Borrar</button></div></div>').join('') : '') +
      (flys.length && F.DEFAULTS.some(d => !flys.some(f => f.title === d.title)) ? '<div class="fly-add"><span>✨ Hay banners nuevos de la casa listos para la portada.</span><button class="btn" type="button" id="fly-add">Agregar los banners nuevos</button></div>' : '') +
      (flys.length ? '' : '<div class="empty">Aún no tienes banners propios.<br><button class="btn" type="button" id="fly-seed" style="margin-top:12px">Copiar los 6 de ejemplo para editarlos</button></div>') + PG.html('fly', flys.length);
    if (!$('ff-prev').innerHTML) fill(null);
  };
  $('fly-list').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'fly-add') { const miss = F.DEFAULTS.filter(d => !flys.some(f => f.title === d.title)); const p0 = flys.length ? Math.max(...flys.map(f => f.position)) + 1 : 0; if (await run(db.from('flyers').insert(miss.map((f, i) => ({ ...f, position: p0 + i }))), 'Listo: ' + miss.length + ' banners agregados a la portada')) db.rpc('log_action', { msg: 'Agregó ' + miss.length + ' banners de la casa' }); return; }
    if (b.id === 'fly-seed') { await run(db.from('flyers').insert(F.DEFAULTS.map((f, i) => ({ ...f, position: i }))), 'Listo: ahora puedes editarlos'); return; }
    if (b.dataset.fed) { fill(flys.find(f => f.id === b.dataset.fed)); $('ff').scrollIntoView({ behavior: 'smooth' }); return; }
    if (b.dataset.ftog) { const f = flys.find(x => x.id === b.dataset.ftog); await run(db.from('flyers').update({ active: !f.active }).eq('id', f.id), f.active ? 'Banner oculto' : 'Banner visible'); return; }
    if (b.dataset.fdel) { const f = flys.find(x => x.id === b.dataset.fdel); if (await confirmBox('¿Borrar el banner “' + f.title + '”?', 'Deja de verse en la página.')) { await run(db.from('flyers').delete().eq('id', f.id), 'Banner borrado'); if (fEdit === f.id) fill(null); } return; }
    const up = b.dataset.fup, dn = b.dataset.fdown;
    if (up !== undefined || dn !== undefined) {
      const i = +(up ?? dn), d = up !== undefined ? -1 : 1, j = flyNext(i, d); if (j < 0) return;
      const y = b.getBoundingClientRect().top;
      [flys[i], flys[j]] = [flys[j], flys[i]]; flyOrder = flys.map(f => f.id); flyVer++;
      PG.set('fly', Math.floor(j / PG.sizeOf('fly')) + 1); window.renderFlyAdmin();
      // El botón del banner movido queda en el mismo punto de la pantalla, para seguir tocando sin buscarlo.
      const nb = $('fly-list').querySelector('[data-f' + (d < 0 ? 'up' : 'down') + '="' + j + '"]');
      if (nb) { scrollBy({ top: nb.getBoundingClientRect().top - y, behavior: 'instant' }); nb.closest('.fitem').classList.add('fmoved'); nb.focus({ preventScroll: true }); }
      flySave();
    }
  });
}

/* ---------- Calendario de promociones ---------- */
// Fechas fijas encontradas en internet (noticias, bancos y páginas de ofertas), revisadas el 13 de diciembre de 2026.
// Amazon y los bancos no publican un listado oficial: cuando algo cambie, se corrige aquí o se agrega una fecha desde el panel.
{
const CAL_CHECKED = '13 de diciembre de 2026';
const CAL_KIND = { bc: 'Bancolombia / Nequi', dv: 'Davivienda', otro: 'Otro banco', am: 'Amazon', yo: 'Mis notas' };
const CAL_MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const CAL_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const ck = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const cp = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const cToday = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const cDays = s => Math.round((cp(s) - cToday()) / 864e5);
const cNice = s => { const d = cp(s); return CAL_DIA[d.getDay()] + ' ' + d.getDate() + ' de ' + CAL_MES[d.getMonth()]; };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const BC = { name: 'Bancolombia', promo: 'BANCOLMARTES', code: 'BANCOLMARTES', off: 10, type: 'usd', min: 60, cards: ['Tarjetas Bancolombia', 'Tarjeta Nequi'] };
const DV = { name: 'Davivienda', promo: 'CASITA', code: 'CASITA', off: 10, type: 'usd', cards: ['Tarjetas Davivienda', 'Daviplata'] };
const CAL_FIXED = (() => {
  const out = [];
  // BANCOLMARTES: primer martes de cada mes.
  for (let y = 2026; y <= 2027; y++) for (let m = 0; m < 12; m++) {
    const d = new Date(y, m, 1); while (d.getDay() !== 2) d.setDate(d.getDate() + 1);
    out.push({ day: ck(d), kind: 'bc', title: 'BANCOLMARTES', code: 'BANCOLMARTES', tag: 'Primer martes de cada mes', bank: BC,
      info: 'US$10 de descuento en compras desde US$60 en Amazon.com pagando con tarjetas Bancolombia (crédito Visa, Mastercard o Amex, o débito Mastercard). Confirma si aplica con la tarjeta Nequi.' });
  }
  // CASITA (Davivienda): los jueves. Confirmado hasta el 17 de diciembre de 2026; después hay que revisar que siga.
  for (let d = new Date(2026, 11, 3); d <= new Date(2027, 0, 28); d.setDate(d.getDate() + 7)) {
    const ok = d <= new Date(2026, 11, 17);
    out.push({ day: ck(d), kind: 'dv', title: 'CASITA', code: 'CASITA', tag: ok ? 'Confirmado' : 'Por confirmar', bank: DV,
      info: 'US$10 de descuento en Amazon.com los jueves pagando con Davivienda, DaviPlata o DAVIbank.' + (ok ? '' : ' Revisa que siga activo esta semana.') });
  }
  // Eventos de Amazon en Colombia. Los de 2027 repiten las fechas de 2026 hasta que Amazon anuncie las reales.
  const ev = (day, until, title, tag, info) => out.push({ day, until, kind: 'am', title, code: '', tag, info });
  ev('2026-06-23', '2026-06-26', 'Prime Day', 'Fue así en 2026', 'Prime Day en Colombia, con descuentos de hasta 50% para miembros Prime.');
  ev('2026-10-06', '2026-10-07', 'Mega Ofertas Prime', 'Fue así en 2026', 'Mega Ofertas Amazon Prime para adelantar las compras de fin de año.');
  ev('2026-11-19', '2026-11-30', 'Black Friday', 'Fue así en 2026', 'Black Friday y Cyber Monday: 12 días seguidos de ofertas.');
  ev('2027-06-23', '2027-06-26', 'Prime Day', 'Fecha estimada', 'En 2026 fue del 23 al 26 de junio. Amazon anuncia la fecha real unas semanas antes.');
  ev('2027-10-06', '2027-10-07', 'Mega Ofertas Prime', 'Fecha estimada', 'En 2026 fue el 6 y 7 de octubre.');
  ev('2027-11-19', '2027-11-30', 'Black Friday', 'Fecha estimada', 'En 2026 fue del 19 al 30 de noviembre.');
  return out.map(e => Object.assign({ id: 'f-' + e.kind + e.day }, e));
})();
const CAL = { y: null, m: 0, sel: null, f: 'all', form: false };
const calAll = () => CAL_FIXED.concat(cals.map(r => ({ id: r.id, own: true, day: r.day, until: r.until, kind: CAL_KIND[r.kind] ? r.kind : 'otro', title: r.title, code: r.code || '', info: r.info || '', tag: 'Agregada por ti',
  bank: r.code && ['bc', 'dv'].includes(r.kind) ? { name: r.kind === 'bc' ? 'Bancolombia' : 'Davivienda', promo: r.code, code: r.code } : r.code && r.kind === 'otro' ? { name: '', promo: r.code, code: r.code } : null })));
const onDay = (e, k) => e.day <= k && (e.until || e.day) >= k;
// Banner fijo de la promoción (CASITA, BANCOLMARTES): se muestra en la tienda entre el carrusel y las promociones.
const stripOf = e => { const S = window.FLY && window.FLY.PROMO_STRIPS[e.kind]; return S && e.code === S.code ? S : null; };
const stripRow = S => flys.find(f => f.title === S.title);
const stripOn = S => { const r = stripRow(S); return !!(r && r.active && window.FLY.stripLive(r)); };
const stripBtn = (e, cls) => { const S = stripOf(e); if (!S || !flyOk) return ''; return '<button type="button" class="' + cls + '" data-cstrip="' + esc(e.kind) + '" data-cday="' + esc(e.until || e.day) + '">' + (stripOn(S) ? 'Quitar banner de la tienda' : '🖼️ Mostrar banner en la tienda') + '</button>'; };
const stripBox = e => { const S = stripOf(e); if (!S || !flyOk) return ''; const on = stripOn(S);
  return '<div class="cl-strip' + (on ? ' on' : '') + '"><img src="' + esc(S.pc) + '" alt="" loading="lazy"><small>' + (on ? '✓ Visible en la tienda' + (window.FLY.stripUntil(stripRow(S)) ? ' hasta el ' + esc(cNice(window.FLY.stripUntil(stripRow(S)))) + '. Al día siguiente se quita solo.' : ', entre el carrusel y las promociones') : 'Banner de esta promoción. Si lo muestras, se quita solo cuando termine el día de la promo.') + '</small></div>'; };
const evTxt = e => e.kind === 'bc' ? 'Bancol martes' : e.code || e.title;

window.renderCal = () => {
  const box = $('s-cal'), T = cToday(), tk = ck(T);
  if (CAL.y === null) { CAL.y = T.getFullYear(); CAL.m = T.getMonth(); CAL.sel = tk; }
  const all = calAll(), vis = all.filter(e => CAL.f === 'all' || e.kind === CAL.f);
  const nx = all.filter(e => e.kind !== 'yo' && (e.until || e.day) >= tk).sort((a, b) => a.day < b.day ? -1 : 1)[0];
  let top = '';
  if (nx) {
    const n = cDays(nx.day), big = n <= 0 ? 'HOY' : n, unit = n <= 0 ? (nx.until && nx.until > tk ? 'EN CURSO' : '') : n === 1 ? 'DÍA' : 'DÍAS';
    top = '<section class="cl-top"><div class="cl-n"><b>' + big + '</b><small>' + unit + '</small></div><div class="cl-tx"><small>La próxima</small><b>' + esc(cap(cNice(nx.day)) + ' · ' + nx.title + (nx.kind === 'am' ? '' : ' · ' + CAL_KIND[nx.kind])) + '</b><span>' + esc(nx.info) + '</span></div><div class="cl-acts">' +
      (nx.code ? '<button type="button" class="cl-y" data-ccopy="' + esc(nx.code) + '">Copiar ' + esc(nx.code) + '</button>' : '') + '<button type="button" class="cl-g" data-cpub="' + esc(nx.id) + '">Publicar esta promoción</button>' + (cDays(nx.day) <= 0 ? stripBtn(nx, 'cl-y') : '') + '</div></section>';
  }
  // Aviso si quedó prendido el banner de una promoción que hoy no está.
  const late = flyOk ? Object.entries(window.FLY.PROMO_STRIPS).filter(([k, S]) => stripOn(S) && !all.some(e => e.kind === k && e.code === S.code && onDay(e, tk))) : [];
  top += late.map(([k, S]) => '<div class="warnbox cl-late">El banner de <b>' + esc(S.code) + '</b> sigue visible en la tienda, pero hoy no hay esa promoción. <button type="button" class="btn alt" data-cstrip="' + esc(k) + '">Quitarlo</button></div>').join('');
  const chips = '<div class="cl-chips" role="group" aria-label="Filtrar">' + [['all', 'Todas']].concat(Object.entries(CAL_KIND)).map(([k, l]) => '<button type="button" data-cf="' + k + '" aria-pressed="' + (CAL.f === k) + '">' + (k === 'all' ? '' : '<i class="cl-dot k-' + k + '"></i>') + l + '</button>').join('') + '</div>';
  const first = new Date(CAL.y, CAL.m, 1), start = new Date(CAL.y, CAL.m, 1 - ((first.getDay() + 6) % 7));
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = ck(d), out = d.getMonth() !== CAL.m;
    if (i >= 35 && out) break;
    const evs = out ? [] : vis.filter(e => onDay(e, k));
    cells += '<button type="button" class="cl-d' + (out ? ' out' : '') + (d < T ? ' past' : '') + (k === tk ? ' today' : '') + (k === CAL.sel ? ' sel' : '') + '" data-cd="' + k + '" aria-label="' + esc(cNice(k) + (evs.length ? ': ' + evs.map(e => e.title).join(', ') : '')) + '"><span class="cl-dn">' + d.getDate() + '</span>' +
      evs.slice(0, 3).map(e => '<span class="cl-ev k-' + e.kind + '">' + esc(evTxt(e)) + '</span>').join('') + (evs.length > 3 ? '<span class="cl-more">+' + (evs.length - 3) + '</span>' : '') + '</button>';
  }
  const sel = vis.filter(e => onDay(e, CAL.sel));
  const card = e => '<div class="cl-card"><div class="cl-tags"><span class="cl-tag k-' + e.kind + '">' + CAL_KIND[e.kind] + '</span><span class="cl-tag cl-t2">' + esc(e.tag) + '</span></div><b>' + esc(e.title) + '</b>' +
    (e.until && e.until !== e.day ? '<small class="meta">Del ' + esc(cNice(e.day)) + ' al ' + esc(cNice(e.until)) + '</small>' : '') + (e.info ? '<p>' + esc(e.info) + '</p>' : '') +
    (e.code ? '<div class="cl-cr"><span class="cl-code">' + esc(e.code) + '</span><button type="button" class="btn alt" data-ccopy="' + esc(e.code) + '">Copiar código</button></div>' : '') + stripBox(e) +
    '<div class="cl-cr">' + (e.kind !== 'yo' ? '<button type="button" class="btn" data-cpub="' + esc(e.id) + '">Publicar esta promoción</button>' : '') + stripBtn(e, 'btn alt') + (e.own ? '<button type="button" class="btn alt" data-cdel="' + esc(e.id) + '">Borrar</button>' : '') + '</div></div>';
  const kOpts = Object.entries(CAL_KIND).map(([k, l]) => '<option value="' + k + '"' + (k === (CAL.f === 'all' ? 'yo' : CAL.f) ? ' selected' : '') + '>' + l + '</option>').join('');
  const form = !CAL.form ? '' : !calOk ? '<div class="warnbox">Para guardar fechas propias, corre <a href="https://github.com/gervipex/gerviofertas/blob/main/supabase/calendario.sql" target="_blank" rel="noopener">calendario.sql</a> en Supabase › SQL Editor.</div>' :
    '<form class="cl-form" id="cal-f" novalidate><b>Agregar fecha</b><div class="row"><label>Fecha<input type="date" name="day" value="' + CAL.sel + '" required></label><label>Hasta <small>opcional</small><input type="date" name="until"></label></div>' +
    '<label>Qué es<input name="title" maxlength="80" placeholder="Ej. Nu: 10% con tarjeta" required></label><div class="row"><label>Tipo<select name="kind">' + kOpts + '</select></label><label>Código <small>opcional</small><input name="code" maxlength="40" placeholder="Ej. BANCOLMARTES" autocapitalize="characters"></label></div>' +
    '<label>Detalle <small>opcional</small><textarea name="info" maxlength="300" placeholder="Descuento, compra mínima, tarjetas…"></textarea></label><p class="err" id="cal-err" role="alert"></p><div class="acts"><button class="btn" type="submit">Guardar fecha</button><button class="btn alt" type="button" data-cform="0">Cancelar</button></div></form>';
  box.innerHTML = top + chips + '<div class="cl-wrap"><section class="cardx cl-mo"><div class="cl-mh"><h2>' + cap(CAL_MES[CAL.m]) + ' ' + CAL.y + '</h2><div class="cl-nav"><button type="button" data-cm="-1" aria-label="Mes anterior">‹</button><button type="button" data-cm="0">Hoy</button><button type="button" data-cm="1" aria-label="Mes siguiente">›</button></div></div>' +
    '<div class="cl-grid cl-wd" aria-hidden="true"><span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span><span>Dom</span></div><div class="cl-grid">' + cells + '</div></section>' +
    '<section class="cardx cl-det"><div class="cl-mh"><div><small class="cl-k">Día seleccionado</small><h2>' + esc(cap(cNice(CAL.sel))) + '</h2></div><button type="button" class="btn alt" data-cform="1">+ Agregar fecha</button></div>' +
    (sel.length ? sel.map(card).join('') : '<p class="meta">No hay promociones este día. Toca otro día en el calendario.</p>') + form + '</section></div>' +
    '<p class="meta cl-foot">Fechas revisadas por última vez el ' + CAL_CHECKED + '. Salen de noticias y páginas de ofertas, porque Amazon y los bancos no publican un listado oficial: confírmalas antes de publicar.</p>';
};
let calBound = false;
const calBind = () => {
  if (calBound) return; calBound = true;
  const box = $('s-cal');
  box.addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b || !box.contains(b)) return;
    if (b.dataset.cm !== undefined) { const n = +b.dataset.cm; if (!n) { const T = cToday(); CAL.y = T.getFullYear(); CAL.m = T.getMonth(); CAL.sel = ck(T); } else { const d = new Date(CAL.y, CAL.m + n, 1); CAL.y = d.getFullYear(); CAL.m = d.getMonth(); } return renderCal(); }
    if (b.dataset.cd) { CAL.sel = b.dataset.cd; const d = cp(b.dataset.cd); if (d.getMonth() !== CAL.m) { CAL.y = d.getFullYear(); CAL.m = d.getMonth(); } renderCal(); const det = box.querySelector('.cl-det'); if (det && innerWidth < 900) det.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (b.dataset.cf) { CAL.f = b.dataset.cf; return renderCal(); }
    if (b.dataset.cform) { CAL.form = b.dataset.cform === '1'; renderCal(); const f = $('cal-f'); if (f) f.elements.title.focus(); return; }
    if (b.dataset.ccopy) { const c = b.dataset.ccopy; try { await navigator.clipboard.writeText(c); toast('Código copiado: ' + c); } catch (e) { toast('Código: ' + c); } return; }
    if (b.dataset.cpub) {
      const e = calAll().find(x => x.id === b.dataset.cpub); if (!e) return;
      go('new'); resetA();
      if (e.bank) { bankSet(Object.assign({}, e.bank, { until: e.until || e.day })); toast('El código ' + e.bank.code + ' ya quedó puesto. Solo falta el producto.'); }
      return;
    }
    if (b.dataset.cstrip) {
      const S = window.FLY.PROMO_STRIPS[b.dataset.cstrip]; if (!S) return;
      const r = stripRow(S);
      if (r && r.active && window.FLY.stripLive(r)) { if (await run(db.from('flyers').update({ active: false }).eq('id', r.id), 'Banner quitado de la tienda')) db.rpc('log_action', { msg: 'Quitó el banner de ' + S.code }); return; }
      b.disabled = true;
      const day = /^\d{4}-\d{2}-\d{2}$/.test(b.dataset.cday || '') ? b.dataset.cday : window.FLY.bogotaToday();
      const row = { title: S.title, kicker: S.code, body: 'hasta:' + day, cta: '', link: '#banco-' + S.code, theme: 'noche', art: '', image_url: window.FLY.fullUrl(S.pc, S.cel, true), active: true };
      const p = r ? db.from('flyers').update(row).eq('id', r.id) : db.from('flyers').insert(Object.assign(row, { position: flys.length ? Math.max(...flys.map(f => f.position)) + 1 : 0 }));
      if (await run(p, 'Listo: el banner de ' + S.code + ' ya se ve en la tienda hasta el ' + cNice(day))) db.rpc('log_action', { msg: 'Mostró el banner de ' + S.code });
      return;
    }
    if (b.dataset.cdel) {
      const e = cals.find(x => x.id === b.dataset.cdel); if (!e) return;
      if (await confirmBox('¿Borrar “' + e.title + '” del calendario?', 'Solo se borra del calendario del panel.')) await run(db.from('calendario').delete().eq('id', e.id), 'Fecha borrada');
    }
  });
  box.addEventListener('submit', async ev => {
    if (ev.target.id !== 'cal-f') return; ev.preventDefault();
    const f = ev.target.elements, v = { day: f.day.value, until: f.until.value || null, kind: f.kind.value, title: f.title.value.trim(), code: f.code.value.trim().toUpperCase().replace(/\s+/g, ''), info: f.info.value.trim() };
    const err = t => { $('cal-err').textContent = t; };
    if (!v.day) return err('Elige la fecha.');
    if (v.title.length < 2) return err('Escribe qué promoción es.');
    if (v.until && v.until < v.day) return err('La fecha “Hasta” no puede ser antes de la fecha de inicio.');
    CAL.form = false; CAL.sel = v.day;
    if (await run(db.from('calendario').insert(v), 'Fecha agregada al calendario')) db.rpc('log_action', { msg: 'Agregó al calendario: ' + v.title });
  });
};
const _rc = window.renderCal; window.renderCal = () => { calBind(); _rc(); };
}
}
