// Tienda pública: muestra las promociones publicadas y recibe envíos de visitantes.
// Avisa al panel abierto que hubo un me gusta, comentario o clic (se ve al instante, sin recargar).
const livePing = k => { try { if (window.liveStore) window.liveStore.send({ type: 'broadcast', event: 'social', payload: { k, t: Date.now() } }); } catch (e) {} };
{
const { getSettings, copRate, cop } = window.CZ;
const { db, ready, CATS, catName, esc, safeUrl, money, pct, live, expTxt, pic, withTag, toast, $, formHTML, readForm, humanError, cupOf, cupTxt } = window.CZ;
let deals = [], settings = { site: 'GerviOfertas', tagline: '', require_review: true, show_prices: false, affiliate_tag: '' };
window.CZ.theme.apply(window.CZ.theme.cached(), 'store');
let cat = 'all', RATE = null;
// Filtros del menú lateral.
let fStore = '', fOff = 0, fCode = '', fExp = '', fShip = '', fBank = '', fSel = null; // fSel: ofertas elegidas en un banner (ids sin guiones)
const shipTxt = window.CZ.shipTxt;
const shipFmt = v => RATE ? cop(v, RATE) : money(v);
// Código de banco temporal: se ve solo mientras esté activo (sin fecha o hasta el día que vence).
const BK_IC = '<span class="bk-bank" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18M12 3l9 5H3z"/></svg></span>';
const bankOn = d => { const b = d && d.bank; return b && b.code && (!b.until || b.until >= window.CZ.todayStr()) ? b : null; };
const bankDay = v => new Date(v + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '');
// Franja del banco: nombre de la promo, cuánto ahorra (US$ fijo o %), compra mínima con barra, tarjetas, código y pasos.
const bankAmt = (b, price) => !(Number(b.off) > 0) ? 0 : b.type === 'usd' ? Number(b.off) : price * Math.min(Number(b.off), 100) / 100;
const bankTxt = b => !(Number(b.off) > 0) ? '' : b.type === 'usd' ? money(Number(b.off)).replace(/,00$/, '') : Math.min(Number(b.off), 100) + '%';
// Código del banco al lado del código del producto (tarjetas y tiras): se copia aparte.
// Los dos códigos en un mismo recuadro, uno al lado del otro: el del producto y el del banco. Cada mitad se copia aparte.
const seg = (code, lbl, cls, aria) => '<button type="button" class="cp-seg' + cls + '" data-copy="' + esc(code) + '" style="--n:' + Math.max(code.length, 6) + '" aria-label="' + aria + esc(code) + '"><small>' + lbl + '</small><span>' + esc(code) + '</span></button>';
const codePair = d => { const b = bankOn(d); return '<div class="cpair">' + seg(d.code, '✂ Código', '', 'Copiar código ') + '<i class="cp-plus" aria-hidden="true">+</i>' + seg(b.code, '🏦 ' + esc(b.name || 'Banco'), ' bk', 'Copiar código del banco ') + '</div>'; };
const bankChip = d => { const b = bankOn(d); return b ? '<button type="button" class="cupon bkc" data-copy="' + esc(b.code) + '" aria-label="Copiar código del banco ' + esc(b.code) + '" title="Código ' + esc(b.name || 'del banco') + ': toca para copiar">' + BK_IC + '<span>' + esc(b.code) + '</span></button>' : ''; };
function bankHTML(d) {
  const b = bankOn(d); if (!b) return '';
  const nm = esc(b.name || 'tu banco'), title = b.promo ? esc(b.promo) + (b.name ? ' · ' + nm : '') : 'Promo ' + nm;
  const f = v => RATE ? cop(v, RATE) + ' COP' : money(v), usd = v => money(v).replace(/,00$/, '');
  const hasP = d.price_now !== null && d.price_now !== undefined, tx = d._tax, now = tx ? tx.p : d.price_now, price = hasP ? now + (tx ? tx.s : d._ship || 0) : null; // sin impuesto: el mínimo del banco se cuenta así
  const min = Number(b.min) > 0 ? Number(b.min) : 0, t = bankTxt(b);
  const cards = Array.isArray(b.cards) && b.cards.length ? [...new Set(b.cards.map(x => /nequi/i.test(x) ? 'Tarjeta Nequi' : x))] : [];
  const big = t ? '<p class="bk-big">Ahorra <b>' + esc(t) + '</b>' + (min ? ' en compras desde <b>' + usd(min) + '</b>' : '') + '</p>' : min ? '<p class="bk-big">En compras desde <b>' + usd(min) + '</b></p>' : '';
  let bar = '';
  if (hasP && min && price < min) bar = '<div class="bk-bar"><small>Este producto cuesta <b>' + usd(price) + '</b>. Te faltan <b>' + usd(min - price) + '</b> para llegar a ' + usd(min) + '.</small><span class="tr"><i style="width:' + Math.max(4, Math.round(price / min * 100)) + '%"></i></span></div>';
  else if (hasP && t) bar = '<div class="bk-bar ok"><small>' + (min ? '✓ Este producto ya llega a ' + usd(min) + '. ' : '') + 'Con ' + (d.code ? 'los dos códigos' : 'el código del banco') + ' te queda en <b>' + f(tx ? tx.at(Math.max(0, now - bankAmt(b, now))) + tx.s * tx.m : Math.max(0, price - bankAmt(b, now))) + '</b></small></div>';
  const steps = [min ? 'Agrega productos por <b>' + usd(min) + ' o más</b>.' : 'Agrega el producto al carrito.', 'Al pagar, pega el código <b>' + esc(b.code) + '</b>' + (d.code ? ' (además del código de ' + esc(storeOf(d)) + ')' : '') + '.', 'Paga con ' + (cards.length ? cards.map(x => '<b>' + esc(x) + '</b>').join(' o ') : 'tu tarjeta <b>' + nm + '</b>') + '.'];
  return '<div class="bk2"><div class="bk-t">' + BK_IC + '<span>' + title + '</span>' + (b.until ? '<span class="bk-live"><i></i>Activa hasta el ' + esc(bankDay(b.until)) + '</span>' : '<span class="bk-live"><i></i>Hasta agotar existencias</span>') + '</div>' +
    big + (d.code ? '<div class="bk-combo"><span>✂ ' + esc(d.code) + '</span><b>+</b><span>✂ ' + esc(b.code) + '</span><small>Se pueden usar <b>juntos</b>: pega los dos al pagar y ahorras más.</small></div>' : '') + bar +
    (cards.length ? '<div class="bk-cards">' + cards.map(x => '<span>💳 ' + esc(x) + '</span>').join('') + '</div>' : '<p>' + (d.code ? 'Además del código de ' + esc(storeOf(d)) + ', suma' : 'Suma') + ' este código si pagas con tu tarjeta <b>' + nm + '</b>:</p>') +
    '<div class="bk-r"><button type="button" class="cupon" data-copy="' + esc(b.code) + '" aria-label="Copiar código del banco ' + esc(b.code) + '" title="Toca para copiar"><i class="cs" aria-hidden="true">✂</i><span>' + esc(b.code) + '</span></button>' +
    '<details class="bk-how"><summary>Cómo usarlo</summary><ol>' + steps.map(x => '<li>' + x + '</li>').join('') + '</ol></details></div></div>';
}
// Envío por casillero: Amazon no envía el producto directo a Colombia. Se explica en la ficha cómo comprarlo.
const casBox = d => !d.casillero ? '' : '<details class="pd-cas"><summary><span class="pd-cas-ic" aria-hidden="true">📮</span><span><b>Envío por casillero</b> · Amazon no lo envía directo a Colombia</span><i class="pd-cas-chev" aria-hidden="true">›</i></summary><ol><li><b>Ten un casillero en EE. UU.</b> Es una dirección tuya en Miami que te dan las transportadoras y algunos bancos.</li><li><b>Compra en ' + esc(storeOf(d)) + '</b> y pon como dirección de entrega la de tu casillero.</li><li><b>El casillero te lo trae a Colombia.</b> Ese envío se paga aparte según el peso, y puede haber impuestos.</li></ol></details>';
const shipBadge = d => d._ship ? '' : d.shipping && d.shipping !== 'costo' ? '<span class="ship">🚚 ' + shipTxt(d.shipping) + '</span>' : (d.shipping === 'costo' ? '<span class="ship cost">📦 ' + shipTxt('costo', d.ship_cost, shipFmt) + '</span>' : '');
const STORES = { amazon: 'Amazon', amzn: 'Amazon', 'a.co': 'Amazon', mercadolibre: 'Mercado Libre', walmart: 'Walmart', ebay: 'eBay', aliexpress: 'AliExpress', shein: 'SHEIN', temu: 'Temu', falabella: 'Falabella', exito: 'Éxito', alkosto: 'Alkosto', ktronix: 'Ktronix', linio: 'Linio', bestbuy: 'Best Buy', target: 'Target', nike: 'Nike', adidas: 'Adidas', homecenter: 'Homecenter', rappi: 'Rappi' };
const storeOf = d => {
  if (d.store && d.store.trim()) return d.store.trim();
  let h = ''; try { h = new URL(d.link).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { return 'Amazon'; }
  if (h === 'a.co' || h === 'amzn.to') return 'Amazon';
  const k = Object.keys(STORES).find(k => h === k || h.startsWith(k + '.') || h.includes('.' + k + '.'));
  if (k) return STORES[k];
  const parts = h.split('.'); const base = parts.length > 2 && parts[parts.length - 2].length <= 3 ? parts[parts.length - 3] : parts[parts.length - 2] || h;
  return 'Amazon'; // la página es de ofertas de Amazon: si el link no es de otra tienda conocida, se toma como Amazon
};
let stats = {}, mine = new Set(), recent = [], openId = null;
const st = id => stats[id] || (stats[id] = { likes: 0, ok: 0, ko: 0, clicks: 0, comments: 0 });
// Cada navegador tiene un identificador al azar para recordar sus "me gusta" (no es una cuenta).
const CID = (() => {
  let c = ''; try { c = localStorage.getItem('ofx-cid') || ''; } catch (e) {}
  if (!/^[0-9a-f-]{36}$/.test(c)) {
    c = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, x => { const r = Math.random() * 16 | 0; return (x === 'x' ? r : (r & 3 | 8)).toString(16); });
    try { localStorage.setItem('ofx-cid', c); } catch (e) {}
  }
  return c;
})();
const has = (id, k) => mine.has(id + ':' + k);
const ago = t => {
  const m = Math.max(0, Math.round((Date.now() - new Date(t)) / 6e4));
  if (m < 1) return 'ahora'; if (m < 60) return 'hace ' + m + ' min';
  const h = Math.round(m / 60); if (h < 24) return 'hace ' + h + ' h';
  const d = Math.round(h / 24); return d < 30 ? 'hace ' + d + (d === 1 ? ' día' : ' días') : new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
};
const score = d => { const x = st(d.id); return x.likes * 3 + x.comments * 4 + x.ok * 2 + x.clicks; };
const IC = {
  heart: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>',
  chat: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  share: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4M8.6 13.4l6.8 4"/></svg>'
};

// Sin Supabase conectado, la página muestra estas promociones de ejemplo para ver el diseño.
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const DEMO = [
  { id: 'd1', title: 'Audífonos inalámbricos con cancelación de ruido', link: 'https://www.amazon.com/', code: 'SONIDO15', price_was: 89.99, price_now: 54.99, category: 'tec', expires_on: day(2), description: 'Hasta 30 horas de batería.', image_url: '', shipping: 'prime', published_at: '6' },
  { id: 'd2', title: 'Cafetera de goteo programable 12 tazas', link: 'https://www.amazon.com/', code: '', price_was: 59.99, price_now: 39.99, category: 'hogar', expires_on: day(9), description: '', image_url: '', shipping: 'gratis', published_at: '5' },
  { id: 'd3', title: 'Set de mancuernas ajustables 2 a 10 kg', link: 'https://www.amazon.com/', code: 'FIT20', code_off: 20, code_type: 'pct', price_was: 120, price_now: 96, category: 'dep', expires_on: null, description: 'Aplica el código al pagar.', image_url: '', published_at: '4' },
  { id: 'd4', title: 'Bloques de construcción 500 piezas', link: 'https://www.amazon.com/', code: '', price_was: 34.99, price_now: 15.99, category: 'jug', expires_on: day(1), description: '', image_url: '', published_at: '3' },
  { id: 'd5', title: 'Kit de cuidado facial con sérum y crema', link: 'https://www.amazon.com/', code: 'PIEL10', price_was: 42, price_now: 29.9, category: 'belleza', expires_on: day(14), description: '', image_url: '', published_at: '2' },
  { id: 'd6', title: 'Chaqueta impermeable unisex', link: 'https://www.amazon.com/', code: '', price_was: 75, price_now: 45, category: 'moda', expires_on: null, description: 'Varias tallas.', image_url: '', published_at: '1' }
];
if (!ready) {
  deals = DEMO.map(window.CZ.showDeal);
  settings.show_prices = true; settings.currency = 'cop'; settings.cop_auto = true; settings.cop_rate = 4000;
  const n = document.createElement('div');
  n.className = 'demo';
  n.innerHTML = '<div class="wrap">Modo demostración: estas promociones son ejemplos. Conecta Supabase en <b>js/config.js</b> (ver README) para publicar las tuyas.</div>';
  document.body.prepend(n);
  [[23, 9, 1, 140, 2], [8, 0, 0, 61, 1], [15, 6, 0, 98, 1], [4, 0, 0, 30, 0], [11, 4, 2, 72, 0], [6, 0, 0, 25, 0]].forEach((a, i) => { stats['d' + (i + 1)] = { likes: a[0], ok: a[1], ko: a[2], clicks: a[3], comments: a[4] }; });
  recent = [
    { id: 'c1', deal_id: 'd1', name: 'Laura', body: '¡Me funcionó el código! Llegaron en 3 días.', created_at: new Date(Date.now() - 18e5).toISOString() },
    { id: 'c2', deal_id: 'd3', name: 'Andrés', body: 'Buen precio, las compré para la casa.', created_at: new Date(Date.now() - 72e5).toISOString() },
    { id: 'c3', deal_id: 'd1', name: '', body: 'Confirmo, aplica al pagar.', created_at: new Date(Date.now() - 3e7).toISOString() },
    { id: 'c4', deal_id: 'd2', name: 'Caro', body: 'La tengo y hace muy buen café.', created_at: new Date(Date.now() - 9e7).toISOString() }
  ];
}

// Menú por grupos: 'all', 'g:<grupo>' o la categoría exacta guardada en la promoción.
const GROUPS = window.CZ.GROUPS, ICO = window.CZ.ICON, SUBS = window.CZ.SUBS, SUBK = window.CZ.SUBK, subOf = window.CZ.subOf, subName = window.CZ.subName;
const grp = c => c && c.startsWith('g:') ? GROUPS.find(g => g[0] === c.slice(2)) || null : null;
const curGroup = () => cat === 'all' ? null : grp(cat) || window.CZ.groupOf(cat);
const inCat = (d, c = cat) => c === 'all' || (grp(c) ? grp(c)[3].includes(d.category) : subOf(d) === c);
const label = c => c === 'all' ? 'Todas' : grp(c) ? grp(c)[1] : SUBK[c] ? SUBK[c].name : catName(c);
const icoOf = c => ICO[grp(c) ? grp(c)[2] : ICO[c] ? c : SUBK[c] ? SUBK[c].cat : c] || ICO.otros;
const normCat = c => c === 'all' || grp(c) || SUBK[c] ? c : 'all';
$('scat').innerHTML = '<option value="all">Todas</option>' + GROUPS.map(g => g[3].length === 1 ? '<option value="g:' + g[0] + '">' + g[1] + '</option>' : '<optgroup label="' + g[1] + '"><option value="g:' + g[0] + '">Todo en ' + g[1] + '</option>' + SUBS[g[0]].map(x => '<option value="' + x[0] + '">' + x[1] + '</option>').join('') + '</optgroup>').join('');
const toStore = () => { if (location.hash === '#enviar') history.pushState(null, '', location.pathname); route(); };
const setCat = (c, quiet) => {
  c = normCat(c);
  const changed = c !== cat; cat = c; $('scat').value = c;
  toStore(); render();
  if (!quiet && changed) {
    for (const row of [$('chips'), $('subchips')]) { const a = row.querySelector('[aria-pressed=true]'); if (a) centerIn(row, a); }
    scrollTo({ top: 0, behavior: 'smooth' });
  }
};
const passes = d => {
  if (fStore && storeOf(d) !== fStore) return false;
  if (fSel && !fSel.includes(String(d.id).replace(/-/g, ''))) return false;
  if (fBank) { const b = bankOn(d); if (!b || String(b.code).toUpperCase() !== fBank) return false; }
  if (fOff && pct(d) < fOff) return false;
  if (fCode === 'si' && !d.code) return false;
  if (fCode === 'no' && d.code) return false;
  if (fShip === 'free' && !['prime', 'gratis'].includes(d.shipping)) return false;
  if (fShip === 'prime' && d.shipping !== 'prime') return false;
  if (fShip === 'cas' && !d.casillero) return false;
  if (fExp) { const n = window.CZ.daysLeft(d.expires_on); if (n === null || n > (fExp === 'hoy' ? 1 : 7)) return false; }
  return true;
};
// Solo las categorías que tienen promociones (y la elegida), de la más usada a la menos.
const chipIco = k => k === 'all' ? '<span class="ci">🏷️</span>' : '<span class="ci">' + icoOf(k) + '</span>';
const centerIn = (row, el) => row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
function renderChips() {
  const box = $('chips'), G = curGroup(), L = deals.filter(live);
  if (!box.dataset.k) { box.dataset.k = '1'; box.innerHTML = '<button class="chip" type="button" data-c="all">' + chipIco('all') + 'Todas</button>' + GROUPS.map(g => '<button class="chip" type="button" data-c="g:' + g[0] + '">' + chipIco('g:' + g[0]) + g[1] + (g[3].length > 1 ? '<i class="caret" aria-hidden="true"></i>' : '') + '</button>').join(''); }
  for (const x of box.children) x.setAttribute('aria-pressed', x.dataset.c === cat || (!!G && x.dataset.c === 'g:' + G[0]));
  // Segunda fila: las subcategorías del grupo elegido, con cuántas promociones tiene cada una.
  const row = $('subrow'), sub = $('subchips');
  if (!row || !sub) return;
  // Las subcategorías se muestran como cuadritos encima de las ofertas (catHead), no en esta fila.
  if (true) { row.hidden = true; sub.dataset.k = ''; return; }
  const n = k => L.filter(d => d.category === k).length;
  const sig = G[0] + ':' + G[3].map(n).join(',');
  if (sub.dataset.k !== sig) {
    sub.dataset.k = sig; sub.scrollLeft = 0;
    sub.innerHTML = '<button class="chip" type="button" data-c="g:' + G[0] + '">Todo en ' + G[1] + '<small>' + G[3].reduce((a, k) => a + n(k), 0) + '</small></button>' + G[3].map(k => { const c = n(k); return '<button class="chip' + (c ? '' : ' none') + '" type="button" data-c="' + k + '">' + chipIco(k) + catName(k) + '<small>' + c + '</small></button>'; }).join('');
  }
  for (const x of sub.children) x.setAttribute('aria-pressed', x.dataset.c === cat);
  row.hidden = false;
}
// Flechas, arrastre con el mouse y rueda para mover las filas del menú en computador.
function scroller(chips) {
  if (!chips || !chips.parentElement || !chips.parentElement.querySelector('.nar.l')) return;
  const nav = chips.parentElement, l = nav.querySelector('.nar.l'), r = nav.querySelector('.nar.r');
  const upd = () => { const m = chips.scrollWidth - chips.clientWidth; l.hidden = chips.scrollLeft < 4; r.hidden = m - chips.scrollLeft < 4; };
  l.addEventListener('click', () => chips.scrollBy({ left: -chips.clientWidth * .7, behavior: 'smooth' }));
  r.addEventListener('click', () => chips.scrollBy({ left: chips.clientWidth * .7, behavior: 'smooth' }));
  chips.addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  if (window.ResizeObserver) new ResizeObserver(upd).observe(chips);
  new MutationObserver(upd).observe(chips, { childList: true });
  chips.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || chips.scrollWidth <= chips.clientWidth) return;
    e.preventDefault(); chips.scrollLeft += e.deltaY;
  }, { passive: false });
  let sx = 0, sl = 0, down = false, moved = false;
  chips.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = false; sx = e.clientX; sl = chips.scrollLeft; });
  addEventListener('pointermove', e => {
    if (!down) return; const dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 6) { moved = true; chips.classList.add('drag'); }
    if (moved) chips.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', () => { if (!down) return; down = false; chips.classList.remove('drag'); if (moved) setTimeout(() => { moved = false; }, 0); });
  chips.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  upd();
}
scroller($('chips')); scroller($('subchips'));
// Filtro por código de banco (CASITA, BANCOLMARTES…): sale solo si hay promociones con código de banco activo.
const bankSec = (L, opt, sec, count) => {
  const codes = {}; for (const d of L) { const b = bankOn(d); if (b) { const c = String(b.code).toUpperCase(); codes[c] = (codes[c] || 0) + 1; } }
  if (!Object.keys(codes).length && !fBank) return '';
  return sec('🏦 Código de banco', opt('bank', '', 'Todas', null, !fBank) + Object.keys(codes).sort((a, b) => codes[b] - codes[a]).map(c => opt('bank', c, esc(c), codes[c], fBank === c)).join('') + (fBank && !codes[fBank] ? opt('bank', fBank, esc(fBank), 0, true) : ''));
};
function renderFilters() {
  const L = deals.filter(live);
  renderChips();
  const count = f => L.filter(f).length;
  const stores = {}; for (const d of L) { const s = storeOf(d); stores[s] = (stores[s] || 0) + 1; }
  const opt = (group, val, label, n, on) => '<button type="button" class="fopt" data-g="' + group + '" data-v="' + esc(val) + '" aria-pressed="' + on + '"><span>' + label + '</span>' + (n !== null ? '<small>' + n + '</small>' : '') + '</button>';
  const sec = (t, body) => '<div class="fsec"><h3>' + t + '</h3>' + body + '</div>';
  const active = (fSel ? 1 : 0) + (fBank ? 1 : 0) + (fStore ? 1 : 0) + (fOff ? 1 : 0) + (fCode ? 1 : 0) + (fExp ? 1 : 0) + (fShip ? 1 : 0) + (cat !== 'all' ? 1 : 0);
  $('fcount').hidden = !active; $('fcount').textContent = active;
  $('fbody').innerHTML =
    (active ? '<button type="button" class="fclear" data-g="clear">✕ Quitar filtros (' + active + ')</button>' : '') +
    (fSel ? sec('📌 Ofertas del banner', opt('sel', '', 'Ver todas las ofertas', null, false) + opt('sel', '1', 'Solo las del banner', count(passes), true)) : '') +
    bankSec(L, opt, sec, count) +
    sec('🏬 Tiendas', opt('store', '', 'Todas las tiendas', L.length, !fStore) + Object.keys(stores).sort((a, b) => stores[b] - stores[a]).map(s => opt('store', s, esc(s), stores[s], fStore === s)).join('')) +
    sec('🗂️ Categorías', opt('cat', 'all', 'Todas', L.length, cat === 'all') + GROUPS.map(g => {
      const gk = 'g:' + g[0], n = count(d => inCat(d, gk)), open = curGroup() === g;
      if (!n && !open) return '';
      return opt('cat', gk, g[1], n, cat === gk) + (open ? '<div class="fsub">' + SUBS[g[0]].map(x => { const m = count(d => subOf(d) === x[0]); return m || x[0] === cat ? opt('cat', x[0], esc(x[1]), m, cat === x[0]) : ''; }).join('') + '</div>' : '');
    }).join('') + (GROUPS.some(g => !count(d => inCat(d, 'g:' + g[0]))) ? '<small class="fnote">Las categorías sin promociones están arriba, en el menú.</small>' : '')) +
    sec('💸 Descuento', [[0, 'Cualquiera'], [20, '20% o más'], [40, '40% o más'], [60, '60% o más']].map(o => opt('off', o[0], o[1], o[0] ? count(d => pct(d) >= o[0]) : null, fOff === o[0])).join('')) +
    sec('🏷️ Código', [['', 'Todas'], ['si', 'Con código'], ['no', 'Sin código']].map(o => opt('code', o[0], o[1], o[0] === 'si' ? count(d => d.code) : o[0] === 'no' ? count(d => !d.code) : null, fCode === o[0])).join('')) +
    sec('⏰ Vence', [['', 'Cuando sea'], ['hoy', 'Hoy o mañana'], ['sem', 'Esta semana']].map(o => opt('exp', o[0], o[1], o[0] ? count(d => { const n = window.CZ.daysLeft(d.expires_on); return n !== null && n <= (o[0] === 'hoy' ? 1 : 7); }) : null, fExp === o[0])).join('')) +
    (L.some(d => d.shipping || d.casillero) ? sec('🚚 Envío', [['', 'Cualquiera'], ['free', 'Envío gratis'], ['cas', '📮 Por casillero']].filter(o => o[0] !== 'cas' || L.some(d => d.casillero) || fShip === 'cas').map(o => opt('ship', o[0], o[1], o[0] === 'free' ? count(d => ['prime', 'gratis'].includes(d.shipping)) : o[0] === 'cas' ? count(d => d.casillero) : null, fShip === o[0])).join('')) : '') +
    '<a class="fsend" href="#enviar">📣 ¿Viste una oferta?<b>Envíala aquí</b></a>';
}
$('fbody').addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const g = b.dataset.g, v = b.dataset.v;
  if (g === 'clear') { fSel = null; fBank = ''; fStore = ''; fOff = 0; fCode = ''; fExp = ''; fShip = ''; return setCat('all'); }
  if (g === 'sel' && !v) fSel = null;
  if (g === 'bank') fBank = v; if (g === 'store') fStore = v; if (g === 'off') fOff = +v; if (g === 'code') fCode = v; if (g === 'exp') fExp = v; if (g === 'ship') fShip = v;
  if (g === 'cat') return setCat(v);
  toStore(); render();
});
// El menú lateral se queda justo debajo del encabezado, mida lo que mida.
const setHdr = () => document.documentElement.style.setProperty('--hdr', document.querySelector('header').offsetHeight + 'px');
setHdr(); addEventListener('resize', setHdr);
$('ftoggle').addEventListener('click', () => { const o = $('filters').classList.toggle('open'); $('ftoggle').setAttribute('aria-expanded', o); });
$('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setCat(b.dataset.c); });
$('subchips') && $('subchips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setCat(b.dataset.c); });
$('scat').addEventListener('change', e => setCat(e.target.value));
$('q').addEventListener('input', () => { toStore(); render(); });
$('sort').addEventListener('change', render);
$('grid').addEventListener('click', e => { const b = e.target.closest('[data-pgk]'); if (!b || b.disabled) return; e.stopPropagation(); window.CZ.pg.set('shop', +b.dataset.pg); render(); $('count').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
// Vista de cuadrícula o de lista (horizontal); se recuerda en este navegador.
const setView = (v, save) => {
  v = v === 'list' ? 'list' : 'grid';
  $('grid').classList.toggle('listv', v === 'list');
  for (const b of $('vsw').children) b.setAttribute('aria-pressed', b.dataset.v === v);
  if (save) try { localStorage.setItem('ofx-view', v); } catch (e) {}
};
try { setView(localStorage.getItem('ofx-view')); } catch (e) { setView('grid'); }
$('vsw').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setView(b.dataset.v, true); });

function applySettings() {
  for (const el of document.querySelectorAll('.site-name')) window.CZ.brandName(el, settings.site);
  if (usingDefaults) { flyers = defaultFlyers(); renderFlyers(); }
  document.title = (settings.site || 'GerviOfertas') + ' · Ofertas y códigos de descuento de Amazon en Colombia';
}

// ---------- Flyers de la portada ----------
const FLY = window.FLY;
let usingDefaults = true;
const defaultFlyers = () => FLY.DEFAULTS.map((f, i) => i === 0 && settings.tagline ? { ...f, title: settings.tagline } : f);
let flyers = defaultFlyers(), fi = 0, ftimer = null, fpaused = false;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Flyers automáticos con promociones reales: lo más nuevo, lo más votado y los mejores descuentos.
let slides = [];
function dealFlyers() {
  const L = deals.filter(live); if (!L.length) return [];
  const pub = d => d.published_at && /^\d{4}-/.test(d.published_at) ? new Date(d.published_at) : 0;
  const week = Date.now() - 7 * 864e5;
  let fresh = L.filter(d => pub(d) > week).sort((a, b) => pub(b) - pub(a));
  if (!fresh.length) fresh = L.slice().sort((a, b) => (b.published_at || '').localeCompare(a.published_at || ''));
  const top = L.filter(d => score(d) > 0).sort((a, b) => score(b) - score(a));
  const off = L.filter(d => pct(d) >= 15).sort((a, b) => pct(b) - pct(a));
  const out = [];
  out.push({ deal: 1, theme: 'azul', kicker: '✨ Recién llegadas', tab: '✨ Nuevas', title: 'Lo más nuevo', body: 'Las últimas promociones que publicamos.', cta: 'Ver todas', link: '#ofertas', items: fresh.slice(0, 12) });
  if (top.length) out.push({ deal: 1, theme: 'rojo', kicker: '🔥 La comunidad las ama', tab: '🔥 Más votadas', title: 'Las más votadas', body: 'Con más me gusta, comentarios y códigos que funcionan.', cta: 'Ver populares', link: '#top', items: top.slice(0, 12) });
  if (off.length) out.push({ deal: 1, theme: 'verde', kicker: '💸 Descuentazos', tab: '💸 Descuentos', title: 'Los mejores descuentos', body: 'Las rebajas más grandes del momento.', cta: 'Ver por descuento', link: '#off', items: off.slice(0, 12) });
  return out;
}
function mini(d) {
  const p = pct(d), x = st(d.id), heat = score(d);
  const price = d.price_now !== null && d.price_now !== undefined ? (RATE ? cop(d.price_now, RATE) : money(d.price_now)) : '';
  return '<article class="mdeal" data-id="' + esc(d.id) + '">' +
    '<div class="mpic">' + pic(d) +
      '<button type="button" class="heat like" data-act="like" aria-pressed="' + has(d.id, 'like') + '" aria-label="Me gusta" title="Me gusta">' + IC.heart + '<span>' + (x.likes || heat || '') + '</span></button></div>' +
    '<div class="mbody"><button type="button" class="mt" data-act="det" title="' + esc(d.title) + '">' + esc(d.title) + '</button>' +
      '<div class="mtags">' + (d.code ? '<button type="button" class="mcode" data-copy="' + esc(d.code) + '" title="Copiar código">' + esc(d.code) + '</button>' : '') + (bankOn(d) ? '<button type="button" class="mcode mbk" data-copy="' + esc(bankOn(d).code) + '" title="Copiar código del banco">🏦 ' + esc(bankOn(d).code) + '</button>' : '') + (cupOf(d) ? '<span class="mcup">✂ ' + cupTag(cupOf(d)) + '</span>' : '') + '</div>' +
      '<div class="mfoot"><span class="mprice">' + (price || '&nbsp;') + (price && p ? '<s class="mwas">' + (RATE ? cop(d.price_was, RATE) : money(d.price_was)) + '</s>' : '') + '</span>' + (p ? '<span class="mpct">' + (p > 50 ? '<i class="flame" aria-hidden="true">🔥</i>' : '') + p + '%</span>' : '') +
      '</div></div><a class="mgo" data-go href="' + esc(safeUrl(withTag(d.link, settings.affiliate_tag))) + '" target="_blank" rel="noopener sponsored nofollow" aria-label="Ver oferta" title="Ver oferta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></a></article>';
}
function renderFlyers() {
  slides = flyers.slice();
  $('ftrack').innerHTML = slides.map((f, i) => FLY.slide(f, i)).join('');
  $('fdots').innerHTML = slides.length > 1 ? slides.map((f, i) => '<button type="button" data-fi="' + i + '" aria-label="Ver destacado ' + (i + 1) + '"></button>').join('') : '';
  $('fprev').hidden = $('fnext').hidden = slides.length < 2;
  goFly(Math.min(fi, slides.length - 1));
  renderRails();
}
// Tiras de productos debajo de los flyers: lo más nuevo, lo más votado y los mejores descuentos.
let rails = [], ri = 0;
function renderRails() {
  rails = dealFlyers();
  $('rails').hidden = !rails.length;
  if (!rails.length) return;
  ri = Math.min(ri, rails.length - 1);
  const r = rails[ri];
  $('rails').className = 'rails r-' + r.theme;
  $('rtabs').innerHTML = rails.map((x, i) => '<button type="button" role="tab" data-ri="' + i + '" aria-selected="' + (i === ri) + '"' + (i === ri ? ' class="t-' + x.theme + '"' : '') + '>' + esc(x.tab) + '</button>').join('');
  $('rall').dataset.flink = r.link; $('rall').textContent = 'Ver todas →';
  $('rstrip').innerHTML = r.items.map(mini).join('');
}
$('rtabs').addEventListener('click', e => { const t = e.target.closest('[data-ri]'); if (!t) return; ri = +t.dataset.ri; renderRails(); $('rstrip').scrollLeft = 0; });
$('rails').addEventListener('click', e => {
  const n = e.target.closest('[data-mnav]');
  if (n) { const st = $('rstrip'); st.scrollBy({ left: +n.dataset.mnav * st.clientWidth * 0.9, behavior: still ? 'auto' : 'smooth' }); return; }
  if (e.target.closest('#rall')) { const l = $('rall').dataset.flink; $('sort').value = l === '#top' ? 'top' : l === '#off' ? 'off' : 'new'; if (cat !== 'all') setCat('all'); render(); $('count').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); return; }
  dealClick(e);
});
function goFly(n) {
  const len = slides.length; if (!len) return;
  fi = (n + len) % len;
  $('ftrack').style.transform = 'translateX(' + (-fi * 100) + '%)';
  [...$('ftrack').children].forEach((el, i) => { el.toggleAttribute('inert', i !== fi); el.setAttribute('aria-hidden', i !== fi); });
  [...$('fdots').children].forEach((d, i) => d.setAttribute('aria-current', i === fi));
  restart();
}
function restart() {
  clearInterval(ftimer);
  if (!still && slides.length > 1) ftimer = setInterval(() => { if (!fpaused && document.visibilityState === 'visible') goFly(fi + 1); }, 6000);
}
$('fprev').addEventListener('click', () => goFly(fi - 1));
$('fnext').addEventListener('click', () => goFly(fi + 1));
$('fdots').addEventListener('click', e => { const d = e.target.closest('[data-fi]'); if (d) goFly(+d.dataset.fi); });
$('flyers').addEventListener('mouseenter', () => { fpaused = true; });
$('flyers').addEventListener('mouseleave', () => { fpaused = false; });
$('flyers').addEventListener('focusin', () => { fpaused = true; });
$('flyers').addEventListener('focusout', () => { fpaused = false; });
let tx = null, ty = null;
$('flyers').addEventListener('touchstart', e => { if (e.target.closest('.mstrip')) { tx = null; fpaused = true; return; } tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });

$('flyers').addEventListener('touchend', e => {
  if (tx === null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) goFly(fi + (dx < 0 ? 1 : -1));
});
$('flyers').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') goFly(fi - 1); if (e.key === 'ArrowRight') goFly(fi + 1); });
// Franja de promoción entre el carrusel y las promociones (se prende y apaga desde el panel).
// Si hay varias franjas activas, rotan solas en su propio carrusel (aparte del de arriba).
let stripRows = [], stripSig = '', si = 0, sTimer = null, sPaused = false;
function renderStrip(list) {
  stripRows = list;
  const L = list.filter(FLY.stripLive), box = $('pstrip'), sig = L.map(f => [f.image_url, f.link, f.body, f.cta, f.title, f.kicker].join('¦')).join('|');
  if (sig === stripSig) return; stripSig = sig; si = 0;
  box.hidden = !L.length; box.classList.toggle('multi', L.length > 1);
  box.innerHTML = !L.length ? '' : '<div class="ps-view"><div class="ps-track">' + L.map((f, i) => '<div class="ps-slide" role="group" aria-roledescription="diapositiva" aria-label="' + (i + 1) + ' de ' + L.length + '"' + (i ? ' aria-hidden="true"' : '') + '>' + FLY.stripHTML(f) + '</div>').join('') + '</div></div>' +
    (L.length > 1 ? '<div class="ps-dots">' + L.map((f, i) => '<button type="button" data-si="' + i + '" aria-label="Ver banner ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '></button>').join('') + '</div>' : '');
  const fit = () => FLY.fitStrip(box); fit(); if (document.fonts) document.fonts.ready.then(fit); setTimeout(fit, 800);
  clearInterval(sTimer); if (L.length > 1 && !still) sTimer = setInterval(() => { if (!sPaused && !document.hidden) goStrip(si + 1); }, 6000);
}
function goStrip(n) {
  const sl = $('pstrip').querySelectorAll('.ps-slide'); if (!sl.length) return;
  si = (n + sl.length) % sl.length;
  $('pstrip').querySelector('.ps-track').style.transform = 'translateX(' + (-100 * si) + '%)';
  sl.forEach((s, i) => s.setAttribute('aria-hidden', i !== si));
  $('pstrip').querySelectorAll('[data-si]').forEach((d, i) => d.toggleAttribute('aria-current', i === si));
}
{
  const ps = $('pstrip'); let x0 = null, y0 = 0;
  ps.addEventListener('mouseenter', () => { sPaused = true; }); ps.addEventListener('mouseleave', () => { sPaused = false; });
  ps.addEventListener('focusin', () => { sPaused = true; }); ps.addEventListener('focusout', () => { sPaused = false; });
  ps.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; sPaused = true; }, { passive: true });
  ps.addEventListener('touchend', e => { sPaused = false; if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { ps._swiped = Date.now(); goStrip(si + (dx < 0 ? 1 : -1)); } });
}
// Botones de los flyers (y de la franja) que llevan a una parte de la página.
const flyLink = e => {
  const a = e.target.closest('[data-flink]'); if (!a) return;
  const l = a.dataset.flink; if (l === '#enviar') return;
  e.preventDefault();
  if (l === '#top' || l === '#exp' || l === '#off') { $('sort').value = l.slice(1); if (cat !== 'all') setCat('all'); render(); }
  else if (l.startsWith('#sel-')) { fSel = l.slice(5).split('_').filter(Boolean); fBank = ''; $('q').value = ''; if (cat !== 'all') setCat('all'); render(); if (!deals.some(d => live(d) && passes(d))) toast('Esas ofertas ya no están disponibles.'); }
  else if (l.startsWith('#banco-')) { fSel = null; fBank = l.slice(7).toUpperCase(); $('q').value = ''; if (cat !== 'all') setCat('all'); render(); if (!deals.some(d => live(d) && passes(d))) toast('Aún no hay promociones con el código ' + fBank + '. Vuelve en un rato.'); }
  else if (l.startsWith('#cat-')) { const k = l.slice(5), g = GROUPS.find(x => x[2] === k); setCat(g ? 'g:' + g[0] : k); }
  $('v-pub').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
};
$('ftrack').addEventListener('click', flyLink);
// Si la página queda abierta, la franja se quita sola apenas cambia el día.
setInterval(() => { if (stripRows.length) renderStrip(stripRows); }, 60000);
let fitT; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => FLY.fitStrip($('pstrip')), 150); });
$('pstrip').addEventListener('click', e => { if ($('pstrip')._swiped && Date.now() - $('pstrip')._swiped < 400) { e.preventDefault(); return; } const d = e.target.closest('[data-si]'); if (d) return goStrip(+d.dataset.si); const c = e.target.closest('[data-scopy]'); if (c) { e.preventDefault(); return copyStrip(c); } flyLink(e); });
async function copyStrip(b) {
  const t = b.dataset.scopy;
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (x) {}
  if (!ok) return toast('Código: ' + t + '. Escríbelo al pagar en Amazon.');
  clearTimeout(b._t); b.classList.add('ok'); toast('Código ' + t + ' copiado. Pégalo al pagar en Amazon.');
  b._t = setTimeout(() => b.classList.remove('ok'), 1800);
}
async function loadFlyers() {
  if (!db) return;
  const { data, error } = await db.from('flyers').select('kicker,title,body,cta,link,image_url,theme,art').eq('active', true).order('position').order('created_at').limit(60);
  if (error) return; // si falla la red, se quedan los banners que ya se ven
  showFlyers(data || []); snapSave({ flyers: data || [] });
}
function showFlyers(rows) {
  const own = rows.filter(f => !FLY.isStrip(f));
  usingDefaults = !own.length;
  // El carrusel muestra hasta 12; la franja se busca aparte para que no quede por fuera de ese límite.
  flyers = usingDefaults ? defaultFlyers() : own.slice(0, 12);
  renderFlyers();
  renderStrip(rows.filter(f => FLY.isStrip(f)));
}
renderFlyers();

