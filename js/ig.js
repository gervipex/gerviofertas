/* GerviOfertas: generador de imágenes para Instagram (solo panel de administración). */
(() => {
  'use strict';
  const CZ = window.CZ;
  const $ = id => document.getElementById(id);
  const FH = '"Space Grotesk", "Inter", system-ui, sans-serif';
  const FB = '"Inter", system-ui, sans-serif';

  const THEMES = {
    morado: { name: 'Morado', acc: '#7c3aed', soft: '#f3ecff', bg: ['#5b2d8c', '#2a1640', '#160b24'], glow: ['#c13dff55', '#ff3d8b44'], ink: '#ffffff', mute: '#d9c8ee', price: '#ffe14d', badge: '#e8293f', badgeInk: '#ffffff', cta: '#ffb020', ctaInk: '#241534', chip: '#ffffff22', dots: '#ffffff14' },
    fuego: { name: 'Fuego', acc: '#e8293f', soft: '#fff0ea', bg: ['#ff7a1a', '#e8293f', '#8e0f2a'], glow: ['#ffe14d66', '#ff3d8b55'], ink: '#ffffff', mute: '#ffe3d1', price: '#fff3a0', badge: '#ffe14d', badgeInk: '#a3112b', cta: '#ffffff', ctaInk: '#c2122f', chip: '#00000026', dots: '#ffffff1c' },
    noche: { name: 'Noche', acc: '#2747d6', soft: '#eaf0ff', bg: ['#1b2a6b', '#0e1538', '#070a1c'], glow: ['#3dd6ff44', '#7b5cff55'], ink: '#ffffff', mute: '#b9c4ee', price: '#5ef2c2', badge: '#5ef2c2', badgeInk: '#08122e', cta: '#5ef2c2', ctaInk: '#08122e', chip: '#ffffff1f', dots: '#ffffff12' },
    claro: { name: 'Claro', acc: '#e8293f', soft: '#fff1e4', bg: ['#fff7ee', '#ffe2c6', '#ffbf96'], glow: ['#ff8a3d55', '#ff3d8b40'], band: ['#ff7a3d', '#e8293f'], bandAcc: '#ffe14d', ink: '#241534', mute: '#6b5a73', price: '#e8293f', badge: '#241534', badgeInk: '#ffe14d', cta: '#e8293f', ctaInk: '#ffffff', chip: '#2415340f', dots: '#2415340d' }
  };
  const CTAS = { enlace: 'Toca el enlace 👇', bio: 'Link en la bio 🔗', desliza: 'Desliza hacia arriba ⬆️', dm: 'Escríbenos "QUIERO" 💬' };
  const LAYS = { clasico: 'Clásico', minimal: 'Minimal', bloque: 'Bloque', tarjeta: 'Tarjeta' };
  const FORMATS = { story: { w: 1080, h: 1920, name: 'Historia 9:16' }, post: { w: 1080, h: 1350, name: 'Publicación 4:5' } };

  let deal = null, sets = {}, rate = null, img = null, imgSrc = '', st = { theme: 'morado', cta: 'enlace', fmt: 'story', link: 'store', lay: 'clasico', bg: 'limpio' }, imgKey = '', ready = null;
  try { const o = JSON.parse(localStorage.getItem('ofx-ig') || '{}'); for (const k of Object.keys(st)) if (typeof o[k] === 'string') st[k] = o[k]; if (o.v !== 2) st.link = 'store'; } catch (e) {}
  if (!THEMES[st.theme]) st.theme = 'morado'; if (!CTAS[st.cta]) st.cta = 'enlace'; if (!FORMATS[st.fmt]) st.fmt = 'story'; if (!LAYS[st.lay]) st.lay = 'clasico';
  const saveSt = () => { try { localStorage.setItem('ofx-ig', JSON.stringify(Object.assign({ v: 2 }, st))); } catch (e) {} };

  /* ---------- utilidades de dibujo ---------- */
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : (c.moveTo(x + r, y), c.arcTo(x + w, y, x + w, y + h, r), c.arcTo(x + w, y + h, x, y + h, r), c.arcTo(x, y + h, x, y, r), c.arcTo(x, y, x + w, y, r)); c.closePath(); };
  const font = (c, w, s, f) => { c.font = w + ' ' + s + 'px ' + (f || FH); };
  const wrap = (c, text, maxW, maxLines) => {
    const words = String(text || '').replace(/\s+/g, ' ').trim().split(' '); const lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { const keep = lines.slice(0, maxLines); let l = keep[maxLines - 1]; while (l && c.measureText(l + '…').width > maxW) l = l.slice(0, -1); keep[maxLines - 1] = l.replace(/[\s,.;:-]+$/, '') + '…'; return keep; }
    return lines;
  };
  // Logo de GerviOfertas (etiqueta con llama), listo para dibujarlo en las historias.
  const LOGO = new Image(); LOGO.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="Lt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b7d"/><stop offset=".5" stop-color="#e8293f"/><stop offset="1" stop-color="#a5103a"/></linearGradient><linearGradient id="Lf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3d2e"/><stop offset=".55" stop-color="#ff9a1f"/><stop offset="1" stop-color="#ffe14d"/></linearGradient></defs><g transform="rotate(-14 55 50)"><path d="M25 34a8 8 0 0 1 8-8h34a8 8 0 0 1 6 2.8l17 21.5a6 6 0 0 1 0 7.4L73 79.2A8 8 0 0 1 67 82H33a8 8 0 0 1-8-8z" fill="#6e0b2a"/><path d="M22 30a8 8 0 0 1 8-8h34a8 8 0 0 1 6 2.8l17 21.5a6 6 0 0 1 0 7.4L70 75.2A8 8 0 0 1 64 78H30a8 8 0 0 1-8-8z" fill="url(#Lt)"/><circle cx="74" cy="50" r="5" fill="#1a0f28" stroke="#ffd3da" stroke-width="1.5"/><path d="M54.5 41.5A12.5 12.5 0 1 0 57 55H46.5" fill="none" stroke="#fff" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M26 2C33 10 40 15 38 26c-1 7-6 10-12 10-7 0-12-5-12-11 0-7 5-10 6-16 3 4 5 7 6 10 2-5 1-11 0-17z" fill="url(#Lf)"/><path d="M26 18c3 4 6 6 5 11-.5 3-3 5-5.5 5S20 32 20 29c0-3 2-4 3-7 1 2 2 3 2.5 4 .8-2 .8-5 .5-8z" fill="#fff6c8"/></svg>');
  const star = (c, x, y, rOut, rIn, n, rot) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? rIn : rOut, a = rot + i * Math.PI / n; c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); };
  const pill = (c, x, y, text, size, bg, ink, padX, align) => {
    font(c, '700', size, FB); const w = c.measureText(text).width + padX * 2, h = size * 1.9; const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    c.fillStyle = bg; rr(c, left, y, w, h, h / 2); c.fill(); c.fillStyle = ink; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(text, left + padX, y + h / 2 + 1); c.textBaseline = 'alphabetic'; return { w, h, left };
  };

  const loadImg = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; const t = setTimeout(() => ok(null), 9000); i.onload = () => { clearTimeout(t); ok(i.naturalWidth ? i : null); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = src; });
  const iconImg = d => { const svg = (CZ.ICON[d.category] || CZ.ICON.otros).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" '); return loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)); };
  async function getImage(d) {
    const u = d.image_url && /^https:\/\//.test(d.image_url) ? d.image_url : '';
    if (u) {
      let i = await loadImg(u); if (i) return { i, real: true };
      i = await loadImg('https://wsrv.nl/?url=' + encodeURIComponent(u) + '&w=1200&output=png'); if (i) return { i, real: true };
    }
    return { i: await iconImg(d), real: false };
  }

  const priceTxt = v => v === null || v === undefined || v === '' ? '' : rate ? CZ.cop(v, rate) : CZ.money(v);
  const siteUrl = d => { const p = location.pathname.replace(/admin(\.html)?\/?$/, ''); return location.origin + p + '#p-' + d.id; };
  const storeUrl = d => CZ.withTag(d.link, sets.affiliate_tag);
  const theLink = d => st.link === 'store' ? storeUrl(d) : siteUrl(d);

  /* Botón para el sticker de enlace (solo historias): un botón de color del tema, sin texto. En Instagram se pone encima
     el sticker de enlace en su estilo transparente y queda como un botón de verdad. Flechas a los lados lo señalan. */
  let ctaEnd = 0; // dónde termina el botón «Toca el enlace»: el botón del sticker va justo debajo
  function dock(c, W, H, T, dark) {
    const v = st.dock || 'cupon', w = 640, h = 156, x = (W - w) / 2, y = Math.min(ctaEnd ? ctaEnd + 34 : H - 238, H - h - 72), acc = T.acc || '#7c3aed', cy = y + h / 2, wh = st.dockC !== 'tema';
    c.save();
    // Blanco: cara lisa blanca para que el sticker blanco de Instagram se funda y no se note su borde.
    const face = () => { if (wh) return '#ffffff'; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(acc, .12)); g.addColorStop(1, shade(acc, -.22)); return g; };
    const glow = wh ? '#00000033' : acc + '99', edge = wh ? '#0000001a' : '#ffffff66';
    if (v === 'tecla') {
      // Tecla 3D: esquinas suaves y un borde de abajo más oscuro, como un botón que se puede hundir.
      const r = 26, d = 14;
      c.shadowColor = '#0006'; c.shadowBlur = 30; c.shadowOffsetY = 16; c.fillStyle = wh ? '#d3d8e2' : shade(acc, -.45); rr(c, x, y + d, w, h, r); c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = face(); rr(c, x, y, w, h, r); c.fill();
      if (!wh) { const hl = c.createLinearGradient(0, y, 0, y + h * .5); hl.addColorStop(0, '#ffffff59'); hl.addColorStop(1, '#ffffff00'); c.fillStyle = hl; rr(c, x + 5, y + 4, w - 10, h * .48, r - 4); c.fill(); }
      c.lineWidth = 2.5; c.strokeStyle = edge; rr(c, x + 1.5, y + 1.5, w - 3, h - 3, r - 1); c.stroke();
    } else if (v === 'cupon') {
      // Cupón: rectángulo con muescas a los lados y línea punteada por dentro.
      const r = 20, n = 26;
      c.shadowColor = glow; c.shadowBlur = 40; c.shadowOffsetY = 12;
      c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, cy - n); c.arc(x + w, cy, n, -Math.PI / 2, Math.PI / 2, true); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, cy + n); c.arc(x, cy, n, Math.PI / 2, -Math.PI / 2, true); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
      c.fillStyle = face(); c.fill(); c.shadowColor = 'transparent';
      c.lineWidth = 3; c.strokeStyle = edge; c.stroke();
    } else {
      // Inclinado: paralelogramo con brillo, estilo videojuego.
      const k = 34;
      c.shadowColor = wh ? '#00000033' : acc + 'aa'; c.shadowBlur = 44; c.shadowOffsetY = 12;
      c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w, y); c.lineTo(x + w - k, y + h); c.lineTo(x, y + h); c.closePath(); c.fillStyle = face(); c.fill(); c.shadowColor = 'transparent';
      if (!wh) { c.save(); c.clip(); const hl = c.createLinearGradient(0, y, 0, y + h * .5); hl.addColorStop(0, '#ffffff55'); hl.addColorStop(1, '#ffffff00'); c.fillStyle = hl; c.fillRect(x, y, w, h * .5);
      c.fillStyle = '#ffffff22'; c.beginPath(); c.moveTo(x + w * .62, y); c.lineTo(x + w * .72, y); c.lineTo(x + w * .64, y + h); c.lineTo(x + w * .54, y + h); c.fill(); c.restore(); }
      c.lineWidth = 3; c.strokeStyle = edge; c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w, y); c.lineTo(x + w - k, y + h); c.lineTo(x, y + h); c.closePath(); c.stroke();
    }
    const fc = dark ? '#ffffff' : acc;
    for (let i = 0; i < 3; i++) { const o = 34 + i * 30; c.globalAlpha = 1 - i * .28; [[x - o, 1], [x + w + o, -1]].forEach(([ax, dir]) => { c.beginPath(); c.moveTo(ax - dir * 12, cy - 18); c.lineTo(ax + dir * 8, cy); c.lineTo(ax - dir * 12, cy + 18); c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = fc; c.stroke(); }); }
    c.restore();
  }
  // Aclara (+) u oscurece (−) un color #rrggbb.
  const shade = (h, k) => { const n = parseInt(h.slice(1, 7), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };

  /* ---------- dibujo principal ---------- */
  function draw(cv) {
    const d = deal, T = THEMES[st.theme], F = FORMATS[st.fmt], W = F.w, H = F.h, story = st.fmt === 'story';
    cv.width = W; cv.height = H; const c = cv.getContext('2d'); ctaEnd = 0;
    if (st.lay !== 'clasico' && LAY[st.lay]) { c.save(); LAY[st.lay](c, d, T, W, H, story); c.restore(); if (story && st.dock !== 'no') dock(c, W, H, T, st.lay === 'tarjeta' ? T.ink === '#ffffff' : false); return; }
    const off = CZ.pct(d), hot = off > 50, M = 70;

    // Fondo
    const g = c.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, T.bg[0]); g.addColorStop(.55, T.bg[1]); g.addColorStop(1, T.bg[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    [[W * .9, H * .12, 520, T.glow[0]], [W * .05, H * .55, 600, T.glow[1]], [W * .8, H * .92, 460, T.glow[0]]].forEach(([x, y, r, col]) => { const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = rg; c.fillRect(0, 0, W, H); });
    c.save(); c.strokeStyle = T.dots; c.lineWidth = 26; for (let x = -H; x < W; x += 110) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H * .6, 0); c.stroke(); } c.restore();
    c.fillStyle = T.dots; for (let i = 0; i < 40; i++) { const x = (i * 271) % W, y = (i * 467) % H; c.beginPath(); c.arc(x, y, 4 + (i % 4) * 3, 0, 7); c.fill(); }

    // Cabecera: marca + tienda
    let y = story ? 96 : 60;
    if (LOGO.complete && LOGO.naturalWidth) c.drawImage(LOGO, M - 6, y - 16, 76, 76);
    else { c.fillStyle = '#e8293f'; star(c, M + 26, y + 26, 30, 21, 8, 0); c.fill(); }
    c.textAlign = 'left'; font(c, '700', 50); c.fillStyle = T.ink; c.fillText('Gervi', M + 78, y + 44);
    c.fillStyle = T.price; c.fillText('Ofertas', M + 78 + c.measureText('Gervi').width, y + 44);
    const store = d.store || 'Amazon'; if (!d._hmeta) pill(c, W - M, y + 2, '🛒 ' + store, 30, T.chip, T.ink, 26, 'right');
    y += story ? 110 : 90;

    // Cinta de urgencia
    const dl = d._hexp ? null : CZ.daysLeft(d.expires_on);
    const tag = hot ? '🔥 OFERTA RELÁMPAGO' : off >= 30 ? '⚡ SÚPER DESCUENTO' : '✨ OFERTA DEL DÍA';
    const fl = !!d.flash, fs = story ? 40 : 34, ftxt = 'OFERTA FLASH';
    const flashPill = () => { const p = pill(c, M, y, '      ' + ftxt, fs, '#ffd60a', '#1a1200', 30); const bh = fs * 1.15, bx = M + 30, by = y + (p.h - bh) / 2; c.save(); c.translate(bx, by); c.scale(bh / 24, bh / 24); c.fillStyle = '#1a1200'; c.beginPath(); c.moveTo(13.5, 2); c.lineTo(4, 13.6); c.lineTo(10.6, 13.6); c.lineTo(9.6, 22); c.lineTo(20, 9.8); c.lineTo(13.1, 9.8); c.closePath(); c.fill(); c.restore(); return p; };
    if (fl) { c.save(); c.shadowColor = '#ffd60a'; c.shadowBlur = 40; flashPill(); c.restore(); }
    const t1 = fl ? flashPill() : pill(c, M, y, tag, story ? 36 : 32, hot ? T.badge : T.ink, hot ? T.badgeInk : T.bg[1], 30);
    if (fl) { font(c, '600', story ? 30 : 26, FB); c.fillStyle = T.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Dura poco · ¡corre!', M + t1.w + 22, y + t1.h / 2 + 1); c.textBaseline = 'alphabetic'; }
    y += t1.h + (story ? 40 : 30);

    // Medir bloque inferior para saber cuánto espacio le queda a la foto
    const reserve = story ? 250 : 40; // espacio libre para el sticker de enlace de Instagram
    font(c, '700', story ? 62 : 52); const tl = wrap(c, d.title, W - M * 2, story ? 3 : 2); const tlh = (story ? 72 : 60);
    const hasPrice = d.price_now !== null && d.price_now !== undefined && d.price_now !== '';
    const ship = CZ.shipTxt(d.shipping, d.ship_cost, priceTxt);
    const bottomH = 34 + tl.length * tlh + (hasPrice ? (story ? 230 : 190) : 20) + (d.code ? 120 : 0) + (story ? 150 : 128);
    const photoH = Math.max(380, H - reserve - y - bottomH - 40);

    // Tarjeta de foto
    const px = M, pw = W - M * 2;
    c.save(); c.shadowColor = '#0006'; c.shadowBlur = 50; c.shadowOffsetY = 24; c.fillStyle = '#fff'; rr(c, px, y, pw, photoH, 44); c.fill(); c.restore();
    if (img) { c.save(); rr(c, px, y, pw, photoH, 44); c.clip(); const pad = 50, bw = pw - pad * 2, bh = photoH - pad * 2, s = Math.min(bw / img.width, bh / img.height); const iw = img.width * s, ih = img.height * s; c.drawImage(img, px + (pw - iw) / 2, y + (photoH - ih) / 2, iw, ih); c.restore(); }
    if (d.prime_only) pill(c, px + 28, y + 28, '⭐ SOLO PRIME', 30, '#0b63ce', '#fff', 26);
    if (ship) { const sp = pill(c, px + 28, y + photoH - 28 - 60, (d.shipping === 'costo' ? '📦 ' : '🚚 ') + ship, 30, d.shipping === 'costo' ? '#5d5866' : '#0a7d43', '#fff', 26); void sp; }
    if (dl !== null && dl >= 0 && dl <= 7) pill(c, px + pw - 28, y + photoH - 28 - 60, dl === 0 ? '⏰ ¡Último día!' : '⏰ Vence en ' + dl + (dl === 1 ? ' día' : ' días'), 30, '#e8293f', '#fff', 26, 'right');
    if (off > 0) {
      const bx = px + pw - 120, by = y + 70, r = story ? 150 : 128;
      c.save(); c.translate(bx, by); c.rotate(-.18); c.shadowColor = '#0007'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = T.badge; star(c, 0, 0, r, r * .82, 18, 0); c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = T.badgeInk + '55'; c.lineWidth = 5; c.setLineDash([10, 10]); c.beginPath(); c.arc(0, 0, r * .68, 0, 7); c.stroke(); c.setLineDash([]);
      c.fillStyle = T.badgeInk; c.textAlign = 'center'; font(c, '700', r * .55); c.fillText('-' + off + '%', 0, r * .14); font(c, '700', r * .2, FB); c.fillText(hot ? '🔥 OFF' : 'OFF', 0, r * .42); c.restore();
    }
    y += photoH + 46;

    // Título
    c.textAlign = 'left'; c.fillStyle = T.ink; font(c, '700', story ? 62 : 52);
    tl.forEach((l, i) => c.fillText(l, M, y + tlh * (i + 1) - 14)); y += tl.length * tlh + 20;

    // Precios
    if (hasPrice) {
      const was = d.price_was > Number(d.price_now) ? priceTxt(d.price_was) : '';
      if (was) { font(c, '500', story ? 42 : 36, FB); c.fillStyle = T.mute; const lab = 'Antes '; c.fillText(lab + was, M, y + 44); const lw = c.measureText(lab).width, ww = c.measureText(was).width; c.strokeStyle = T.badge === T.price ? T.mute : '#e8293f'; c.lineWidth = 6; c.beginPath(); c.moveTo(M + lw - 6, y + 30); c.lineTo(M + lw + ww + 6, y + 30); c.stroke();
        const save = rate ? CZ.cop(d.price_was - d.price_now, rate) : CZ.money(d.price_was - d.price_now); pill(c, W - M, y - 2, '💸 Ahorras ' + save, 30, '#0a7d43', '#fff', 24, 'right'); }
      y += was ? 60 : 10;
      font(c, '700', story ? 132 : 112); const now = priceTxt(d.price_now); c.fillStyle = T.price; c.save(); c.shadowColor = '#0005'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillText(now, M, y + (story ? 124 : 104)); c.restore();
      const nw = c.measureText(now).width; font(c, '700', 34, FB); c.fillStyle = T.mute; c.fillText(rate ? 'COP' : '', M + nw + 16, y + (story ? 120 : 100)); if (window.CZ.withTxt(d)) { font(c, '700', 30, FB); c.fillStyle = T.price; c.fillText(window.CZ.withTxt(d), M + nw + 16, y + (story ? 78 : 62)); }
      y += story ? 160 : 140;
    }

    // Código
    if (d.code) {
      const h = 96; c.save(); c.fillStyle = '#ffe14d'; rr(c, M, y, W - M * 2, h, 22); c.fill(); c.strokeStyle = '#241534'; c.lineWidth = 4; c.setLineDash([16, 12]); rr(c, M + 10, y + 10, W - M * 2 - 20, h - 20, 16); c.stroke(); c.restore();
      c.fillStyle = '#241534'; c.textBaseline = 'middle'; font(c, '600', 32, FB); c.textAlign = 'left'; c.fillText('✂️ Usa el código', M + 40, y + h / 2 + 2); font(c, '700', 50); c.textAlign = 'right'; c.fillText(d.code, W - M - 40, y + h / 2 + 2); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; y += h + 26;
    }

    // Llamado a la acción
    const ctaY = story ? H - reserve - 130 : H - 150;
    c.save(); c.shadowColor = T.cta; c.shadowBlur = 40; pill(c, W / 2, ctaY, CTAS[st.cta], story ? 50 : 44, T.cta, T.ctaInk, 54, 'center'); c.restore();
    const cp = pill(c, W / 2, ctaY, CTAS[st.cta], story ? 50 : 44, T.cta, T.ctaInk, 54, 'center'); ctaEnd = ctaY + cp.h;

    // Pie
    c.textAlign = 'center'; c.fillStyle = T.mute; font(c, '500', 26, FB);
    c.fillText('Precio sujeto a cambios · GerviOfertas', W / 2, H - (story ? 34 : 36));
    c.textAlign = 'left';
    if (story && st.dock !== 'no') dock(c, W, H, T, T.ink === '#ffffff');
  }


  /* ---------- estilos nuevos: Minimal, Bloque y Tarjeta ----------
     Todos muestran lo mismo: marca, tienda, oferta flash o urgencia, % de descuento, foto, título, precio antes/ahora,
     cuánto ahorras, envío, vencimiento, cupón, código y el botón. En historia dejan libre abajo la zona del sticker de enlace. */
  const bolt = (c, x, y, h, col) => { c.save(); c.translate(x, y); c.scale(h / 24, h / 24); c.fillStyle = col; c.beginPath(); c.moveTo(13.5, 2); c.lineTo(4, 13.6); c.lineTo(10.6, 13.6); c.lineTo(9.6, 22); c.lineTo(20, 9.8); c.lineTo(13.1, 9.8); c.closePath(); c.fill(); c.restore(); };
  const facts = d => {
    const out = [], ship = CZ.shipTxt(d.shipping, d.ship_cost, priceTxt), dl = d._hexp ? null : CZ.daysLeft(d.expires_on), cup = CZ.cupOf ? CZ.cupOf(d) : null;
    if (d.prime_only) out.push(['⭐', 'Precio solo con Prime']);
    if (ship) out.push([d.shipping === 'costo' ? '📦' : '🚚', ship]);
    if (d.casillero) out.push(['📮', 'Envío por casillero']);
    if (dl !== null && dl >= 0 && dl <= 7) out.push(['⏰', dl === 0 ? 'Termina hoy' : dl === 1 ? 'Termina mañana' : 'Termina en ' + dl + ' días']);
    if (cup) out.push(['✂️', cup.off ? 'Cupón −' + CZ.cupTxt(cup) + ' en Amazon' : 'Aplica el cupón en Amazon']);
    return out;
  };
  const info = d => {
    const off = CZ.pct(d), hasP = d.price_now !== null && d.price_now !== undefined && d.price_now !== '';
    const was = hasP && d.price_was > Number(d.price_now) ? priceTxt(d.price_was) : '', now = hasP ? priceTxt(d.price_now) : '';
    const save = was ? (rate ? CZ.cop(d.price_was - d.price_now, rate) : CZ.money(d.price_was - d.price_now)) : '';
    const tag = d.flash ? 'OFERTA FLASH' : off > 50 ? 'OFERTA RELÁMPAGO' : off >= 30 ? 'SÚPER DESCUENTO' : 'OFERTA DEL DÍA';
    return { off, now, was, save, tag, with: CZ.withTxt(d) || '', store: d._hmeta ? '' : d.store || 'Amazon', facts: facts(d) };
  };
  // Foto centrada dentro de un recuadro (con margen).
  const photo = (c, x, y, w, h, pad) => { if (!img) return null; const bw = w - pad * 2, bh = h - pad * 2, s = Math.min(bw / img.width, bh / img.height), iw = img.width * s, ih = img.height * s, r = { x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih }; c.drawImage(img, r.x, r.y, iw, ih); return r; };
  // Quita el fondo blanco de la foto (lo vuelve transparente) para que el producto quede integrado al fondo elegido.
  // Se hace pixel a pixel una sola vez por foto; funciona igual en todos los teléfonos (antes se usaba «multiplicar», que algunos no dibujan).
  const cutCache = new WeakMap(); // una sola vez por foto, también cuando el carrusel dibuja varias
  const cutout = im => {
    if (!im) return im; if (cutCache.has(im)) return cutCache.get(im) || im;
    let out = null;
    try {
      const s = Math.min(1, 1000 / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * s)), h = Math.max(1, Math.round(im.height * s));
      if (w < 8 || h < 8) return im;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
      const D = x.getImageData(0, 0, w, h), p = D.data;
      for (let i = 0; i < p.length; i += 4) { const m = Math.min(p[i], p[i + 1], p[i + 2]); if (m >= 248) p[i + 3] = 0; else if (m > 228) p[i + 3] = Math.round(p[i + 3] * (248 - m) / 20); }
      x.putImageData(D, 0, 0); out = cv;
    } catch (e) { out = null; }
    cutCache.set(im, out); return out || im;
  };
  // «Escenario» para la foto: luz suave, un círculo del color del tema detrás y sombra en el piso.
  // La foto se mezcla (multiplicar): el fondo blanco de las fotos de Amazon desaparece y el producto queda integrado, sin verse pegado.
  const stage = (c, x, y, w, h, T, pad) => {
    const mode = st.bg || 'limpio';
    c.save(); rr(c, x, y, w, h, 0); c.clip();
    const cx = x + w / 2; pad = Math.round(pad * .55);
    if (mode === 'limpio') { c.fillStyle = '#ffffff'; c.fillRect(x, y, w, h); }
    else if (mode === 'degradado') { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, T.soft); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(x, y, w, h); }
    else { c.fillStyle = T.acc; c.globalAlpha = .3; c.fillRect(x, y, w, h); c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.globalAlpha = .55; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
    let r = null; if (img) { const bw = w - pad * 2, bh = h - pad * 2, s = Math.min(bw / img.width, bh / img.height); r = { w: img.width * s, h: img.height * s }; r.x = x + (w - r.w) / 2; r.y = y + (h - r.h) / 2; }
    if (r) { const fy = Math.min(y + h - 14, r.y + r.h * .95), fw = r.w * .4; const sg = c.createRadialGradient(cx, fy, 0, cx, fy, fw); sg.addColorStop(0, '#00000026'); sg.addColorStop(1, '#00000000'); c.save(); c.translate(cx, fy); c.scale(1, .14); c.translate(-cx, -fy); c.fillStyle = sg; c.beginPath(); c.arc(cx, fy, fw, 0, 7); c.fill(); c.restore(); }
    const keepImg = img; img = cutout(img); photo(c, x, y, w, h, pad); img = keepImg; c.restore();
  };
  const brand = (c, x, y, ink, acc, size) => { if (LOGO.complete && LOGO.naturalWidth) c.drawImage(LOGO, x - 4, y - size * .9, size * 1.5, size * 1.5); font(c, '700', size); c.textAlign = 'left'; c.fillStyle = ink; c.fillText('Gervi', x + size * 1.5, y + size * .35); c.fillStyle = acc; c.fillText('Ofertas', x + size * 1.5 + c.measureText('Gervi').width, y + size * .35); };
  // Etiqueta de arriba: flash (amarilla con rayo) o la urgencia normal.
  const topTag = (c, d, I, x, y, size, bg, ink, align) => {
    if (d.flash) { const p = pill(c, x, y, '      ' + I.tag, size, '#ffd60a', '#1a1200', size * .8, align); bolt(c, p.left + size * .8, y + (p.h - size * 1.1) / 2, size * 1.1, '#1a1200'); return p; }
    return pill(c, x, y, I.tag, size, bg, ink, size * .8, align);
  };
  const chipsRow = (c, list, x, y, maxW, size, bg, ink, border) => {
    let cx = x, cy = y; const h = size * 2;
    for (const [ic, t] of list) { font(c, '600', size, FB); const txt = ic + ' ' + t, w = c.measureText(txt).width + size * 1.4; if (cx + w > x + maxW && cx > x) { cx = x; cy += h + 12; }
      c.fillStyle = bg; rr(c, cx, cy, w, h, h / 2); c.fill(); if (border) { c.strokeStyle = border; c.lineWidth = 2; c.stroke(); } c.fillStyle = ink; c.textBaseline = 'middle'; c.fillText(txt, cx + size * .7, cy + h / 2 + 1); c.textBaseline = 'alphabetic'; cx += w + 12; }
    return list.length ? cy + h - y : 0;
  };
  const chipsH = (c, list, maxW, size) => { let cx = 0, rows = list.length ? 1 : 0; for (const [ic, t] of list) { font(c, '600', size, FB); const w = c.measureText(ic + ' ' + t).width + size * 1.4; if (cx + w > maxW && cx > 0) { cx = 0; rows++; } cx += w + 12; } return rows ? rows * size * 2 + (rows - 1) * 12 : 0; };
  const codeBox = (c, d, x, y, w, h, bg, ink, line) => {
    c.save(); c.fillStyle = bg; rr(c, x, y, w, h, 22); c.fill(); c.strokeStyle = line; c.lineWidth = 3; c.setLineDash([14, 10]); rr(c, x + 8, y + 8, w - 16, h - 16, 16); c.stroke(); c.restore();
    c.fillStyle = ink; c.textBaseline = 'middle'; c.textAlign = 'left'; font(c, '600', h * .3, FB); c.fillText('✂️ Código', x + 34, y + h / 2 + 1);
    const off = d.code_off ? ' · −' + (d.code_type === 'usd' ? priceTxt(d.code_off) : d.code_off + '%') : '';
    c.textAlign = 'right'; font(c, '700', h * .46); c.fillText(d.code + off, x + w - 34, y + h / 2 + 2); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  };
  const cta = (c, x, y, w, h, bg, ink, glow) => { ctaEnd = y + h; c.save(); if (glow) { c.shadowColor = bg; c.shadowBlur = 40; } c.fillStyle = bg; rr(c, x, y, w, h, h / 2); c.fill(); c.restore(); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; font(c, '700', h * .4); c.fillText(CTAS[st.cta], x + w / 2, y + h / 2 + 2); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
  const foot = (c, W, y, col) => { c.textAlign = 'center'; c.fillStyle = col; font(c, '500', 24, FB); c.fillText('Precio sujeto a cambios · GerviOfertas', W / 2, y); c.textAlign = 'left'; };
  const priceBlock = (c, I, x, y, ink, mute, acc, big) => {
    // Precio grande + «antes» tachado a la derecha + cuánto ahorras debajo. Devuelve la altura usada.
    if (!I.now) return 0;
    c.textAlign = 'left'; font(c, '700', big); c.fillStyle = ink; c.fillText(I.now, x, y + big * .86); const nw = c.measureText(I.now).width;
    if (rate) { font(c, '700', big * .26, FB); c.fillStyle = mute; c.fillText('COP', x + nw + 12, y + big * .84); }
    let h = big;
    if (I.was) { font(c, '500', big * .3, FB); c.fillStyle = mute; const t = 'Antes ' + I.was; c.fillText(t, x, y + big + big * .36); const lw = c.measureText('Antes ').width, ww = c.measureText(I.was).width; c.strokeStyle = mute; c.lineWidth = 3; c.beginPath(); c.moveTo(x + lw, y + big + big * .25); c.lineTo(x + lw + ww, y + big + big * .25); c.stroke();
      font(c, '700', big * .3, FB); c.fillStyle = acc; c.fillText('Ahorras ' + I.save, x + c.measureText(t).width + 26 + 0, y + big + big * .36); h += big * .5; }
    if (I.with) { font(c, '700', big * .24, FB); c.fillStyle = acc; c.fillText(I.with, x, y + h + big * .3); h += big * .36; }
    return h;
  };
  const LAY = {
    // Minimal: fondo claro y limpio, foto grande, todo en una columna con mucho aire.
    minimal(c, d, T, W, H, story) {
      const I = info(d), A = T.acc, M = 72, ink = '#16121d', mute = '#6f6878';
      c.fillStyle = '#fbfaf8'; c.fillRect(0, 0, W, H); c.fillStyle = A; c.fillRect(0, 0, W, 14);
      let y = story ? 110 : 76; brand(c, M, y, ink, A, 40);
      if (I.store) { font(c, '600', 28, FB); c.textAlign = 'right'; c.fillStyle = mute; c.fillText(I.store.toUpperCase(), W - M, y + 14); c.textAlign = 'left'; }
      y += story ? 70 : 50;
      const reserve = story ? 250 : 0, ctaH = story ? 112 : 96;
      font(c, '700', story ? 56 : 48); const tl = wrap(c, d.title, W - M * 2, 2), tlh = story ? 66 : 56;
      const ch = chipsH(c, I.facts, W - M * 2, story ? 30 : 26), big = story ? 136 : 108;
      const bottom = tl.length * tlh + 30 + (I.now ? big + (I.was ? big * .5 : 0) + (I.with ? big * .36 : 0) + 30 : 0) + (ch ? ch + 34 : 0) + (d.code ? (story ? 104 : 90) + 30 : 0) + ctaH + 40 + reserve + (story ? 60 : 84);
      const ph = Math.max(360, H - y - bottom);
      c.save(); rr(c, M, y, W - M * 2, ph, 40); c.clip(); stage(c, M, y, W - M * 2, ph, T, 64); c.restore();
      topTag(c, d, I, M + 28, y + 28, story ? 30 : 26, ink, '#ffffff');
      if (I.off > 0) { const r = story ? 112 : 92, cx = W - M - r + 10, cy = y + ph - r + 10; c.save(); c.shadowColor = A + '66'; c.shadowBlur = 30; c.fillStyle = A; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.restore(); c.fillStyle = '#fff'; c.textAlign = 'center'; font(c, '700', r * .62); c.fillText('−' + I.off + '%', cx, cy + r * .16); font(c, '700', r * .2, FB); c.fillText('DESCUENTO', cx, cy + r * .5); c.textAlign = 'left'; }
      y += ph + 40;
      c.fillStyle = ink; font(c, '700', story ? 56 : 48); tl.forEach((l, i) => c.fillText(l, M, y + tlh * (i + 1) - 12)); y += tl.length * tlh + 30;
      if (I.now) y += priceBlock(c, I, M, y, ink, mute, A, big) + 30;
      if (ch) { chipsRow(c, I.facts, M, y, W - M * 2, story ? 30 : 26, '#ffffff', ink, '#e4e0da'); y += ch + 34; }
      if (d.code) { const h = story ? 104 : 90; codeBox(c, d, M, y, W - M * 2, h, T.soft, ink, A); y += h + 30; }
      cta(c, M, y + 10, W - M * 2, ctaH, A, '#ffffff', false);
      foot(c, W, H - (story ? 40 : 28), '#a49eaa');
    },
    // Bloque: arriba un bloque de color con el descuento gigante; abajo blanco con la foto montada encima.
    bloque(c, d, T, W, H, story) {
      const I = info(d), A = T.acc, M = 70, ink = '#16121d', mute = '#6f6878';
      const topH = story ? 640 : 430, pw = story ? 470 : 330, px = W - M - pw, py = topH - pw * (story ? .5 : .62);
      const g = c.createLinearGradient(0, 0, W, topH); const BD = T.band || T.bg, BA = T.bandAcc || T.price; g.addColorStop(0, BD[0]); g.addColorStop(1, BD[1]); c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = g; c.fillRect(0, 0, W, topH);
      let y = story ? 100 : 66; brand(c, M, y, '#ffffff', BA, 40);
      if (I.store) { font(c, '700', 28, FB); c.textAlign = 'right'; c.fillStyle = '#ffffffcc'; c.fillText('🛒 ' + I.store, W - M, y + 14); c.textAlign = 'left'; }
      y += story ? 70 : 46; topTag(c, d, I, M, y, story ? 32 : 26, '#ffffff', BD[1]);
      y += story ? 96 : 70;
      // Descuento gigante a la izquierda, sin chocar con la foto
      const maxW = px - M - 24; let fs = story ? 220 : 160; const big0 = I.off > 0 ? '−' + I.off + '%' : (I.now || '¡Oferta!');
      font(c, '700', fs); while (c.measureText(big0).width > maxW && fs > 60) { fs -= 6; font(c, '700', fs); }
      c.fillStyle = '#ffffff'; c.fillText(big0, M - 4, y + fs * .82);
      if (I.off > 0) { font(c, '700', story ? 32 : 26, FB); c.fillStyle = BA; c.fillText('DE DESCUENTO', M, y + fs * .82 + (story ? 54 : 42)); }
      c.save(); c.shadowColor = '#0004'; c.shadowBlur = 50; c.shadowOffsetY = 20; c.fillStyle = '#ffffff'; rr(c, px, py, pw, pw, 44); c.fill(); c.restore(); c.save(); rr(c, px, py, pw, pw, 44); c.clip(); stage(c, px, py, pw, pw, T, 40); c.restore();
      const reserve = story ? 250 : 0, ctaH = story ? 108 : 88;
      y = Math.max(py + pw, topH) + (story ? 46 : 30);
      font(c, '700', story ? 54 : 44); const tl = wrap(c, d.title, W - M * 2, 2), tlh = story ? 64 : 52;
      c.fillStyle = ink; tl.forEach((l, i) => c.fillText(l, M, y + tlh * (i + 1) - 12)); y += tl.length * tlh + 24;
      const big = story ? 124 : 92; if (I.now) y += priceBlock(c, I, M, y, A, mute, '#0a7d43', big) + 26;
      const cs = story ? 28 : 24, ch = chipsH(c, I.facts, W - M * 2, cs); if (ch) { chipsRow(c, I.facts, M, y, W - M * 2, cs, T.soft, ink); y += ch + 26; }
      if (d.code) { const h = story ? 96 : 80; codeBox(c, d, M, y, W - M * 2, h, '#fff6cc', ink, '#16121d'); y += h + 26; }
      cta(c, M, Math.max(y, H - reserve - ctaH - (story ? 70 : 50)), W - M * 2, ctaH, ink, '#ffffff', false);
      foot(c, W, H - (story ? 40 : 22), '#a49eaa');
    },
    // Tarjeta: fondo de color del tema y una tarjeta blanca flotante con todo adentro, como un cupón.
    tarjeta(c, d, T, W, H, story) {
      const I = info(d), A = T.acc, ink = '#16121d', mute = '#6f6878';
      const g = c.createLinearGradient(0, 0, W * .5, H); g.addColorStop(0, T.bg[0]); g.addColorStop(1, T.bg[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const rg = c.createRadialGradient(W * .85, H * .1, 0, W * .85, H * .1, 700); rg.addColorStop(0, T.glow[0]); rg.addColorStop(1, '#0000'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
      let y = story ? 104 : 70; brand(c, 70, y, T.ink, T.price, 40);
      topTag(c, d, I, W - 70, y - 30, story ? 28 : 24, T.ink, T.bg[1], 'right');
      y += story ? 66 : 46;
      const reserve = story ? 250 : 0, ctaH = story ? 108 : 92, X = 56, CW = W - X * 2, P = 44;
      font(c, '700', story ? 52 : 44); const tl = wrap(c, d.title, CW - P * 2, 2), tlh = story ? 60 : 52;
      const big = story ? 130 : 100, ch = chipsH(c, I.facts, CW - P * 2, story ? 28 : 24), codeH = d.code ? (story ? 118 : 100) : 0;
      const inner = tl.length * tlh + 24 + (I.now ? big + (I.was ? big * .5 : 0) + (I.with ? big * .36 : 0) + 24 : 0) + (ch ? ch + 24 : 0);
      const CH = H - y - reserve - ctaH - (story ? 90 : 96) - 30;
      const ph = Math.max(300, CH - inner - codeH - P * 2);
      c.save(); c.shadowColor = '#0007'; c.shadowBlur = 60; c.shadowOffsetY = 26; c.fillStyle = '#ffffff'; rr(c, X, y, CW, CH, 48); c.fill(); c.restore();
      c.save(); rr(c, X, y, CW, CH, 48); c.clip();
      stage(c, X, y, CW, ph, T, 60);
      if (I.off > 0) { c.save(); c.translate(X + CW, y); c.rotate(Math.PI / 4); const rh = story ? 84 : 70; c.fillStyle = A; c.fillRect(-260, 118, 520, rh); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; font(c, '700', story ? 46 : 38); c.fillText('−' + I.off + '%', 0, 118 + rh / 2 + 2); c.restore(); }
      c.restore();
      if (I.store) pill(c, X + 24, y + ph - 70, '🛒 ' + I.store, 26, '#ffffffee', ink, 22);
      let iy = y + ph + P - 6; const ix = X + P;
      c.fillStyle = ink; font(c, '700', story ? 52 : 44); tl.forEach((l, i) => c.fillText(l, ix, iy + tlh * (i + 1) - 12)); iy += tl.length * tlh + 24;
      if (I.now) iy += priceBlock(c, I, ix, iy, A, mute, '#0a7d43', big) + 24;
      if (ch) { chipsRow(c, I.facts, ix, iy, CW - P * 2, story ? 28 : 24, T.soft, ink); iy += ch + 24; }
      if (d.code) { // talón del cupón con perforación
        const ty = y + CH - codeH; c.save(); c.strokeStyle = '#d9d4cc'; c.lineWidth = 4; c.setLineDash([12, 12]); c.beginPath(); c.moveTo(X + 40, ty); c.lineTo(X + CW - 40, ty); c.stroke(); c.restore();
        const holeBg = c.createLinearGradient(0, 0, W * .5, H); holeBg.addColorStop(0, T.bg[0]); holeBg.addColorStop(1, T.bg[2]); c.fillStyle = holeBg; c.beginPath(); c.arc(X, ty, 24, 0, 7); c.arc(X + CW, ty, 24, 0, 7); c.fill();
        c.fillStyle = mute; c.textBaseline = 'middle'; font(c, '600', 30, FB); c.fillText('✂️ Usa el código', ix, ty + codeH / 2); c.fillStyle = ink; c.textAlign = 'right'; font(c, '700', story ? 54 : 46);
        const off = d.code_off ? '  −' + (d.code_type === 'usd' ? priceTxt(d.code_off) : d.code_off + '%') : ''; c.fillText(d.code + off, X + CW - P, ty + codeH / 2 + 2); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      }
      cta(c, 70, y + CH + (story ? 44 : 34), W - 140, ctaH, T.cta, T.ctaInk, true);
      foot(c, W, H - (story ? 40 : 24), T.mute);
    }
  };

  /* ---------- publicaciones (carrusel para el feed) ----------
     Varias promociones en una sola publicación 4:5: portada + una imagen por promoción + cierre. Instagram acepta hasta 20 imágenes. */
  const COVERS = { collage: 'Collage', lista: 'Lista', destacada: 'Destacada' };
  const PW = 1080, PH = 1350;
  const fondo = (c, W, H, T) => {
    const g = c.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, T.bg[0]); g.addColorStop(.55, T.bg[1]); g.addColorStop(1, T.bg[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    [[W * .9, H * .1, 520, T.glow[0]], [W * .05, H * .6, 600, T.glow[1]]].forEach(([x, y, r, col]) => { const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = rg; c.fillRect(0, 0, W, H); });
    c.save(); c.strokeStyle = T.dots; c.lineWidth = 26; for (let x = -H; x < W; x += 110) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H * .6, 0); c.stroke(); } c.restore();
  };
  // Producto recortado (sin fondo blanco) centrado en un recuadro, con sombrita en el piso.
  const prod = (c, im, x, y, w, h, pad) => {
    if (!im) return; const cu = cutout(im), bw = w - pad * 2, bh = h - pad * 2, s = Math.min(bw / cu.width, bh / cu.height), iw = cu.width * s, ih = cu.height * s, cx = x + w / 2, fy = y + (h + ih) / 2 - 4;
    const sg = c.createRadialGradient(cx, fy, 0, cx, fy, iw * .42); sg.addColorStop(0, '#00000024'); sg.addColorStop(1, '#00000000'); c.save(); c.translate(cx, fy); c.scale(1, .14); c.translate(-cx, -fy); c.fillStyle = sg; c.beginPath(); c.arc(cx, fy, iw * .42, 0, 7); c.fill(); c.restore();
    c.drawImage(cu, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  };
  const fitFont = (c, txt, maxW, size, min, w, f) => { font(c, w || '700', size, f); while (c.measureText(txt).width > maxW && size > min) { size -= 2; font(c, w || '700', size, f); } return size; };
  const offBadge = (c, x, y, r, off, T) => { c.save(); c.translate(x, y); c.rotate(-.16); c.shadowColor = '#0006'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fillStyle = T.badge; star(c, 0, 0, r, r * .84, 16, 0); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = T.badgeInk; c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, '-' + off + '%', r * 1.5, r * .62, 20); c.fillText('-' + off + '%', 0, 2); c.restore(); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
  const today = () => { const t = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); };
  const swipe = (c, x, y, txt, size, bg, ink) => { c.save(); c.shadowColor = bg; c.shadowBlur = 36; pill(c, x, y, txt, size, bg, ink, size * 1.2, 'center'); c.restore(); return pill(c, x, y, txt, size, bg, ink, size * 1.2, 'center'); };
  const COV = {
    // Collage: título grande y hasta 4 productos en recuadros blancos.
    collage(c, L, T, o) {
      const W = PW, H = PH, M = 64, n = L.length; fondo(c, W, H, T);
      brand(c, M, 92, T.ink, T.price, 40); pill(c, W - M, 56, '🛒 ' + (o.store || 'Amazon'), 28, T.chip, T.ink, 24, 'right');
      let y = 196; font(c, '700', 30, FB); c.fillStyle = T.price; c.fillText(o.kicker.toUpperCase(), M, y);
      fitFont(c, o.title, W - M * 2, 100, 56); c.fillStyle = T.ink; c.fillText(o.title, M, y + 100); y += 150;
      const k = Math.min(n, 4), cols = k === 1 ? 1 : 2, rows = Math.ceil(k / cols), gap = 26, top = y, bot = H - 150, cw = (W - M * 2 - gap * (cols - 1)) / cols, chh = (bot - top - gap * (rows - 1)) / rows;
      L.slice(0, k).forEach((e, i) => {
        const x = M + (i % cols) * (cw + gap), yy = top + Math.floor(i / cols) * (chh + gap), w = k === 3 && i === 2 ? W - M * 2 : cw;
        c.save(); c.shadowColor = '#0005'; c.shadowBlur = 34; c.shadowOffsetY = 14; c.fillStyle = '#fff'; rr(c, x, yy, w, chh, 34); c.fill(); c.restore();
        c.save(); rr(c, x, yy, w, chh, 34); c.clip(); prod(c, e.im, x, yy, w, chh - 50, 34); c.restore();
        if (e.I.now) pill(c, x + 20, yy + chh - 74, e.I.now, 30, '#16121d', '#fff', 22);
        if (e.I.off > 0) offBadge(c, x + w - 62, yy + 62, 58, e.I.off, T);
      });
      swipe(c, W / 2, H - 116, n > 4 ? '+' + (n - 4) + ' más · Desliza ➜' : 'Desliza para verlas ➜', 36, T.cta, T.ctaInk);
    },
    // Lista: encabezado de color y una fila por promoción con foto, precio y descuento. Sirve sola como publicación.
    lista(c, L, T, o) {
      const W = PW, H = PH, M = 56, BD = T.band || T.bg, BA = T.bandAcc || T.price, topH = 330;
      c.fillStyle = '#f6f3ef'; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, W, topH); g.addColorStop(0, BD[0]); g.addColorStop(1, BD[1]); c.fillStyle = g; c.fillRect(0, 0, W, topH);
      brand(c, M + 8, 88, '#ffffff', BA, 38); if (o.store) { font(c, '700', 26, FB); c.textAlign = 'right'; c.fillStyle = '#ffffffcc'; c.fillText('🛒 ' + o.store, W - M - 8, 100); c.textAlign = 'left'; }
      const ts = fitFont(c, o.title, W - M * 2 - 16, 84, 52); c.fillStyle = '#ffffff'; c.fillText(o.title, M + 8, 214);
      font(c, '700', 28, FB); c.fillStyle = BA; c.fillText(o.kicker.toUpperCase(), M + 8, 214 + 56); void ts;
      const k = Math.min(L.length, 5), top = topH - 40, bot = H - 140, gap = 16, rh = Math.min(200, (bot - top - gap * (k - 1)) / k);
      L.slice(0, k).forEach((e, i) => {
        const y = top + i * (rh + gap), x = M, w = W - M * 2, th = rh - 24;
        c.save(); c.shadowColor = '#0002'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = '#fff'; rr(c, x, y, w, rh, 28); c.fill(); c.restore();
        c.fillStyle = T.soft; rr(c, x + 12, y + 12, th, th, 20); c.fill(); prod(c, e.im, x + 12, y + 12, th, th, 12);
        c.fillStyle = T.acc; c.beginPath(); c.arc(x + 30, y + 30, 22, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; font(c, '700', 24); c.fillText(i + 1, x + 30, y + 31); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        const tx = x + th + 40, tw = w - th - 40 - 170;
        font(c, '600', 30, FB); c.fillStyle = '#16121d'; wrap(c, e.d.title, tw, 2).forEach((l, j) => c.fillText(l, tx, y + 52 + j * 38));
        let px = tx; if (e.I.now) { font(c, '700', 46); c.fillStyle = T.acc; c.fillText(e.I.now, tx, y + rh - 26); px += c.measureText(e.I.now).width + 16;
          if (e.I.was) { font(c, '500', 26, FB); c.fillStyle = '#8a8392'; c.fillText(e.I.was, px, y + rh - 30); const ww = c.measureText(e.I.was).width; c.strokeStyle = '#8a8392'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(px - 2, y + rh - 39); c.lineTo(px + ww + 2, y + rh - 39); c.stroke(); px += ww + 16; } }
        if (e.d.code) { font(c, '700', 20, FB); if (px + c.measureText('🎟️ ' + e.d.code).width + 28 <= tx + tw + 20) pill(c, px, y + rh - 64, '🎟️ ' + e.d.code, 20, '#ffe14d', '#241534', 14); }
        if (e.I.off > 0) { const bw = 136, bh = 70; c.fillStyle = T.acc; rr(c, x + w - bw - 20, y + (rh - bh) / 2, bw, bh, 18); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; font(c, '700', 40); c.fillText('-' + e.I.off + '%', x + w - 20 - bw / 2, y + rh / 2 + 2); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }
      });
      const more = L.length - k; swipe(c, W / 2, H - 112, (more > 0 ? '+' + more + ' más · ' : '') + 'Desliza y guarda 🔖', 34, '#16121d', '#ffffff');
    },
    // Destacada: la mejor promoción en grande, el descuento gigante y las demás en circulitos abajo.
    destacada(c, L, T, o) {
      const W = PW, H = PH, M = 64, e = L[0]; fondo(c, W, H, T);
      brand(c, M, 92, T.ink, T.price, 40); if (o.store) pill(c, W - M, 56, '🛒 ' + o.store, 28, T.chip, T.ink, 24, 'right');
      fitFont(c, o.title, W - M * 2, 92, 54); c.fillStyle = T.ink; c.fillText(o.title, M, 236);
      font(c, '700', 30, FB); c.fillStyle = T.price; c.fillText(o.kicker.toUpperCase(), M, 290);
      const R = 262, cx = W / 2 + 40, cy = 610;
      c.save(); c.shadowColor = '#0006'; c.shadowBlur = 60; c.shadowOffsetY = 20; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.restore();
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); prod(c, e.im, cx - R, cy - R, R * 2, R * 2, 96); c.restore();
      if (e.I.off > 0) offBadge(c, M + 120, 450, 112, e.I.off, T);
      let y = cy + R + 64; font(c, '700', 42); c.fillStyle = T.ink; c.textAlign = 'center'; const tl = wrap(c, e.d.title, W - M * 2 - 40, 1); c.fillText(tl[0], W / 2, y);
      if (e.I.now) { y += 72; font(c, '700', 64); c.fillStyle = T.price; c.fillText(e.I.now, W / 2, y); }
      c.textAlign = 'left';
      const rest = L.slice(1, 5), more = L.length - 1 - rest.length, r = 54, gap = 24, tot = rest.length * (r * 2 + gap) + (more > 0 ? r * 2 + gap : 0) - gap; let x = W / 2 - tot / 2 + r; const by = H - 222;
      rest.forEach(q => { c.save(); c.shadowColor = '#0005'; c.shadowBlur = 18; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, by, r, 0, 7); c.fill(); c.restore(); c.save(); c.beginPath(); c.arc(x, by, r, 0, 7); c.clip(); prod(c, q.im, x - r, by - r, r * 2, r * 2, 18); c.restore(); x += r * 2 + gap; });
      if (more > 0) { c.fillStyle = T.chip; c.beginPath(); c.arc(x, by, r, 0, 7); c.fill(); c.fillStyle = T.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; font(c, '700', 40); c.fillText('+' + more, x, by + 2); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }
      swipe(c, W / 2, H - 120, L.length > 1 ? 'Desliza: ' + L.length + ' ofertas ➜' : 'Desliza ➜', 36, T.cta, T.ctaInk);
    }
  };
  // Última imagen del carrusel: invita a guardar, compartir y seguir.
  function closing(c, T, o) {
    const W = PW, H = PH; fondo(c, W, H, T);
    if (LOGO.complete && LOGO.naturalWidth) c.drawImage(LOGO, W / 2 - 110, 120, 220, 220);
    c.textAlign = 'center'; font(c, '700', 60); c.fillStyle = T.ink; c.fillText('Gervi', W / 2 - c.measureText('Ofertas').width / 2, 420); c.fillStyle = T.price; c.fillText('Ofertas', W / 2 + c.measureText('Gervi').width / 2, 420);
    font(c, '700', 84); c.fillStyle = T.ink; c.fillText('¿Te gustaron?', W / 2, 590); c.textAlign = 'left';
    const rows = [['🔖', 'Guarda esta publicación'], ['📤', 'Compártela con quien la necesita'], ['🔔', 'Síguenos para más ofertas cada día']];
    rows.forEach(([ic, t], i) => { const y = 670 + i * 118, x = 120, w = W - 240; c.fillStyle = T.chip; rr(c, x, y, w, 96, 48); c.fill(); font(c, '700', 44, FB); c.fillStyle = T.ink; c.textBaseline = 'middle'; c.fillText(ic, x + 34, y + 50); font(c, '600', 36, FB); c.fillText(t, x + 110, y + 50); c.textBaseline = 'alphabetic'; });
    swipe(c, W / 2, 1060, '🔗 Todos los links en la bio', 44, T.cta, T.ctaInk);
    c.textAlign = 'center'; font(c, '600', 30, FB); c.fillStyle = T.mute; c.fillText(o.site, W / 2, H - 90); font(c, '500', 24, FB); c.fillText('Precios sujetos a cambios', W / 2, H - 48); c.textAlign = 'left';
  }
  // Pestaña «desliza» en el borde derecho de cada promoción (menos en la última imagen).
  const tab = (c, W, H, T, txt) => { const h = 120, y = H * .44; c.save(); c.shadowColor = '#0005'; c.shadowBlur = 20; c.fillStyle = T.cta; rr(c, W - 58, y, 90, h, 30); c.fill(); c.restore(); c.fillStyle = T.ctaInk; c.textAlign = 'center'; c.textBaseline = 'middle'; font(c, '700', 64, FB); c.fillText('›', W - 30, y + h / 2 - 10); font(c, '700', 20, FB); c.fillText(txt, W - 30, y + h / 2 + 36); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
  const P = { cover: 'collage', closing: true, title: '', n: 0, auto: 5 };
  try { const o = JSON.parse(localStorage.getItem('ofx-igp') || '{}'); if (COVERS[o.cover]) P.cover = o.cover; if (typeof o.closing === 'boolean') P.closing = o.closing; } catch (e) {}
  const saveP = () => { try { localStorage.setItem('ofx-igp', JSON.stringify({ cover: P.cover, closing: P.closing })); } catch (e) {} };
  const postTitle = n => P.title.trim() || (n === 1 ? 'La oferta de hoy' : 'Top ' + n + ' ofertas de hoy');
  // Dibuja todas las imágenes del carrusel. Devuelve una lista de lienzos (canvas) de 1080×1350.
  async function slides(list, settings, o) {
    o = Object.assign({ cover: P.cover, closing: P.closing }, o || {});
    const keep = Object.assign({}, st); Object.assign(st, { fmt: 'post', cta: 'bio' }); if (o.lay) st.lay = o.lay; if (o.theme) st.theme = o.theme;
    const T = THEMES[st.theme], out = [], E = [];
    try {
      for (const d of list) { const real = await prepare(d, settings); E.push({ d: deal, im: img, I: info(deal), real }); }
      const opts = { title: o.title || postTitle(list.length), kicker: 'Elegidas para ti · ' + today(), date: today(), store: E[0] && E[0].I.store, site: location.host + location.pathname.replace(/admin(\.html)?\/?$/, '') };
      const cv0 = document.createElement('canvas'); cv0.width = PW; cv0.height = PH; COV[o.cover](cv0.getContext('2d'), E, T, opts); out.push(cv0);
      E.forEach((e, i) => { deal = e.d; img = e.im; const cv = document.createElement('canvas'); draw(cv); const c = cv.getContext('2d'); if (i < E.length - 1 || o.closing) tab(c, PW, PH, T, (i + 2) + '/' + (E.length + 1 + (o.closing ? 1 : 0))); out.push(cv); });
      if (o.closing) { const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; closing(cv.getContext('2d'), T, opts); out.push(cv); }
    } finally { Object.assign(st, keep); }
    out.missing = E.filter(e => !e.real).length;
    return out;
  }
  // Texto para pegar en la publicación: todas las promociones numeradas, un solo link (la bio) y hashtags.
  function postCaption(list, title) {
    const N = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
    const L = ['🔥 ' + (title || postTitle(list.length)).toUpperCase() + ' 🔥', 'Desliza ➡️ y guarda 🔖 para no perderlas.', ''];
    list.forEach((d0, i) => {
      const d = CZ.showDeal(d0), I = info(d); let t = String(d.title || '').replace(/\s+/g, ' ').trim(); if (t.length > 70) t = t.slice(0, 68).replace(/[\s,.;:-]+\S*$/, '') + '…';
      L.push((N[i] || (i + 1) + '.') + ' ' + t);
      const bits = []; if (I.now) bits.push('💰 ' + I.now + (rate ? ' COP' : '') + (I.was ? ' (antes ' + I.was + ')' : '')); if (I.off > 0) bits.push('-' + I.off + '%'); if (bits.length) L.push('    ' + bits.join(' · '));
      if (d.code) L.push('    🎟️ Código: ' + d.code); if (d.prime_only) L.push('    ⭐ Solo Prime'); if (d.casillero) L.push('    📮 Por casillero');
    });
    if (list.some(d => CZ.showDeal(d)._tax)) L.push('', '🧾 Precios con el impuesto aproximado incluido');
    L.push('', '🔗 Los links de todas están en la bio: ' + location.host + location.pathname.replace(/admin(\.html)?\/?$/, ''), '');
    const cats = [...new Set(list.map(d => CZ.catName ? CZ.catName(d.category) : '').filter(Boolean))].slice(0, 3).map(n => '#' + n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''));
    L.push(['#gerviofertas', '#ofertas', '#descuentos', '#amazon', '#ofertasdeldia', '#colombia'].concat(cats.filter(h => h.length > 3 && h !== '#otros')).join(' '));
    return L.join('\n');
  }

  /* ---------- texto para la publicación ---------- */
  function caption(d) {
    const off = CZ.pct(d), ship = CZ.shipTxt(d.shipping, d.ship_cost, priceTxt), now = priceTxt(d.price_now), was = d.price_was > Number(d.price_now) ? priceTxt(d.price_was) : '';
    const L = [];
    if (d.flash) L.push('⚡ OFERTA FLASH · dura poco, ¡corre! ⚡');
    if (d.prime_only) L.push('⭐ SOLO PRIME · este precio es solo para miembros Prime');
    L.push((off > 50 ? '🔥 ' : '✨ ') + d.title);
    if (off > 0) L.push('💥 ' + off + '% de descuento');
    if (now) L.push('💰 ' + (was ? 'Antes ' + was + (rate ? ' COP' : '') + ' → ' : '') + 'Ahora ' + now + (rate ? ' COP' : '') + (window.CZ.withTxt(d) ? ' ' + window.CZ.withTxt(d) : ''));
    if (now && d._tax) L.push('🧾 Incluye el impuesto aproximado');
    if (d.code) L.push('🎟️ Código: ' + d.code);
    if (ship) L.push('🚚 ' + ship);
    if (d.casillero) L.push('📮 Envío por casillero: Amazon no lo envía directo a Colombia');
    const dl = d._hexp ? null : CZ.daysLeft(d.expires_on); if (dl !== null && dl >= 0 && dl <= 7) L.push('⏰ ' + (dl === 0 ? '¡Termina hoy!' : 'Termina en ' + dl + (dl === 1 ? ' día' : ' días')));
    L.push(''); L.push('👉 ' + theLink(d)); L.push('');
    L.push('#gerviofertas #ofertas #descuentos #' + String(d._hmeta ? 'compras' : d.store || 'Amazon').toLowerCase().replace(/[^a-z0-9]/g, '') + ' #promociones #colombia');
    return L.join('\n');
  }

  /* ---------- diálogo ---------- */
  function ui() {
    if ($('dlg-ig')) return $('dlg-ig');
    const dl = document.createElement('dialog'); dl.id = 'dlg-ig'; dl.className = 'igdlg';
    dl.innerHTML = '<div class="ig-wrap"><div class="ig-prev"><div class="ig-frame"><canvas id="ig-cv" width="1080" height="1920"></canvas><div class="ig-sticker" id="ig-st" title="Aquí va el sticker de enlace (no sale en la imagen)">Zona para el sticker de enlace</div></div><p class="meta" id="ig-note"></p></div>' +
      '<div class="ig-side"><h2 style="font-size:20px">📸 Imagen para Instagram</h2><p class="meta">Solo tú la ves. Descárgala y publícala desde tu Instagram.</p>' +
      '<fieldset class="ig-opt"><legend>Estilo</legend><div class="ig-chips ig-lay" id="ig-lay">' + Object.entries(LAYS).map(([k, t]) => '<button type="button" data-lay="' + k + '">' + t + '</button>').join('') + '</div></fieldset>' +
      '<fieldset class="ig-opt"><legend>Colores</legend><div class="ig-chips" id="ig-th">' + Object.entries(THEMES).map(([k, t]) => '<button type="button" data-th="' + k + '" style="--a:' + t.bg[0] + ';--b:' + t.bg[2] + '"><i></i>' + t.name + '</button>').join('') + '</div></fieldset>' +
      '<label>Formato<select id="ig-fmt">' + Object.entries(FORMATS).map(([k, f]) => '<option value="' + k + '">' + f.name + '</option>').join('') + '</select></label>' +
      '<label>Mensaje del botón<select id="ig-cta">' + Object.entries(CTAS).map(([k, t]) => '<option value="' + k + '">' + t + '</option>').join('') + '</select></label>' +
      '<label>Enlace a compartir<select id="ig-link"><option value="store">Directo a la oferta (con tu ID de afiliado)</option><option value="site">Página de la promo en GerviOfertas</option></select></label>' +
      '<button type="button" class="btn ig-share" id="ig-sh">📤 Compartir en Instagram</button><p class="meta" style="margin-top:-6px">Copia el link y abre el menú para compartir con la imagen lista. En computador la descarga.</p>' +
      '<div class="ig-acts"><button type="button" class="btn alt" id="ig-dl">⬇️ Descargar PNG</button><button type="button" class="btn alt" id="ig-cl">🔗 Copiar enlace</button><button type="button" class="btn alt" id="ig-cp">📝 Copiar texto</button></div>' +
      '<details class="ig-help"><summary>¿Cómo la publico?</summary><ol><li>Toca <b>Compartir en Instagram</b> y elige Instagram → Historia. El link ya queda copiado.</li><li>Toca el ícono de stickers → <b>Enlace</b>, pega el link y ponlo en la zona libre de abajo.</li><li>Para una publicación normal usa el formato 4:5, pega el texto copiado y deja el link en tu bio.</li></ol></details>' +
      '<form method="dialog"><button class="btn alt" style="width:100%">Cerrar</button></form></div></div>';
    document.body.appendChild(dl);
    const re = () => { saveSt(); render(); };
    $('ig-th').addEventListener('click', e => { const b = e.target.closest('[data-th]'); if (b) { st.theme = b.dataset.th; re(); } });
    $('ig-lay').addEventListener('click', e => { const b = e.target.closest('[data-lay]'); if (b) { st.lay = b.dataset.lay; re(); } });
    $('ig-fmt').addEventListener('change', e => { st.fmt = e.target.value; re(); });
    $('ig-cta').addEventListener('change', e => { st.cta = e.target.value; re(); });
    $('ig-link').addEventListener('change', e => { st.link = e.target.value; saveSt(); });
    $('ig-sh').addEventListener('click', () => shareCanvas($('ig-cv')));
    $('ig-dl').addEventListener('click', download);
    $('ig-cp').addEventListener('click', () => copy(caption(deal), 'Texto copiado'));
    $('ig-cl').addEventListener('click', () => copy(theLink(deal), 'Enlace copiado'));
    return dl;
  }
  // Los avisos deben verse encima de la ventana abierta.
  const host = () => document.querySelector('dialog[open]') || document.body;
  const toast = m => { const t = $('toast'); if (t && t.parentNode !== host()) host().appendChild(t); CZ.toast(m); };
  const clip = async t => {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; }
  };
  const copy = async (t, msg) => { if (await clip(t)) toast(msg); else window.prompt('Copia el texto:', t); };
  function render() {
    const cv = $('ig-cv'); draw(cv);
    const story = st.fmt === 'story'; $('ig-st').hidden = !story; cv.parentNode.style.aspectRatio = story ? '9 / 16' : '4 / 5';
    $('ig-th').querySelectorAll('[data-th]').forEach(b => b.setAttribute('aria-pressed', b.dataset.th === st.theme));
    $('ig-lay').querySelectorAll('[data-lay]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lay === st.lay));
    ready = null; toBlob(cv).then(b => { ready = b; }).catch(() => {});
  }
  const fileName = () => 'gerviofertas-' + String(deal.title || 'oferta').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '-' + st.fmt + '.png';
  const toBlob = cv => new Promise((ok, no) => { try { cv.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/png'); } catch (e) { no(e); } });
  // Publicaciones en JPG: es el formato que Instagram acepta para el Feed (con PNG algunos celulares no muestran esa opción).
  const toJpg = cv => new Promise((ok, no) => { try { cv.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/jpeg', .92); } catch (e) { no(e); } });
  const saveBlob = (b, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  async function download() {
    try { saveBlob(ready || await toBlob($('ig-cv')), fileName()); toast('Imagen descargada'); }
    catch (e) { toast('La foto no permite descargar. Cambia el link de la imagen o súbela como archivo.'); }
  }

  /* ---------- compartir con un toque ---------- */
  const MSG = 'Link copiado ✅ En Instagram agrega el sticker de Enlace y pega';
  async function sendFile(blob, name, onOk) {
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); toast(MSG); if (onOk) onOk(); return 'shared'; }
      catch (e) {
        if (e && e.name === 'AbortError') return 'cancel';
        if (e && e.name === 'NotAllowedError') { retryBar(blob, name, onOk); return 'retry'; }
      }
    }
    saveBlob(blob, name); toast('Imagen descargada y link copiado ✅ Súbela a Instagram y pega el link en el sticker'); if (onOk) onOk(); return 'download';
  }
  function retryBar(blob, name, onOk) {
    let o = $('ig-retry'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'ig-retry'; o.className = 'igoffer';
    o.innerHTML = '<span>La imagen está lista.</span><button class="btn" type="button">📤 Compartir ahora</button><button class="x" type="button" aria-label="Cerrar">✕</button>';
    o.querySelector('.btn').onclick = () => { o.remove(); sendFile(blob, name, onOk); };
    o.querySelector('.x').onclick = () => o.remove();
    host().appendChild(o);
  }
  async function shareCanvas(cv) {
    const copied = clip(theLink(deal));
    let b; try { b = ready || await toBlob(cv); } catch (e) { return toast('La foto no permite compartir. Súbela como archivo en Editar.'); }
    const id = deal.id; await copied; return sendFile(b, fileName(), () => markDone(id));
  }
  async function prepare(d, settings) {
    deal = CZ.showDeal(d); sets = settings || {};
    try { await Promise.all([document.fonts.load('700 60px "Space Grotesk"'), document.fonts.load('500 30px "Inter"'), document.fonts.load('700 30px "Inter"')]); } catch (e) {}
    const key = (d.image_url || '') + '|' + d.category;
    const [r, im] = await Promise.all([CZ.copRate(sets).catch(() => null), imgKey === key && img ? Promise.resolve({ i: img, real: !!d.image_url }) : getImage(d)]);
    rate = r; img = im.i; imgKey = key; return im.real;
  }
  // Un toque desde la lista: usa las últimas opciones elegidas.
  async function quick(d, settings) {
    usePref();
    toast('Preparando la imagen…');
    deal = CZ.showDeal(d); sets = settings || {};
    const copied = clip(theLink(d));
    await prepare(d, settings); const cv = document.createElement('canvas'); draw(cv);
    let b; try { b = await toBlob(cv); } catch (e) { return toast('La foto no permite compartir. Súbela como archivo en Editar.'); }
    await copied; return sendFile(b, fileName(), () => markDone(d.id));
  }

  // Estilo y colores guardados en Ajustes › Apariencia: son los que vienen elegidos cada vez.
  const usePref = () => { const f = B.opts && B.opts.pref, p = typeof f === 'function' ? f() : f; if (p) { if (LAYS[p.lay]) st.lay = p.lay; if (THEMES[p.theme]) st.theme = p.theme; if (p.bg) st.bg = p.bg; st.dock = ['cupon', 'tecla', 'inclinado', 'no'].includes(p.dock) ? p.dock : 'cupon'; st.dockC = p.dockC === 'tema' ? 'tema' : 'blanco'; if (COVERS[p.cov]) P.cover = p.cov; if (p.end) P.closing = p.end !== 'no'; P.auto = Number(p.n) || 5; } };
  // Vista previa para Ajustes: dibuja una promoción con el estilo y colores dados, sin cambiar lo elegido.
  let sampleN = 0;
  async function sample(cv, d, o) {
    const n = ++sampleN; await prepare(d, o.settings || sets); if (n !== sampleN) return; // solo dibuja el último pedido
    const keep = Object.assign({}, st); Object.assign(st, { lay: o.lay, theme: o.theme, bg: o.bg || 'limpio', fmt: o.fmt || 'story', dock: ['cupon', 'tecla', 'inclinado', 'no'].includes(o.dock) ? o.dock : 'cupon', dockC: o.dockC === 'tema' ? 'tema' : 'blanco' }); try { draw(cv); } finally { Object.assign(st, keep); }
  }
  async function open(d, settings) {
    usePref(); const dl = ui(); $('ig-note').textContent = 'Preparando la imagen…';
    $('ig-fmt').value = st.fmt; $('ig-cta').value = st.cta; $('ig-link').value = st.link;
    if (!dl.open) dl.showModal();
    const real = await prepare(d, settings);
    render();
    $('ig-note').textContent = real ? 'Vista previa. La imagen final mide ' + FORMATS[st.fmt].w + '×' + FORMATS[st.fmt].h + ' px.' : 'No se pudo cargar la foto del producto; se usa un ícono. Puedes cambiar el link de la imagen en Editar.';
  }

  /* ---------- ventana de la publicación (carrusel) ---------- */
  const PG = { list: [], all: [], sets: {}, cvs: [], files: null, n: 0, skip: new Set(), auto: 5 };
  function postUI() {
    if ($('dlg-igp')) return $('dlg-igp');
    const dl = document.createElement('dialog'); dl.id = 'dlg-igp'; dl.className = 'igdlg igp';
    dl.innerHTML = '<div class="ig-wrap"><div class="ig-prev"><div class="igp-strip" id="igp-strip"></div><div class="igp-dots" id="igp-dots"></div><p class="meta" id="igp-note"></p></div>' +
      '<div class="ig-side"><h2 style="font-size:20px">🖼️ Publicación para Instagram</h2><p class="meta" id="igp-sub"></p>' +
      '<fieldset class="ig-opt" id="igp-nw" hidden><legend>¿Cuántas promociones?</legend><div class="ig-chips ig-lay" id="igp-n">' + [3, 4, 5, 6, 7, 8].map(n => '<button type="button" data-n="' + n + '">' + n + '</button>').join('') + '</div></fieldset>' +
      '<fieldset class="ig-opt"><legend>Portada</legend><div class="ig-chips ig-lay" id="igp-cov">' + Object.entries(COVERS).map(([k, t]) => '<button type="button" data-cov="' + k + '">' + t + '</button>').join('') + '</div></fieldset>' +
      '<label>Título de la portada<input id="igp-tt" maxlength="40" placeholder="Top 5 ofertas de hoy"></label>' +
      '<fieldset class="ig-opt"><legend>Colores</legend><div class="ig-chips" id="igp-th">' + Object.entries(THEMES).map(([k, t]) => '<button type="button" data-th="' + k + '" style="--a:' + t.bg[0] + ';--b:' + t.bg[2] + '"><i></i>' + t.name + '</button>').join('') + '</div></fieldset>' +
      '<fieldset class="ig-opt"><legend>Estilo de cada promoción</legend><div class="ig-chips ig-lay" id="igp-lay">' + Object.entries(LAYS).map(([k, t]) => '<button type="button" data-lay="' + k + '">' + t + '</button>').join('') + '</div></fieldset>' +
      '<label class="igp-ck"><input type="checkbox" id="igp-end"> Agregar imagen final «¿Te gustaron?»</label>' +
            '<button type="button" class="btn alt" id="igp-other" hidden>🔄 Cambiar por otras promociones</button>' +
      '<button type="button" class="btn ig-share" id="igp-sh" disabled>Preparando…</button><button type="button" class="linkbtn igp-rev" id="igp-rev"></button><p class="meta" style="margin-top:-6px">En el celular abre el menú para compartir con todas las imágenes y el texto ya copiado. En computador las descarga.</p>' +
      '<div class="ig-acts"><button type="button" class="btn alt" id="igp-dl">⬇️ Descargar imágenes</button><button type="button" class="btn alt" id="igp-cp">📝 Copiar texto</button></div>' +
      '<label>Texto de la publicación<textarea id="igp-tx" rows="8"></textarea></label>' +
      '<details class="ig-help"><summary>¿Cómo la publico?</summary><ol><li>Toca <b>Compartir</b> y elige Instagram → <b>Feed</b> (publicación). Si no aparece, descarga las imágenes y en Instagram toca <b>+</b> → Publicación → <b>Seleccionar varias</b>.</li><li>Pega el texto (ya quedó copiado).</li><li>En las publicaciones los links no se pueden tocar: deja tu página en la bio de Instagram.</li><li>Si en Instagram las imágenes salen en desorden, toca <b>Descargar imágenes</b> y en Instagram elígelas tú en orden: las promociones llevan su número (2/8, 3/8…) en la pestaña del borde.</li></ol></details>' +
      '<form method="dialog"><button class="btn alt" style="width:100%">Cerrar</button></form></div></div>';
    document.body.appendChild(dl);
    let tt = null; const re = () => { saveSt(); saveP(); postRender(); };
    $('igp-cov').addEventListener('click', e => { const b = e.target.closest('[data-cov]'); if (b) { P.cover = b.dataset.cov; re(); } });
    $('igp-th').addEventListener('click', e => { const b = e.target.closest('[data-th]'); if (b) { st.theme = b.dataset.th; re(); } });
    $('igp-lay').addEventListener('click', e => { const b = e.target.closest('[data-lay]'); if (b) { st.lay = b.dataset.lay; re(); } });
    $('igp-end').addEventListener('change', e => { P.closing = e.target.checked; re(); });
    $('igp-tt').addEventListener('input', e => { P.title = e.target.value; clearTimeout(tt); tt = setTimeout(postRender, 400); });
    $('igp-strip').addEventListener('scroll', () => { const s = $('igp-strip'), i = Math.round(s.scrollLeft / Math.max(1, s.clientWidth)); $('igp-dots').querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
    $('igp-n').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; PG.auto = +b.dataset.n; PG.skip = new Set(); const r = autoPick(PG.auto, PG.skip); if (r.list.length) post(r.list, PG.sets, true); });
    $('igp-other').addEventListener('click', () => { PG.list.forEach(d => PG.skip.add(d.id)); const r = autoPick(PG.auto, PG.skip); if (!r.list.length) { PG.skip.clear(); return toast('No hay más promociones nuevas: estas son las que quedan'); } post(r.list, PG.sets, true); });
    $('igp-sh').addEventListener('click', postShare);
    $('igp-rev').addEventListener('click', () => { const v = !revOn(); try { localStorage.setItem('ofx-igp-rev', v ? '1' : ''); } catch (e) {} revPaint(); toast(v ? 'Listo: se mandan al revés para que en tu Instagram la portada quede primero' : 'Listo: se mandan en el orden normal'); });
    $('igp-dl').addEventListener('click', postDownload);
    $('igp-cp').addEventListener('click', () => copy($('igp-tx').value, 'Texto copiado'));
    return dl;
  }
  async function postRender() {
    const n = ++PG.n, sh = $('igp-sh'); sh.disabled = true; sh.textContent = 'Preparando…'; PG.files = null;
    $('igp-cov').querySelectorAll('[data-cov]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cov === P.cover));
    $('igp-th').querySelectorAll('[data-th]').forEach(b => b.setAttribute('aria-pressed', b.dataset.th === st.theme));
    $('igp-lay').querySelectorAll('[data-lay]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lay === st.lay));
    revPaint(); $('igp-end').checked = P.closing; $('igp-tt').placeholder = postTitle(PG.list.length);
    const cvs = await slides(PG.list, PG.sets); if (n !== PG.n) return;
    PG.cvs = cvs; const strip = $('igp-strip'); strip.innerHTML = ''; cvs.forEach(cv => { const f = document.createElement('div'); f.className = 'igp-slide'; f.appendChild(cv); strip.appendChild(f); });
    $('igp-dots').innerHTML = cvs.map((_, i) => '<i' + (i ? '' : ' class="on"') + '></i>').join('');
    if (!$('igp-tx').dataset.edited) $('igp-tx').value = postCaption(PG.list, P.title.trim());
    $('igp-note').textContent = cvs.length + ' imágenes de 1080×1350 px. Desliza para verlas.' + (cvs.missing ? ' ' + cvs.missing + (cvs.missing === 1 ? ' foto no cargó' : ' fotos no cargaron') + ' y se usa un ícono.' : '');
    try { const bl = await Promise.all(cvs.map(cv => toJpg(cv))); if (n !== PG.n) return; const t0 = Date.now() - bl.length * 1000; PG.files = bl.map((b, i) => new File([b], 'gerviofertas-publicacion-' + String(i + 1).padStart(2, '0') + '.jpg', { type: 'image/jpeg', lastModified: t0 + i * 1000 })); sh.disabled = false; sh.textContent = '📤 Compartir en Instagram'; }
    catch (e) { sh.textContent = 'Alguna foto no permite compartir'; }
  }
  // Algunos celulares le pasan las imágenes a Instagram al revés. Si pasa, se invierte el orden una vez y queda guardado.
  const revOn = () => { try { return localStorage.getItem('ofx-igp-rev') === '1'; } catch (e) { return false; } };
  const revPaint = () => { const b = $('igp-rev'); if (b) b.textContent = revOn() ? '🔁 Orden invertido para tu celular (toca para volver al normal)' : '🔁 ¿En Instagram la portada no quedó primero? Toca aquí'; };
  // El celular deja compartir como máximo 10 imágenes de una vez (Chrome en Android). Con portada y cierre: hasta 8 promociones.
  const MAXP = 8, MAXF = 10;
  async function postShare() {
    if (!PG.files) return;
    const files = (revOn() ? PG.files.slice().reverse() : PG.files).slice(0, MAXF);
    if (!(navigator.share && navigator.canShare)) { await clip($('igp-tx').value); return postDownload(); } // computador: descarga
    if (!navigator.canShare({ files })) return shareFail('este navegador no deja compartir estas imágenes');
    // Primero se abre el menú (el toque del usuario solo vale para eso); el texto se copia mientras tanto.
    const copied = clip($('igp-tx').value);
    try { await navigator.share({ files }); await copied; toast('Texto copiado ✅ En Instagram pégalo en la descripción'); markPosted(); }
    catch (e) {
      if (e && e.name === 'AbortError') return;
      if (e && e.name === 'NotAllowedError') return postRetry();
      shareFail((e && (e.message || e.name)) || 'error');
    }
  }
  // Si el celular pide otro toque, se ofrece una barra para compartir de nuevo (no se descarga sola).
  function postRetry() {
    let o = $('ig-retry'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'ig-retry'; o.className = 'igoffer';
    o.innerHTML = '<span>Las imágenes están listas.</span><button class="btn" type="button">📤 Compartir ahora</button><button class="x" type="button" aria-label="Cerrar">✕</button>';
    o.querySelector('.btn').onclick = () => { o.remove(); postShare(); };
    o.querySelector('.x').onclick = () => o.remove();
    host().appendChild(o);
  }
  function shareFail(why) { toast('No se pudo abrir el menú para compartir (' + why + '). Usa «Descargar imágenes».'); }
  async function postDownload() {
    if (!PG.files) return; for (const f of PG.files) { saveBlob(f, f.name); await new Promise(r => setTimeout(r, 350)); }
    markPosted(); toast(PG.files.length + ' imágenes descargadas ✅');
  }
  // Promociones que ya salieron en una publicación. Igual que las historias en lote: se guardan en la base
  // (tabla ig_posts) y no se repiten hasta que salgan todas. Sin la tabla se guardan en este dispositivo.
  const POSTED_KEY = 'ofx-igp-done';
  const localPosted = () => { try { const o = JSON.parse(localStorage.getItem(POSTED_KEY) || '{}'); return new Map(Object.entries(o)); } catch (e) { return new Map(); } };
  const saveLocal = m => { try { localStorage.setItem(POSTED_KEY, JSON.stringify(Object.fromEntries(m))); } catch (e) {} };
  const useDb = () => !!(B.opts && B.opts.markPost && B.opts.postOk && B.opts.postOk());
  const posted = () => useDb() ? B.opts.posted() : localPosted();
  const markPosted = () => { const ids = PG.list.map(d => d.id); if (useDb()) B.opts.markPost(ids); else { const m = localPosted(), t = new Date().toISOString(); ids.forEach(id => m.set(id, t)); saveLocal(m); } };
  const resetPosted = ids => { if (useDb()) return B.opts.resetPosts(ids); const m = localPosted(); ids.forEach(id => m.delete(id)); saveLocal(m); };
  // Publicación automática: elige sola las más candentes (descuento, ahorro, clics, me gusta, código, novedad y urgencia)
  // entre las que todavía no han salido en una publicación. Cuando ya salieron todas, empieza otra ronda.
  function autoPick(n, skip) {
    const old = posted(), H = new Map(PG.all.map(d => [d.id, hotInfo(d)]));
    const rank = PG.all.slice().sort((a, b) => H.get(b.id).score - H.get(a.id).score);
    let fresh = rank.filter(d => !old.has(d.id) && !skip.has(d.id)), round = false;
    if (!fresh.length && !skip.size) { round = true; resetPosted(rank.map(d => d.id)); fresh = rank; }
    return { list: fresh.slice(0, n), left: fresh.length, round, done: PG.all.filter(d => old.has(d.id)).length };
  }
  async function autoPost(all, settings, opts, n) {
    B.opts = Object.assign({}, B.opts || {}, opts || {}); B.sets = settings || {}; usePref(); PG.all = all || []; PG.auto = n || P.auto || 5; PG.skip = new Set();
    if (!PG.all.length) return toast('No hay promociones publicadas y vigentes');
    const r = autoPick(PG.auto, PG.skip);
    if (!r.list.length) return toast('No quedan promociones nuevas para publicar');
    if (r.round) toast('Ya habían salido todas en publicaciones: empezamos una nueva ronda 🔁');
    post(r.list, settings, true);
  }
  function autoNote() {
    const old = posted(), done = PG.all.filter(d => old.has(d.id)).length, left = PG.all.length - done;
    return ' Elegidas solas: las más candentes que todavía no han salido en una publicación (' + done + ' de ' + PG.all.length + ' ya salieron, quedan ' + left + ').';
  }
  async function post(list, settings, auto) {
    usePref(); PG.isAuto = !!auto; PG.list = (list || []).slice(0, MAXP); PG.sets = settings || {}; P.title = '';
    const dl = postUI(); $('igp-tt').value = ''; delete $('igp-tx').dataset.edited; $('igp-tx').oninput = e => { e.target.dataset.edited = '1'; };
    $('igp-sub').textContent = PG.list.length + (PG.list.length === 1 ? ' promoción' : ' promociones') + ' en una sola publicación (carrusel).' + (list.length > MAXP ? ' Se usan las primeras ' + MAXP + '.' : '') + (auto ? autoNote() : '');
    $('igp-other').hidden = !auto; $('igp-nw').hidden = !auto; $('igp-n').querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === PG.auto));
    $('igp-strip').innerHTML = '<div class="igp-slide igp-wait">Preparando…</div>'; $('igp-dots').innerHTML = '';
    if (!dl.open) dl.showModal(); postRender();
  }

  // Vista previa para Ajustes › Apariencia: solo la portada, con la portada, estilo y colores dados.
  let coverN = 0;
  async function sampleCover(cv, list, o) {
    const n = ++coverN, E = [];
    for (const d of list.slice(0, 10)) { await prepare(d, o.settings || sets); E.push({ d: deal, im: img, I: info(deal) }); }
    if (n !== coverN) return;
    const keep = Object.assign({}, st); if (o.theme) st.theme = o.theme;
    try { cv.width = PW; cv.height = PH; COV[COVERS[o.cover] ? o.cover : 'collage'](cv.getContext('2d'), E, THEMES[st.theme], { title: postTitle(E.length), kicker: 'Elegidas para ti · ' + today(), date: today(), store: E[0] && E[0].I.store, site: '' }); }
    finally { Object.assign(st, keep); }
  }

  /* ---------- historias en lote ---------- */
  const DONE_KEY = 'ofx-ig-done';
  const localDone = () => { try { return new Set(JSON.parse(localStorage.getItem(DONE_KEY) || '[]')); } catch (e) { return new Set(); } };
  const doneSet = () => { const s = new Set(localDone()); const sh = B.opts && B.opts.shared; for (const id of (typeof sh === 'function' ? sh() : sh) || []) s.add(id); for (const id of B.now || []) s.add(id); return s; };
  const markDone = id => { (B.now = B.now || new Set()).add(id); if (B.opts && B.opts.mark) B.opts.mark(id); if (!(B.opts && B.opts.ok)) { const s = localDone(); s.add(id); try { localStorage.setItem(DONE_KEY, JSON.stringify([...s])); } catch (e) {} } };
  const unmark = id => { if (B.now) B.now.delete(id); if (B.opts && B.opts.unmark) B.opts.unmark(id); const s = localDone(); s.delete(id); try { localStorage.setItem(DONE_KEY, JSON.stringify([...s])); } catch (e) {} };
  let B = { list: [], all: [], i: 0, sets: {}, blob: null, real: true, opts: null, showAll: false, sort: 'hot', top: 5, flt: 'all', q: '', sel: null, skip: new Set() };
  // Puntaje "candente": descuento, ahorro en dólares, clics, me gusta, código, envío, novedad y urgencia.
  const SORTS = [['hot', '🔥 Más candentes'], ['off', '💸 Mayor descuento'], ['save', '💰 Más ahorro'], ['clicks', '👆 Más clics'], ['new', '🆕 Más recientes']];
  const hotInfo = d => {
    const v = CZ.showDeal(d), st = (B.opts && B.opts.stats && B.opts.stats[d.id]) || {};
    const p = CZ.pct(v), save = p && d.price_was > 0 ? Math.max(0, d.price_was - d.price_now) : 0;
    const clicks = +st.clicks || 0, love = (+st.likes || 0) + (+st.comments || 0), ok = +st.ok || 0, ko = +st.ko || 0;
    const age = d.created_at ? (Date.now() - new Date(d.created_at)) / 864e5 : 99, left = CZ.daysLeft(d.expires_on);
    const parts = [
      [p * 1.2, p ? '-' + p + '%' : ''],
      [Math.min(save, 200) / 4, save >= 10 ? 'Ahorras ' + pfmt(save) : ''],
      [Math.log2(1 + clicks) * 8, clicks ? clicks + (clicks === 1 ? ' clic' : ' clics') : ''],
      [Math.log2(1 + love) * 6, love ? '♥ ' + love : ''],
      [d.code ? 6 + (ok > ko ? 4 : 0) : 0, d.code ? '🎟️ Código' : ''],
      [d.shipping === 'prime' || d.shipping === 'gratis' ? 4 : 0, ''],
      [age <= 2 ? 8 : age <= 7 ? 4 : 0, age <= 2 ? '🆕 Nueva' : ''],
      [left !== null && left >= 0 && left <= 3 ? 7 : 0, left !== null && left >= 0 && left <= 3 ? '⏰ Se acaba' : '']
    ];
    const score = parts.reduce((a, x) => a + x[0], 0) - (ko > ok + 2 ? 10 : 0);
    const why = parts.filter(x => x[1] && x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
    return { score, p, save, clicks, age, why };
  };
  const sortKey = (k, h) => k === 'off' ? h.p : k === 'save' ? h.save : k === 'clicks' ? h.clicks : k === 'new' ? -h.age : h.score;
  // Si el color de acento del tema es casi blanco (p. ej. Corporativo), en el lote se usa el principal para que bordes y botones se vean.
  function igbTone(dl) {
    const cs = getComputedStyle(document.documentElement), m = cs.getPropertyValue('--tm').trim(), a = cs.getPropertyValue('--ta').trim();
    const L = h => { if (!/^#[0-9a-f]{6}$/i.test(h)) return 0; const c = [1, 3, 5].map(i => { const v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
    if (m && L(a) > .55) { dl.style.setProperty('--iga', m); dl.style.setProperty('--ta', m); } else { dl.style.removeProperty('--iga'); dl.style.removeProperty('--ta'); }
  }
  function batchUI() {
    if ($('dlg-igb')) return $('dlg-igb');
    const dl = document.createElement('dialog'); dl.id = 'dlg-igb'; dl.className = 'igb v-tinte';
    dl.addEventListener('click', e => { const b = e.target.closest('[data-pgk="igb"]'); if (!b || b.disabled) return; e.stopPropagation(); CZ.pg.set('igb', +b.dataset.pg); gridPaint(); const g = $('igb-fl'); if (g) g.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    dl.innerHTML = '<div class="igb-in"><div class="igb-top"><h2 id="igb-h">📚 Historias en lote</h2><form method="dialog"><button class="x" aria-label="Cerrar">✕</button></form></div><div id="igb-body"></div></div>';
    document.body.appendChild(dl);
    dl.addEventListener('click', e => {
      const card = e.target.closest('[data-sel]');
      if (card && !e.target.closest('[data-b]')) { togglePick(card.dataset.sel); return; }
      const b = e.target.closest('[data-b]'); if (!b) return; const a = b.dataset.b;
      if (a === 'all') { visibleRows().forEach(d => B.sel.add(d.id)); selPaint(); }
      if (a === 'none') { B.sel.clear(); selPaint(); }
      if (a === 'start') { B.list = [...B.sel].map(id => B.all.find(d => d.id === id)).filter(Boolean); if (!B.list.length) return toast('Elige al menos una promoción'); B.i = 0; step(); }
      if (a === 'share') bShare();
      if (a === 'copy') copy(CZ.withTag(B.list[B.i].link, B.sets.affiliate_tag), 'Link copiado ✅');
      if (a === 'done1') { markDone(B.list[B.i].id); const ok = dl.querySelector('.igb-side'); toast('Marcada como ya subida ✓'); if (ok) b.remove(); }
      if (a === 'markpick') { const ids = [...B.sel]; if (!ids.length) return toast('Elige al menos una'); ids.forEach(markDone); B.sel.clear(); toast(ids.length + (ids.length === 1 ? ' marcada' : ' marcadas') + ' como ya subidas ✓'); pickList(true); }
      if (a === 'next') { if (B.tapped === B.list[B.i].id) markDone(B.tapped); B.tapped = null; if (B.i < B.list.length - 1) { B.i++; step(); } else finish(); }
      if (a === 'prev' && B.i > 0) { B.i--; step(); }
      if (a === 'pick') pickList(true);
      if (a === 'again') { B.list.forEach(d => B.skip.add(d.id)); B.sel = null; pickList(false); }
      if (a === 'best') { pickBest(); toast('Elegimos las ' + B.top + ' más candentes 🔥'); }
      if (a === 'toggle') { B.showAll = !B.showAll; pickList(true); }
      if (a === 'unmark') { unmark(b.dataset.id); pickList(true); }
      if (a === 'flt') { B.flt = b.dataset.f; gridPaint(); }
      if (a === 'rm') { B.sel.delete(b.dataset.id); selPaint(); }
    });
    dl.addEventListener('keydown', e => { const c = e.target.closest && e.target.closest('[data-sel]'); if (c && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); togglePick(c.dataset.sel); } });
    dl.addEventListener('change', e => {
      if (e.target.id === 'igb-sort') { B.sort = e.target.value; gridPaint(); }
      if (e.target.id === 'igb-top') { B.top = +e.target.value; pickBest(); }
    });
    dl.addEventListener('input', e => { if (e.target.id === 'igb-q') { B.q = e.target.value; clearTimeout(B.qt); B.qt = setTimeout(gridPaint, 150); } });
    return dl;
  }
  /* ---------- Lista para elegir: tableros, filtros y tarjetas ---------- */
  const FLT = [['all', 'Todas', () => true], ['flash', '⚡ Flash', d => !!d.flash], ['prime', '⭐ Solo Prime', d => !!d.prime_only], ['code', '🎟️ Con código', (d) => !!d.code], ['big', '💸 -50% o más', (d, h) => h.p >= 50], ['free', '🚚 Envío gratis', d => d.shipping === 'prime' || d.shipping === 'gratis'], ['cas', '📮 Casillero', d => !!d.casillero], ['soon', '⏰ Se acaban', d => { const n = CZ.daysLeft(d.expires_on); return n !== null && n >= 0 && n <= 3; }], ['new', '🆕 Nuevas', (d, h) => h.age <= 2]];
  const pfmt = v => { const r = B.sets && B.sets.currency !== 'usd' ? (rate || Number(B.sets.cop_rate) || 0) : 0; return r ? CZ.cop(v, r) : CZ.money(v); };
  const pool = () => { const done = doneSet(); return B.showAll ? B.all : B.all.filter(d => !done.has(d.id)); };
  const visibleRows = () => {
    const f = (FLT.find(x => x[0] === B.flt) || FLT[0])[2], q = (B.q || '').trim().toLowerCase();
    return pool().filter(d => f(d, B.H.get(d.id)) && (!q || (d.title || '').toLowerCase().includes(q) || (d.code || '').toLowerCase().includes(q))).sort((a, b) => sortKey(B.sort, B.H.get(b.id)) - sortKey(B.sort, B.H.get(a.id)));
  };
  function togglePick(id) { B.sel.has(id) ? B.sel.delete(id) : B.sel.add(id); selPaint(); }
  // Marca solo las N mejores (por puntaje candente).
  function pickBest() {
    const rows = pool().filter(d => !B.skip.has(d.id)).sort((a, b) => B.H.get(b.id).score - B.H.get(a.id).score).slice(0, B.top);
    B.sel = new Set(rows.map(d => d.id)); B.flt = 'all'; pickList(true);
  }
  function pickList(keepSel) {
    const done = doneSet(); $('igb-h').textContent = '📚 Historias en lote';
    B.H = new Map(B.all.map(d => [d.id, hotInfo(d)]));
    const P = pool(), ranked = P.slice().sort((a, b) => B.H.get(b.id).score - B.H.get(a.id).score);
    B.rank = new Map(ranked.map((d, i) => [d.id, i + 1])); B.max = Math.max(1, ...ranked.map(d => B.H.get(d.id).score));
    if (!keepSel || !B.sel) B.sel = new Set(ranked.filter(d => !B.skip.has(d.id)).slice(0, B.top).map(d => d.id)); // las de la tanda que acabas de terminar no vuelven a quedar marcadas
    for (const id of [...B.sel]) if (!P.some(d => d.id === id)) B.sel.delete(id);
    const nAll = B.all.length, nDone = B.all.filter(d => done.has(d.id)).length, pctDone = nAll ? Math.round(nDone / nAll * 100) : 0;
    // Historias compartidas por día (últimos 7 días)
    const hist = (B.opts && B.opts.history) || [], days = [], DN = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    for (let i = 6; i >= 0; i--) { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - i); days.push({ t: +t, d: DN[t.getDay()], n: 0 }); }
    for (const r of hist) { if (!r.shared_at) continue; const t = new Date(r.shared_at); t.setHours(0, 0, 0, 0); const k = days.find(x => x.t === +t); if (k) k.n++; }
    const n7 = days.reduce((a, x) => a + x.n, 0), mx = Math.max(1, ...days.map(x => x.n));
    $('igb-body').innerHTML =
      '<div class="igk">' +
        '<div class="igk-t"><span class="igk-i">📦</span><span class="igk-l">Activas</span><b>' + nAll + '</b><small>promociones vigentes</small></div>' +
        '<div class="igk-t igk-ring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9" class="r0"/><circle cx="18" cy="18" r="15.9" class="r1" stroke-dasharray="' + pctDone + ' 100"/></svg><div><span class="igk-l">✅ Ya compartidas</span><b>' + nDone + '<small> / ' + nAll + '</small></b><small>' + (nAll - nDone) + ' por compartir</small></div></div>' +
        '<div class="igk-t"><span class="igk-i">📈</span><span class="igk-l">Últimos 7 días</span><b>' + n7 + '<small> historias</small></b><div class="igk-bars">' + days.map(x => '<span title="' + x.n + ' el ' + new Date(x.t).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric' }) + '"><i style="height:' + Math.max(6, Math.round(x.n / mx * 100)) + '%" class="' + (x.n ? 'on' : '') + '"></i><em>' + x.d + '</em></span>').join('') + '</div></div>' +
        '<div class="igk-t igk-sel"><span class="igk-i">🎬</span><span class="igk-l">Tu tanda</span><b id="igk-n">0</b><small id="igk-s"></small></div>' +
      '</div>' +
      (P.length > 1 ? '<div class="igb-best"><div class="igb-best-h"><span>🔥</span><div><b>Te elegimos las más candentes</b><small>Por descuento, ahorro, clics, me gusta, código y si se acaba pronto. Toca una tarjeta para quitarla o agregarla.</small></div></div><div class="igb-best-c"><label>Cuántas<select id="igb-top">' + [3, 5, 8, 10, 15].map(n => '<option' + (n === B.top ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label><label>Ordenar por<select id="igb-sort">' + SORTS.map(x => '<option value="' + x[0] + '"' + (x[0] === B.sort ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label><label class="igb-ql">Buscar<input id="igb-q" type="search" placeholder="Título o código" value="' + CZ.esc(B.q || '') + '"></label><button type="button" class="btn" data-b="best">🔥 Elegir las mejores</button></div></div>' : '') +
      '<div class="igb-fl" id="igb-fl"></div>' +
      '<div class="igb-tools"><button type="button" class="btn alt" data-b="all">Marcar las que se ven</button><button type="button" class="btn alt" data-b="none">Ninguna</button><button type="button" class="btn alt" data-b="markpick" title="Si ya las subiste por tu cuenta">✓ Marcar elegidas como ya subidas</button>' + (nDone ? '<button type="button" class="btn alt" data-b="toggle">' + (B.showAll ? 'Ocultar las ya compartidas' : 'Ver también las ya compartidas (' + nDone + ')') + '</button>' : '') + '</div>' +
      (P.length ? '<div class="igg" id="igg"></div><div id="igg-pg"></div>' +
        '<div class="igb-dock"><div class="igd-q" id="igd-q"></div><div class="igd-r"><button type="button" class="btn igd-go" data-b="start" id="igd-go">Empezar ▶</button></div></div>'
        : '<div class="igb-end"><div style="font-size:56px">🎉</div><p>' + (B.all.length ? 'Ya compartiste todas las promociones activas. Cuando publiques nuevas aparecerán aquí.' : 'No hay promociones publicadas y vigentes.') + '</p></div>');
    if (P.length) gridPaint();
  }
  function gridPaint() {
    const g = $('igg'); if (!g) return; const done = doneSet(), P = pool();
    $('igb-fl').innerHTML = FLT.map(f => { const n = P.filter(d => f[2](d, B.H.get(d.id))).length; return n || f[0] === 'all' ? '<button type="button" class="igf' + (B.flt === f[0] ? ' on' : '') + '" data-b="flt" data-f="' + f[0] + '">' + f[1] + ' <i>' + n + '</i></button>' : ''; }).join('');
    const all = visibleRows(), PGr = CZ.pg; PGr.of('igb', all.length, B.flt + '|' + B.q + '|' + B.showAll);
    const rows = PGr.slice('igb', all); if ($('igg-pg')) $('igg-pg').innerHTML = PGr.html('igb', all.length);
    g.innerHTML = rows.length ? rows.map(d => {
      const h = B.H.get(d.id), r = B.rank.get(d.id), heat = Math.round(h.score / B.max * 100), hot = r <= B.top;
      return '<div class="igc' + (hot ? ' hot' : '') + '" data-sel="' + CZ.esc(d.id) + '" role="button" tabindex="0">' +
        '<span class="igc-ck" aria-hidden="true">✓</span>' +
        '<div class="igc-pic">' + CZ.pic(d) + (hot ? '<em class="igb-rank">🔥 #' + r + '</em>' : '<em class="igc-r">#' + r + '</em>') + '</div>' +
        '<div class="igc-b"><b class="igc-t">' + CZ.esc(d.title) + '</b>' +
        '<div class="igc-heat" title="Qué tan candente: ' + heat + ' de 100"><i style="width:' + heat + '%"></i></div>' +
        '<span class="igb-why">' + h.why.map(w => '<i>' + CZ.esc(w) + '</i>').join('') + '</span>' +
        '<div class="igc-f">' + (d.price_now !== null && d.price_now !== undefined ? '<b>' + pfmt((x => x._tax ? x._tax.at(d.price_now) : d.price_now)(CZ.showDeal(d))) + '</b>' : '<span></span>') + (done.has(d.id) ? '<span class="igb-ok">✓ Compartida <button type="button" class="linkbtn" data-b="unmark" data-id="' + CZ.esc(d.id) + '">Desmarcar</button></span>' : '<small>🔥 ' + heat + '</small>') + '</div></div></div>';
    }).join('') : '<p class="meta igg-none">Ninguna promoción con ese filtro.</p>';
    selPaint();
  }
  function selPaint() {
    const dl = $('dlg-igb'); if (!dl) return;
    dl.querySelectorAll('[data-sel]').forEach(c => { const on = B.sel.has(c.dataset.sel); c.classList.toggle('sel', on); c.setAttribute('aria-pressed', on); });
    const L = [...B.sel].map(id => B.all.find(d => d.id === id)).filter(Boolean), n = L.length;
    const save = L.reduce((a, d) => a + (B.H.get(d.id).save || 0), 0);
    if ($('igk-n')) { $('igk-n').innerHTML = n + '<small> historias</small>'; $('igk-s').textContent = n ? '≈ ' + Math.max(1, Math.round(n * 0.75)) + ' min · ahorro ' + pfmt(save) : 'Toca las tarjetas para elegir'; }
    if ($('igd-q')) $('igd-q').innerHTML = n ? L.slice(0, 10).map((d, i) => '<span class="igd-t" title="' + CZ.esc(d.title) + '">' + CZ.pic(d) + '<em>' + (i + 1) + '</em><button type="button" data-b="rm" data-id="' + CZ.esc(d.id) + '" aria-label="Quitar">✕</button></span>').join('') + (n > 10 ? '<span class="igd-more">+' + (n - 10) + '</span>' : '') : '<span class="meta">Aún no eliges ninguna.</span>';
    const go = $('igd-go'); if (go) { go.textContent = n ? 'Empezar con ' + n + (n === 1 ? ' historia' : ' historias') + ' ▶' : 'Elige al menos una'; go.disabled = !n; }
  }
  async function step() {
    const d = B.list[B.i], n = B.list.length, link = CZ.withTag(d.link, B.sets.affiliate_tag), done = doneSet().has(d.id);
    $('igb-h').textContent = 'Historia ' + (B.i + 1) + ' de ' + n;
    $('igb-body').innerHTML = '<div class="igb-bar"><i style="width:' + Math.round(B.i / n * 100) + '%"></i></div><div class="igb-step"><div class="igb-cv"><canvas id="igb-cv"></canvas></div><div class="igb-side">' +
      '<b class="igb-t">' + CZ.esc(d.title) + '</b>' + (done ? '<span class="igb-ok">✓ Ya la compartiste</span>' : '') +
      '<div class="igb-link"><small>Link de la oferta</small><code>' + CZ.esc(link) + '</code></div>' +
      '<button type="button" class="btn igb-big ig-share" data-b="share" id="igb-sh" disabled>Preparando…</button>' +
      '<button type="button" class="btn alt" data-b="copy">🔗 Copiar link otra vez</button>' + (done ? '' : '<button type="button" class="linkbtn" data-b="done1">✓ Ya la subí, no mostrarla más</button>') +
      '<ol class="igb-how"><li>Toca <b>Compartir</b> y elige <b>Instagram → Historia</b>.</li><li>Toca el sticker de <b>Enlace</b> y pega (el link ya está copiado).</li><li>Publica y vuelve aquí para la siguiente.</li></ol>' +
      '<div class="igb-nav"><button type="button" class="btn alt" data-b="prev"' + (B.i ? '' : ' disabled') + '>◀ Anterior</button><button type="button" class="btn" data-b="next" id="igb-next">' + (B.i < n - 1 ? 'Siguiente ▶' : 'Terminar ✓') + '</button></div>' +
      '<button type="button" class="linkbtn" data-b="pick">Cambiar selección</button></div></div>';
    B.blob = null;
    const saved = st.link; st.link = 'store';
    B.real = await prepare(d, B.sets); st.link = saved;
    if (B.list[B.i] !== d) return;
    const cv = $('igb-cv'); draw(cv);
    try { B.blob = await toBlob(cv); } catch (e) { B.blob = null; }
    const sh = $('igb-sh'); if (sh) { sh.disabled = !B.blob; sh.textContent = B.blob ? '📤 Compartir' : 'La foto no permite compartir'; }
  }
  async function bShare() {
    const d = B.list[B.i]; if (!B.blob) return;
    const copied = clip(CZ.withTag(d.link, B.sets.affiliate_tag)); B.tapped = d.id;
    await copied; await sendFile(B.blob, fileName(), () => { markDone(d.id); const nx = $('igb-next'); if (nx) nx.classList.add('pulse'); });
  }
  function finish() {
    const done = doneSet(), k = B.list.filter(d => done.has(d.id)).length;
    $('igb-h').textContent = '¡Listo!';
    $('igb-body').innerHTML = '<div class="igb-end"><div style="font-size:64px">🎉</div><p>Compartiste <b>' + k + ' de ' + B.list.length + '</b> historias.</p><button type="button" class="btn igb-big" data-b="again">Volver a la lista</button></div>';
  }
  function config(opts) { B.opts = Object.assign({}, B.opts || {}, opts); }
  function batch(all, settings, opts) {
    B.all = all || []; B.sets = settings || {}; B.opts = Object.assign({}, B.opts || {}, opts || {}); usePref(); B.showAll = false; B.flt = 'all'; B.q = ''; B.skip = new Set();
    const dl = batchUI(); igbTone(dl); pickList(); if (!dl.open) dl.showModal();
  }

  window.IG = { open, quick, caption, batch, config, localDone, sample, LAYS, slides, postCaption, post, autoPost, sampleCover, COVERS };
})();
