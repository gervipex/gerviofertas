// GerviOfertas · product-info
// Lee una página de producto u oferta (Amazon, ofertu.co u otra) y devuelve título, foto, precios,
// moneda, código, tienda y envío para llenar el formulario del panel.
// - Solo responde a personas del equipo con sesión iniciada en el panel.
// - Orden: lector rápido de Amazon / ofertu → metadatos estándar (og:, JSON-LD) → Claude (si hay ANTHROPIC_API_KEY).
// - Si la página bloquea la lectura, responde ok:false con error "blocked" y el panel deja los campos a mano.
import Anthropic from 'npm:@anthropic-ai/sdk@1';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const AMZ = /(^|\.)amazon\.[a-z.]+$|(^|\.)amzn\.(to|eu|asia)$|^a\.co$/i;
const OFZ = /(^|\.)ofertu\.co$/i;
const DLS = /(^|\.)dealseek\.com$/i;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const STORES = ['Amazon', 'Mercado Libre', 'Walmart', 'AliExpress', 'SHEIN', 'Temu', 'Falabella', 'Éxito', 'Alkosto', 'eBay'];

export type Info = {
  ok: boolean; source?: string; url?: string; error?: string;
  title?: string; title_orig?: string; translated?: boolean; image?: string; images?: string[]; price_now?: number | null; price_was?: number | null; currency?: string;
  pct?: number | null; code?: string; code_included?: boolean; store?: string; shipping?: string; asin?: string; link?: string; expires_on?: string;
  coupon?: { on: true; off: number | null; type: 'pct' | 'usd' } | null;
};