// Encabezado de la categoría elegida.
function catHead(n) {
  let h = $('cathead');
  if (!h) { h = document.createElement('div'); h.id = 'cathead'; h.className = 'cathead'; document.querySelector('.shop-main').prepend(h); }
  let t = $('subtiles');
  if (!t) { t = document.createElement('div'); t.id = 'subtiles'; h.after(t); }
  if (cat === 'all') { h.hidden = true; t.hidden = true; return; }
  h.hidden = false;
  const G = curGroup(), top = !!grp(cat);
  h.innerHTML = '<span class="ch-ico">' + icoOf(cat) + '</span><div><small>' + (top ? 'Categoría' : '<button type="button" class="ch-up" data-c="g:' + G[0] + '">' + esc(G[1]) + '</button> ›') + '</small><h2>' + esc(label(cat)) + '</h2><span>' + (n === 1 ? '1 promoción' : n + ' promociones') + '</span></div><button type="button" class="btn alt" data-allcats>← Todas las ofertas</button>';
  t.innerHTML = subTiles(G); t.hidden = !t.innerHTML;
}
// Cuadritos de subcategorías: solo las que tienen promociones (y la elegida).
function subTiles(G) {
  const L = deals.filter(d => live(d) && passes(d)), t = SUBS[G[0]].map(x => [x, L.filter(d => subOf(d) === x[0]).length]).filter(([x, m]) => m || x[0] === cat);
  if (!t.length) return '';
  return '<div class="st-grid" role="group" aria-label="Subcategorías de ' + esc(G[1]) + '">' + t.map(([x, m]) => '<button type="button" class="stl" data-c="' + (x[0] === cat ? 'g:' + G[0] : x[0]) + '" aria-pressed="' + (x[0] === cat) + '"><span class="stl-e" aria-hidden="true">' + x[2] + '</span><b>' + esc(x[1]) + '</b><small>' + (m === 1 ? '1 oferta' : m + ' ofertas') + '</small></button>').join('') + '</div>';
}
document.addEventListener('click', e => { if (e.target.closest('[data-allcats]')) setCat('all'); const u = e.target.closest('.ch-up,.stl'); if (u) setCat(u.dataset.c); });
function render() {
  const q = $('q').value.trim().toLowerCase();
  const v = deals.filter(d => live(d) && inCat(d) && (!q || (d.title + ' ' + d.description + ' ' + catName(d.category) + ' ' + subName(d) + ' ' + storeOf(d)).toLowerCase().includes(q)) && passes(d));
  const s = $('sort').value;
  v.sort(s === 'off' ? (a, b) => pct(b) - pct(a) : s === 'exp' ? (a, b) => (a.expires_on || '9999') .localeCompare(b.expires_on || '9999') : s === 'top' ? (a, b) => score(b) - score(a) : (a, b) => (b.published_at || '').localeCompare(a.published_at || ''));
  if (s === 'new' || !s) v.sort((a, b) => (b.pinned_at ? 1 : 0) - (a.pinned_at ? 1 : 0) || (a.pinned_at && b.pinned_at ? b.pinned_at.localeCompare(a.pinned_at) : 0));
  $('count').textContent = v.length === 1 ? '1 promoción' : v.length + ' promociones';
  document.body.classList.toggle('catmode', cat !== 'all');
  catHead(v.length);
  renderFilters();
  const hot = new Set(deals.filter(live).filter(d => score(d) >= 10).sort((a, b) => score(b) - score(a)).slice(0, 3).map(d => d.id));
  const PG = window.CZ.pg; PG.resize('shop', shopSize()); PG.of('shop', v.length, [cat, q, s, fStore, fOff, fCode, fExp, fShip].join('|'));
  $('grid').removeAttribute('aria-busy');
  $('grid').innerHTML = v.length ? PG.slice('shop', v).map(d => card(d, hot.has(d.id))).join('') + PG.html('shop', v.length) : cat !== 'all' && !deals.some(d => live(d) && inCat(d))
    ? '<div class="empty catempty"><span class="ce-ico">' + icoOf(cat) + '</span><b>Todavía no hay promociones de ' + esc(label(cat)) + '</b><span>Estamos buscando las mejores. Mientras tanto, mira las demás ofertas.</span><button type="button" class="btn" data-allcats>Ver todas las ofertas</button></div>'
    : '<div class="empty">' + (deals.length ? 'No hay promociones con ese filtro.' : 'Pronto habrá promociones aquí.') + '</div>';
  fitChips();
  renderRecent();
}

