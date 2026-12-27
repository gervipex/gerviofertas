// GerviOfertas · genera páginas estáticas de cada promoción y el sitemap.xml para Google.
// Lo corre la GitHub Action .github/workflows/seo.yml cada pocas horas (o a mano).
// Lee solo datos públicos con la clave "publishable" que ya está en js/config.js.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const repo = (process.env.GITHUB_REPOSITORY || 'gervipex/gerviofertas').split('/');
const SITE = (process.env.SITE_URL || `https://${repo[0].toLowerCase()}.github.io/${repo[1]}/`).replace(/\/?$/, '/');

const cfgTxt = fs.readFileSync(path.join(ROOT, 'js/config.js'), 'utf8');
const URL_ = (cfgTxt.match(/supabaseUrl:\s*'([^']+)'/) || [])[1];
const KEY = (cfgTxt.match(/supabaseKey:\s*'([^']+)'/) || [])[1];
if (!URL_ || !KEY || /TU-/.test(URL_ + KEY)) { console.log('Sin Supabase configurado; nada que generar.'); process.exit(0); }

// Mismas categorías que la tienda (js/common.js).
const common = fs.readFileSync(path.join(ROOT, 'js/common.js'), 'utf8');
const CATS = Object.fromEntries([...common.slice(common.indexOf('const CATS'), common.indexOf('];', common.indexOf('const CATS'))).matchAll(/\['(\w+)', '([^']+)'\]/g)].map(m => [m[1], m[2]]));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => String(s || 'oferta').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'oferta';
const money = n => 'US$' + Number(n).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cop = (usd, r) => '$' + (Math.round(Number(usd) * r / 100) * 100).toLocaleString('es-CO');
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
const withTag = (url, tag) => { try { const u = new URL(url); if (tag && /(^|\.)amazon\.[a-z.]+$/i.test(u.hostname) && !u.searchParams.get('tag')) u.searchParams.set('tag', tag); return u.toString(); } catch { return url; } };
const SHIP = { prime: 'Envío gratis si tienes Prime', gratis: 'Envío gratis', costo: 'Con costo de envío' };

async function get(q) {
  const r = await fetch(URL_ + '/rest/v1/' + q, { headers: { apikey: KEY, Accept: 'application/json' } });
  if (!r.ok) throw new Error(q + ' → ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
}

// La base solo deja leer algunas columnas (con select=* responde error): se piden por nombre.
const setCols = c => get('settings?select=affiliate_tag,currency,cop_auto,cop_rate' + c + '&id=eq.1');
const settings = (await setCols(',tax_on,tax_rate,tax_ship').catch(() => setCols('')).catch(() => [{}]))[0] || {};
// Impuesto a las compras del exterior: mismas reglas que js/common.js (taxOf).
const TAX = settings.tax_on === false ? 0 : Number(settings.tax_rate ?? 19);
const LOCAL = /mercado ?libre|falabella|[eé]xito|alkosto|ktronix|linio|homecenter|rappi|\.co$/i;
const isLocal = d => { let h = ''; try { h = new URL(d.link).hostname.replace(/^a\.co$/i, ''); } catch { /* sin link */ } return LOCAL.test(d.store || '') || LOCAL.test(h); };
const TAX_SHIP = Number(settings.tax_ship ?? 13);
const taxOf = (d, now) => {
  if (!(TAX > 0) || !(now > 0) || isLocal(d)) return null;
  const s = !d.casillero && d.shipping === 'costo' ? Number(d.ship_cost) || 0 : 0, est = s || d.casillero ? 0 : TAX_SHIP, m = (now > 200 ? 1.1 : 1) * (1 + TAX / 100);
  return { m, at: v => v * m + est * (m - 1), tax: (now + s + est) * (m - 1) };
};
let rate = Number(settings.cop_rate) || 4000;
if (settings.cop_auto !== false) { try { const j = await (await fetch('https://open.er-api.com/v6/latest/USD')).json(); const r = Number(j?.rates?.COP); if (r > 1000 && r < 20000) rate = r; } catch { /* tasa fija */ } }
const showCop = settings.currency !== 'usd';

const base = 'id,title,link,code,price_was,price_now,category,expires_on,description,image_url,published_at';
let rows = null;
for (const extra of [',store,shipping,code_off,code_type,hide,ship_cost,bank,coupon,casillero', ',store,shipping,code_off,code_type,hide,ship_cost,bank,coupon', ',store,shipping,code_off,code_type,hide,ship_cost,bank', ',store,shipping,code_off,code_type,hide,ship_cost', ',store,shipping,code_off,code_type,hide', ',store,shipping,code_off,code_type', ',store,shipping', ',store', '']) {
  try { rows = await get('deals?select=' + base + extra + '&status=eq.pub&order=published_at.desc&limit=2000'); break; } catch (e) { if (!extra) throw e; }
}
// Código de banco temporal (se oculta solo al vencer).
const bankOf = d => { const b = d.bank; return b && b.code && (!b.until || b.until >= today) ? b : null; };
const bankBox = (d, f) => {
  const b = bankOf(d); if (!b) return '';
  const nm = b.name || 'tu banco', off = Number(b.off) > 0 ? Number(b.off) : 0, usd = v => money(v).replace(/,00$/, '');
  const t = !off ? '' : b.type === 'usd' ? usd(off) : Math.min(off, 100) + '%', min = Number(b.min) > 0 ? Number(b.min) : 0;
  const until = b.until ? new Date(b.until + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '') : '';
  const amt = !off || f.now === null ? 0 : b.type === 'usd' ? off : f.now * Math.min(off, 100) / 100;
  const fin = amt && (!min || f.now >= min) ? f.at(Math.max(0, f.now - amt)) : null;
  const cards = Array.isArray(b.cards) ? [...new Set(b.cards.map(x => /nequi/i.test(x) ? 'Tarjeta Nequi' : x))] : [];
  const title = b.promo ? esc(b.promo) + (b.name ? ' · ' + esc(nm) : '') : 'Promo ' + esc(nm);
  return `<div class="bk"><b class="bk-t">🏦 ${title}${until ? `<span>Activa hasta el ${esc(until)}</span>` : '<span>Hasta agotar existencias</span>'}</b>${t ? `<p><b>Ahorra ${esc(t)}</b>${min ? ` en compras desde <b>${usd(min)}</b>` : ''}</p>` : ''}<p>${d.code ? 'Se puede usar <b>junto</b> con el código ' + esc(d.code) + ' de ' + esc(d.store || 'Amazon') + '. Suma' : 'Suma'} este código pagando con ${cards.length ? cards.map(x => '<b>' + esc(x) + '</b>').join(' o ') : 'tu tarjeta <b>' + esc(nm) + '</b>'}:</p><button type="button" class="cupon" title="Toca para copiar" data-c="${esc(b.code)}" onclick="var b=this,s=b.querySelector('span');navigator.clipboard&&navigator.clipboard.writeText(b.dataset.c);b.classList.add('ok');s.textContent='✓ Copiado';clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove('ok');s.textContent=b.dataset.c},2000)"><i class="cs">✂</i><span>${esc(b.code)}</span></button>${fin !== null ? `<small>Con ${d.code ? 'los dos códigos' : 'el código del banco'}: <b>${showCop ? cop(fin, rate) + ' COP' : money(fin)}</b></small>` : ''}</div>`;
};
const deals = rows.filter(d => !d.expires_on || d.expires_on >= today);

// Precio final si el código tiene descuento (igual que la tienda).
// Cupón de Amazon (casilla «Aplicar cupón» en el producto).
const cupOf = d => { const c = d.coupon, off = c && Number(c.off); return off > 0 ? { off: c.type === 'usd' ? off : Math.min(off, 100), type: c.type === 'usd' ? 'usd' : 'pct' } : c && c.on ? { off: 0, type: 'pct' } : null; };
const final = d => {
  const now = d.price_now === null ? null : Number(d.price_now), c0 = cupOf(d), c = c0 && c0.off ? c0 : null, hasCode = !!(d.code && Number(d.code_off) > 0);
  if (now === null || (!hasCode && !c)) return { now, was: d.price_was > now ? Number(d.price_was) : null, withCode: false, label: '' };
  const amt = (off, type) => type === 'usd' ? off : now * Math.min(off, 100) / 100;
  const fin = Math.max(0, Math.round((now - (hasCode ? amt(Number(d.code_off), d.code_type) : 0) - (c ? amt(c.off, c.type) : 0)) * 100) / 100);
  if (!(fin < now)) return { now, was: d.price_was > now ? Number(d.price_was) : null, withCode: false, label: '' };
  return { now: fin, was: d.price_was > now ? Number(d.price_was) : now, withCode: true, label: hasCode && c ? 'con código y cupón' : hasCode ? 'con el código' : 'con el cupón' };
};
const cupBox = d => {
  const c = cupOf(d); if (!c) return '';
  const t = !c.off ? '' : c.type === 'usd' ? money(c.off) : c.off + '%', store = esc(d.store || 'Amazon');
  return `<details class="how cupb"><summary><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>${t ? `Instrucciones: activa el cupón −${esc(t)} en ${store}` : `Instrucciones: si ves la casilla «Aplicar cupón» en ${store}, márcala`}</summary><ol><li><b>Abre la oferta en ${store}.</b></li><li><b>${t ? `Marca la casilla «Aplicar cupón de ${esc(t)}»` : 'Si ves la casilla «Aplicar cupón», márcala'}</b> debajo del precio, antes de agregar al carrito.</li><li><b>Paga:</b> el cupón se descuenta en el resumen del pedido.</li></ol></details>`;
};

const OUT = path.join(ROOT, 'p');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const pages = [];
for (const d0 of deals) {
  // Lo que se ocultó en Publicar › Mostrar en la publicación.
  const h = d0.hide && typeof d0.hide === 'object' ? d0.hide : {};
  const d = { ...d0 };
  if (h.code) { d.code = ''; d.code_off = null; }
  if (h.ship) { d.shipping = ''; d.ship_cost = null; }
  if (h.desc) d.description = '';
  if (h.exp) d.expires_on = null;
  const s = slug(d.title) + '-' + String(d.id).slice(0, 8);
  const url = SITE + 'p/' + s + '/';
  const f = { ...final(d) };
  if (h.was) f.was = null;
  if (h.now) { f.now = null; f.withCode = false; }
  const tx = taxOf(d, f.now), raw = f.now; // el mínimo y el descuento del banco se cuentan sin impuesto
  const pct = h.off ? 0 : f.now !== null && f.was > 0 && f.now < f.was ? Math.round((1 - f.now / f.was) * 100) : 0;
  if (tx) { f.now = tx.at(f.now); if (f.was) f.was = tx.at(f.was); if (Number(d.ship_cost) > 0) d.ship_cost *= tx.m; } // después del %: ese es el del producto
  const store = d.store || 'Amazon', cat = CATS[d.category] || 'Otros';
  const img = /^https:\/\//.test(d.image_url || '') ? d.image_url : SITE + 'assets/og.png';
  const priceTxt = f.now !== null ? (showCop ? cop(f.now, rate) + ' COP' : money(f.now)) : '';
  const descr = ((pct ? pct + '% de descuento' : 'Oferta') + (priceTxt ? ' · ' + priceTxt : '') + (d.code ? ' con el código ' + d.code : '') + (h.meta ? '' : ' en ' + store) + '. ' + (d.description || '')).replace(/\s+/g, ' ').trim().slice(0, 158);
  const go = withTag(d.link, settings.affiliate_tag);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: d.title, image: [img], description: (d.description || descr).slice(0, 5000), category: cat,
    brand: { '@type': 'Brand', name: store },
    ...(f.now !== null ? { offers: { '@type': 'Offer', url, price: f.now.toFixed(2), priceCurrency: 'USD', availability: 'https://schema.org/InStock', ...(d.expires_on ? { priceValidUntil: d.expires_on } : {}), seller: { '@type': 'Organization', name: store } } } : {}),
  };
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.title)}${pct ? ' -' + pct + '%' : ''} · GerviOfertas</title>
<meta name="description" content="${esc(descr)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="product"><meta property="og:site_name" content="GerviOfertas"><meta property="og:locale" content="es_CO">
<meta property="og:title" content="${esc(d.title)}${pct ? ' -' + pct + '%' : ''}"><meta property="og:description" content="${esc(descr)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../../assets/icon-180.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'GerviOfertas', item: SITE }, { '@type': 'ListItem', position: 2, name: cat, item: SITE + '#ofertas' }, { '@type': 'ListItem', position: 3, name: d.title, item: url }] }).replace(/</g, '\\u003c')}</script>
<style>
:root{color-scheme:light dark;--bg:light-dark(#eef0f3,#0f0a16);--card:light-dark(#fff,#1d1428);--ink:light-dark(#151019,#f3edf8);--mute:light-dark(#5d5866,#b4a9c1);--line:light-dark(#dcdde2,#352a43)}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink)}
header{background:#241534;padding:12px 20px}header a{color:#fff;text-decoration:none;font:800 24px system-ui;display:inline-flex;gap:8px;align-items:center}header b{color:#ffb21f}
main{max-width:1000px;margin:24px auto;padding:0 16px}
.card{background:var(--card);border-radius:22px;overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);box-shadow:0 10px 30px #0002}
.pic{position:relative;display:grid;place-items:center;padding:28px;background:radial-gradient(circle at 30% 20%,#5b2d8c,#241534 70%);min-height:360px}
.pic img{max-width:100%;max-height:380px;border-radius:16px;background:#fff;box-shadow:0 20px 40px #0006}
.off{position:absolute;top:16px;left:16px;background:#e8293f;color:#fff;font-weight:800;padding:6px 12px;border-radius:999px}
.info{padding:24px;display:grid;gap:12px;align-content:start}.cat{color:var(--mute);font-size:14px}
h1{margin:0;font-size:clamp(22px,3vw,30px);line-height:1.15}
.price{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.now{font-size:30px;font-weight:800}.was{color:var(--mute);text-decoration:line-through}.usd{color:var(--mute);font-size:14px}
.tag{display:inline-block;background:#0a7d431f;color:#0a7d43;font-weight:700;font-size:13px;padding:3px 10px;border-radius:999px}
.cupon{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1.5px dashed rgba(245,158,11,.9);border-radius:9px;cursor:pointer;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:800;font-size:15px;letter-spacing:1.5px;color:inherit;background:linear-gradient(135deg,rgba(245,158,11,.14),rgba(124,58,237,.10));box-shadow:0 6px 16px rgba(124,58,237,.22),0 2px 4px rgba(0,0,0,.12),inset 0 1px 0 rgba(255,255,255,.35);transition:all .2s}.cupon:hover{transform:translateY(-2px);box-shadow:0 10px 22px rgba(124,58,237,.3),0 3px 6px rgba(0,0,0,.14),inset 0 1px 0 rgba(255,255,255,.35)}.cupon:active{transform:translateY(1px);box-shadow:0 2px 6px rgba(124,58,237,.2)}.cupon .cs{font-style:normal;font-size:15px;letter-spacing:0;transition:transform .2s;display:inline-block}.cupon:hover .cs{transform:rotate(-25deg)}.cupon.ok{border-color:#16a34a;color:#16a34a;background:rgba(22,163,74,.1)}
.go{display:block;text-align:center;background:#e8293f;color:#fff;font-weight:800;padding:15px;border-radius:999px;text-decoration:none}
.more{display:block;text-align:center;color:inherit;border:1px solid var(--line);padding:12px;border-radius:999px;text-decoration:none;font-weight:600}
.desc{white-space:pre-line;border-top:1px solid var(--line);padding-top:12px}
small.note{color:var(--mute)}
.how{border:1px solid var(--line);border-radius:14px;padding:4px 14px}.how summary{cursor:pointer;display:flex;align-items:center;gap:6px;padding:8px 0;font-weight:700;color:#6d28d9;list-style:none}.how summary::-webkit-details-marker{display:none}.how summary svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.how[open] summary{border-bottom:1px solid var(--line)}
.how ol{margin:10px 0 6px;padding-left:20px;display:grid;gap:8px;font-size:15px}.how small{display:block;color:var(--mute);font-size:13px;padding-bottom:10px}
.bk{position:relative;display:grid;gap:8px;justify-items:start;padding:12px 14px 12px 18px;border-radius:16px;border:1px solid var(--line);background:linear-gradient(120deg,#6d28d914,#f59e0b1c);overflow:hidden}.bk::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:linear-gradient(#6d28d9,#f59e0b)}.bk-t{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.bk-t span{font-size:12px;color:#15803d;background:#dcfce7;padding:2px 8px;border-radius:99px}.bk p{margin:0;font-size:14.5px}.bk small{color:var(--mute);font-size:13.5px}.bk small b{color:var(--ink)}
@media(max-width:760px){.card{grid-template-columns:1fr}.pic{min-height:0;padding:18px}.pic img{max-height:260px}}
</style>
</head>
<body>
<header><a href="../../"><img src="../../assets/logo.svg" width="36" height="36" alt="">Gervi<b>Ofertas</b></a></header>
<main>
<article class="card">
<div class="pic"><img src="${esc(img)}" alt="${esc(d.title)}">${pct ? `<span class="off">${pct > 50 ? '🔥 ' : ''}-${pct}%</span>` : ''}</div>
<div class="info">
${h.meta ? '' : `<span class="cat">${esc(store)} · ${esc(cat)}</span>`}
<h1>${esc(d.title)}</h1>
${f.now !== null ? `<div class="price"><span class="now">${showCop ? cop(f.now, rate) + ' <small>COP</small>' : money(f.now)}</span>${f.withCode ? `<span class="tag">${f.label}</span>` : ''}${f.was ? `<span class="was">${showCop ? cop(f.was, rate) : money(f.was)}</span>` : ''}${showCop ? `<span class="usd">≈ ${money(f.now)}</span>` : ''}</div>` : ''}
${tx ? `<span class="tag">🧾 Incluye ${showCop ? cop(tx.tax, rate) + ' COP' : money(tx.tax)} de impuesto aprox.</span>` : ''}
${d.casillero ? '' : d.shipping === 'costo' && Number(d.ship_cost) > 0 ? `<span class="tag">📦 Envío ${showCop ? cop(Number(d.ship_cost), rate) + ' COP' : money(Number(d.ship_cost))}</span>` : SHIP[d.shipping] ? `<span class="tag">🚚 ${SHIP[d.shipping]}</span>` : ''}
${d.casillero ? `<details class="how"><summary>📮 Envío por casillero: Amazon no lo envía directo a Colombia</summary><ol><li><b>Ten un casillero en EE. UU.</b> Es una dirección tuya en Miami que te dan las transportadoras y algunos bancos.</li><li><b>Compra en ${esc(store)}</b> y pon como dirección de entrega la de tu casillero.</li><li><b>El casillero te lo trae a Colombia.</b> Ese envío se paga aparte según el peso, y puede haber impuestos.</li></ol></details>` : ''}
${d.code ? `<button type="button" class="cupon" title="Toca para copiar" data-c="${esc(d.code)}" onclick="var b=this,s=b.querySelector('span');navigator.clipboard&&navigator.clipboard.writeText(b.dataset.c);b.classList.add('ok');s.textContent='✓ Copiado';clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove('ok');s.textContent=b.dataset.c},2000)"><i class="cs">✂</i><span>${esc(d.code)}</span></button>` : ''}
${d.code ? `<details class="how"><summary><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>Cómo aplicar el código</summary><ol><li><b>Copia el código y abre ${esc(store)}.</b> Toca el código para copiarlo y luego «Abrir en ${esc(store)}».</li><li><b>Agrega el producto al carrito</b> y toca «Proceder al pago». Si ves un cupón con casilla, márcalo: se suma al código.</li><li><b>Pega el código</b> en «Código de regalo o promocional» y toca «Aplicar». Revisa que el descuento salga en el total.</li></ol><small>Normalmente se puede usar una vez por cuenta y puede agotarse antes de la fecha.</small></details>` : ''}
${bankBox(d, { now: raw, at: tx ? tx.at : v => v })}
${cupBox(d)}
<a class="go" href="${esc(go)}" target="_blank" rel="noopener sponsored nofollow">${d.code ? 'Abrir en ' + esc(store) + ' ↗' : 'Ir a la promoción ↗'}</a>
<a class="more" href="../../#p-${esc(d.id)}">Ver en GerviOfertas: me gusta, comentarios y más ofertas</a>
${d.description ? `<div class="desc"><b>Descripción</b>\n${esc(d.description)}</div>` : ''}
<small class="note">Precio sujeto a cambios. Como afiliados podemos recibir una comisión por compras que califiquen.</small>
</div>
</article>
</main>
</body>
</html>
`;
  fs.mkdirSync(path.join(OUT, s), { recursive: true });
  fs.writeFileSync(path.join(OUT, s, 'index.html'), html);
  pages.push({ url, lastmod: (d.updated_at || d.published_at || new Date().toISOString()).slice(0, 10), img });
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
<url><loc>${SITE}</loc><lastmod>${today}</lastmod><changefreq>hourly</changefreq><priority>1.0</priority></url>
${pages.map(p => `<url><loc>${p.url}</loc><lastmod>${p.lastmod}</lastmod><changefreq>daily</changefreq><priority>0.8</priority><image:image><image:loc>${esc(p.img)}</image:loc></image:image></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
console.log('Generadas', pages.length, 'páginas de promociones y sitemap.xml para', SITE);