const ENT: Record<string, string> = { aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', uuml: 'ü', ordm: 'º', deg: '°', reg: '®', trade: '™', copy: '©' };
export const dec = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&([a-z]+);/gi, (m, n) => ENT[n] ?? m).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&#x27;/gi, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
// "1,234.56" (USD) o "1.234,56" / "455.104" (pesos) → número
export const num = (s?: string | number | null, cop = false) => {
  if (s === null || s === undefined || s === '') return null;
  if (typeof s === 'number') return Number.isFinite(s) && s > 0 ? s : null;
  const m = String(s).replace(/[^\d.,]/g, '');
  if (!m) return null;
  let n: number;
  if (cop || /^\d{1,3}(\.\d{3})+$/.test(m)) n = Number(m.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'));
  else if (/,\d{1,2}$/.test(m)) n = Number(m.replace(/\./g, '').replace(',', '.'));
  else n = Number(m.replace(/,/g, ''));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
};
const meta = (html: string, p: string) => {
  const m = html.match(new RegExp('<meta[^>]+(?:property|name|itemprop)=["\']' + p + '["\'][^>]*content=["\']([^"\']*)', 'i')) ||
    html.match(new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:property|name|itemprop)=["\']' + p + '["\']', 'i'));
  return m ? dec(m[1]) : '';
};
const pageText = (html: string) => dec(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>|<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<(br|\/p|\/div|\/li|\/h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '));
const storeName = (s: string) => STORES.find(x => s.toLowerCase().includes(x.toLowerCase())) || '';
const absUrl = (u: string, base: string) => { if (!u) return ''; try { const x = new URL(u, base); return x.protocol === 'https:' ? x.toString() : ''; } catch { return ''; } };

// ---------- Fecha de vencimiento en el texto ("vence el 14 de diciembre", "termina en 2 días", "ends Dec 14") ----------
const MES: Record<string, number> = { ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12, dec: 12 };
const ymd = (d: Date) => d.toISOString().slice(0, 10);
export function findExp(text: string, now = new Date()): string {
  const today = new Date(now.getTime() - 5 * 3600e3); today.setUTCHours(0, 0, 0, 0);
  const ok = (y: number, m: number, d: number) => { if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return ''; const t = new Date(Date.UTC(y, m - 1, d)); return t >= today && t.getTime() - today.getTime() < 400 * 864e5 ? ymd(t) : ''; };
  const KW = '(?:vence|vencimiento|v[áa]lid[oa]s? hasta|hasta el|termina|finaliza|expira|caduca|ends?|expires?|valid (?:until|through)|offer ends|deal ends)';
  const zones = [...text.matchAll(new RegExp(KW + '[^\\n]{0,45}', 'gi'))].map(m => m[0]);
  for (const z of zones) {
    let m = z.match(/(?:en|in)\s+(\d{1,2})\s+(?:d[íi]as?|days?)/i); if (m) { const t = new Date(today); t.setUTCDate(t.getUTCDate() + Number(m[1])); return ymd(t); }
    if (/\b(hoy|today)\b/i.test(z)) return ymd(today);
    if (/\b(mañana|manana|tomorrow)\b/i.test(z)) { const t = new Date(today); t.setUTCDate(t.getUTCDate() + 1); return ymd(t); }
    m = z.match(/(\d{4})-(\d{2})-(\d{2})/); if (m && ok(+m[1], +m[2], +m[3])) return ok(+m[1], +m[2], +m[3]);
    m = z.match(/(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})/); if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; const r = ok(y, +m[2], +m[1]) || ok(y, +m[1], +m[2]); if (r) return r; }
    m = z.match(/(\d{1,2})\s*(?:de\s+)?([a-záé]{3,})\.?(?:\s*(?:de\s+)?(\d{4}))?/i);
    if (m && MES[m[2].slice(0, 3).toLowerCase()]) { const mo = MES[m[2].slice(0, 3).toLowerCase()], y = m[3] ? +m[3] : today.getUTCFullYear(); const r = ok(y, mo, +m[1]) || (!m[3] ? ok(y + 1, mo, +m[1]) : ''); if (r) return r; }
    m = z.match(/([a-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?(?:\s+(\d{4}))?/i);
    if (m && MES[m[1].slice(0, 3).toLowerCase()]) { const mo = MES[m[1].slice(0, 3).toLowerCase()], y = m[3] ? +m[3] : today.getUTCFullYear(); const r = ok(y, mo, +m[2]) || (!m[3] ? ok(y + 1, mo, +m[2]) : ''); if (r) return r; }
  }
  return '';
}

// ---------- ofertu.co ----------
export function parseOfertu(html: string): Info {
  const text = pageText(html);
  const title = meta(html, 'og:title') || dec((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '').replace(/<[^>]+>/g, '');
  const image = meta(html, 'og:image');
  const pm = text.match(/(\d{1,3}(?:[.,]\d+)?)\s*%\s*off/i);
  const at = pm ? text.indexOf(pm[0]) : 0;
  const zone = text.slice(Math.max(0, at - 400), at + 400);
  const prices = [...zone.matchAll(/\$\s?(\d{1,3}(?:\.\d{3})+|\d{4,})/g)].map(m => num(m[1], true)).filter((n): n is number => !!n);
  let was: number | null = null, now: number | null = null;
  if (prices.length >= 2) { was = Math.max(prices[0], prices[1]); now = Math.min(prices[0], prices[1]); } else if (prices.length === 1) now = prices[0];
  const code = (text.match(/\b([A-Z0-9]{4,20})\s+Click para copiar/i) || text.match(/c[óo]digo[:\s]+([A-Z0-9]{4,20})\b/) || [])[1] || '';
  const st = (text.match(/Disponible en\s+([^\n]{2,40})/i) || [])[1] || '';
  return {
    ok: !!(title || now), source: 'ofertu', title: title.slice(0, 200), image: /^https:/.test(image) ? image : '', images: gallery(html, '', image),
    price_now: now, price_was: was && now && was > now ? was : null, currency: 'COP',
    pct: pm ? Number(pm[1].replace(',', '.')) : null, code: code.toUpperCase(), code_included: !!code,
    store: storeName(st) || (st ? 'Amazon' : ''), shipping: /env[íi]o gratis/i.test(zone + ' ' + text.slice(0, 6000)) ? 'gratis' : '',
    expires_on: findExp(text) || undefined,
  };
}

// ---------- Amazon ----------
// dealseek.com: el parámetro dealHash trae ASIN, precios, código y vencimiento (base64).
export function parseDealHash(u: string): Info | null {
  let raw = '';
  try { raw = new URL(u.replace(/&amp;/g, '&')).searchParams.get('dealHash') || ''; } catch { return null; }
  let txt = ''; try { txt = atob(raw.replace(/-/g, '+').replace(/_/g, '/')); } catch { return null; }
  const f = txt.split('-'), asin = (f[0] || '').toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(asin)) return null;
  const n = (v: string) => /^\d+(\.\d+)?$/.test(v || '') ? Number(v) : null;
  const was = n(f[2]), now = n(f[3]);
  const fin = f.map(x => /^=\d+(\.\d+)?$/.test(x) ? Number(x.slice(1)) : null).find(x => x !== null) ?? null;
  const code = f.slice(4).find(x => /^[A-Z0-9]{4,20}$/.test(x) && !/^\d+$/.test(x)) || '';
  const ts = f.map(x => /^\d{10}$/.test(x) ? Number(x) : 0).find(x => x > 1.6e9) || 0;
  const price = fin && fin > 0 ? fin : now;
  const top = Math.max(was || 0, now || 0);
  return {
    ok: true, source: 'dealseek', asin, store: 'Amazon', currency: 'USD', link: 'https://www.amazon.com/dp/' + asin,
    price_now: price, price_was: top && price && top > price ? top : null,
    code, code_included: !!(code && fin && now && fin <= now),
    expires_on: ts ? new Date(ts * 1000 - 5 * 3600e3).toISOString().slice(0, 10) : undefined,
  };
}
// La página de dealseek trae la oferta completa en sus datos internos («initialDeal»): título, fotos, precios y código.
// Hace falta porque los enlaces nuevos solo llevan ASIN y vendedor en dealHash, sin precios ni código.
export function parseDealseekPage(html: string): Info | null {
  let txt = '';
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) { try { txt += JSON.parse(m[1]); } catch { /* sigue */ } }
  const key = '"initialDeal":', at = txt.indexOf(key + '{');
  if (at < 0) return null;
  const from = at + key.length;
  let depth = 0, str = false, end = -1;
  for (let i = from; i < txt.length; i++) {
    const c = txt[i];
    if (str) { if (c === '\\') i++; else if (c === '"') str = false; continue; }
    if (c === '"') str = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) { end = i + 1; break; }
  }
  let d: Record<string, unknown>; try { d = JSON.parse(txt.slice(from, end)); } catch { return null; }
  const s = (v: unknown) => typeof v === 'string' && !v.startsWith('$') ? v.trim() : '';
  const n = (v: unknown) => typeof v === 'number' && v > 0 ? v : null;
  const asin = s(d.asin).toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(asin)) return null;
  const now = n(d.price), fin = n(d.new_price), price = fin ?? now;
  const top = Math.max(n(d.list_price) || 0, n(d.retail_price) || 0, now || 0);
  const code = (s(d.promo_code) || s(Array.isArray(d.codes) ? d.codes[0] : '')).toUpperCase();
  const main = /^https:/.test(s(d.image)) ? s(d.image) : '';
  const ids = (Array.isArray(d.image_ids) ? d.image_ids : []).filter(x => typeof x === 'string' && /^[\w+-]{8,20}$/.test(x));
  const images = uniqImgs([main, ...ids.map(x => 'https://m.media-amazon.com/images/I/' + x + '._AC_SL1500_.jpg')]);
  const exp = s(d.expired_at).slice(0, 10);
  return {
    ok: true, source: 'dealseek', asin, store: 'Amazon', currency: s(d.currency) || 'USD', link: 'https://www.amazon.com/dp/' + asin,
    title: s(d.title).slice(0, 200), image: images[0] || '', images,
    price_now: price, price_was: price && top > price ? top : null,
    code: /^[A-Z0-9]{4,20}$/.test(code) ? code : '', code_included: !!(code && fin && now && fin < now),
    expires_on: /^\d{4}-\d{2}-\d{2}$/.test(exp) && exp >= ymd(new Date()) ? exp : undefined,
  };
}
export function parseAmazon(html: string, finalUrl: string): Info {
  const pick = (re: RegExp) => { const m = html.match(re); return m ? dec(m[1]) : ''; };
  const title = pick(/id="productTitle"[^>]*>([\s\S]*?)<\/span>/) || meta(html, 'title') || pick(/<title>([\s\S]*?)<\/title>/).replace(/^Amazon\.[a-z.]+\s*:\s*/i, '').replace(/\s*:\s*[^:]*$/, '');
  const image = pick(/data-old-hires="(https:[^"]+)"/) || pick(/"hiRes":"(https:[^"]+)"/) || pick(/"large":"(https:[^"]+)"/) || meta(html, 'og:image');
  const area = html.match(/id="(?:corePriceDisplay_desktop_feature_div|corePrice_feature_div|apex_desktop)"[\s\S]{0,20000}/)?.[0] || html;
  const now = num(area.match(/class="a-price[^"]*priceToPay[^"]*"[\s\S]{0,400}?class="a-offscreen">([^<]+)</)?.[1]) ?? num(area.match(/class="a-offscreen">([^<]+)</)?.[1]);
  const was = num(area.match(/class="a-price a-text-price"[^>]*data-a-strike="true"[\s\S]{0,300}?class="a-offscreen">([^<]+)</)?.[1]) ?? num(area.match(/basisPrice[\s\S]{0,400}?class="a-offscreen">([^<]+)</)?.[1]);
  const cur = (area.match(/class="a-offscreen">\s*(COP|US\$|\$)/)?.[1] || '').startsWith('COP') ? 'COP' : 'USD';
  const asin = (finalUrl.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i)?.[1] || pick(/name="ASIN" value="([A-Z0-9]{10})"/)).toUpperCase();
  return { ok: !!(title || image || now), source: 'amazon', title: title.slice(0, 200), image, images: amazonImages(html, image), price_now: now, price_was: was && now && was > now ? was : null, currency: cur, store: 'Amazon', asin, coupon: amazonCoupon(html) };
}
// Galería de Amazon: todas las fotos del producto (la primera es la principal), en alta calidad, sin repetir.
export function amazonImages(html: string, main = ''): string[] {
  // El bloque va desde 'colorImages' hasta 'colorToAsin'. No se corta en el primer «]}» porque cada foto trae
  // un objeto «main» con tamaños ([300,300]) que lo cerraría antes de tiempo y dejaría solo la primera foto.
  const at = html.search(/['"]colorImages['"]\s*:/);
  let zone = at < 0 ? '' : html.slice(at, at + 300000);
  const end = zone.search(/['"]colorToAsin['"]|['"]heroImage['"]|['"]holderRatio['"]/); if (end > 0) zone = zone.slice(0, end);
  const out: string[] = [];
  for (const b of zone.split(/\{\s*"hiRes"/).slice(1)) {
    const u = (b.match(/^\s*:\s*"(https:[^"]+)"/) || b.match(/"large"\s*:\s*"(https:[^"]+)"/) || [])[1];
    if (u) out.push(u);
  }
  if (!out.length) for (const m of html.matchAll(/data-old-hires="(https:[^"]+)"/g)) out.push(m[1]);
  return uniqImgs([main, ...out]);
}
// Otras páginas: JSON-LD image (lista) y todas las og:image.
function gallery(html: string, base: string, main = ''): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const j = JSON.parse(m[1].trim()); const all = Array.isArray(j) ? j : j['@graph'] || [j]; for (const o of all) { const im = o && o.image; for (const x of Array.isArray(im) ? im : [im]) { const u = typeof x === 'string' ? x : x && x.url; if (typeof u === 'string') out.push(base ? absUrl(u, base) : u); } } } catch { /* sigue */ }
  }
  for (const m of html.matchAll(/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/gi)) out.push(base ? absUrl(dec(m[1]), base) : dec(m[1]));
  return uniqImgs([main, ...out]);
}
function uniqImgs(list: string[]): string[] {
  const seen = new Set<string>(), out: string[] = [];
  for (const u of list) {
    if (!u || !/^https:\/\/\S+$/.test(u)) continue;
    const k = u.replace(/\._[^/]*_\./, '.').replace(/\?.*$/, ''); // misma foto en otro tamaño
    if (seen.has(k)) continue; seen.add(k); out.push(u);
  }
  return out.slice(0, 12);
}
// Cupón de Amazon (casilla «Aplicar cupón» / «Apply ... coupon»). Si hay cupón pero no se entiende el monto, off = null.
export function amazonCoupon(html: string): Info['coupon'] {
  const box = html.match(/id="(?:promoPriceBlockMessage_feature_div|couponBadge[^"]*|vpcButton[^"]*|unclippedCoupon[^"]*|couponText[^"]*)"[\s\S]{0,3000}/)?.[0] || '';
  const t = box.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
  if (!/coupon|cup[oó]n/i.test(t)) return null;
  const m = t.match(/(?:Apply|Aplicar(?: el)? cup[oó]n de|Save an extra|Ahorra(?: un)? adicional de)\s*(US\$|\$|COP)?\s*([\d][\d.,]*)\s*(%)?/i);
  const n = m ? Number(m[2].replace(/,(?=\d{2}$)/, '.').replace(/,/g, '')) : NaN;
  return n > 0 ? { on: true, off: m![3] ? Math.min(n, 100) : n, type: m![3] ? 'pct' : 'usd' } : { on: true, off: null, type: 'pct' };
}