function priceHTML(d, p) {
  if (d._tax) {
    const t = d._tax, s = d._ship || 0, r = v => RATE ? Math.round(v * RATE / 100) * 100 : v, f = v => RATE ? '$' + v.toLocaleString('es-CO') : money(v);
    const a = r(t.p), b = r(t.s), c = r(t.duty), tot = r(d.price_now + s), row = (l, v, cls) => '<div' + (cls ? ' class="' + cls + '"' : '') + '><span>' + l + '</span><b>' + f(v) + '</b></div>';
    return priceHTML(Object.assign({}, d, { price_now: d.price_now + s, price_was: d.price_was ? d.price_was + s : d.price_was, _ship: 0, _tax: null }), p) +
      '<div class="taxbox">' + row('Producto', a) + (t.s ? row('Envío', b) : d.shipping === 'gratis' ? '<div><span>Envío</span><b>Elegible gratis</b></div>' : '') + (t.duty ? row('Arancel 10%', c) : '') + row('IVA ' + String(t.rate).replace('.', ',') + '%', tot - a - b - c) + row('Total aproximado', tot, 'tot') +
      '<small>' + (d.casillero ? 'Es aproximado: este impuesto se paga al traerlo por el casillero, y el envío del casillero va aparte.' : 'Es aproximado: ' + esc(storeOf(d)) + (t.s || t.est ? ' calcula el IVA sobre el producto más el envío' + (d.shipping === 'gratis' ? ', aunque el envío te salga gratis' : '') : ' puede calcularlo distinto') + '. El valor final lo ves al pagar, como «cargos de importación».') + '</small></div>';
  }
  if (d._ship) { const s = d._ship; d = Object.assign({}, d, { price_now: d.price_now + s, price_was: d.price_was !== null && d.price_was !== undefined ? d.price_was + s : d.price_was, _ship: 0 }); return priceHTML(d, p).replace('</div>', '<span class="incl">📦 Incluye ' + (RATE ? cop(s, RATE) : money(s)) + ' de envío</span></div>'); }
  const cc = window.CZ.withTxt(d) ? '<span class="withcode">' + window.CZ.withTxt(d) + '</span>' : '';
  if (!RATE) return '<div class="price"><span class="now">' + money(d.price_now) + '</span>' + cc + (p ? '<span class="was">' + money(d.price_was) + '</span>' : '') + '</div>';
  return '<div class="price"><span class="now">' + cop(d.price_now, RATE) + '</span><span class="cur">COP</span>' + cc + (p ? '<span class="was">' + cop(d.price_was, RATE) + '</span>' : '') +
    '<span class="usd" title="Convertido con 1 USD = ' + '$' + Math.round(RATE).toLocaleString('es-CO') + ' COP aprox.">≈ ' + money(d.price_now) + '</span></div>';
}

