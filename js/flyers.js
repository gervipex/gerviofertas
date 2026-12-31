// Flyers de la portada: ilustraciones propias, flyers de ejemplo y cómo se dibuja cada uno.
(function () {
  const T = 'font-family="Space Grotesk,sans-serif" font-weight="700"';
  const ART = {
    regalo: '<svg viewBox="0 0 360 220" aria-hidden="true"><ellipse cx="190" cy="204" rx="150" ry="10" fill="#0003"/><rect x="70" y="78" width="200" height="120" rx="12" fill="#f3eef8"/><path d="M70 118h200" stroke="#d9cfe5" stroke-width="2"/><rect x="160" y="78" width="22" height="120" fill="#e8293f"/><path d="M171 78c-30-36-62-20-44 0zM171 78c30-36 62-20 44 0z" fill="#ff5a6e"/><g transform="rotate(-12 270 88)"><path d="M228 58h70l22 22-22 22h-70z" fill="#ffe14d"/><circle cx="300" cy="80" r="6" fill="#33204a"/><text x="240" y="87" ' + T + ' font-size="20" fill="#241534">-30%</text></g><rect x="40" y="138" width="70" height="38" rx="8" fill="#fff" stroke="#e8293f" stroke-width="2" stroke-dasharray="6 4"/><text x="50" y="163" ' + T + ' font-size="15" fill="#241534">CÓDIGO</text></svg>',
    codigo: '<svg viewBox="0 0 360 220" aria-hidden="true"><ellipse cx="180" cy="204" rx="140" ry="10" fill="#0003"/><g transform="rotate(-6 180 110)"><path d="M50 60h260v34a16 16 0 0 0 0 32v34H50v-34a16 16 0 0 0 0-32z" fill="#fff"/><path d="M120 66v88" stroke="#e5dced" stroke-width="3" stroke-dasharray="6 6"/><text x="68" y="122" ' + T + ' font-size="30" fill="#e8293f" transform="rotate(-90 82 110)">%</text><text x="138" y="104" ' + T + ' font-size="15" fill="#6b5a7d">TU CÓDIGO</text><text x="138" y="136" ' + T + ' font-size="30" fill="#241534" letter-spacing="2">AHORRA20</text></g><circle cx="300" cy="58" r="34" fill="#18b26b"/><path d="M286 60l10 10 20-22" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="52" cy="40" r="6" fill="#ffe14d"/><circle cx="330" cy="150" r="5" fill="#ffe14d"/><circle cx="30" cy="170" r="4" fill="#fff8"/></svg>',
    tec: '<svg viewBox="0 0 360 220" aria-hidden="true"><ellipse cx="180" cy="204" rx="150" ry="10" fill="#0003"/><rect x="66" y="46" width="190" height="122" rx="10" fill="#1b1530"/><rect x="76" y="56" width="170" height="102" rx="4" fill="#5ac8ff"/><path d="M76 130l46-38 34 26 30-20 60 40v20H76z" fill="#2f8fd6"/><circle cx="210" cy="84" r="12" fill="#ffe14d"/><path d="M40 168h242l-14 18H54z" fill="#1b1530"/><path d="M262 120a42 42 0 0 1 84 0" stroke="#ff5a6e" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="252" y="116" width="24" height="44" rx="10" fill="#e8293f"/><rect x="332" y="116" width="24" height="44" rx="10" fill="#e8293f"/><g transform="rotate(10 300 40)"><rect x="268" y="22" width="70" height="34" rx="8" fill="#ffe14d"/><text x="278" y="46" ' + T + ' font-size="18" fill="#241534">-40%</text></g></svg>',
    megafono: '<svg viewBox="0 0 360 220" aria-hidden="true"><ellipse cx="170" cy="204" rx="140" ry="10" fill="#0003"/><path d="M70 92h40l110-52v144l-110-52H70a14 14 0 0 1-14-14v-12a14 14 0 0 1 14-14z" fill="#fff"/><path d="M110 92l110-52v144l-110-52z" fill="#ffe14d"/><rect x="84" y="130" width="28" height="56" rx="8" fill="#fff" transform="rotate(-10 98 158)"/><path d="M246 84q20 28 0 56M266 66q36 46 0 92M286 48q52 64 0 128" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="60" cy="48" r="20" fill="#e8293f"/><text x="51" y="56" ' + T + ' font-size="22" fill="#fff">+</text></svg>',
    reloj: '<svg viewBox="0 0 360 220" aria-hidden="true"><ellipse cx="180" cy="204" rx="140" ry="10" fill="#0003"/><circle cx="150" cy="112" r="78" fill="#fff"/><circle cx="150" cy="112" r="64" fill="#fff4dc"/><path d="M150 112V68M150 112l30 18" stroke="#241534" stroke-width="8" stroke-linecap="round"/><circle cx="150" cy="112" r="8" fill="#e8293f"/><path d="M150 52v8M150 164v8M90 112h8M202 112h8" stroke="#241534" stroke-width="5" stroke-linecap="round"/><rect x="116" y="20" width="68" height="16" rx="6" fill="#fff"/><path d="M280 40c22 26 40 46 40 74a40 40 0 0 1-80 0c0-18 10-28 18-40 4 14 10 18 16 18-2-20 0-36 6-52z" fill="#ff7a1a"/><path d="M280 96c10 12 18 20 18 32a18 18 0 0 1-36 0c0-10 8-18 18-32z" fill="#ffe14d"/><g transform="rotate(-8 290 182)"><rect x="248" y="166" width="84" height="32" rx="8" fill="#e8293f"/><text x="262" y="189" ' + T + ' font-size="18" fill="#fff">¡HOY!</text></g></svg>',
    hogar: '<svg viewBox="0 0 360 220" aria-hidden="true"><ellipse cx="180" cy="204" rx="150" ry="10" fill="#0003"/><path d="M60 110l100-78 100 78v86H60z" fill="#fff"/><path d="M40 118l120-94 120 94" stroke="#e8293f" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="138" y="134" width="44" height="62" rx="6" fill="#ff9a62"/><rect x="82" y="126" width="38" height="34" rx="4" fill="#5ac8ff"/><rect x="200" y="126" width="38" height="34" rx="4" fill="#5ac8ff"/><rect x="262" y="142" width="58" height="54" rx="10" fill="#ffe14d"/><path d="M320 156h10a10 10 0 0 1 0 20h-10" stroke="#ffe14d" stroke-width="7" fill="none"/><path d="M280 124q6 8 0 14M298 124q6 8 0 14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'
  };
  const ARTS = [['', 'Ninguna'], ['regalo', 'Regalo y código'], ['codigo', 'Cupón'], ['tec', 'Tecnología'], ['megafono', 'Megáfono'], ['reloj', 'Reloj y fuego'], ['hogar', 'Hogar']];
  const THEMES = [['morado', 'Morado'], ['rojo', 'Rojo'], ['azul', 'Azul'], ['verde', 'Verde'], ['naranja', 'Naranja'], ['noche', 'Noche']];
  // Banners de la casa (imágenes en assets/banners). Se ven si no hay banners propios activos, y se pueden agregar al panel con un clic.
  // Los banners de la casa viven en la misma dirección donde está abierta la tienda. Los que se guardaron
  // con la dirección de GitHub se leen también desde aquí.
  const VIEJA = 'https://gervipex.github.io/gerviofertas/', NUEVA = 'https://gerviofertas.com/';
  const AQUI = location.hostname === 'gervipex.github.io' ? VIEJA : NUEVA;
  const mudar = u => [VIEJA, NUEVA].reduce((t, d) => t.split(d).join(AQUI).split(encodeURIComponent(d)).join(encodeURIComponent(AQUI)), String(u || ''));
  const IMG = n => AQUI + 'assets/banners/banner-' + n + '.png';
  const DEFAULTS = [
    { kicker: '🔥 Solo hoy', title: 'Ofertas de hasta -80%', body: 'Descuentos revisados a mano en tecnología, hogar, belleza y más.', cta: 'Ver descuentos', link: '#off', theme: 'rojo', art: '', image_url: IMG('descuento') },
    { kicker: '🎟️ Códigos exclusivos', title: 'Copia el código y ahorra más', body: 'Toca el cupón, se copia solo y lo pegas al pagar en Amazon.', cta: 'Ver códigos', link: '#ofertas', theme: 'morado', art: '', image_url: IMG('codigos') },
    { kicker: '✨ Todos los días', title: 'Nuevas ofertas cada día', body: 'Publicamos promociones frescas desde temprano. Vuelve mañana por más.', cta: 'Ver lo nuevo', link: '#ofertas', theme: 'azul', art: '', image_url: IMG('nuevas') },
    { kicker: '🚚 Sin costo de envío', title: 'Ofertas elegibles para envío gratis', body: 'Filtra las ofertas con envío gratis y recibe en casa sin pagar extra.', cta: 'Ver ofertas', link: '#ofertas', theme: 'verde', art: '', image_url: IMG('envio') },
    { kicker: '🎄 Temporada navideña', title: 'Regalos con descuento para todos', body: 'Ideas de regalo rebajadas para Navidad y fin de año.', cta: 'Ver regalos', link: '#ofertas', theme: 'noche', art: '', image_url: IMG('navidad') },
    { kicker: '📸 Síguenos', title: 'Ofertas al instante en Instagram', body: 'Síguenos y entérate primero de cada promoción y código nuevo.', cta: 'Seguir', link: '', theme: 'naranja', art: '', image_url: IMG('siguenos') }
  ];
  const { esc } = window.CZ;
  const safeLink = l => /^#[\w-]*$/.test(l || '') || /^https:\/\//i.test(l || '') ? l : '';
  // Banner de imagen completa (diseñado afuera y subido tal cual). Se guarda en image_url, sin cambiar la base:
  // "https://imagen-pc#gfull" o "https://imagen-pc#gfull=<imagen-celular codificada>".
  const FULL = { pc: [1800, 400], cel: [1080, 690] };
  // Medidas de la franja de abajo (más delgada que el carrusel de arriba).
  const STRIP = { pc: [1800, 280], cel: [1080, 480] };
  // Franja de promoción (entre el carrusel y las promociones): igual que la imagen completa, pero marcada con #gstrip en vez de #gfull.
  const fullOf = f => {
    const m = /^(https:\/\/[^#\s]+)#g(full|strip)(?:=(.+))?$/.exec(mudar(f && f.image_url)); if (!m) return null;
    let cel = ''; try { cel = m[3] ? decodeURIComponent(m[3]) : ''; } catch (e) {}
    return { pc: m[1], cel: /^https:\/\/[^\s'"()\\]+$/.test(cel) ? cel : '', strip: m[2] === 'strip' };
  };
  const fullUrl = (pc, cel, strip) => pc + (strip ? '#gstrip' : '#gfull') + (cel ? '=' + encodeURIComponent(cel) : '');
  const isStrip = f => { const x = fullOf(f); return !!(x && x.strip); };
  // La franja guarda el último día de la promo en body ("hasta:2026-12-17") y deja de verse sola al día siguiente (hora de Colombia).
  const bogotaToday = () => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date()); } catch (e) { return window.CZ.todayStr(); } };
  const stripUntil = f => { const m = /^hasta:(\d{4}-\d{2}-\d{2})$/.exec((f && f.body) || ''); return m ? m[1] : ''; };
  // Sin fecha guardada (franjas viejas): se ve solo el día de la semana de esa promo.
  const PROMO_DAY = { CASITA: d => d.getDay() === 4, BANCOLMARTES: d => d.getDay() === 2 && d.getDate() <= 7 };
  const stripLive = f => {
    const u = stripUntil(f), t = bogotaToday(); if (u) return u >= t;
    const k = PROMO_DAY[(f && f.kicker) || '']; if (!k) return true;
    const p = t.split('-').map(Number); return k(new Date(p[0], p[1] - 1, p[2]));
  };
  // Banners fijos de las promociones del calendario (siempre la misma imagen). Se prenden y apagan desde Calendario.
  const BIMG = n => AQUI + 'assets/banners/' + n;
  const PROMO_STRIPS = {
    dv: { code: 'CASITA', title: 'Franja CASITA · Davivienda: US$10 de descuento los jueves', pc: BIMG('promo-casita-pc.jpg'), cel: BIMG('promo-casita-cel.jpg'), hot: { pc: [40.29, 61.89, 8.95, 18.57], cel: [5.93, 63.67, 17.92, 12.92] } },
    bc: { code: 'BANCOLMARTES', title: 'Franja BANCOLMARTES · Bancolombia: US$10 desde US$60', pc: BIMG('promo-bancolmartes-pc.jpg'), cel: BIMG('promo-bancolmartes-cel.jpg'), hot: { pc: [37.35, 61.89, 14.78, 18.57], cel: [5.93, 63.67, 29.84, 12.92] } }
  };
  const pic = (x, cls, alt, lazy) => '<picture class="' + cls + '">' + (x.cel ? '<source media="(max-width:760px)" srcset="' + esc(x.cel) + '">' : '') + '<img src="' + esc(x.pc) + '" alt="' + esc(alt) + '"' + (lazy ? ' loading="lazy"' : '') + ' decoding="async"></picture>';
  const fullSlide = (f, x, i) => {
    const link = safeLink(f.link), ext = /^https:/i.test(link);
    return '<div class="fly fimg" role="group" aria-roledescription="diapositiva" aria-label="' + (i + 1) + '">' + pic(x, 'fi-bg', '', i) + pic(x, 'fi-main', f.title || '', i) +
      (link ? '<a class="fi-link" href="' + esc(link) + '" aria-label="' + esc(f.title || 'Ver') + '"' + (ext ? ' target="_blank" rel="noopener"' : ' data-flink="' + esc(link) + '"') + '></a>' : '') + '</div>';
  };
  const slide = (f, i, heading) => {
    const fx = fullOf(f); if (fx) return fullSlide(f, fx, i);
    const link = safeLink(f.link), ext = /^https:/i.test(link);
    const art = f.image_url && /^https:\/\//.test(f.image_url) ? '<img src="' + esc(mudar(f.image_url)) + '" alt="" loading="' + (i ? 'lazy' : 'eager') + '">' : (ART[f.art] || '');
    const h = heading || (i ? 'h2' : 'h1');
    return '<div class="fly t-' + esc(f.theme || 'morado') + (art ? '' : ' noart') + '" role="group" aria-roledescription="diapositiva" aria-label="' + (i + 1) + '">' +
      '<div class="ftxt">' + (f.kicker ? '<span class="kick">' + esc(f.kicker) + '</span>' : '') + '<' + h + '>' + esc(f.title) + '</' + h + '>' + (f.body ? '<p>' + esc(f.body) + '</p>' : '') +
      (link && f.cta ? '<a class="fbtn" href="' + esc(link) + '"' + (ext ? ' target="_blank" rel="noopener"' : ' data-flink="' + esc(link) + '"') + '>' + esc(f.cta) + ' →</a>' : '') + '</div>' +
      (art ? '<div class="fart">' + art + '</div>' : '') + '</div>';
  };
    // La franja en la tienda: una sola imagen fija (PC o celular) que lleva a la promoción al tocarla.
  // El código dibujado en la imagen se puede tocar para copiarlo (zona invisible encima del código, en % de la imagen).
  // Texto con estilo encima de un banner de la franja: se guarda en body como "tx:{...}".
  const OV_FONTS = [['moderna', 'Moderna'], ['gruesa', 'Gruesa'], ['limpia', 'Limpia'], ['redonda', 'Redonda'], ['impacto', 'Impacto'], ['clasica', 'Clásica'], ['elegante', 'Elegante'], ['manuscrita', 'Manuscrita'], ['retro', 'Retro'], ['marcador', 'Marcador']];
  const OV_COLORS = [['#ffffff', 'Blanco'], ['#111111', 'Negro'], ['#ffd23f', 'Amarillo'], ['#e8293f', 'Rojo'], ['#7c3aed', 'Morado']];
  const OV_POS = [['izq', 'Izquierda'], ['centro', 'Centro'], ['der', 'Derecha']];
  // bp / bm: dónde va el botón en PC y en celular (centro del botón, en % del banner). Sin eso, va debajo del texto.
  // Tercer número opcional (solo el texto): ancho de la caja del texto en % del banner, para que haga salto de línea.
  const ovPt = v => Array.isArray(v) && (v.length === 2 || (v.length === 3 && v[2] >= 10)) && v.every(n => typeof n === 'number' && n >= 0 && n <= 100) ? v.map(n => Math.round(n)) : null;
  // ts / bs: tamaño de las letras y del botón en % (50 a 200; 100 = normal).
  const ovSz = v => { v = Math.round(+v); return v >= 50 && v <= 200 && v !== 100 ? v : 100; };
  const overlayOf = f => {
    const b = (f && f.body) || ''; if (!b.startsWith('tx:')) return null;
    try {
      const o = JSON.parse(b.slice(3)), ok = (L, v) => L.some(x => x[0] === v) ? v : L[0][0];
      const t = String(o.t || '').slice(0, 60).trim(), bp = ovPt(o.bp), bm = ovPt(o.bm), tp = ovPt(o.tp), tm = ovPt(o.tm); if (!t && !bp && !bm && !o.bs) return null;
      return { t, f: ok(OV_FONTS, o.f), c: ok(OV_COLORS, o.c), p: ok(OV_POS, o.p), bp, bm, tp, tm, ts: ovSz(o.ts), tsm: ovSz(o.tsm || o.ts), bs: ovSz(o.bs) };
    } catch (e) { return null; }
  };
  const overlayBody = o => {
    if (!o) return ''; const bp = ovPt(o.bp), bm = ovPt(o.bm), tp = o.t ? ovPt(o.tp) : null, tm = o.t ? ovPt(o.tm) : null; const ts = ovSz(o.ts), bs = ovSz(o.bs); if (!o.t && !bp && !bm && bs === 100) return '';
    const j = { t: o.t || '', f: o.f, c: o.c, p: o.p }; if (ts !== 100 && o.t) j.ts = ts; const tsm = ovSz(o.tsm); if (tsm !== ts && o.t) j.tsm = tsm; if (bs !== 100) j.bs = bs; if (bp) j.bp = bp; if (bm) j.bm = bm; if (tp) j.tp = tp; if (tm) j.tm = tm;
    return 'tx:' + JSON.stringify(j);
  };
  const overlayHTML = f => {
    const o = overlayOf(f), b = (f && f.cta || '').trim(); if (!o && !b) return '';
    const o2 = o || { t: '', f: 'moderna', c: '#ffffff', p: 'centro' }, dark = o2.c === '#111111', free = o2.bp || o2.bm, tfree = o2.t && (o2.tp || o2.tm);
    const pt = q => q ? ' style="left:' + q[0] + '%;top:' + q[1] + '%' + (q[2] ? ';width:' + q[2] + '%;max-width:none' : '') + '"' : '';
    // Si se movió el texto pero no el botón, el botón va debajo del texto.
    const under = (q, d) => q ? [q[0], Math.min(88, q[1] + d)] : [50, 50];
    const tx = (cls, p1) => '<span class="ps-tx' + cls + '"' + pt(p1) + '>' + esc(o2.t) + '</span>';
    const btn = (cls, pt) => '<span class="ps-btn' + cls + '"' + (pt ? ' style="left:' + pt[0] + '%;top:' + pt[1] + '%"' : '') + '>' + esc(b) + ' →</span>';
    return '<span class="ps-ov ps-' + o2.p + ' ps-f-' + o2.f + (dark ? ' ps-dark' : '') + (o2.t ? '' : ' ps-notx') + (tfree ? ' ps-tfree' : '') + (free ? ' ps-free' : '') + '" style="--ovc:' + o2.c + (o2.ts && o2.ts !== 100 ? ';--ts:' + o2.ts / 100 : '') + (o2.tsm && o2.tsm !== (o2.ts || 100) ? ';--tsm:' + o2.tsm / 100 : '') + (o2.bs && o2.bs !== 100 ? ';--bs:' + o2.bs / 100 : '') + '" aria-hidden="true">' + (!o2.t ? '' : tfree ? tx(' ps-abs b-pc', o2.tp || [50, 50]) + tx(' ps-abs b-cel', o2.tm || o2.tp || [50, 50]) : tx('', null)) +
      (!b ? '' : free || tfree ? btn(' ps-abs b-pc', o2.bp || under(o2.tp, 30)) + btn(' ps-abs b-cel', o2.bm || o2.bp || under(o2.tm || o2.tp, 26)) : btn('', null)) + '</span>';
  };
  // Que el texto y el botón ubicados a mano nunca queden cortados por el borde (cambian con la letra, el tamaño y la pantalla).
  const fitStrip = root => {
    for (const el of (root || document).querySelectorAll('.pstrip-in .ps-abs')) {
      if (!el.offsetParent) continue;
      el.style.translate = '';
      const box = el.closest('.pstrip-in').getBoundingClientRect(), r = el.getBoundingClientRect(), m = box.width * 0.015;
      let dx = 0, dy = 0;
      if (r.left < box.left + m) dx = box.left + m - r.left; else if (r.right > box.right - m) dx = box.right - m - r.right;
      if (r.top < box.top + m) dy = box.top + m - r.top; else if (r.bottom > box.bottom - m) dy = box.bottom - m - r.bottom;
      if (dx || dy) el.style.translate = Math.round(dx) + 'px ' + Math.round(dy) + 'px';
    }
  };
  const stripHTML = f => {
    const x = fullOf(f); if (!x) return '';
    const link = safeLink(f.link) || '#ofertas', ext = /^https:/i.test(link), code = /^[A-Z0-9-]{2,30}$/.test(f.kicker || '') ? f.kicker : '';
    const S = code && Object.values(PROMO_STRIPS).find(p => p.code === code && p.pc === x.pc);
    const hot = (k, r) => '<button type="button" class="pstrip-hot h-' + k + '" data-scopy="' + esc(code) + '" style="left:' + r[0] + '%;top:' + r[1] + '%;width:' + r[2] + '%;height:' + r[3] + '%" aria-label="Copiar el código ' + esc(code) + '" title="Toca para copiar ' + esc(code) + '"><span class="ph-ok" aria-hidden="true">✓ Copiado</span></button>';
    return '<div class="pstrip-in' + (x.cel ? ' has-cel' : '') + '">' + pic(x, 'pstrip-bg', '', true) + '<a class="pstrip-a" href="' + esc(link) + '"' + (ext ? ' target="_blank" rel="noopener"' : ' data-flink="' + esc(link) + '"') + '>' + pic(x, 'pstrip-pic', f.title || 'Promoción', false) + (S ? '' : overlayHTML(f)) + '</a>' +
      (S ? hot('pc', S.hot.pc) + (x.cel ? hot('cel', S.hot.cel) : '') : '') + '</div>';
  };
  window.FLY = { ART, ARTS, THEMES, DEFAULTS, slide, safeLink, FULL, fullOf, fullUrl, fullSlide, isStrip, PROMO_STRIPS, stripHTML, STRIP, stripUntil, stripLive, bogotaToday, OV_FONTS, OV_COLORS, OV_POS, overlayOf, overlayBody, fitStrip };
})();