// ---------- Cualquier página: metadatos estándar ----------
export function parseGeneric(html: string, url: string): Info {
  const out: Info = { ok: false, source: 'meta' };
  // JSON-LD Product / Offer
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let data: unknown; try { data = JSON.parse(m[1].trim()); } catch { continue; }
    const stack: unknown[] = [data];
    while (stack.length) {
      const o = stack.pop() as Record<string, unknown>;
      if (!o || typeof o !== 'object') continue;
      if (Array.isArray(o)) { stack.push(...o); continue; }
      if (o['@graph']) stack.push(o['@graph']);
      const t = String(o['@type'] || '');
      if (/Product/i.test(t)) {
        out.title ||= dec(String(o.name || ''));
        const img = Array.isArray(o.image) ? o.image[0] : (o.image as Record<string, unknown>)?.url || o.image;
        if (!out.image && typeof img === 'string') out.image = absUrl(img, url);
        const br = o.brand as Record<string, unknown> | undefined; void br;
        let offers = o.offers as Record<string, unknown> | Record<string, unknown>[] | undefined;
        if (Array.isArray(offers)) offers = offers[0];
        if (offers) {
          const p = offers.price ?? offers.lowPrice ?? (offers.priceSpecification as Record<string, unknown>)?.price;
          out.price_now ??= num(p as string);
          const pv = String(offers.priceValidUntil || '').slice(0, 10);
          if (!out.expires_on && /^\d{4}-\d{2}-\d{2}$/.test(pv) && pv >= ymd(new Date())) out.expires_on = pv;
          out.currency ||= String(offers.priceCurrency || (offers.priceSpecification as Record<string, unknown>)?.priceCurrency || '').toUpperCase();
          const seller = offers.seller as Record<string, unknown> | undefined;
          if (seller?.name) out.store ||= storeName(String(seller.name));
        }
      }
    }
  }
  out.title ||= meta(html, 'og:title') || meta(html, 'twitter:title') || dec((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
  out.image ||= absUrl(meta(html, 'og:image') || meta(html, 'og:image:secure_url') || meta(html, 'twitter:image'), url);
  out.images = gallery(html, url, out.image || '');
  out.price_now ??= num(meta(html, 'product:price:amount') || meta(html, 'og:price:amount') || meta(html, 'price'));
  out.currency ||= (meta(html, 'product:price:currency') || meta(html, 'og:price:currency') || meta(html, 'priceCurrency')).toUpperCase();
  out.title = (out.title || '').slice(0, 200);
  out.ok = !!(out.title || out.price_now);
  return out;
}

// ---------- Claude: cuando los metadatos no traen el precio ----------
const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['title', 'image_url', 'price_now', 'price_was', 'currency', 'discount_code', 'code_included', 'store', 'shipping', 'expires_on'],
  properties: {
    title: { type: 'string', description: 'Nombre del producto, sin la tienda ni textos de marketing' },
    image_url: { type: 'string', description: 'URL https de la foto principal del producto, elegida de la lista dada; vacío si no hay' },
    price_now: { type: 'number', description: 'Precio de oferta actual (el que paga el cliente). 0 si no aparece' },
    price_was: { type: 'number', description: 'Precio antes / precio normal tachado. 0 si no aparece' },
    currency: { type: 'string', enum: ['USD', 'COP', 'MXN', 'EUR', 'OTRA', ''] },
    discount_code: { type: 'string', description: 'Código o cupón de descuento; vacío si no hay' },
    code_included: { type: 'boolean', description: 'true si el precio de oferta ya tiene aplicado el código' },
    store: { type: 'string', description: 'Tienda donde se compra (Amazon, Mercado Libre, Walmart...). Vacío si no se sabe' },
    expires_on: { type: 'string', description: 'Fecha en que vence la oferta si la página la dice (AAAA-MM-DD). Vacío si no la dice.' },
    shipping: { type: 'string', enum: ['', 'prime', 'gratis', 'costo'], description: "'prime' envío gratis si tienes Prime, 'gratis' envío gratis, 'costo' con costo, '' no dice" },
  },
};
async function askClaude(html: string, url: string, hint: Info): Promise<Info | null> {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) return null;
  const imgs = [...new Set([hint.image || '', ...[...html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)].map(m => absUrl(m[1], url))].filter(Boolean))].slice(0, 25);
  const text = pageText(html).slice(0, 14000);
  const client = new Anthropic({ apiKey: key });
  const res = await client.messages.create({
    model: 'claude-haiku-5-5',
    max_tokens: 2000,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    messages: [{
      role: 'user',
      content: 'Extrae los datos de la oferta principal de esta página de producto/ofertas. Ignora productos relacionados o recomendados. ' +
        'Los precios en pesos colombianos usan punto como separador de miles ("$ 96.906" = 96906 COP). Devuelve los números sin separadores.\n\n' +
        'URL: ' + url + '\nTítulo detectado: ' + (hint.title || '') + '\nImágenes candidatas:\n' + imgs.join('\n') + '\n\nTexto de la página:\n' + text,
    }],
  });
  if (res.stop_reason === 'refusal') return null;
  const block = res.content.find(b => b.type === 'text');
  if (!block || block.type !== 'text') return null;
  let d: Record<string, unknown>; try { d = JSON.parse(block.text); } catch { return null; }
  const cur = String(d.currency || '');
  return {
    ok: true, source: 'claude', title: String(d.title || '').slice(0, 200), image: imgs.includes(String(d.image_url)) || /^https:/.test(String(d.image_url)) ? String(d.image_url) : '',
    price_now: Number(d.price_now) > 0 ? Number(d.price_now) : null, price_was: Number(d.price_was) > 0 ? Number(d.price_was) : null,
    currency: cur === 'OTRA' ? '' : cur, code: String(d.discount_code || '').toUpperCase().replace(/\s+/g, '').slice(0, 40), code_included: !!d.code_included,
    expires_on: /^\d{4}-\d{2}-\d{2}$/.test(String(d.expires_on || '')) ? String(d.expires_on) : undefined,
    store: storeName(String(d.store || '')) || String(d.store || '').slice(0, 40), shipping: ['prime', 'gratis', 'costo'].includes(String(d.shipping)) ? String(d.shipping) : '',
  };
}