// "Nuevo" solo el mismo día de publicada, según la hora de Colombia.
const bogDay = t => { try { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); } catch (e) { return new Date(t).toDateString(); } };
// Si alguna etiqueta (envío, vencimiento) no cabe en una línea, todas las tarjetas pasan a dos líneas: así siguen parejas.
function fitChips() {
  const g = $('grid'); if (!g) return; g.classList.remove('m2s', 'm2xs');
  const over = m => { const r = m.getBoundingClientRect().right; return m.scrollWidth > m.clientWidth + 1 || [...m.children].some(c => c.scrollWidth > c.clientWidth + 1 || c.getBoundingClientRect().right > r + 1); };
  // Paso 1: "Vence en 3 días" → "3 días". Paso 2: sin íconos y letra un poco menor. Siempre en una sola línea.
  const anyOver = () => [...g.querySelectorAll('.dc-m2')].some(over);
  const chk = () => { g.classList.remove('m2s', 'm2xs'); if (anyOver()) { g.classList.add('m2s'); if (anyOver()) g.classList.add('m2xs'); } };
  setTimeout(chk, 30); if (document.fonts && document.fonts.ready) document.fonts.ready.then(chk);
}
addEventListener('resize', () => { clearTimeout(fitChips.t); fitChips.t = setTimeout(fitChips, 150); });
// Promociones por página: unas 25, pero siempre en filas completas según las columnas que quepan
// (5 columnas → 25; 4, 3 o 2 → 24), para que no quede un espacio vacío al final de la cuadrícula.
function shopSize() { const cols = getComputedStyle($('grid')).gridTemplateColumns.split(' ').filter(Boolean).length || 1; return Math.max(1, Math.floor(25 / cols)) * cols; }
addEventListener('resize', () => { clearTimeout(shopSize.t); shopSize.t = setTimeout(() => { if (deals.length && shopSize() !== window.CZ.pg.sizeOf('shop')) render(); }, 200); });
// Textos del cupón de Amazon: con monto («Cupón −20%») o sin monto («puede tener cupón»).
function cupTag(c) { return c.off ? 'Cupón −' + cupTxt(c) : '+ Cupón'; }
function cupChip(c, st) { return c.off ? '✂ Cupón −' + cupTxt(c) + ' en ' + st : '✂ Revisa el cupón en ' + st; }
function card(d, isHot) {
  const p = pct(d), x = st(d.id), n = window.CZ.daysLeft(d.expires_on);
  const isNew = d.published_at && /^\d{4}-/.test(d.published_at) && bogDay(d.published_at) === bogDay(Date.now());
  const ship = d.casillero ? '📮 Envío por casillero' : d.shipping === 'prime' ? '🚚 Gratis si tienes Prime' : d.shipping === 'gratis' ? '🚚 Elegible para envío gratis' : d._ship ? '📦 Envío ' + shipFmt(d._tax ? d._tax.s : d._ship) + ' incluido' : '';
  const m1 = [d._hmeta ? '' : esc(subName(d)), d._hmeta ? '' : esc(storeOf(d))].filter(Boolean).join(' · ');
  // «Elegible para envío gratis» es largo: si no cabe en la tarjeta se acorta a «Elegible envío gratis» (como «Vence en 3 días» → «3 días»).
  const shipIn = d.casillero ? '<span class="xl">Envío por casillero</span><span class="xs">Envío por casillero</span>' : d.shipping === 'gratis' && !d._ship ? '<span class="xl">Elegible para envío gratis</span><span class="xs">Elegible envío gratis</span>' : ship.slice(ship.indexOf(' ') + 1);
  const chips = [ship ? '<span class="mc mc-ship' + (d._ship ? ' mc-shipc' : '') + (d.casillero ? ' mc-cas' : '') + '"><i class="ce">' + ship.slice(0, ship.indexOf(' ') + 1) + '</i>' + shipIn + '</span>' : '', !d._hexp && n !== null ? '<span class="mc ' + (n <= 1 ? 'mc-hot' : 'mc-exp') + '"><i class="ce">⏰ </i><span class="xl">' + (n <= 0 ? 'Vence hoy' : n === 1 ? 'Vence mañana' : 'Vence en ' + n + ' días') + '</span><span class="xs">' + (n <= 0 ? 'Hoy' : n === 1 ? 'Mañana' : n + ' días') + '</span></span>' : '', isHot ? '<span class="mc mc-hot">🔥 Popular</span>' : ''].join('');
  const meta = '<span class="dc-m1">' + (m1 || '&nbsp;') + '</span><span class="dc-m2">' + chips + '</span>';
  const hasP = d.price_now !== null && d.price_now !== undefined;
  const fmt = v => RATE ? cop(v, RATE) : money(v), sh = d._ship || 0, shRaw = d._tax ? d._tax.s : sh;
  return '<article class="deal dc" id="p-' + esc(d.id) + '" data-id="' + esc(d.id) + '">' +
    '<div class="dc-pic">' + pic(d) + '<span class="dc-tags">' + (d.flash ? '<span class="dc-fl"><svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4 13.6h6.6L9.6 22 20 9.8h-6.9z"/></svg>Flash</span>' : '') + (d.prime_only ? '<span class="dc-pr"><svg class="pchk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 21.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8 12.3l2.7 2.7L16.2 9.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="pchk-m"/></svg>Solo Prime</span>' : '') + (d.casillero ? '<span class="dc-cas" title="Amazon no lo envía directo a Colombia: llega por casillero">📮 Casillero</span>' : '') + (d.pinned_at ? '<span class="dc-pin">📌 Destacada</span>' : '') + (p ? '<span class="dc-off">' + (p > 50 ? '🔥' : '') + '-' + p + '%</span>' : '') + (isNew ? '<span class="dc-nw">Nuevo</span>' : '') + (bankOn(d) ? '<span class="dc-bk" title="Código adicional pagando con ' + esc(bankOn(d).name || 'tu banco') + '">' + BK_IC + '+ ' + esc(bankOn(d).promo || bankOn(d).name || 'Banco') + '</span>' : '') + (d.code && cupOf(d) ? '<span class="dc-cup">✂ ' + cupTag(cupOf(d)) + '</span>' : '') + '</span></div>' +
    '<div class="dc-b"><h3><button type="button" class="ttl" data-act="det">' + esc(d.title) + '</button></h3>' +
    '<span class="dc-meta">' + meta + '</span>' +
    '<div class="dc-price">' + '<div class="dp-row">' + (hasP && p ? '<s>' + fmt(d.price_was + sh) + '</s>' : '<s class="dp-x"></s>') + (hasP ? '<b' + (sh ? ' title="Incluye ' + fmt(shRaw) + ' de envío"' : '') + '>' + fmt(d.price_now + sh) + (sh ? '<sup class="dp-sh">+envío</sup>' : '') + '</b>' : '') + '</div>' +
      (hasP && p ? '<div class="dp-save">💰 Ahorras ' + fmt(d.price_was - d.price_now) + (window.CZ.withTxt(d) ? ' <small>' + window.CZ.withTxt(d) + '</small>' : '') + '</div>' : '<div class="dp-save dp-none" aria-hidden="true"></div>') + (settings.tax_on === false ? '' : '<div class="dp-tax">' + (d._tax ? '🧾 Con impuesto (' + fmt(d._tax.tax) + ')' : '&nbsp;') + '</div>') + '</div>' +
    '<div class="dc-cl">' + (d.code && bankOn(d) ? codePair(d) : d.code ? '<button type="button" class="cupon" data-copy="' + esc(d.code) + '" aria-label="Copiar código ' + esc(d.code) + '" title="Toca para copiar"><i class="cs" aria-hidden="true">✂</i><span>' + esc(d.code) + '</span></button><button type="button" class="howq" data-act="howto" aria-label="Cómo aplicar el código" title="Cómo aplicar"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg></button>' : cupOf(d) ? '<button type="button" class="cupchip" data-act="cuphow" title="Cómo activar el cupón">' + cupChip(cupOf(d), esc(storeOf(d))) + '<i aria-hidden="true">›</i></button>' : bankOn(d) ? bankChip(d) : d._sinc ? '<span class="cupon none" aria-hidden="true"><i class="cs">✓</i><span>Sin código</span></span>' : '<span class="cupon ghost" aria-hidden="true"><i class="cs">✂</i><span>SIN CODIGO</span></span>') + (d._hsoc ? '' : d.code ? '<button type="button" class="dc-ko" data-act="com" aria-label="¿No sirvió el código? Escribe un comentario">💬 ¿No sirvió? <u>Coméntanos</u></button>' : '<span class="dc-ko dc-ko-x" aria-hidden="true">&nbsp;</span>') + '</div>' +
    '<div class="dc-act"><a class="dc-go" data-go href="' + esc(safeUrl(withTag(d.link, settings.affiliate_tag))) + '" target="_blank" rel="noopener sponsored nofollow">Ir a la oferta →</a>' +
    '</div><div class="dc-bar">' +
      (d._hsoc ? '' : '<button type="button" class="like" data-act="like" aria-pressed="' + has(d.id, 'like') + '" aria-label="Me gusta">' + IC.heart + '<span>' + (x.likes || 0) + '</span></button>' +
      '<button type="button" data-act="com" aria-label="Comentar">' + IC.chat + '<span>' + (x.comments || 0) + '</span></button>') +
      '<button type="button" data-act="share" aria-label="Compartir">' + IC.share + '<span>Compartir</span></button></div>' +
    '</div></article>';
}