// No visitar direcciones internas.
const privateHost = (h: string) => /^(localhost|.*\.local|.*\.internal|0\.0\.0\.0|\[.*\])$/i.test(h) || /^(10|127|169\.254|192\.168)\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || /^\d+$/.test(h);

async function getPage(u: URL) {
  const r = await fetch(u, { redirect: 'follow', headers: { 'User-Agent': UA, 'Accept-Language': 'es-CO,es;q=0.9,en;q=0.8', Accept: 'text/html,application/xhtml+xml' }, signal: AbortSignal.timeout(9000) });
  const html = (await r.text()).slice(0, 2_500_000);
  return { status: r.status, url: r.url || u.toString(), html };
}
const merge = (a: Info, b: Info | null): Info => {
  if (!b) return a;
  const o: Info = { ...a };
  for (const k of Object.keys(b) as (keyof Info)[]) { const v = b[k]; if (v !== undefined && v !== null && v !== '' && (o[k] === undefined || o[k] === null || o[k] === '')) (o as Record<string, unknown>)[k] = v; }
  o.ok = !!(o.title || o.price_now); o.source = [a.source, b.source].filter(Boolean).join('+');
  return o;
};

// ---------- Títulos en inglés → español ----------
const EN = /\b(the|with|for|and|of|to|in|pack|set|wireless|portable|women|womens|men|mens|kids|black|white|inch|pcs|count|size|compatible|rechargeable|stainless|steel|kitchen|bag|case|cover|holder|light|lights|home|baby|dog|cat|large|small|mini|new|pro|edition|smart|speaker|fryer|air|headphones|earbuds|charger|cable|bottle|water|shoes|shirt|watch|lamp|table|chair|toy|toys|gift|men's|women's)\b/gi;
const ES = /\b(de|del|con|para|y|el|la|los|las|por|sin|unidades|pulgadas|mujer|hombre|niños|negro|blanco|juego|paquete)\b|[ñáéíóú¿¡]/gi;
export function looksEnglish(t: string): boolean {
  const en = (t.match(EN) || []).length, es = (t.match(ES) || []).length;
  const words = t.split(/\s+/).filter(w => /[a-z]/i.test(w)).length;
  return es === 0 ? en >= 2 || (en >= 1 && words >= 4) : en >= 3 && en > es * 2;
}
async function translateTitle(t: string): Promise<string> {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (key) {
    try {
      const client = new Anthropic({ apiKey: key });
      const res = await client.messages.create({
        model: 'claude-haiku-5-5', max_tokens: 400, output_config: { effort: 'low' },
        messages: [{ role: 'user', content: 'Traduce al español (Colombia) este título de producto para una página de ofertas. Que suene natural y corto. ' +
          'Deja igual las marcas, modelos, números, medidas y siglas (USB-C, LED, 4K…). No agregues nada ni uses comillas. Responde solo con el título traducido.\n\n' + t }],
      });
      const b = res.stop_reason === 'refusal' ? null : res.content.find(x => x.type === 'text');
      const out = b && b.type === 'text' ? b.text.trim().replace(/^["'«]|["'»]$/g, '') : '';
      if (out) return out;
    } catch (e) { console.error('traducir', e); }
  }
  // Sin llave de Claude: traductor gratuito (calidad aceptable).
  try {
    const r = await fetch('https://api.mymemory.translated.net/get?langpair=en|es&q=' + encodeURIComponent(t.slice(0, 450)));
    const j = await r.json();
    const s = String(j?.responseData?.translatedText || '');
    if (s && Number(j?.responseStatus) === 200 && !/MYMEMORY|QUERY LENGTH/i.test(s)) return dec(s);
  } catch (e) { console.error('mymemory', e); }
  return '';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);

  // Solo el equipo del panel.
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const base = Deno.env.get('SUPABASE_URL') || '';
  const key = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_PUBLISHABLE_KEY') || '';
  const h = { apikey: key, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  const who = token ? await fetch(base + '/auth/v1/user', { headers: h }).catch(() => null) : null;
  if (!who || !who.ok) return json({ ok: false, error: 'auth' }, 401);
  const staff = await fetch(base + '/rest/v1/rpc/is_staff', { method: 'POST', headers: h, body: '{}' }).then(r => r.ok ? r.json() : false).catch(() => false);
  if (staff !== true) return json({ ok: false, error: 'auth' }, 403);

  let url = '';
  try { url = String((await req.json()).url || ''); } catch { /* vacío */ }
  let target: URL;
  try { target = new URL(url); } catch { return json({ ok: false, error: 'url' }, 400); }
  if (target.protocol !== 'https:' || privateHost(target.hostname)) return json({ ok: false, error: 'url' }, 400);

  let page;
  try { page = await getPage(target); } catch { if (!DLS.test(target.hostname)) return json({ ok: false, error: 'fetch' }); page = { html: '', url: target.href, status: 0 }; }
  let host = target.hostname; try { host = new URL(page.url).hostname; } catch { /* igual */ }
  if (privateHost(host)) return json({ ok: false, error: 'url' }, 400);
  const blocked = page.status === 403 || page.status === 429 || page.status === 503 || /captcha|robot check|access denied|are you a human|cf-chl|just a moment/i.test(page.html.slice(0, 30000));

  let info: Info;
  if (DLS.test(target.hostname) || DLS.test(host)) {
    // dealseek: los datos del enlace mandan; título y foto de la página o, si no, de Amazon.
    const hash = parseDealHash(url) || parseDealHash(page.url), deal = parseDealseekPage(page.html);
    let meta = deal || parseGeneric(page.html, page.url);
    if (meta.title) meta.title = meta.title.replace(/\s*[|–-]\s*dealseek.*$/i, '');
    // Las fotos salen de Amazon (la galería completa del producto): dealseek ya trae la lista. Si no la trae,
    // se busca en Amazon; el banner de la página de dealseek solo se usa si Amazon no responde.
    if (hash && (meta.images || []).length < 2) { try { const ap = await getPage(new URL(hash.link!)); const am = parseAmazon(ap.html, ap.url); if (!deal) meta = merge(meta, am); if ((am.images || []).length > (deal?.images || []).length) { meta.images = am.images; if (am.image) meta.image = am.image; } } catch { /* sigue */ } }
    // Si el enlace trae precios mandan los del enlace; si no, todos los de la página (sin mezclar unos con otros).
    if (hash?.price_now) info = { ...hash, code: hash.code || meta.code || '', title: meta.title || '', image: meta.image || '', images: meta.images || [], expires_on: hash.expires_on || meta.expires_on, ok: true };
    else info = hash && !deal ? { ...meta, asin: hash.asin, link: hash.link, store: 'Amazon', ok: !!(meta.title || meta.price_now) } : meta;
  } else if (AMZ.test(host)) info = parseAmazon(page.html, page.url);
  else if (OFZ.test(host)) info = parseOfertu(page.html);
  else info = parseGeneric(page.html, page.url);
  if (blocked && !info.title && !info.price_now) return json({ ok: false, error: 'blocked', url: page.url });

  if (!info.price_now || !info.title) {
    try { info = merge(info, await askClaude(page.html, page.url, info)); } catch (e) { console.error('claude', e); }
  }
  if (info.title && looksEnglish(info.title)) {
    const tr = (await translateTitle(info.title)).slice(0, 200);
    if (tr && tr.toLowerCase() !== info.title.toLowerCase()) { info.title_orig = info.title; info.title = tr; info.translated = true; }
  }
  info.url = page.url;
  if (!info.ok) info.error = blocked ? 'blocked' : 'parse';
  return json(info);
});