function renderRecent() {
  const r = recent.filter(c => deals.some(d => d.id === c.deal_id && live(d))).slice(0, 6);
  $('recent').hidden = !r.length || location.hash === '#enviar';
  $('recent-list').innerHTML = r.map(c => {
    const d = deals.find(x => x.id === c.deal_id);
    return '<button type="button" class="rc" data-open="' + esc(c.deal_id) + '"><span class="av">' + esc((c.name || 'A').trim().charAt(0).toUpperCase()) + '</span><span><b>' + esc(c.name || 'Anónimo') + '</b> <span class="meta" style="display:inline">· ' + ago(c.created_at) + '</span><span class="rc-body">“' + esc(c.body) + '”</span><span class="meta">en ' + esc(d.title) + '</span></span></button>';
  }).join('');
}

// Botones de cada tarjeta: copiar, me gusta, funcionó, comentar, compartir e ir a la promoción.
async function dealClick(e) {
  const art = e.target.closest('.deal,.mdeal,.pd'); if (!art) return;
  const id = art.dataset.id, d = deals.find(x => x.id === id);
  const gg = e.target.closest('[data-go]'); if (gg && gg.dataset.cc) { const c = gg.dataset.cc; try { navigator.clipboard.writeText(c); toast('Código ' + c + ' copiado. Pégalo al pagar.'); } catch (x) {} }
  if (gg) { st(id).clicks++; if (db) db.rpc('add_click', { did: id }).then(() => livePing('click')); return; }
  const b = e.target.closest('[data-copy],[data-act]');
  // Tocar la tarjeta (fuera de los botones) abre el detalle.
  if (!b) { if (!art.classList.contains('pd') && !e.target.closest('a,button,code')) openDetail(id); return; }
  if (b.dataset.copy) return copyCode(b);
  const act = b.dataset.act;
  if (act === 'det') return openDetail(id);
  if (act === 'cuphow') return howTo(d, b, true);
  if (act === 'howto') { if (HOWV() === 'b' && !art.classList.contains('pd')) { openDetail(id); return setTimeout(() => { const h = document.querySelector('#pd-body .howto'); if (h) howTo(d, h); }, 350); } return howTo(d, b); }
  if (act === 'com') { if ($('pdlg').open) closeDetail(true); return openComments(id); }
  if (act === 'share') return share(d);
  react(id, act, b);
}
$('grid').addEventListener('click', dealClick);

/* ---------- Guía "Cómo aplicar" el código ---------- */
// Estilo de la guía: se elige en Apariencia (a, b o c).
const HOWV = () => { const sp = window.CZ.theme.split(window._thRaw || window.CZ.theme.cached()); const v = (sp.panel && sp.panel.howto) || (sp.store && sp.store.howto) || 'a'; return ['a', 'b', 'c'].includes(v) ? v : 'a'; };
const hEsc = s => esc(String(s == null ? '' : s));
function howIll(n, d) {
  const code = hEsc(d.code), store = hEsc(storeOf(d));
  const ptr = '<svg class="hw-ptr" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5v10.2l-2.2-2.1a1.6 1.6 0 0 0-2.3 2.2l4.6 5a4 4 0 0 0 2.9 1.2h3.6a4 4 0 0 0 4-4v-4.5a1.5 1.5 0 0 0-3 0V11a1.5 1.5 0 0 0-3 0v-.6a1.5 1.5 0 0 0-3 0V3.5a1.5 1.5 0 0 0-3 0z"/></svg>';
  if (n === 1) return '<div class="hw-ill hw-1"><div class="hw-card"><span class="hw-ph"></span><div class="hw-lines"><i></i><i class="s"></i><b>US$' + hEsc(d.price_now != null ? (d._tax ? d._tax.p : d.price_now) : '19,99') + '</b></div></div><span class="hw-chip">✂ ' + code + ptr + '</span><span class="hw-btn">Abrir en ' + store + ' ↗</span></div>';
  if (n === 2) return '<div class="hw-ill hw-2"><div class="hw-page"><span class="hw-ph big"></span><div class="hw-lines"><i></i><i></i><i class="s"></i><label class="hw-chk"><span>✓</span>Cupón extra: márcalo si aparece</label></div></div><div class="hw-buy"><span class="hw-b1">Agregar al carrito' + ptr + '</span><span class="hw-b2">Proceder al pago</span></div></div>';
  return '<div class="hw-ill hw-3"><div class="hw-pay"><small>Código de regalo o promocional</small><div class="hw-field"><span class="hw-in">' + code + '<i class="hw-caret"></i></span><span class="hw-ap">Aplicar' + ptr + '</span></div><div class="hw-ok"><span>✓</span>Descuento aplicado a tu pedido</div></div></div>';
}
function howSteps(d, compact) {
  const store = hEsc(storeOf(d));
  const S = [
    ['Copia el código y abre ' + store, 'Toca el <b>código</b> para copiarlo y luego el botón <b>«Abrir en ' + store + '»</b> para ir al producto.'],
    ['Agrega el producto al carrito', 'En ' + store + ' elige talla o color si hace falta, toca <b>Agregar al carrito</b> y luego <b>Proceder al pago</b>. Si ves un cupón con casilla, márcalo: se suma al código.'],
    ['Pega el código al pagar', 'Busca el campo <b>«Código de regalo o promocional»</b>, mantén presionado para pegar y toca <b>Aplicar</b>. Revisa que el descuento salga en el total.']
  ];
  return '<ol class="hw-steps' + (compact ? ' cmp' : '') + '">' + S.map((x, i) => '<li class="hw-st" data-st="' + (i + 1) + '"><div class="hw-h"><span class="hw-n">' + (i + 1) + '</span><div><b>' + x[0] + '</b><p>' + x[1] + '</p></div></div>' + (compact ? '' : howIll(i + 1, d)) + '</li>').join('') + '</ol>' +
    '<p class="hw-tip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>Normalmente se puede usar una vez por cuenta y puede agotarse antes de la fecha.</p>';
}
// Cupón de Amazon: 3 pasos con ilustraciones propias (abrir, marcar la casilla, ver el descuento al pagar).
function cupSteps(d) {
  const c = cupOf(d), store = hEsc(storeOf(d)), base = d._pre != null ? d._pre : d._tax ? d._tax.p : d.price_now, has = base != null;
  const f = v => RATE ? cop(v, RATE) : money(v), amt = has && c.off ? (c.type === 'usd' ? c.off : base * c.off / 100) : 0;
  const ptr = '<svg class="hw-ptr" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5v10.2l-2.2-2.1a1.6 1.6 0 0 0-2.3 2.2l4.6 5a4 4 0 0 0 2.9 1.2h3.6a4 4 0 0 0 4-4v-4.5a1.5 1.5 0 0 0-3 0V11a1.5 1.5 0 0 0-3 0v-.6a1.5 1.5 0 0 0-3 0V3.5a1.5 1.5 0 0 0-3 0z"/></svg>';
  const pr = has ? f(base) : '$19,99', ct = c.off ? ' de ' + hEsc(cupTxt(c)) : '';
  const S = [
    ['Abre la oferta en ' + store, 'Toca el botón <b>«Abrir en ' + store + '»</b>. Se abre el producto con el precio de la promoción.',
      '<div class="hw-ill hw-1"><div class="hw-card"><span class="hw-ph"></span><div class="hw-lines"><i></i><i class="s"></i><b>' + pr + '</b></div></div><span class="hw-btn">Abrir en ' + store + ' ↗' + ptr + '</span></div>'],
    [c.off ? 'Marca la casilla del cupón' : 'Si hay cupón, marca la casilla', c.off ? 'Debajo del precio verás <b>«Aplicar cupón' + ct + '»</b>. Márcala antes de agregar al carrito.' : 'Mira debajo del precio. Si aparece <b>«Aplicar cupón»</b> con una casilla, márcala antes de agregar al carrito. Si no aparece, hoy no hay cupón.',
      '<div class="hw-ill hw-cp"><div class="hw-page"><span class="hw-ph big"></span><div class="hw-lines"><i></i><i class="s"></i><b>' + pr + '</b><span class="hw-cpb"><span class="t">Cupón</span><span class="k">✓' + ptr + '</span>Aplicar cupón' + ct + '</span></div></div></div>'],
    ['Paga y revisa el descuento', 'En el resumen del pedido aparece el <b>cupón</b> restando. Ahí ves el precio final.',
      '<div class="hw-ill hw-3"><div class="hw-pay hw-sum"><small>Resumen del pedido</small><div><span>Productos</span><span>' + pr + '</span></div><div class="g"><span>Cupón aplicado</span><span>' + (amt ? '−' + f(amt) : '✓') + '</span></div>' + (amt ? '<div class="t"><span>Total</span><span>' + f(Math.max(0, base - amt)) + '</span></div>' : '') + '<div class="hw-ok"><span>✓</span>Descuento del cupón aplicado</div></div></div>']
  ];
  return '<ol class="hw-steps">' + S.map((x, i) => '<li class="hw-st" data-st="' + (i + 1) + '"><div class="hw-h"><span class="hw-n">' + (i + 1) + '</span><div><b>' + x[0] + '</b><p>' + x[1] + '</p></div></div>' + x[2] + '</li>').join('') + '</ol>' +
    '<p class="hw-tip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>Consejo: el precio en la página de ' + store + ' no cambia al marcar la casilla. El cupón se descuenta al pagar' + (d.code ? ', junto con el código' : '') + '.</p>';
}
function howTo(d, btn, cup) {
  const v = cup ? (HOWV() === 'c' ? 'c' : 'a') : HOWV();
  if (v === 'b') { const w = $('howin'); if (!w) return; w.hidden = !w.hidden; btn.setAttribute('aria-expanded', String(!w.hidden)); if (!w.hidden) w.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  let dl = $('howdlg');
  if (!dl) { dl = document.createElement('dialog'); dl.id = 'howdlg'; dl.className = 'howdlg'; document.body.appendChild(dl); dl.addEventListener('click', e => { if (e.target === dl || e.target.closest('[data-hclose]')) dl.close(); }); }
  const go = '<a class="go hw-go" data-hclose href="' + esc(safeUrl(withTag(d.link, settings.affiliate_tag))) + '" target="_blank" rel="noopener sponsored nofollow">Abrir en ' + hEsc(storeOf(d)) + ' ↗</a>';
  dl.className = 'howdlg hv-' + v;
  dl.innerHTML = '<div class="hw-top"><div><h2>' + (cup ? 'Cómo activar el cupón' : 'Cómo usar el código') + '</h2><p>3 pasos para que ' + (cup ? 'el cupón' : 'el descuento') + ' te salga en ' + hEsc(storeOf(d)) + '.</p></div><button type="button" class="x" data-hclose aria-label="Cerrar">✕</button></div>' +
    '<div class="hw-body">' + (cup ? cupSteps(d) : howSteps(d, false)) + '</div>' +
    '<div class="hw-foot">' + (v === 'c' ? '<div class="hw-dots"><i class="on"></i><i></i><i></i></div><button type="button" class="btn alt hw-prev" disabled>Atrás</button><button type="button" class="btn hw-next">Siguiente</button>' + go.replace('class="go hw-go"', 'class="go hw-go" hidden') : '<button type="button" class="btn alt" data-hclose>Entendido</button>' + go) + '</div>';
  const cc = dl.querySelector('.hw-go'); cc.addEventListener('click', () => { st(d.id).clicks++; if (db) db.rpc('add_click', { did: d.id }).then(() => livePing('click'), () => {}); });
  if (v === 'c') {
    let i = 0; const L = dl.querySelectorAll('.hw-st'), D = dl.querySelectorAll('.hw-dots i'), P = dl.querySelector('.hw-prev'), N = dl.querySelector('.hw-next');
    const show = () => { L.forEach((x, k) => x.classList.toggle('on', k === i)); D.forEach((x, k) => x.classList.toggle('on', k === i)); P.disabled = i === 0; N.hidden = i === L.length - 1; cc.hidden = i !== L.length - 1; };
    P.onclick = () => { if (i > 0) { i--; show(); } }; N.onclick = () => { if (i < L.length - 1) { i++; show(); } };
    D.forEach((x, k) => x.onclick = () => { i = k; show(); }); show();
  }
  dl.showModal();
}

async function copyCode(b) {
  if (b.classList.contains('cp-seg')) {
    const t = b.dataset.copy; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (x) {}
    if (!ok) return toast('Código: ' + t + '. Escríbelo al pagar.');
    clearTimeout(b._t); b.classList.add('ok'); toast('Código ' + t + ' copiado. Pégalo al pagar.'); b._t = setTimeout(() => b.classList.remove('ok'), 1800);
    return;
  }
  if (b.classList.contains('cupon')) {
    const t = b.dataset.copy, sp = b.querySelector('span:not(.bk-bank)'); let ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch (err) {
      const r = document.createRange(); r.selectNodeContents(sp); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { ok = document.execCommand('copy'); } catch (x) {}
    }
    if (!ok) return toast('Mantén presionado el código para copiarlo');
    clearTimeout(b._t); b.classList.add('ok'); sp.textContent = '✓ Copiado'; toast('Código ' + t + ' copiado. Pégalo al pagar.');
    b._t = setTimeout(() => { b.classList.remove('ok'); sp.textContent = t; }, 2000);
    return;
  }
  const t = b.dataset.copy, label = b.textContent; let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (err) {
    const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    try { ok = document.execCommand('copy'); } catch (x) {}
  }
  if (ok) { b.textContent = '¡Copiado!'; toast('Código ' + t + ' copiado. Pégalo al pagar.'); setTimeout(() => b.textContent = label, 1800); }
  else toast('Mantén presionado el código para copiarlo');
}

let busy = false;
async function react(id, k, btn) {
  if (busy) return; busy = true;
  const x = st(id), on = !has(id, k);
  const apply = turnOn => {
    if (turnOn) {
      if (k !== 'like') { const o = k === 'ok' ? 'ko' : 'ok'; if (has(id, o)) { mine.delete(id + ':' + o); x[o]--; } }
      mine.add(id + ':' + k); x[k === 'like' ? 'likes' : k]++;
    } else { mine.delete(id + ':' + k); x[k === 'like' ? 'likes' : k]--; }
  };
  const snap = { ...x }, snapMine = new Set(mine);
  apply(on); redraw(id, k === 'like' && on);
  if (on && k === 'ok') toast('¡Gracias! Así otros saben que el código sirve.');
  if (on && k === 'ko') toast('Gracias por avisar. El equipo lo revisará.');
  if (db) {
    const { error } = await db.rpc('toggle_reaction', { did: id, cid: CID, k });
    if (error) { stats[id] = snap; mine = snapMine; redraw(id); toast(humanError(error)); }
    else livePing(k === 'like' ? 'like' : 'vote');
  }
  busy = false;
}

function redraw(id, pop) {
  const d = deals.find(x => x.id === id); if (!d) return;
  const el = document.getElementById('p-' + id);
  if (el) el.outerHTML = card(d, !!el.querySelector('.flag.hot,.dc-hot'));
  for (const m of document.querySelectorAll('.mdeal[data-id="' + CSS.escape(id) + '"]')) m.outerHTML = mini(d);
  if (detId === id && $('pdlg').open) { const wasOpen = $('pd-desc') && !$('pd-desc').classList.contains('clamp'), tOpen = $('pd-title') && !$('pd-title').classList.contains('tclamp'); $('pd-body').innerHTML = detail(d); descClamp(); if (wasOpen) $('pd-more').click(); if (tOpen) $('pd-tmore').click(); }
  if (pop) for (const l of document.querySelectorAll('#p-' + CSS.escape(id) + ' .like, .mdeal[data-id="' + CSS.escape(id) + '"] .like, #pd-body .like')) { l.classList.add('pop'); burst(l); }
}
function burst(el) {
  for (let i = 0; i < 6; i++) {
    const h = document.createElement('i'); h.className = 'heart-fly'; h.textContent = '♥';
    h.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); h.style.animationDelay = (i * 40) + 'ms';
    el.appendChild(h); setTimeout(() => h.remove(), 900);
  }
}

const dealUrl = id => location.origin + location.pathname + '#p-' + id;
async function share(d) {
  if (db) db.rpc('add_share', { did: d.id }).then(() => livePing('share'), () => {});
  const url = dealUrl(d.id), text = d.title + (d.code ? ' · Código: ' + d.code : '');
  if (navigator.share) { try { await navigator.share({ title: d.title, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  $('sh-title').textContent = d.title;
  $('sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url);
  $('sh-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  $('sh-x').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url);
  $('sh-copy').dataset.url = url;
  $('shdlg').showModal();
}
$('sh-copy').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(e.currentTarget.dataset.url); toast('Link copiado'); } catch (x) { toast(e.currentTarget.dataset.url); }
  $('shdlg').close();
});

// Detalle de la promoción: una capa que sube sobre el fondo difuminado.
let detId = null;
const bgUrl = d => d.image_url && /^https:\/\/[^\s'"()\\]+$/.test(d.image_url) ? d.image_url : '';
// Galería en la ficha: se desliza con el dedo; en PC con flechas. Puntitos y contador abajo.
function galOf(d) { const a = Array.isArray(d.images) ? d.images.filter(u => /^https:\/\/[^\s'"()\\]+$/.test(u)) : []; const m = bgUrl(d); return [...new Set([m, ...a].filter(Boolean))].slice(0, 12); }
function galHTML(d) {
  const g = galOf(d);
  return '<div class="pd-card pd-gal" data-n="' + g.length + '"><div class="pg-track" tabindex="0" aria-label="Fotos del producto">' + g.map((u, i) => '<div class="pg-sl"><img src="' + esc(u) + '" alt="Foto ' + (i + 1) + ' de ' + g.length + '"' + (i ? ' loading="lazy"' : '') + '></div>').join('') + '</div>' +
    '<button type="button" class="pg-nav pg-prev" data-pg="-1" aria-label="Foto anterior" hidden>‹</button><button type="button" class="pg-nav pg-next" data-pg="1" aria-label="Foto siguiente">›</button>' +
    '<div class="pg-dots" aria-hidden="true">' + g.map((u, i) => '<i' + (i ? '' : ' class="on"') + '></i>').join('') + '</div><span class="pg-n">1/' + g.length + '</span></div>';
}
function galSync(t) {
  const w = t.clientWidth || 1, i = Math.round(t.scrollLeft / w), box = t.closest('.pd-gal'), n = +box.dataset.n;
  box.querySelectorAll('.pg-dots i').forEach((x, k) => x.classList.toggle('on', k === i));
  box.querySelector('.pg-n').textContent = (i + 1) + '/' + n;
  box.querySelector('.pg-prev').hidden = i <= 0; box.querySelector('.pg-next').hidden = i >= n - 1;
  const bg = box.closest('.pd-pic') && box.closest('.pd-pic').querySelector('.pd-bg'), im = t.children[i] && t.children[i].querySelector('img');
  if (bg && im) bg.style.backgroundImage = 'url("' + im.src + '")';
}
document.addEventListener('scroll', e => { const t = e.target; if (t.classList && t.classList.contains('pg-track')) { clearTimeout(t._gs); t._gs = setTimeout(() => galSync(t), 60); } }, true);
document.addEventListener('click', e => { const b = e.target.closest('.pd-gal .pg-nav'); if (!b) return; e.preventDefault(); e.stopPropagation(); const t = b.closest('.pd-gal').querySelector('.pg-track'); t.scrollBy({ left: +b.dataset.pg * t.clientWidth, behavior: 'smooth' }); }, true);
document.addEventListener('keydown', e => { const t = e.target; if (!t.classList || !t.classList.contains('pg-track') || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); t.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * t.clientWidth, behavior: 'smooth' }); });
function detail(d) {
  const p = pct(d), [et, ec] = expTxt(d.expires_on), x = st(d.id), votes = x.ok + x.ko, okPct = votes ? Math.round(x.ok / votes * 100) : 0;
  const price = d.price_now !== null && d.price_now !== undefined ? priceHTML(d, p) : '';
  return '<div class="pd" data-id="' + esc(d.id) + '">' +
    '<div class="pd-pic' + (bgUrl(d) ? '' : ' noimg') + '">' + (bgUrl(d) ? '<div class="pd-bg" aria-hidden="true" style="background-image:url(\'' + esc(bgUrl(d)) + '\')"></div>' : '') +
      (galOf(d).length > 1 ? galHTML(d) : '<div class="pd-card">' + pic(d) + '</div>') +
      (p ? '<span class="off' + (p > 50 ? ' fire' : '') + '">' + (p > 50 ? '<i class="flame" aria-hidden="true">🔥</i>' : '') + '-' + p + '%</span>' : '') +
      (d._hmeta ? '' : '<span class="pd-store">🛒 ' + esc(storeOf(d)) + '</span>') + '</div>' +
    '<div class="pd-info"><span class="cat">' + (d._hmeta ? '' : esc(subName(d))) + (x.clicks ? (d._hmeta ? '' : ' · ') + x.clicks + (x.clicks === 1 ? ' persona la abrió' : ' personas la abrieron') : '') + '</span>' +
    (d.flash ? '<span class="pd-fl"><svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4 13.6h6.6L9.6 22 20 9.8h-6.9z"/></svg><b>Oferta flash</b> dura poco, aprovéchala ya</span>' : '') + (d.prime_only ? '<span class="pd-pr"><svg class="pchk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 21.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8 12.3l2.7 2.7L16.2 9.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="pchk-m"/></svg><span><b>Solo Prime</b> · precio exclusivo para miembros Prime</span></span>' : '') + '<div class="pd-tw" id="pd-tw"><h2 id="pd-title" class="tclamp">' + esc(d.title) + '</h2><button type="button" class="pd-tmore" id="pd-tmore" aria-expanded="false" aria-controls="pd-title" hidden>… Ver más</button></div>' + price +
    (d._hexp ? '' : '<span class="exp ' + ec + '">' + et + '</span>') + shipBadge(d) + casBox(d) +
    (d.code ? '<div class="pd-cuph"><span>Código de descuento</span><button type="button" class="howto" data-act="howto" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>Cómo aplicar</button></div>' + '<div class="pd-cup">' + '<button type="button" class="cupon" data-copy="' + esc(d.code) + '" aria-label="Copiar código ' + esc(d.code) + '" title="Toca para copiar"><i class="cs" aria-hidden="true">✂</i><span>' + esc(d.code) + '</span></button>' + '</div>' +
      (HOWV() === 'b' ? '<div class="howin" id="howin" hidden>' + howSteps(d, true) + '</div>' : '') + '<div class="works"><span>' + (votes ? '<b class="' + (okPct >= 50 ? 'good' : 'bad') + '">' + okPct + '%</b> dice que funciona' : '¿Te funcionó el código?') + '</span>' +
      '<button type="button" class="vote" data-act="ok" aria-pressed="' + has(d.id, 'ok') + '">👍 ' + x.ok + '</button><button type="button" class="vote" data-act="ko" aria-pressed="' + has(d.id, 'ko') + '">👎 ' + x.ko + '</button></div>' +
      (has(d.id, 'ko') ? '<div class="wk-c" role="status"><b>¿Qué pasó con el código?</b><span>Cuéntanos en un comentario para revisarlo.</span><button type="button" class="wk-bb" data-act="com">💬 Escribir comentario</button></div>' : '')
      : '<div class="spacer"></div>') + bankHTML(d) +
    (cupOf(d) ? '<div class="cpa"><button type="button" class="cpa-row" data-act="cuphow"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg><span><b>Instrucciones:</b> ' + (cupOf(d).off ? 'activa el cupón <em>−' + cupTxt(cupOf(d)) + '</em> en ' + esc(storeOf(d)) : 'si ves la casilla <em>Aplicar cupón</em> en ' + esc(storeOf(d)) + ', márcala') + '</span><i class="cpa-chev" aria-hidden="true">›</i></button>' : '') +
    '<a class="go big" data-go href="' + esc(safeUrl(withTag(d.link, settings.affiliate_tag))) + '" target="_blank" rel="noopener sponsored nofollow">' + (d.code || bankOn(d) || cupOf(d) ? 'Abrir en ' + esc(storeOf(d)) + ' ↗' : 'Ir a la promoción ↗') + '</a>' + (cupOf(d) ? '</div>' : '') +
    '<div class="social pd-social">' +
      (d._hsoc ? '' : '<button type="button" class="soc like" data-act="like" aria-pressed="' + has(d.id, 'like') + '">' + IC.heart + '<span>' + (x.likes ? x.likes + ' me gusta' : 'Me gusta') + '</span></button>' +
      '<button type="button" class="soc" data-act="com">' + IC.chat + '<span>' + (x.comments ? x.comments + ' comentarios' : 'Comentar') + '</span></button>') +
      '<button type="button" class="soc" data-act="share">' + IC.share + '<span>Compartir</span></button>' +
    '</div>' +
    (d.description ? '<section class="pd-dsec"><h3>Descripción</h3><p class="pd-desc clamp" id="pd-desc">' + esc(d.description) + '</p><button type="button" class="pd-more" id="pd-more" aria-expanded="false" aria-controls="pd-desc" hidden>Ver más ▾</button></section>' : '') +
    '</div></div>';
}
// Descripción: 5 líneas y "Ver más".
// La tarjeta toma la forma de la foto y la foto la llena (sin bordes, sin deformarse).
function fitPic() {
  const im = document.querySelector('.pd-card:not(.pd-gal) img'); if (!im) return;
  const set = () => { if (im.naturalWidth && im.naturalHeight) { const c = im.closest('.pd-card'); c.style.setProperty('--ar', (im.naturalWidth / im.naturalHeight).toFixed(4)); c.classList.add('fit'); } };
  if (im.complete) set(); else im.addEventListener('load', set, { once: true });
}
function descClamp() {
  fitPic();
  const t = $('pd-title'), tb = $('pd-tmore'); if (t && tb) tb.hidden = !(t.classList.contains('tclamp') ? t.scrollHeight > t.clientHeight + 2 : true);
  const p = $('pd-desc'), b = $('pd-more'); if (!p || !b) return;
  b.hidden = !(p.scrollHeight > p.clientHeight + 2);
}
// Título largo: 2 líneas y «… Ver más».
document.addEventListener('click', e => {
  const b = e.target.closest('#pd-tmore'); if (!b) return;
  const t = $('pd-title'), open = t.classList.toggle('tclamp') === false;
  $('pd-tw').classList.toggle('open', open); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Ver menos ▴' : '… Ver más';
});
document.addEventListener('click', e => {
  const b = e.target.closest('#pd-more'); if (!b) return;
  const p = $('pd-desc'), open = p.classList.toggle('clamp') === false;
  b.setAttribute('aria-expanded', open); b.textContent = open ? 'Ver menos ▴' : 'Ver más ▾';
  if (!open) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});
function openDetail(id) {
  const d = deals.find(x => x.id === id); if (!d) return;
  detId = id; $('pd-body').innerHTML = detail(d);
  // Cuenta una vista por promoción y por visita (para las gráficas del panel).
  try { const k = 'ofx-v-' + id; if (db && !sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); db.rpc('add_view', { did: id }).then(() => {}, () => {}); } } catch (e) {}
  requestAnimationFrame(descClamp);
  if (!baseTitle) baseTitle = document.title; document.title = d.title + ' · ' + (settings.site || 'GerviOfertas');
  const dl = $('pdlg'); dl.classList.remove('closing');
  if (!dl.open) dl.showModal();
  $('pd-body').scrollTop = 0;
}
let baseTitle = '';
function closeDetail(now) {
  const dl = $('pdlg'); if (!dl.open) return;
  if (baseTitle) document.title = baseTitle;
  if (now || still) { dl.close(); return; }
  dl.classList.add('closing'); setTimeout(() => { dl.classList.remove('closing'); dl.close(); }, 220);
}
$('pd-body').addEventListener('click', dealClick);
$('pdlg').addEventListener('click', e => { if (e.target === $('pdlg') || e.target.closest('[data-close]')) closeDetail(); });
$('pdlg').addEventListener('cancel', e => { e.preventDefault(); closeDetail(); });
$('pdlg').addEventListener('close', () => { detId = null; });

// Comentarios
async function openComments(id) {
  const d = deals.find(x => x.id === id); if (!d) return;
  openId = id;
  $('cm-title').textContent = d.title;
  $('cm-pic').innerHTML = pic(d);
  $('cm-err').textContent = '';
  try { $('cm-name').value = localStorage.getItem('ofx-name') || ''; } catch (e) {}
  $('cm-list').innerHTML = '<p class="meta">Cargando comentarios…</p>';
  if (!$('cmdlg').open) $('cmdlg').showModal();
  await loadComments();
}
async function loadComments() {
  const id = openId; if (!id) return;
  let list;
  if (db) {
    const { data, error } = await db.from('comments').select('id,name,body,created_at').eq('deal_id', id).eq('hidden', false).order('created_at', { ascending: true }).limit(200);
    if (error) { $('cm-list').innerHTML = '<p class="err">' + esc(humanError(error)) + '</p>'; return; }
    list = data || [];
    st(id).comments = list.length;
  } else list = recent.filter(c => c.deal_id === id).slice().reverse();
  if (id !== openId) return;
  $('cm-count').textContent = list.length === 1 ? '1 comentario' : list.length + ' comentarios';
  $('cm-list').innerHTML = list.length ? list.map(c => '<div class="cm"><span class="av">' + esc((c.name || 'A').trim().charAt(0).toUpperCase()) + '</span><div><b>' + esc(c.name || 'Anónimo') + '</b> <span class="meta" style="display:inline">· ' + ago(c.created_at) + '</span><p>' + esc(c.body) + '</p></div></div>').join('')
    : '<div class="cm-empty">Nadie ha comentado todavía. ¿La compraste? ¿Te funcionó el código? Cuéntale a los demás.</div>';
  const l = $('cm-list'); l.scrollTop = l.scrollHeight;
  redraw(id);
}
$('cm-form').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('cm-hp').value) return;
  const name = $('cm-name').value.trim(), body = $('cm-body').value.trim();
  if (body.length < 2) { $('cm-err').textContent = 'Escribe tu comentario.'; $('cm-body').focus(); return; }
  try { localStorage.setItem('ofx-name', name); } catch (x) {}
  $('cm-send').disabled = true;
  if (db) {
    const { error } = await db.rpc('add_comment', { did: openId, cid: CID, nm: name, txt: body });
    $('cm-send').disabled = false;
    if (error) { $('cm-err').textContent = humanError(error); return; }
    livePing('comment');
  } else {
    $('cm-send').disabled = false;
    recent.unshift({ id: 'c' + Date.now(), deal_id: openId, name, body, created_at: new Date().toISOString() });
    st(openId).comments++;
  }
  $('cm-body').value = ''; $('cm-err').textContent = '';
  toast('¡Comentario publicado!');
  await loadComments(); loadRecent();
});
$('cmdlg').addEventListener('close', () => { openId = null; });
for (const dl of [$('cmdlg'), $('shdlg')]) dl.addEventListener('click', e => { if (e.target === dl || e.target.closest('[data-close]')) dl.close(); });
$('recent-list').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openComments(b.dataset.open); });

async function loadStats() {
  if (!db) return;
  const [a, m] = await Promise.all([db.rpc('deal_stats'), db.rpc('my_reactions', { cid: CID })]);
  if (a.data) { stats = {}; for (const r of a.data) stats[r.deal_id] = { likes: +r.likes, ok: +r.ok, ko: +r.ko, clicks: +r.clicks, comments: +r.comments }; }
  if (m.data) mine = new Set(m.data.map(r => r.deal_id + ':' + r.kind));
}
async function loadRecent() {
  if (!db) return renderRecent();
  const { data } = await db.from('comments').select('id,deal_id,name,body,created_at').eq('hidden', false).order('created_at', { ascending: false }).limit(20);
  recent = data || [];
  renderRecent();
}

// Copia de lo último que se vio, guardada en este navegador. Al actualizar la página se muestra
// al instante y, en segundo plano, se trae lo nuevo de la base y se reemplaza sin parpadeo.
const SNAP_KEY = 'ofx-snap-1';
let snap = {};
try { snap = JSON.parse(localStorage.getItem(SNAP_KEY) || '{}') || {}; } catch (e) { snap = {}; }
function snapSave(part) {
  Object.assign(snap, part, { t: Date.now() });
  try { localStorage.setItem(SNAP_KEY, JSON.stringify(snap)); }
  catch (e) { try { localStorage.removeItem(SNAP_KEY); } catch (x) {} } // sin espacio: se deja de guardar
}
function fromSnap() {
  if (!db || !snap.t || !Array.isArray(snap.deals) || Date.now() - snap.t > 14 * 864e5) return;
  try {
    if (snap.settings) { settings = snap.settings; window.CZ.setTax(settings); applySettings(); }
    RATE = snap.rate || null; window.CZ.CALC.rate = RATE;
    deals = snap.deals.map(window.CZ.showDeal);
    stats = snap.stats || {}; mine = new Set(snap.mine || []);
    if (Array.isArray(snap.recent)) { recent = snap.recent; renderRecent(); }
    if (Array.isArray(snap.flyers)) showFlyers(snap.flyers);
    render(); renderFlyers();
    focusHash();
  } catch (e) { snap = {}; }
}

async function load() {
  if (!db) { RATE = await copRate(settings); render(); renderFlyers(); return focusHash(); }
  loadFlyers();
  const [s, d] = await Promise.all([
    getSettings(),
    (async () => {
      const q = cols => db.from('deals').select(cols).eq('status', 'pub').order('published_at', { ascending: false }).limit(500);
      const base = 'id,title,link,code,price_was,price_now,category,expires_on,description,image_url,published_at';
      for (const extra of [',store,shipping,code_off,code_type,hide,pinned_at,ship_cost,bank,coupon,images,subcat,flash,prime_only,casillero', ',store,shipping,code_off,code_type,hide,pinned_at,ship_cost,bank,coupon,images,subcat,flash,prime_only', ',store,shipping,code_off,code_type,hide,pinned_at,ship_cost,bank,coupon,images,subcat,flash', ',store,shipping,code_off,code_type,hide,pinned_at,ship_cost,bank,coupon,images,subcat', ',store,shipping,code_off,code_type,hide,pinned_at,ship_cost,bank,coupon,images', ',store,shipping,code_off,code_type,hide,pinned_at,ship_cost,bank,coupon', ',store,shipping,code_off,code_type,hide,pinned_at,ship_cost,bank', ',store,shipping,code_off,code_type,hide,pinned_at,ship_cost', ',store,shipping,code_off,code_type,hide,pinned_at', ',store,shipping,code_off,code_type,hide', ',store,shipping,code_off,code_type', ',store,shipping', ',store', '']) { const r = await q(base + extra); if (!(r.error && window.CZ.noStoreCol(r.error)) || !extra) return r; }
    })()
  ]);
  window.CZ.theme.get().then(r => { window._thRaw = r.theme; window.CZ.theme.apply(r.theme, 'store'); }, () => {});
  if (s.data) { settings = s.data; if (!settings.site || ['Codigazo', 'Ofertix'].includes(settings.site)) settings.site = 'GerviOfertas'; applySettings(); }
  RATE = await copRate(settings); window.CZ.CALC.rate = RATE;
  if (d.error) {
    if (deals.length) return; // sin conexión: se queda lo que ya se ve
    $('count').textContent = 'No se pudieron cargar las promociones'; $('grid').innerHTML = '<div class="empty">' + esc(humanError(d.error)) + '</div>'; return;
  }
  deals = (d.data || []).map(window.CZ.showDeal);
  // Se muestran las promociones apenas llegan; los me gusta y comentarios se suman después.
  render(); renderFlyers();
  focusHash();
  await Promise.all([loadStats(), loadRecent().catch(() => {})]);
  render(); renderFlyers();
  snapSave({ settings: s.data ? settings : snap.settings, rate: RATE, deals: d.data || [], stats, mine: [...mine], recent });
}

// Link compartido (#p-...): baja hasta la promoción y la resalta.
let focused = false;
function focusHash() {
  const m = location.hash.match(/^#p-(.+)$/); if (!m || focused) return;
  const el = document.getElementById('p-' + m[1]); if (!el) return;
  focused = true;
  el.scrollIntoView({ block: 'center' }); el.classList.add('glow'); setTimeout(() => el.classList.remove('glow'), 2600);
  openDetail(m[1]);
}

// Enviar promoción
const envForm = () => { $('envbox').innerHTML = '<form id="fe" novalidate></form>'; $('fe').innerHTML = formHTML('e', 'Enviar una promoción', 'Enviar a revisión', '<label>Tu nombre <small>opcional</small><input id="e-by" maxlength="60"></label>'); };
envForm();
$('envbox').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('e-hp').value) return; // trampa para robots
  const d = readForm('e'); if (!d) return;
  if (!db) { $('e-err').textContent = 'Modo demostración: el envío no se guarda hasta conectar Supabase.'; return; }
  d.submitted_by = $('e-by').value.trim();
  $('e-save').disabled = true;
  const { error } = await window.CZ.saveDeal(x => db.from('deals').insert(x), d);
  $('e-save').disabled = false;
  if (error) { $('e-err').textContent = humanError(error); return; }
  try { if (window.liveStore) window.liveStore.send({ type: 'broadcast', event: 'deals', payload: { t: Date.now() } }); } catch (er) {}
  const auto = !settings.require_review;
  $('envbox').innerHTML = '<div class="done"><svg width="56" height="56" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#0a7d43"/><path d="m17 29 7 7 15-16" stroke="#fff" stroke-width="5" fill="none"/></svg><h2>' + (auto ? '¡Gracias! Tu promoción ya está publicada' : '¡Gracias! Tu promoción está en revisión') + '</h2><p class="meta">' + (auto ? 'Ya aparece en la página.' : 'El equipo la revisará antes de publicarla.') + '</p><div class="acts" style="justify-content:center;margin-top:14px"><button class="btn" type="button" id="again">Enviar otra</button><a class="btn alt" href="./index.html" style="display:flex;align-items:center;text-decoration:none">Ver ofertas</a></div></div>';
  if (auto) load();
});
$('envbox').addEventListener('click', e => { if (e.target.id === 'again') envForm(); });

function route() {
  const env = location.hash === '#enviar';
  $('v-pub').hidden = env; $('v-env').hidden = !env; $('hero').hidden = env;
  if (!env && /^#p-/.test(location.hash)) { focused = false; focusHash(); return; }
  $('n-env').toggleAttribute('aria-current', env);
  if (env && !$('fe')) envForm();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
fromSnap();
load();

// Sincronización en vivo: si el equipo publica o retira algo, la página se actualiza sola.
if (db) {
  let t;
  db.channel('tienda')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'deals' }, () => { clearTimeout(t); t = setTimeout(load, 800); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'flyers' }, () => loadFlyers())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => { clearTimeout(t); t = setTimeout(async () => { await loadStats(); if (openId) await loadComments(); await loadRecent(); render(); }, 600); })
    .subscribe();
  // Ajustes y apariencia: el panel avisa al guardar y la tienda se actualiza sola.
  window.liveStore = db.channel('gervi-live').on('broadcast', { event: 'settings' }, () => { clearTimeout(t); t = setTimeout(load, 300); }).on('broadcast', { event: 'deals' }, () => { clearTimeout(t); t = setTimeout(load, 300); }).on('broadcast', { event: 'flyers' }, () => loadFlyers()).subscribe();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { clearTimeout(t); t = setTimeout(load, 300); } });
  // Si el panel está abierto en otra pestaña de este navegador, el tema cambia al instante.
  addEventListener('storage', e => { if (e.key === 'ofx-theme') window.CZ.theme.apply(window.CZ.theme.cached(), 'store'); });
  // Los "me gusta" y votos de otras personas se actualizan cada minuto.
  setInterval(() => { if (document.visibilityState === 'visible' && !openId) loadStats().then(render); }, 60000);
}
}
// Mientras haya una ventana abierta (detalle, comentarios o compartir), la página de atrás no se mueve.
{
  const dls = ['pdlg', 'cmdlg', 'shdlg'].map(id => document.getElementById(id)).filter(Boolean);
  let locked = false, y = 0;
  const sync = () => {
    const any = dls.some(d => d.open);
    if (any && !locked) {
      locked = true; y = scrollY;
      Object.assign(document.body.style, { position: 'fixed', top: -y + 'px', left: '0', right: '0', width: '100%' });
    } else if (!any && locked) {
      locked = false;
      Object.assign(document.body.style, { position: '', top: '', left: '', right: '', width: '' });
      scrollTo(0, y);
    }
  };
  const mo = new MutationObserver(sync);
  for (const d of dls) { mo.observe(d, { attributes: true, attributeFilter: ['open'] }); d.addEventListener('close', sync); }
}
