// Utilidades compartidas por la tienda y el panel.
(function () {
  const cfg = window.OFERTIX_CONFIG || {};
  const ready = cfg.supabaseUrl && !cfg.supabaseUrl.includes('TU-PROYECTO') && cfg.supabaseKey && !cfg.supabaseKey.includes('TU-CLAVE');
  // La sesión vive solo mientras la pestaña esté abierta: al cerrarla hay que volver a iniciar sesión.
  const IDLE_MS = 30 * 60000;
  try {
    Object.keys(localStorage).filter(k => /^sb-.*-auth-token/.test(k)).forEach(k => localStorage.removeItem(k));
    const last = Number(sessionStorage.getItem('ofx-last') || 0);
    if (last && Date.now() - last > IDLE_MS) { Object.keys(sessionStorage).filter(k => /^sb-.*-auth-token/.test(k)).forEach(k => sessionStorage.removeItem(k)); sessionStorage.removeItem('ofx-last'); }
  } catch (e) {}
  const store = (() => { try { sessionStorage.setItem('ofx-t', '1'); sessionStorage.removeItem('ofx-t'); return sessionStorage; } catch (e) { return undefined; } })();
  const db = ready && window.supabase ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { storage: store, persistSession: true, autoRefreshToken: true } }) : null;

  const CATS = [
    ['tec', 'Tecnología'], ['cel', 'Celulares y accesorios'], ['compu', 'Computación'], ['audio', 'Audio y audífonos'], ['gamer', 'Videojuegos y gaming'],
    ['hogar', 'Hogar y cocina'], ['electro', 'Electrodomésticos'], ['herram', 'Herramientas'], ['jardin', 'Jardín y exteriores'],
    ['belleza', 'Belleza'], ['maquillaje', 'Maquillaje'], ['facial', 'Cuidado facial'], ['capilar', 'Cuidado capilar'], ['manos', 'Cuidado de manos y uñas'], ['personal', 'Cuidado personal'], ['perfumes', 'Perfumes'],
    ['moda', 'Ropa y calzado'], ['bolsos', 'Bolsos y accesorios'], ['joyas', 'Joyería y relojes'],
    ['salud', 'Salud y suplementos'], ['dep', 'Deportes y fitness'], ['bebes', 'Bebés'], ['jug', 'Juguetes'], ['mascotas', 'Mascotas'],
    ['libros', 'Libros'], ['oficina', 'Oficina y papelería'], ['auto', 'Automotriz'], ['viajes', 'Viajes y maletas'],
    ['otros', 'Otros']
  ];
  // Grupos del menú de la tienda: las promociones guardan la categoría de siempre, el grupo solo las junta.
  const GROUPS = [
    ['tecno', 'Tecnología', 'tec', ['tec', 'cel', 'compu', 'audio', 'gamer']],
    ['bcuid', 'Belleza y cuidado', 'belleza', ['belleza', 'maquillaje', 'facial', 'capilar', 'manos', 'personal', 'perfumes']],
    ['casa', 'Hogar', 'hogar', ['hogar', 'electro', 'herram', 'jardin']],
    ['vestir', 'Moda', 'moda', ['moda', 'bolsos', 'joyas']],
    ['vida', 'Salud y deporte', 'salud', ['salud', 'dep']],
    ['peques', 'Bebés y juguetes', 'jug', ['bebes', 'jug']],
    ['pets', 'Mascotas', 'mascotas', ['mascotas']],
    ['mas', 'Más', 'otros', ['libros', 'oficina', 'auto', 'viajes', 'otros']]
  ];
  // Subcategorías de cada grupo: [clave, nombre, ícono, categoría que se guarda].
  // Si la clave es una categoría de siempre, la promoción solo guarda esa categoría; si es nueva, guarda además «subcat».
  const SUBS = {
    tecno: [['cel', 'Celulares y accesorios', '📱', 'cel'], ['compu', 'Computación', '💻', 'compu'], ['audio', 'Audio y audífonos', '🎧', 'audio'], ['gamer', 'Videojuegos y gaming', '🎮', 'gamer'], ['tv', 'Televisores y video', '📺', 'tec'], ['tablets', 'Tablets y lectores', '📖', 'tec'], ['smartwatch', 'Relojes inteligentes', '⌚', 'tec'], ['camaras', 'Cámaras y drones', '📷', 'tec'], ['cargadores', 'Cargadores y cables', '🔌', 'tec'], ['smarthome', 'Casa inteligente', '📡', 'tec'], ['memorias', 'Memorias y almacenamiento', '💾', 'compu'], ['redes', 'Redes y Wi-Fi', '📶', 'compu'], ['impresoras', 'Impresoras y tinta', '🖨️', 'compu'], ['tec', 'Otra tecnología', '🔋', 'tec']],
    bcuid: [['maquillaje', 'Maquillaje', '💄', 'maquillaje'], ['facial', 'Cuidado facial', '🧴', 'facial'], ['capilar', 'Cuidado capilar', '💇', 'capilar'], ['secadores', 'Secadores y planchas', '💨', 'capilar'], ['manos', 'Manos y uñas', '💅', 'manos'], ['corporal', 'Cuidado del cuerpo', '🛁', 'belleza'], ['afeitado', 'Afeitado y depilación', '🪒', 'personal'], ['personal', 'Cuidado personal', '🪥', 'personal'], ['perfumes', 'Perfumes', '🌸', 'perfumes'], ['bucal', 'Cuidado bucal', '🦷', 'personal'], ['belleza', 'Otros de belleza', '✨', 'belleza']],
    casa: [['cocina', 'Cocina', '🍳', 'hogar'], ['cafe', 'Cafeteras y bebidas', '☕', 'hogar'], ['vajilla', 'Vajilla y mesa', '🍽️', 'hogar'], ['electro', 'Electrodomésticos', '🧺', 'electro'], ['clima', 'Ventiladores y clima', '🌀', 'electro'], ['muebles', 'Muebles', '🛋️', 'hogar'], ['organiza', 'Organizadores y almacenamiento', '📦', 'hogar'], ['deco', 'Decoración', '🖼️', 'hogar'], ['cortinas', 'Cortinas y alfombras', '🪟', 'hogar'], ['cama', 'Cama y baño', '🛏️', 'hogar'], ['limpieza', 'Limpieza', '🧹', 'hogar'], ['lavanderia', 'Lavandería y planchado', '🧦', 'hogar'], ['luces', 'Iluminación', '💡', 'hogar'], ['seguridad', 'Seguridad del hogar', '🔒', 'hogar'], ['herram', 'Herramientas', '🔧', 'herram'], ['jardin', 'Jardín y exteriores', '🌱', 'jardin'], ['hogar', 'Otros del hogar', '🏠', 'hogar']],
    vestir: [['mujer', 'Ropa de mujer', '👚', 'moda'], ['hombre', 'Ropa de hombre', '👔', 'moda'], ['ninos', 'Ropa de niños', '🧒', 'moda'], ['interior', 'Ropa interior y pijamas', '🩲', 'moda'], ['ropadep', 'Ropa deportiva', '🩱', 'moda'], ['calzado', 'Zapatos y tenis', '👟', 'moda'], ['gafas', 'Gafas de sol', '🕶️', 'moda'], ['bolsos', 'Bolsos y accesorios', '👜', 'bolsos'], ['joyas', 'Joyería y relojes', '💍', 'joyas'], ['moda', 'Otra ropa y calzado', '👕', 'moda']],
    vida: [['salud', 'Salud y suplementos', '💊', 'salud'], ['proteina', 'Proteínas y nutrición deportiva', '🥤', 'salud'], ['botiquin', 'Botiquín y bienestar', '🩹', 'salud'], ['masajes', 'Masajes y relajación', '💆', 'salud'], ['equipos', 'Equipos de ejercicio', '🏋️', 'dep'], ['ciclismo', 'Ciclismo', '🚴', 'dep'], ['camping', 'Camping y aire libre', '⛺', 'dep'], ['equipo', 'Deportes de equipo', '⚽', 'dep'], ['yoga', 'Yoga y pilates', '🧘', 'dep'], ['dep', 'Otros de deportes', '⚽', 'dep']],
    peques: [['panales', 'Pañales y aseo del bebé', '🧷', 'bebes'], ['alimbebe', 'Alimentación del bebé', '🍼', 'bebes'], ['coches', 'Coches y sillas', '🚼', 'bebes'], ['ropabebe', 'Ropa de bebé', '👶', 'bebes'], ['monitores', 'Monitores y seguridad', '📹', 'bebes'], ['bebes', 'Otros de bebé', '👣', 'bebes'], ['jug', 'Juguetes', '🧸', 'jug'], ['mesa', 'Juegos de mesa', '🎲', 'jug'], ['munecas', 'Muñecas y figuras', '🪆', 'jug'], ['educativos', 'Juguetes educativos', '🧩', 'jug'], ['exterior', 'Juguetes de exterior', '🛝', 'jug']],
    pets: [['perros', 'Perros', '🐶', 'mascotas'], ['gatos', 'Gatos', '🐱', 'mascotas'], ['comidapet', 'Comida y snacks', '🦴', 'mascotas'], ['accpet', 'Camas, juguetes y accesorios', '🧶', 'mascotas'], ['higpet', 'Higiene y salud', '🧼', 'mascotas'], ['paseo', 'Paseo y transporte', '🦮', 'mascotas'], ['peces', 'Peces y aves', '🐠', 'mascotas'], ['mascotas', 'Otras mascotas', '🐾', 'mascotas']],
    mas: [['libros', 'Libros', '📚', 'libros'], ['oficina', 'Oficina y papelería', '✏️', 'oficina'], ['auto', 'Automotriz', '🚗', 'auto'], ['viajes', 'Viajes y maletas', '🧳', 'viajes'], ['arte', 'Arte y manualidades', '🎨', 'otros'], ['musica', 'Instrumentos musicales', '🎸', 'otros'], ['fiestas', 'Fiestas y regalos', '🎁', 'otros'], ['suscrip', 'Suscripciones y tarjetas de regalo', '💳', 'otros'], ['despensa', 'Despensa y supermercado', '🛒', 'otros'], ['otros', 'Otros', '🏷️', 'otros']]
  };
  const SUBK = {}; for (const g in SUBS) for (const x of SUBS[g]) SUBK[x[0]] = { k: x[0], name: x[1], emo: x[2], cat: x[3], g };
  const groupOf = k => GROUPS.find(g => g[3].includes(k)) || (SUBK[k] && GROUPS.find(g => g[0] === SUBK[k].g)) || GROUPS[GROUPS.length - 1];
  // La subcategoría de una promoción: la nueva si la tiene, si no su categoría de siempre.
  const subOf = d => d.subcat && SUBK[d.subcat] && SUBK[d.subcat].cat === d.category ? d.subcat : d.category;
  // Nombre para la tarjeta: el de la subcategoría nueva, o el de la categoría de siempre.
  const subName = d => subOf(d) !== d.category ? SUBK[subOf(d)].name : catName(d.category);
  const STORES = ['Amazon', 'Mercado Libre', 'Walmart', 'AliExpress', 'SHEIN', 'Temu', 'Falabella', 'Éxito', 'Alkosto', 'eBay', 'Otra tienda'];
  // «Envío gratis si tienes Prime» ya no se ofrece: las promociones que lo tenían pasan a «Elegible para envío gratis» (supabase/envio-elegible.sql).
  const SHIP = [['', 'No especificado'], ['prime', 'Envío gratis si tienes Prime'], ['gratis', 'Elegible para envío gratis'], ['costo', 'Con costo de envío']];
  const shipTxt = (k, cost, fmt) => k === 'costo' && Number(cost) > 0 ? 'Envío ' + (fmt || money)(Number(cost)) : ({ prime: 'Envío gratis si tienes Prime', gratis: 'Elegible para envío gratis', costo: 'Con costo de envío' }[k] || '');
  const catName = k => (CATS.find(c => c[0] === k) || CATS[CATS.length - 1])[1];
  const ICON = {
    tec: '<svg viewBox="0 0 64 64"><rect x="10" y="12" width="44" height="30" rx="4" fill="#33204a"/><rect x="14" y="16" width="36" height="22" rx="2" fill="#7fb2ff"/><path d="M4 46h56l-4 6H8z" fill="#33204a"/></svg>',
    hogar: '<svg viewBox="0 0 64 64"><rect x="16" y="18" width="30" height="36" rx="5" fill="#33204a"/><path d="M46 26h6a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-6" stroke="#33204a" stroke-width="4" fill="none"/><rect x="20" y="26" width="22" height="20" rx="3" fill="#ff9a62"/><path d="M24 6q4 5 0 9M32 6q4 5 0 9" stroke="#b4a9c1" stroke-width="3" fill="none"/></svg>',
    moda: '<svg viewBox="0 0 64 64"><path d="M22 8 8 18l6 12 6-4v30h24V26l6 4 6-12L42 8c-2 6-6 8-10 8s-8-2-10-8z" fill="#c13dff"/></svg>',
    belleza: '<svg viewBox="0 0 64 64"><rect x="24" y="26" width="16" height="30" rx="3" fill="#ff3d8b"/><rect x="26" y="12" width="12" height="14" rx="2" fill="#33204a"/></svg>',
    jug: '<svg viewBox="0 0 64 64"><rect x="8" y="34" width="20" height="20" rx="2" fill="#00a3a3"/><rect x="28" y="34" width="20" height="20" rx="2" fill="#ffb020"/><rect x="18" y="14" width="20" height="20" rx="2" fill="#e8293f"/><circle cx="14" cy="34" r="3" fill="#00a3a3"/><circle cx="34" cy="34" r="3" fill="#ffb020"/></svg>',
    dep: '<svg viewBox="0 0 64 64"><rect x="4" y="27" width="8" height="10" rx="2" fill="#33204a"/><rect x="52" y="27" width="8" height="10" rx="2" fill="#33204a"/><rect x="12" y="18" width="9" height="28" rx="2" fill="#3d9a00"/><rect x="43" y="18" width="9" height="28" rx="2" fill="#3d9a00"/><rect x="21" y="29" width="22" height="6" fill="#33204a"/></svg>',
    cel: '<svg viewBox="0 0 64 64"><rect x="18" y="6" width="28" height="52" rx="6" fill="#33204a"/><rect x="22" y="12" width="20" height="36" rx="2" fill="#7fb2ff"/><circle cx="32" cy="53" r="2.5" fill="#fff"/></svg>',
    compu: '<svg viewBox="0 0 64 64"><rect x="8" y="10" width="48" height="32" rx="4" fill="#33204a"/><rect x="12" y="14" width="40" height="24" rx="2" fill="#5ef2c2"/><rect x="26" y="42" width="12" height="8" fill="#33204a"/><rect x="18" y="50" width="28" height="5" rx="2" fill="#33204a"/></svg>',
    audio: '<svg viewBox="0 0 64 64"><path d="M12 38V32a20 20 0 0 1 40 0v6" stroke="#33204a" stroke-width="6" fill="none"/><rect x="8" y="34" width="12" height="20" rx="5" fill="#e8293f"/><rect x="44" y="34" width="12" height="20" rx="5" fill="#e8293f"/></svg>',
    gamer: '<svg viewBox="0 0 64 64"><path d="M14 22h36a10 10 0 0 1 10 11l-2 12a6 6 0 0 1-10 3l-6-6H22l-6 6a6 6 0 0 1-10-3L4 33a10 10 0 0 1 10-11z" fill="#7b2ff7"/><path d="M18 30v10M13 35h10" stroke="#fff" stroke-width="4"/><circle cx="44" cy="31" r="3" fill="#ffe14d"/><circle cx="50" cy="37" r="3" fill="#5ef2c2"/></svg>',
    electro: '<svg viewBox="0 0 64 64"><rect x="14" y="6" width="36" height="52" rx="5" fill="#33204a"/><circle cx="32" cy="36" r="13" fill="#7fb2ff"/><circle cx="32" cy="36" r="7" fill="#cfe2ff"/><circle cx="21" cy="14" r="2.5" fill="#ffe14d"/><circle cx="29" cy="14" r="2.5" fill="#5ef2c2"/></svg>',
    herram: '<svg viewBox="0 0 64 64"><path d="M40 8a12 12 0 0 0-11 16L8 45l11 11 21-21a12 12 0 0 0 16-11l-7 7-8-2-2-8z" fill="#ff7a1a"/></svg>',
    jardin: '<svg viewBox="0 0 64 64"><path d="M32 30C18 30 12 18 14 8c12 0 20 8 18 22zM32 30c14 0 20-12 18-22-12 0-20 8-18 22z" fill="#3d9a00"/><path d="M32 22v20" stroke="#3d9a00" stroke-width="4"/><path d="M18 40h28l-4 18H22z" fill="#c0612b"/></svg>',
    maquillaje: '<svg viewBox="0 0 64 64"><rect x="24" y="30" width="16" height="28" rx="3" fill="#33204a"/><path d="M26 30V14l12-8v24z" fill="#e8293f"/></svg>',
    facial: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#ffd2b3"/><circle cx="24" cy="28" r="3" fill="#33204a"/><circle cx="40" cy="28" r="3" fill="#33204a"/><path d="M24 40q8 7 16 0" stroke="#e8293f" stroke-width="3" fill="none"/><circle cx="18" cy="38" r="4" fill="#ff9ab5"/><circle cx="46" cy="38" r="4" fill="#ff9ab5"/></svg>',
    capilar: '<svg viewBox="0 0 64 64"><rect x="22" y="22" width="20" height="36" rx="6" fill="#00a3a3"/><rect x="26" y="10" width="12" height="12" rx="2" fill="#33204a"/><path d="M38 14h10" stroke="#33204a" stroke-width="4"/><rect x="26" y="32" width="12" height="14" rx="2" fill="#fff"/></svg>',
    manos: '<svg viewBox="0 0 64 64"><rect x="26" y="26" width="12" height="32" rx="3" fill="#ff3d8b"/><rect x="28" y="12" width="8" height="14" rx="2" fill="#33204a"/><path d="M30 6h4v6h-4z" fill="#33204a"/></svg>',
    personal: '<svg viewBox="0 0 64 64"><rect x="10" y="26" width="30" height="20" rx="10" fill="#7fb2ff"/><circle cx="46" cy="18" r="6" fill="#cfe2ff"/><circle cx="52" cy="30" r="4" fill="#cfe2ff"/><circle cx="42" cy="8" r="3" fill="#cfe2ff"/></svg>',
    perfumes: '<svg viewBox="0 0 64 64"><rect x="16" y="24" width="32" height="34" rx="8" fill="#c13dff"/><rect x="26" y="12" width="12" height="12" rx="2" fill="#33204a"/><rect x="22" y="34" width="20" height="12" rx="3" fill="#ffffff88"/></svg>',
    bolsos: '<svg viewBox="0 0 64 64"><path d="M22 24a10 10 0 0 1 20 0" stroke="#33204a" stroke-width="4" fill="none"/><path d="M10 24h44l-4 32H14z" fill="#ff7a1a"/><rect x="28" y="32" width="8" height="6" rx="1" fill="#ffe14d"/></svg>',
    joyas: '<svg viewBox="0 0 64 64"><path d="M14 22l10-12h16l10 12-18 32z" fill="#5ef2c2"/><path d="M14 22h36M24 10l8 12 8-12M32 22v32" stroke="#00a3a3" stroke-width="2" fill="none"/></svg>',
    salud: '<svg viewBox="0 0 64 64"><rect x="10" y="22" width="44" height="20" rx="10" fill="#fff" stroke="#33204a" stroke-width="3"/><path d="M32 22v20" stroke="#33204a" stroke-width="3"/><path d="M12 32a10 10 0 0 1 10-10h10v20H22a10 10 0 0 1-10-10z" fill="#e8293f"/></svg>',
    bebes: '<svg viewBox="0 0 64 64"><rect x="22" y="22" width="20" height="34" rx="8" fill="#7fb2ff"/><rect x="24" y="14" width="16" height="8" rx="2" fill="#ffe14d"/><path d="M28 14q4-10 8 0" fill="#ff9ab5"/><path d="M26 34h12M26 42h12" stroke="#fff" stroke-width="2"/></svg>',
    mascotas: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="42" rx="13" ry="11" fill="#c0612b"/><circle cx="16" cy="28" r="6" fill="#c0612b"/><circle cx="48" cy="28" r="6" fill="#c0612b"/><circle cx="25" cy="16" r="6" fill="#c0612b"/><circle cx="39" cy="16" r="6" fill="#c0612b"/></svg>',
    libros: '<svg viewBox="0 0 64 64"><path d="M8 12h20a4 4 0 0 1 4 4v38a4 4 0 0 0-4-4H8z" fill="#e8293f"/><path d="M56 12H36a4 4 0 0 0-4 4v38a4 4 0 0 1 4-4h20z" fill="#7b2ff7"/></svg>',
    oficina: '<svg viewBox="0 0 64 64"><path d="M12 52l6-18 26-26 12 12-26 26z" fill="#ffb020"/><path d="M12 52l6-18 12 12z" fill="#ffd2b3"/><path d="M12 52l3-9 6 6z" fill="#33204a"/></svg>',
    auto: '<svg viewBox="0 0 64 64"><path d="M8 38l6-14h36l6 14v10H8z" fill="#e8293f"/><path d="M18 26h28l4 10H14z" fill="#7fb2ff"/><circle cx="18" cy="48" r="6" fill="#33204a"/><circle cx="46" cy="48" r="6" fill="#33204a"/></svg>',
    viajes: '<svg viewBox="0 0 64 64"><rect x="14" y="18" width="36" height="38" rx="5" fill="#00a3a3"/><path d="M24 18v-6h16v6" stroke="#33204a" stroke-width="4" fill="none"/><path d="M24 26v24M40 26v24" stroke="#ffffff99" stroke-width="3"/></svg>',
    otros: '<svg viewBox="0 0 64 64"><path d="M8 10h22l26 26-20 20L8 30z" fill="#e8293f"/><circle cx="20" cy="22" r="5" fill="#fff"/></svg>'
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '#';
  const money = n => n === null || n === undefined || n === '' ? '' : 'US$' + Number(n).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = d => d && d._hoff ? 0 : d.price_was > 0 && d.price_now !== null && d.price_now >= 0 && Number(d.price_now) < Number(d.price_was) ? Math.round((1 - d.price_now / d.price_was) * 100) : 0;
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const daysLeft = e => { if (!e) return null; const [a, b, c] = e.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(a, b - 1, c) - t) / 864e5); };
  const live = d => daysLeft(d.expires_on) === null || daysLeft(d.expires_on) >= 0;
  const expTxt = e => {
    const n = daysLeft(e);
    if (n === null) return ['Sin fecha de vencimiento', ''];
    if (n < 0) return ['Vencida', 'soon'];
    if (n === 0) return ['Vence hoy', 'soon'];
    if (n === 1) return ['Vence mañana', 'soon'];
    if (n <= 3) return ['Vence en ' + n + ' días', 'soon'];
    const [a, b, c] = e.split('-').map(Number);
    return ['Vence el ' + new Date(a, b - 1, c).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }), ''];
  };
  const pic = d => d.image_url && /^https:\/\//.test(d.image_url) ? '<img src="' + esc(d.image_url) + '" alt="" loading="lazy">' : (ICON[d.category] || ICON.otros);
  // Agrega tu ID de afiliado a los links de Amazon que no lo traigan ya (si pegas un link de afiliado, se respeta tal cual).
  const withTag = (url, tag) => {
    try {
      const u = new URL(url);
      if (tag && /(^|\.)amazon\.[a-z.]+$/i.test(u.hostname) && !u.searchParams.get('tag')) u.searchParams.set('tag', tag);
      return u.toString();
    } catch (e) { return url; }
  };
  let tt;
  const toast = m => { const t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
  const $ = id => document.getElementById(id);

  // Categoría y subcategoría con botones: primero el grupo, luego la subcategoría.
  const catPickHTML = p => '<div class="catpick" id="' + p + '-cpick"><span class="cp-t">Categoría</span>' +
    '<div class="cp-g" role="group" aria-label="Categoría">' + GROUPS.map((g, i) => (i === 4 ? '<i class="cp-br" aria-hidden="true"></i>' : '') + '<button type="button" class="cp-b" data-cpg="' + g[0] + '" aria-pressed="false"><span class="ci">' + (ICON[g[2]] || ICON.otros) + '</span>' + g[1] + '</button>').join('') + '</div>' +
    '<div class="cp-s" id="' + p + '-cps" hidden></div>' +
    '<select id="' + p + '-cat" hidden tabindex="-1" aria-hidden="true"><option value=""></option>' + CATS.map(c => '<option value="' + c[0] + '">' + c[1] + '</option>').join('') + '</select><input type="hidden" id="' + p + '-sub"></div>';
  // Pinta los botones según lo guardado en la categoría (select oculto) y la subcategoría (campo oculto).
  const catPickSync = (p, g) => {
    const box = $(p + '-cpick'); if (!box) return;
    const cat = $(p + '-cat').value, sub = $(p + '-sub').value, k = sub && SUBK[sub] && SUBK[sub].cat === cat ? sub : cat;
    if (!g) g = box.dataset.g || (k ? groupOf(k)[0] : '');
    if (k && groupOf(k)[0] !== g) { $(p + '-cat').value = ''; $(p + '-sub').value = ''; return catPickSync(p, g); }
    box.dataset.g = g || '';
    for (const b of box.querySelectorAll('[data-cpg]')) b.setAttribute('aria-pressed', b.dataset.cpg === g);
    const G = GROUPS.find(x => x[0] === g), s = $(p + '-cps');
    s.hidden = !G; if (!G) s.innerHTML = '';
    if (G) s.innerHTML = '<div class="cp-h"><b>Subcategoría de ' + G[1] + '</b>' + (k ? '<span class="cp-ok">✓ Quedará en: ' + G[1] + ' › ' + SUBK[k].name + '</span>' : '') + '</div><div class="cp-l">' + SUBS[g].map(x => '<button type="button" class="cp-b sm" data-cps="' + x[0] + '" aria-pressed="' + (x[0] === k) + '"><span class="cp-e" aria-hidden="true">' + x[2] + '</span><span class="cp-n">' + x[1] + '</span></button>').join('') + '</div>';
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cpg],[data-cps]'); if (!b) return;
    const box = b.closest('.catpick'), p = box.id.slice(0, -6), sel = $(p + '-cat');
    // Tocar otra vez lo que ya está marcado lo desmarca.
    const on = b.getAttribute('aria-pressed') === 'true';
    if (b.dataset.cpg) { sel.value = ''; $(p + '-sub').value = ''; box.dataset.g = ''; catPickSync(p, on ? '' : b.dataset.cpg); }
    else if (on) { sel.value = ''; $(p + '-sub').value = ''; catPickSync(p); }
    else { const x = SUBK[b.dataset.cps]; sel.value = x.cat; $(p + '-sub').value = x.k === x.cat ? '' : x.k; catPickSync(p); if ($(p + '-err')) $(p + '-err').textContent = ''; }
    sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
  });
  document.addEventListener('reset', e => { const box = e.target.querySelector && e.target.querySelector('.catpick'); if (box) { box.dataset.g = ''; const p = box.id.slice(0, -6); setTimeout(() => { $(p + '-sub').value = ''; catPickSync(p, ''); }, 0); } }, true);

  // Campos de fecha: tocar en cualquier parte del cuadro abre el calendario, no solo el ícono.
  document.addEventListener('click', e => { const i = e.target.closest && e.target.closest('input[type=date]:not([data-dp])'); if (i && !i.disabled && !i.readOnly && i.showPicker) try { i.showPicker(); } catch (x) {} });
  // Calendario propio para «Vence el»: atajos de un toque + mes completo. El <input type=date> sigue guardando el valor.
  const DP = (() => {
    const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const pad = n => (n < 10 ? '0' : '') + n;
    const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
    const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
    const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    const diff = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
    const shortTxt = d => d.getDate() + ' ' + MES[d.getMonth()].slice(0, 3) + (d.getFullYear() !== today().getFullYear() ? ' ' + d.getFullYear() : '');
    const longTxt = d => DIA[d.getDay()] + ' ' + d.getDate() + ' de ' + MES[d.getMonth()] + (d.getFullYear() !== today().getFullYear() ? ' de ' + d.getFullYear() : '');
    const left = d => { const n = diff(today(), d); return n < 0 ? ['vencida', 'bad'] : n === 0 ? ['vence hoy', 'soon'] : n === 1 ? ['mañana', 'soon'] : [n + ' días', n <= 3 ? 'soon' : '']; };
    const ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
    const QUICK = [['Hoy', 0], ['Mañana', 1], ['En 3 días', 3], ['En 5 días', 5], ['En 1 semana', 7], ['Fin de mes', 'fm']];
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    let cur = null, pop = null, view = null;

    const paint = inp => {
      const b = inp._dp; if (!b) return; const d = parse(desc.get.call(inp));
      b.classList.toggle('has', !!d);
      b.querySelector('.dp-t').textContent = d ? shortTxt(d) : 'Sin vencimiento';
      const p = b.querySelector('.dp-p'); if (d) { const l = left(d); p.textContent = l[0]; p.className = 'dp-p ' + l[1]; p.hidden = false; } else p.hidden = true;
      b.setAttribute('aria-label', 'Vence el: ' + (d ? longTxt(d) + ', ' + left(d)[0] : 'sin vencimiento') + '. Toca para elegir la fecha');
      if (cur === inp && pop) draw();
    };
    const set = (inp, v) => { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); };

    const draw = () => {
      const t = today(), sel = parse(desc.get.call(cur)), y = view.getFullYear(), m = view.getMonth();
      const first = new Date(y, m, 1), start = add(first, -((first.getDay() + 6) % 7));
      const fm = new Date(t.getFullYear(), t.getMonth() + 1, 0);
      const chips = QUICK.map(q => { const d = q[1] === 'fm' ? fm : add(t, q[1]); const on = sel && diff(sel, d) === 0; return '<button type="button" class="dp-q" data-dpv="' + iso(d) + '" aria-pressed="' + !!on + '">' + q[0] + '</button>'; }).join('') +
        '<button type="button" class="dp-q dp-qx" data-dpv="" aria-pressed="' + !sel + '">✕ Sin vencimiento</button>';
      let g = '';
      for (let i = 0; i < 42; i++) {
        const d = add(start, i), out = d.getMonth() !== m, past = d < t, isSel = sel && !diff(sel, d), isT = !diff(t, d), inR = sel && d > t && d < sel;
        if (i === 35 && out) break;
        g += '<button type="button" class="dp-d' + (out ? ' dp-o' : '') + (past ? ' dp-x' : '') + (isT ? ' dp-hoy' : '') + (inR ? ' dp-r' : '') + (isSel ? ' dp-s' : '') + '" data-dpv="' + iso(d) + '"' + (past && !isSel ? ' disabled' : '') + ' aria-pressed="' + !!isSel + '" aria-label="' + longTxt(d) + (isT ? ', hoy' : '') + '" tabindex="' + (isSel || (!sel && isT) ? 0 : -1) + '">' + d.getDate() + '</button>';
      }
      const canPrev = y > t.getFullYear() || (y === t.getFullYear() && m > t.getMonth());
      pop.innerHTML = '<div class="dp-qs">' + chips + '</div>' +
        '<div class="dp-mh"><button type="button" class="dp-nav" data-dpm="-1" aria-label="Mes anterior"' + (canPrev ? '' : ' disabled') + '>‹</button><b>' + MES[m][0].toUpperCase() + MES[m].slice(1) + ' ' + y + '</b><button type="button" class="dp-nav" data-dpm="1" aria-label="Mes siguiente">›</button></div>' +
        '<div class="dp-g" role="grid"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>' + g + '</div>' +
        '<div class="dp-ft"><span>' + (sel ? 'Vence el <b>' + longTxt(sel) + '</b>' : 'La promo <b>no vence</b>') + '</span><button type="button" class="dp-ok" data-dpok>Listo</button></div>';
    };
    const isMob = () => innerWidth < 700 || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820);
    // Que el campo quede a la vista justo encima de la hoja (sin tener que rodar la pantalla)
    const reveal = () => {
      if (!pop || !isMob()) return; const v = window.visualViewport; if (v && Math.abs(v.scale - 1) > .05) return;
      const r = cur._dp.getBoundingClientRect(), top = pop.getBoundingClientRect().top, d = r.bottom + 12 - top; if (d <= 0) return;
      let sc = cur._dp.parentElement; while (sc && sc !== document.body && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight)) sc = sc.parentElement;
      (sc && sc !== document.body ? sc : window).scrollBy({ top: d, behavior: 'smooth' });
    };
    const place = () => {
      if (!pop) return; const r = cur._dp.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      if (isMob()) {
        // Móvil: hoja abajo, dentro de lo que se ve en pantalla (aunque la página esté con zoom o corrida)
        const v = window.visualViewport || { offsetLeft: 0, offsetTop: 0, width: innerWidth, height: innerHeight, scale: 1 }, z = v.scale || 1, s = 1 / z;
        const sw = Math.min(440, v.width * z - 16);
        pop.classList.add('dp-sheet'); pop.style.width = sw + 'px'; pop.style.maxHeight = (v.height * z - 16) + 'px'; pop.style.transform = s === 1 ? '' : 'scale(' + s + ')';
        const ph = pop.offsetHeight;
        pop.style.left = (v.offsetLeft + (v.width - sw * s) / 2) + 'px'; pop.style.top = Math.max(v.offsetTop + 8 * s, v.offsetTop + v.height - (ph + 8) * s) + 'px';
        return;
      }
      pop.classList.remove('dp-sheet'); pop.style.width = pop.style.maxHeight = pop.style.transform = '';
      let x = Math.min(r.left, innerWidth - w - 8), y = r.bottom + 6; if (y + h > innerHeight - 8 && r.top - h - 6 > 8) y = r.top - h - 6;
      pop.style.left = Math.max(8, x) + 'px'; pop.style.top = y + 'px';
    };
    const close = focus => { if (!pop) return; pop.remove(); pop = null; document.documentElement.classList.remove('dp-open'); const b = cur && cur._dp; if (b) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('on'); if (focus) b.focus(); } cur = null; };
    const open = inp => {
      if (cur === inp) return close(true); close();
      cur = inp; const sel = parse(desc.get.call(inp)) || today(); view = new Date(sel.getFullYear(), sel.getMonth(), 1);
      pop = document.createElement('div'); pop.className = 'dp-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Elegir fecha de vencimiento');
      (inp._dp.closest('dialog') || document.body).appendChild(pop); draw(); place();
      if (isMob()) { document.documentElement.classList.add('dp-open'); setTimeout(reveal, 60); }
      inp._dp.setAttribute('aria-expanded', 'true'); inp._dp.classList.add('on');
      const f = pop.querySelector('.dp-d[tabindex="0"]'); if (f) f.focus({ preventScroll: true });
    };
    const enhance = inp => {
      if (inp._dp) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'dp-f'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<span class="dp-i">' + ICO + '</span><span class="dp-t"></span><span class="dp-p" hidden></span>';
      inp.parentNode.insertBefore(b, inp); inp.classList.add('dp-h'); inp.tabIndex = -1; inp.setAttribute('aria-hidden', 'true'); inp._dp = b; b._inp = inp;
      Object.defineProperty(inp, 'value', { configurable: true, get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); paint(this); } });
      paint(inp);
    };
    const scan = root => (root.querySelectorAll ? root.querySelectorAll('input[data-dp]') : []).forEach(enhance);

    document.addEventListener('click', e => {
      const f = e.target.closest('.dp-f'); if (f) { e.preventDefault(); open(f._inp); return; }
      if (!pop) return;
      if (!pop.contains(e.target)) return close();
      const v = e.target.closest('[data-dpv]'), nav = e.target.closest('[data-dpm]');
      if (v && !v.disabled) { set(cur, v.dataset.dpv); close(true); }
      else if (nav && !nav.disabled) { view = new Date(view.getFullYear(), view.getMonth() + +nav.dataset.dpm, 1); draw(); place(); }
      else if (e.target.closest('[data-dpok]')) close(true);
    });
    document.addEventListener('keydown', e => {
      if (!pop) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return close(true); }
      const d = e.target.closest && e.target.closest('.dp-d'); const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!d || !k) return; e.preventDefault();
      const n = add(parse(d.dataset.dpv), k); if (n < today()) return;
      if (n.getMonth() !== view.getMonth() || n.getFullYear() !== view.getFullYear()) { view = new Date(n.getFullYear(), n.getMonth(), 1); draw(); place(); }
      const b = pop.querySelector('.dp-d[data-dpv="' + iso(n) + '"]'); if (b) b.focus();
    }, true);
    addEventListener('resize', () => place()); if (window.visualViewport) { visualViewport.addEventListener('resize', () => place()); visualViewport.addEventListener('scroll', () => place()); } addEventListener('scroll', e => { if (pop && !pop.contains(e.target) && !isMob()) place(); }, true);
    document.addEventListener('reset', e => { if (e.target.querySelectorAll) setTimeout(() => e.target.querySelectorAll('input[data-dp]').forEach(paint), 0); }, true);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (n.matches('input[data-dp]') ? enhance(n) : scan(n))))).observe(document.documentElement, { childList: true, subtree: true });
    if (document.readyState !== 'loading') scan(document); else document.addEventListener('DOMContentLoaded', () => scan(document));
    return { enhance, paint };
  })();
  // Formulario de promoción, compartido por "Enviar promo" y el panel.
  const formHTML = (p, title, btn, extra, withImage) => '<h2>' + title + '</h2>' +
    '<div class="hp" aria-hidden="true"><label>No llenar<input id="' + p + '-hp" tabindex="-1" autocomplete="off"></label></div>' +
    '<label>Título del producto<textarea id="' + p + '-title" class="ttl-in" rows="1" maxlength="200" required placeholder="Ej. Audífonos inalámbricos"></textarea></label>' +
    '<label>Link de la promoción <small>pega el link de Amazon y llenamos lo que se pueda</small><input id="' + p + '-link" type="url" required placeholder="https://www.amazon.com/..."></label><p class="meta autofill" id="' + p + '-auto" aria-live="polite" hidden></p>' +
    '<div class="row"><label>Tienda<select id="' + p + '-store">' + STORES.map(s => '<option>' + s + '</option>').join('') + '</select></label><label id="' + p + '-store2-l" hidden>Nombre de la tienda<input id="' + p + '-store2" maxlength="40" placeholder="Ej. Tienda Pepe"></label></div>' +
    '<label>Envío<span class="pwrow shiprow"><select id="' + p + '-ship">' + SHIP.map(x => '<option value="' + x[0] + '"' + (x[0] === 'prime' ? ' hidden' : '') + '>' + x[1] + '</option>').join('') + '</select><input id="' + p + '-shipc" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Costo US$" aria-label="Costo del envío en dólares" title="Costo del envío (US$). Se activa con «Con costo de envío»" disabled></span></label>' +
    '<div class="row"><label>Código de descuento <small>opcional</small><input id="' + p + '-code" maxlength="40" placeholder="Ej. AHORRA20" autocapitalize="characters"></label><label>Cuánto descuenta el código <small>opcional</small><span class="pwrow"><input id="' + p + '-coff" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Ej. 20"><select id="' + p + '-ctype" aria-label="Tipo de descuento"><option value="pct">%</option><option value="usd">US$</option></select></span></label></div>' +
    '<div class="row"><label>Precio antes <small>en dólares (USD), opcional</small><input id="' + p + '-was" type="number" min="0" step="0.01" inputmode="decimal" placeholder="US$"></label><label>Precio ahora <small>en dólares (USD), opcional</small><input id="' + p + '-now" type="number" min="0" step="0.01" inputmode="decimal" placeholder="US$"></label></div><p class="meta cop-hint" id="' + p + '-cop" aria-live="polite"></p><div class="calc" id="' + p + '-calc" aria-live="polite" hidden></div>' +
    '<div class="row"><label>Vence el <small>opcional</small><input id="' + p + '-exp" type="date" data-dp></label></div>' + catPickHTML(p) +
    '<label>Descripción <small>opcional, hasta 2000 caracteres. Puedes usar varias líneas</small><textarea id="' + p + '-desc" maxlength="2000" rows="7" class="desc-in"></textarea><span class="meta counter" id="' + p + '-desc-n">0 / 2000</span></label>' +
    '<fieldset class="imgpick"><legend>Imagen <small>opcional</small></legend>' +
      (withImage ? '<div class="imgtabs" role="tablist"><button type="button" role="tab" data-imgtab="url" aria-selected="true">Pegar link</button><button type="button" role="tab" data-imgtab="file" aria-selected="false">Subir archivo</button></div>' : '') +
      '<div class="imgrow"><div class="imgprev" id="' + p + '-prev" aria-live="polite"><span>Sin imagen</span></div><div class="imgin">' +
        '<label data-imgpane="url">Link de la imagen <small>clic derecho en la foto › "Copiar dirección de la imagen"</small><input id="' + p + '-imgurl" type="url" inputmode="url" placeholder="https://m.media-amazon.com/images/..."></label>' +
        (withImage ? '<label data-imgpane="file" hidden>Archivo <small>JPG, PNG o WEBP</small><input id="' + p + '-img" type="file" accept="image/*"></label>' : '') +
      '</div></div></fieldset>' + (extra || '') +
    '<p class="err" id="' + p + '-err" role="alert"></p><div class="acts"><button class="btn" type="submit" id="' + p + '-save">' + btn + '</button><button class="btn alt" type="button" id="' + p + '-cancel" hidden>Cancelar</button></div>';

  const readForm = p => {
    const err = m => { $(p + '-err').textContent = m; return null; };
    const title = $(p + '-title').value.trim(), link = $(p + '-link').value.trim();
    if (title.length < 3) { $(p + '-title').focus(); return err('Escribe el título del producto.'); }
    if (!/^https?:\/\/\S+\.\S+/i.test(link)) { $(p + '-link').focus(); return err('Pega un link completo que empiece por https://'); }
    if (!$(p + '-cat').value) { const b = $(p + '-cpick'); if (b) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); return err(b && b.dataset.g ? 'Elige la subcategoría.' : 'Elige la categoría.'); }
    const iu = $(p + '-imgurl').value.trim();
    if (iu && !/^https:\/\/\S+$/i.test(iu)) { $(p + '-imgurl').focus(); return err('El link de la imagen debe empezar por https://'); }
    const num = id => $(p + '-' + id).value === '' ? null : Number($(p + '-' + id).value);
    $(p + '-err').textContent = '';
    return {
      title, link,
      code: $(p + '-code').value.trim().toUpperCase().replace(/\s+/g, ''),
      code_off: $(p + '-code').value.trim() && $(p + '-coff').value !== '' && Number($(p + '-coff').value) > 0 ? Math.min(Number($(p + '-coff').value), $(p + '-ctype').value === 'pct' ? 100 : 1e7) : null,
      code_type: $(p + '-ctype').value === 'usd' ? 'usd' : 'pct',
      price_was: num('was'), price_now: num('now'),
      category: $(p + '-cat').value,
      subcat: $(p + '-sub') && $(p + '-sub').value ? $(p + '-sub').value : null,
      expires_on: $(p + '-exp').value || null,
      description: $(p + '-desc').value.trim(),
      shipping: $(p + '-ship').value,
      ship_cost: $(p + '-ship').value === 'costo' && Number($(p + '-shipc').value) > 0 ? Math.min(Number($(p + '-shipc').value), 1e7) : null,
      image_url: (/^https:\/\/\S+$/i.test($(p + '-imgurl').value.trim()) ? $(p + '-imgurl').value.trim() : ''),
      store: $(p + '-store').value === 'Otra tienda' ? ($(p + '-store2').value.trim() || 'Otra tienda') : $(p + '-store').value
    };
  };
  const fillForm = (p, d) => {
    const map = { title: 'title', link: 'link', code: 'code', was: 'price_was', now: 'price_now', cat: 'category', exp: 'expires_on', desc: 'description' };
    for (const k in map) $(p + '-' + k).value = d[map[k]] ?? '';
    if ($(p + '-sub')) { $(p + '-sub').value = d.subcat && SUBK[d.subcat] && SUBK[d.subcat].cat === d.category ? d.subcat : ''; $(p + '-cpick').dataset.g = ''; catPickSync(p); }
    setTimeout(() => fitTitle(p), 0);
    if ($(p + '-img')) $(p + '-img').value = '';
    $(p + '-imgurl').value = d.image_url || ''; imgPreview(p);
    document.dispatchEvent(new CustomEvent('cz-images', { detail: { p, images: Array.isArray(d.images) ? d.images : [], fill: true } }));
    if ($(p + '-desc-n')) $(p + '-desc-n').textContent = ($(p + '-desc').value || '').length + ' / 2000';
    $(p + '-ship').value = d.shipping || ''; $(p + '-shipc').value = d.ship_cost ?? ''; shipSync(p);
    $(p + '-coff').value = d.code_off ?? ''; $(p + '-ctype').value = d.code_type === 'usd' ? 'usd' : 'pct';
    if ($(p + '-cup')) { const c = cupOf(d); $(p + '-cup').value = c && c.off ? c.off : ''; $(p + '-cuptype').value = c ? c.type : 'pct'; if ($(p + '-cupon')) { $(p + '-cupon').checked = !!c; $(p + '-cupon').dispatchEvent(new Event('change')); } }
    calcBox(p);
    if ($(p + '-auto')) $(p + '-auto').hidden = true;
    const s = d.store || 'Amazon', known = STORES.includes(s);
    $(p + '-store').value = known ? s : 'Otra tienda'; $(p + '-store2').value = known ? '' : s; $(p + '-store2-l').hidden = known;
  };
  // Vista previa de la imagen (por link o por archivo).
  const imgPreview = p => {
    const box = $(p + '-prev'); if (!box) return;
    const f = $(p + '-img') && $(p + '-img').files[0];
    const u = f ? URL.createObjectURL(f) : $(p + '-imgurl').value.trim();
    if (!u || (!f && !/^https:\/\//i.test(u))) { box.innerHTML = '<span>' + (u ? 'El link debe empezar por https://' : 'Sin imagen') + '</span>'; return; }
    const im = new Image(); im.alt = 'Vista previa';
    im.onerror = () => { box.innerHTML = '<span class="bad">No se pudo cargar esa imagen. Revisa el link.</span>'; };
    im.src = u; box.innerHTML = ''; box.appendChild(im);
  };
  document.addEventListener('input', e => { const m = e.target.id && e.target.id.match(/^(\w+)-imgurl$/); if (m) imgPreview(m[1]); });
  document.addEventListener('change', e => { const m = e.target.id && e.target.id.match(/^(\w+)-img$/); if (m) imgPreview(m[1]); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-imgtab]'); if (!t) return;
    const fs = t.closest('.imgpick'), k = t.dataset.imgtab;
    for (const b of fs.querySelectorAll('[data-imgtab]')) b.setAttribute('aria-selected', b === t);
    for (const pn of fs.querySelectorAll('[data-imgpane]')) pn.hidden = pn.dataset.imgpane !== k;
  });
  // Contador de caracteres de la descripción.
  document.addEventListener('input', e => { if (e.target.id && e.target.id.endsWith('-desc')) { const n = document.getElementById(e.target.id + '-n'); if (n) n.textContent = e.target.value.length + ' / 2000'; } });
  // Muestra el campo de nombre cuando eligen "Otra tienda".
  document.addEventListener('change', e => { if (e.target.id && e.target.id.endsWith('-store')) { const l = document.getElementById(e.target.id + '2-l'); if (l) l.hidden = e.target.value !== 'Otra tienda'; } });
  // Si la base todavía no tiene la columna "store", guarda sin ella.
  // Si la base todavía no tiene las columnas "store" o "shipping", guarda sin ellas.
  // El costo de envío solo se puede escribir cuando se elige "Con costo de envío".
  const shipSync = p => { const s = $(p + '-ship'), c = $(p + '-shipc'); if (!s || !c) return; const on = s.value === 'costo'; c.disabled = !on; if (!on) c.value = ''; };
  document.addEventListener('change', e => { const m = e.target.id && e.target.id.match(/^(\w+)-ship$/); if (m) { shipSync(m[1]); if (e.target.value === 'costo') $(m[1] + '-shipc').focus(); } });
  document.addEventListener('reset', e => { const f = e.target; setTimeout(() => f.querySelectorAll('[id$="-ship"]').forEach(s => shipSync(s.id.slice(0, -5))), 0); }, true);
  const noStoreCol = e => e && /subcat|ship_cost|store|shipping|code_off|code_type|hide|pinned|bank|coupon|images/i.test(e.message || '') && /column|schema/i.test(e.message || '');
  // Título: crece con el texto (hasta 200 letras) y no acepta saltos de línea.
  const fitTitle = p => { const t = typeof p === 'string' ? $(p + '-title') : p; if (!t || t.tagName !== 'TEXTAREA') return; t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
  document.addEventListener('input', e => { const t = e.target; if (t.classList && t.classList.contains('ttl-in')) { if (/\n/.test(t.value)) t.value = t.value.replace(/\s*\n+\s*/g, ' '); fitTitle(t); } });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('ttl-in')) e.preventDefault(); });
  document.addEventListener('reset', e => { setTimeout(() => e.target.querySelectorAll('.ttl-in').forEach(fitTitle), 0); }, true);
  addEventListener('resize', () => document.querySelectorAll('.ttl-in').forEach(fitTitle));
  const saveDeal = async (fn, d) => {
    let r = await fn(d), x = Object.assign({}, d);
    const dropped = [];
    // Si la base todavía limita el título a 120 letras, lo recorta y avisa.
    if (r.error && /title/i.test(r.error.message || '') && /check/i.test(r.error.message || '') && (x.title || '').length > 120) { x.title = x.title.slice(0, 120).trim(); r = await fn(x); dropped.push('title'); }
    const opt = ['prime_only', 'flash', 'subcat', 'images', 'coupon', 'bank', 'ship_cost', 'hide', 'code_off', 'code_type', 'shipping', 'store'];
    for (let i = 0; i < opt.length; i++) { if (!(r.error && noStoreCol(r.error))) break; const m = r.error.message || ''; const k = opt.find(k => k in x && new RegExp('\\b' + k + '\\b').test(m)) || opt.find(k => k in x); if (!k) break; delete x[k]; dropped.push(k); r = await fn(x); }
    r.dropped = dropped; return r;
  };
  const humanError = e => {
    const m = (e && (e.message || e.error_description)) || String(e);
    if (/deals_category_check/i.test(m)) return 'Esa categoría todavía no está activada en la base de datos. Corre supabase/categorias.sql en Supabase › SQL Editor.';
    if (/Invalid login credentials/i.test(m)) return 'Correo o contraseña incorrectos.';
    if (/Email not confirmed/i.test(m)) return 'Primero confirma tu correo con el enlace que te llegó.';
    if (/User already registered/i.test(m)) return 'Ese correo ya tiene cuenta. Usa "Entrar".';
    if (/rate limit|too many/i.test(m)) return 'Demasiados intentos. Espera unos minutos.';
    if (/Password should/i.test(m)) return 'La contraseña es muy débil: usa al menos 10 caracteres con letras y números.';
    if (/deals_description_check/i.test(m)) return 'La descripción es más larga de lo que acepta la base. Corre supabase/descripcion.sql en Supabase › SQL Editor (permite hasta 2000 caracteres).';
    if (/Failed to fetch|NetworkError|Load failed|AuthRetryableFetchError|network|timed? ?out|ECONN|50[234]/i.test(m)) return 'La conexión falló un momento. Revisa tu internet e intenta otra vez.';
    if (/JWT|refresh token|session (missing|not found|expired)|Auth session|not authenticated|PGRST30/i.test(m)) return 'Tu sesión venció. Vuelve a entrar.';
    if (/TOTP|mfa|challenge|factor/i.test(m)) return 'Código incorrecto o vencido. Espera el siguiente código de tu app e intenta otra vez.';
    if (/lock/i.test(m)) return 'El panel está abierto en otra pestaña. Ciérrala y vuelve a intentar.';
    return m;
  };

  // Ajustes de la página. Si la base todavía no tiene las columnas de moneda, usa las básicas.
  const BASE_COLS = 'site,tagline,require_review,show_prices,affiliate_tag';
  const getSettings = async () => {
    let r = await db.from('settings').select(BASE_COLS + ',currency,cop_auto,cop_rate').eq('id', 1).maybeSingle();
    if (r.error) { r = await db.from('settings').select(BASE_COLS).eq('id', 1).maybeSingle(); if (r.data) r.data.noCurrency = true; }
    return r;
  };
  // Tasa de dólar a peso: la del día (se guarda 6 horas en el navegador) o la fija de Ajustes.
  const fetchRate = async () => {
    try { const c = JSON.parse(localStorage.getItem('ofx-rate') || 'null'); if (c && c.rate > 1000 && Date.now() - c.t < 216e5) return c.rate; } catch (e) {}
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 5000);
      const j = await (await fetch('https://open.er-api.com/v6/latest/USD', { signal: ctl.signal })).json(); clearTimeout(tm);
      const r = j && j.rates && Number(j.rates.COP);
      if (r > 1000 && r < 20000) { try { localStorage.setItem('ofx-rate', JSON.stringify({ rate: r, t: Date.now() })); } catch (e) {} return r; }
    } catch (e) {}
    return null;
  };
  const copRate = async s => {
    if (!s || s.currency === 'usd' || s.noCurrency) return null;
    const fixed = Number(s.cop_rate) || 4000;
    if (s.cop_auto === false) return fixed;
    return (await fetchRate()) || fixed;
  };
  const cop = (usd, rate) => '$' + (Math.round(Number(usd) * rate / 100) * 100).toLocaleString('es-CO', { maximumFractionDigits: 0 });

  /* ---------- Descuento del código ---------- */
  // Devuelve la promoción con el precio final (ya aplicado el código) para mostrarla.
  // Qué se muestra de cada promoción (Publicar › Mostrar en la publicación). hide = { campo: true } para ocultar.
  const HIDE = [['was', 'Precio antes'], ['now', 'Precio ahora'], ['off', '% y 🔥'], ['code', 'Código'], ['ship', 'Envío'], ['meta', 'Tienda y categoría'], ['exp', 'Vencimiento'], ['desc', 'Descripción'], ['social', 'Me gusta y coment.']];
  const HIDE_NEW = {}; // todo visible por defecto; el dueño apaga lo que quiera
  const hideOf = d => d && d.hide && typeof d.hide === 'object' ? d.hide : {};
  // Prepara la promoción para mostrarla: aplica lo oculto y el descuento del código.
  // Envío con costo: se suma al precio que se muestra (el % de descuento sigue siendo el del producto).
  // «Envío gratis si tienes Prime» se muestra como «Elegible para envío gratis» (se dejó de usar).
  const showDeal = d => { let x = showDeal0(d); if (x && x.shipping === 'prime') x = Object.assign({}, x, { shipping: 'gratis' }); return x && x.shipping === 'costo' && Number(x.ship_cost) > 0 ? Object.assign({}, x, { _ship: Number(x.ship_cost) }) : x; };
  const showDeal0 = d => {
    const h = hideOf(d); if (!Object.keys(h).some(k => h[k])) return withCode(d);
    let x = Object.assign({}, d);
    if (h.code) { x.code = ''; x.code_off = null; }
    x = Object.assign({}, withCode(x));
    if (h.was) x.price_was = null;
    if (h.now) { x.price_now = null; x._code = false; x._cup = false; }
    if (h.off) x._hoff = true;
    if (h.ship) { x.shipping = ''; x.ship_cost = null; }
    if (h.meta) x._hmeta = true;
    if (h.exp) x._hexp = true;
    if (h.desc) x.description = '';
    if (h.sinc && !x.code) x._sinc = true;
    if (h.social) x._hsoc = true;
    return x;
  };
  // Cupón de Amazon (el que se activa marcando la casilla en el producto): { on: true, off, type: 'pct' | 'usd' }.
  // Sin monto (off vacío) = «puede tener cupón»: solo se muestra la instrucción, sin cambiar el precio.
  const cupOf = d => { const c = d && d.coupon, off = c && Number(c.off); return off > 0 ? { off: c.type === 'usd' ? off : Math.min(off, 100), type: c.type === 'usd' ? 'usd' : 'pct' } : c && c.on ? { off: 0, type: 'pct' } : null; };
  const cupTxt = c => !c || !c.off ? '' : c.type === 'usd' ? money(c.off) : c.off + '%';
  // Precio final: el código y el cupón se calculan sobre el precio ahora y se restan los dos.
  const withCode = d => {
    if (!d || d.price_now === null || d.price_now === undefined || d.price_now === '') return d;
    const now = Number(d.price_now), c0 = cupOf(d), c = c0 && c0.off ? c0 : null, hasCode = !!(d.code && Number(d.code_off) > 0);
    if (!hasCode && !c) return d;
    const amt = (off, type) => type === 'usd' ? off : now * Math.min(off, 100) / 100;
    const fin = Math.max(0, Math.round((now - (hasCode ? amt(Number(d.code_off), d.code_type) : 0) - (c ? amt(c.off, c.type) : 0)) * 100) / 100);
    if (!(fin < now)) return d;
    return Object.assign({}, d, { price_now: fin, price_was: Number(d.price_was) > now ? Number(d.price_was) : now, _code: hasCode, _cup: !!c, _pre: now });
  };
  const withTxt = d => d._code && d._cup ? 'con código y cupón' : d._code ? 'con el código' : d._cup ? 'con el cupón' : '';
  const CALC = { rate: null };
  const both = v => money(v) + (CALC.rate ? ' (≈ ' + cop(v, CALC.rate) + ')' : '');
  const calcBox = p => {
    const box = $(p + '-calc'); if (!box) return;
    const v = id => $(p + '-' + id) ? $(p + '-' + id).value : '';
    const now = v('now') === '' ? null : Number(v('now')), was = v('was') === '' ? null : Number(v('was'));
    if (now === null) { box.hidden = true; return; }
    const d = withCode({ code: v('code').trim(), code_off: v('coff'), code_type: v('ctype'), price_now: now, price_was: was, coupon: v('cup') ? { off: v('cup'), type: v('cuptype') } : null });
    const L = ['<div><span>Precio actual</span><b>' + both(now) + '</b></div>'];
    if (d._code) { const o = Number(d.code_off); L.push('<div><span>Código ' + esc(d.code.toUpperCase()) + '</span><b class="minus">− ' + (d.code_type === 'usd' ? money(o) : o + '% (' + money(now * Math.min(o, 100) / 100) + ')') + '</b></div>'); }
    if (d._cup) { const c = cupOf(d); L.push('<div><span>Cupón de Amazon</span><b class="minus">− ' + (c.type === 'usd' ? money(c.off) : c.off + '% (' + money(now * c.off / 100) + ')') + '</b></div>'); }
    if (d._code || d._cup) L.push('<div class="fin"><span>Precio final ' + withTxt(d) + '</span><b>' + both(d.price_now) + '</b></div>');
    else if (v('code').trim() && v('coff') === '') L.push('<div class="tip">Si el precio ahora todavía no tiene el código aplicado, escribe cuánto descuenta para ver el precio final.</div>');
    const p2 = pct(d); if (p2) L.push('<div class="tot"><span>Descuento total</span><b>' + p2 + '%' + (p2 > 50 ? ' 🔥' : '') + '</b></div>');
    box.innerHTML = L.join(''); box.hidden = false;
  };
  document.addEventListener('input', e => { const m = e.target.id && e.target.id.match(/^(\w+)-(was|now|code|coff|ctype|cup|cuptype)$/); if (m) calcBox(m[1]); });
  document.addEventListener('change', e => { const m = e.target.id && e.target.id.match(/^(\w+)-(ctype|cuptype)$/); if (m) calcBox(m[1]); });

  /* ---------- Datos desde el link de Amazon ---------- */
  const amazonParse = link => {
    let u; try { u = new URL(link); } catch (e) { return null; }
    const host = u.hostname.toLowerCase();
    if (!/(^|\.)amazon\.[a-z.]+$|(^|\.)amzn\.(to|eu|asia)$|^a\.co$/.test(host)) return null;
    const short = !/amazon\./.test(host);
    const m = u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d|exec\/obidos\/asin|o\/asin)\/([A-Z0-9]{10})(?=[/?]|$)/i);
    const asin = m ? m[1].toUpperCase() : '';
    let title = '';
    const seg = u.pathname.split('/').filter(Boolean);
    const di = seg.findIndex(x => /^(dp|gp)$/i.test(x));
    if (di > 0 && /-/.test(seg[di - 1])) { try { title = decodeURIComponent(seg[di - 1]).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim(); } catch (e) {} }
    if (title) title = title.charAt(0).toUpperCase() + title.slice(1);
    let clean = link;
    if (asin && !short) { const c = new URL('https://' + host + '/dp/' + asin); const tag = u.searchParams.get('tag'); if (tag) c.searchParams.set('tag', tag); clean = c.toString(); }
    return { asin, title: title.slice(0, 200), clean, short };
  };
  const tryImg = src => new Promise(ok => { const i = new Image(); const t = setTimeout(() => ok(false), 6000); i.onload = () => { clearTimeout(t); ok(i.naturalWidth > 20); }; i.onerror = () => { clearTimeout(t); ok(false); }; i.src = src; });
  let autoSeq = 0;
  const autofill = async p => {
    const li = $(p + '-link'), note = $(p + '-auto'); if (!li || !note) return;
    const link = li.value.trim(), info = amazonParse(link); const seq = ++autoSeq;
    if (!info) { note.hidden = true; return; }
    const got = [], set = (id, v) => { const el = $(p + '-' + id); if (el && v !== undefined && v !== null && v !== '' && el.value === '') { el.value = v; got.push(id); return true; } return false; };
    if ($(p + '-store') && $(p + '-store').value !== 'Amazon') { $(p + '-store').value = 'Amazon'; $(p + '-store2-l').hidden = true; }
    if (info.clean !== link && p !== 'a') li.value = info.clean; // en el panel, el link del dueño no se toca
    set('title', info.title);
    note.hidden = false; note.textContent = '🔎 Buscando datos del producto…';
    // 1) Función opcional en Supabase (lee título, foto y precios de la página de Amazon).
    let srv = null;
    if (db && db.functions && (await db.auth.getSession()).data.session) {
      try {
        const r = await Promise.race([db.functions.invoke('product-info', { body: { url: link } }), new Promise(ok => setTimeout(() => ok(null), 9000))]);
        if (r && !r.error && r.data && r.data.ok) srv = r.data;
      } catch (e) {}
    }
    if (seq !== autoSeq) return;
    if (srv) {
      if (srv.title && (got.includes('title') || $(p + '-title').value === '')) { $(p + '-title').value = srv.title.slice(0, 200); fitTitle(p); if (!got.includes('title')) got.push('title'); }
      if (srv.price_now) set('now', srv.price_now); if (srv.price_was) set('was', srv.price_was);
      if (srv.image) set('imgurl', srv.image);
      if (Array.isArray(srv.images) && srv.images.length) document.dispatchEvent(new CustomEvent('cz-images', { detail: { p, images: srv.images } }));
      if (srv.url && srv.url !== link && p !== 'a') { const c = amazonParse(srv.url); if (c && c.asin) li.value = c.clean; }
    }
    // 2) Sin la función: intentar la foto por el código del producto (ASIN).
    const asin = info.asin || (srv && srv.asin);
    if (!$(p + '-imgurl').value && asin) { const src = 'https://images-na.ssl-images-amazon.com/images/P/' + asin + '.01._SCLZZZZZZZ_.jpg'; if (await tryImg(src) && seq === autoSeq) set('imgurl', src); }
    if (seq !== autoSeq) return;
    if (got.includes('imgurl')) imgPreview(p);
    calcBox(p);
    const N = { title: 'título', now: 'precio ahora', was: 'precio antes', imgurl: 'foto' };
    const miss = ['title', 'now', 'imgurl'].filter(k => !$(p + '-' + k).value).map(k => N[k]);
    note.textContent = (got.length ? '✅ Llenamos: ' + got.map(k => N[k]).join(', ') + '. Revísalo. ' : (info.short && !srv ? 'Es un link corto; ' : '')) + (miss.length ? 'Completa a mano: ' + miss.join(', ') + '.' : '');
  };
  let autoT;
  document.addEventListener('input', e => { const m = e.target.id && e.target.id.match(/^(\w+)-link$/); if (m) { clearTimeout(autoT); autoT = setTimeout(() => autofill(m[1]), 500); } });

  // Nombre del sitio: en el logo, la segunda palabra (Ofertas) va en color.
  const brandName = (el, name) => {
    const m = /^(.+?)(Ofertas)$/.exec(name || '');
    if (!el.closest('.logo,.brand') || !m) { el.textContent = name; return; }
    el.textContent = m[1]; const b = document.createElement('b'); b.textContent = m[2]; el.append(b);
  };
  // Paginación para listados (tienda y panel).
  // Tamaño por listado: tienda 25 (la tienda lo ajusta a filas completas), Promociones e Historias en lote 12, el resto 10.
  const PG_SIZES = { shop: 25, pro: 12, igb: 12 }, pgNow = {}, pgSig = {};
  const SZ = key => PG_SIZES[key] || 10;
  const pg = {
    size: 10, sizeOf: SZ,
    // Ajusta la página de un listado; si cambió el filtro (sig), vuelve a la 1.
    of(key, total, sig) {
      if (sig !== undefined && pgSig[key] !== sig) { pgSig[key] = sig; pgNow[key] = 1; }
      const n = Math.max(1, Math.ceil(total / SZ(key)));
      return (pgNow[key] = Math.min(Math.max(1, pgNow[key] || 1), n));
    },
    inPage: (key, i) => { const p = pgNow[key] || 1, z = SZ(key); return i >= (p - 1) * z && i < p * z; },
    slice: (key, arr) => arr.filter((x, i) => pg.inPage(key, i)),
    set: (key, p) => { pgNow[key] = p; },
    // Cambia el tamaño de un listado manteniendo a la vista la primera promoción de la página.
    resize(key, n) { const z = SZ(key); if (!n || n === z) return; const first = ((pgNow[key] || 1) - 1) * z; PG_SIZES[key] = n; pgNow[key] = Math.floor(first / n) + 1; },
    html(key, total, tag) {
      const z = SZ(key), n = Math.ceil(total / z); if (n <= 1) return '';
      const p = pgNow[key] || 1, nums = [];
      for (let i = 1; i <= n; i++) if (i === 1 || i === n || Math.abs(i - p) <= 1 || (p <= 3 && i <= 4) || (p >= n - 2 && i >= n - 3)) nums.push(i);
      let out = '', last = 0;
      for (const i of nums) { if (i - last > 1) out += '<span class="pg-gap">…</span>'; out += '<button type="button" data-pgk="' + key + '" data-pg="' + i + '"' + (i === p ? ' aria-current="page"' : '') + '>' + i + '</button>'; last = i; }
      const a = (p - 1) * z + 1, b = Math.min(total, p * z);
      const body = '<nav class="pager" aria-label="Páginas"><button type="button" class="pg-nav" data-pgk="' + key + '" data-pg="' + (p - 1) + '"' + (p > 1 ? '' : ' disabled') + ' aria-label="Página anterior">‹</button>' + out +
        '<button type="button" class="pg-nav" data-pgk="' + key + '" data-pg="' + (p + 1) + '"' + (p < n ? '' : ' disabled') + ' aria-label="Página siguiente">›</button><small>' + a + '–' + b + ' de ' + total + '</small></nav>';
      return tag === 'li' ? '<li class="pg-li">' + body + '</li>' : body;
    }
  };

  // ---------- Apariencia: colores y botones (variables CSS) ----------
  const THEMES = [
    { k: 'gervi', n: 'GerviOfertas', m: '#6d28d9', a: '#f59e0b' },
    { k: 'noche', n: 'Noche', m: '#0f172a', a: '#22d3ee' },
    { k: 'esme', n: 'Esmeralda', m: '#065f46', a: '#a3e635' },
    { k: 'fuego', n: 'Fuego', m: '#9f1239', a: '#fb923c' },
    { k: 'corp', n: 'Corporativo', m: '#1e3a8a', a: '#f8fafc' }
  ];
  const BTNS = [['solid', 'Sólido'], ['outline', 'Contorno'], ['grad', 'Degradado'], ['pill', 'Píldora'], ['soft', 'Suave'], ['glass', 'Cristal']];
  const CORNERS = [['square', 'Rectas', '6px'], ['round', 'Redondeadas', '12px'], ['pill', 'Píldora', '999px']];
  const MENUS = [['0', 'Clásico'], ['4', 'Cristal'], ['5', 'Flotante']];
  const HOWTOS = [['a', 'Guía completa'], ['b', 'Dentro de la publicación'], ['c', 'Paso a paso']];
  const MODES = [['light', 'Claro'], ['dark', 'Oscuro'], ['auto', 'Automático']];
  const NOTICES = [['a', 'Aviso limpio'], ['b', 'Tarjeta con producto'], ['c', 'Dentro de Publicar']];
  const THEME_DEF = { scope: 'panel', preset: 'gervi', main: '#6d28d9', accent: '#f59e0b', btn: 'grad', corner: 'round', notice: 'a', menu: '0', howto: 'a', mode: 'light', igLay: 'bloque', igTh: 'morado', igDock: 'cupon', igDockC: 'blanco', igBg: 'limpio', igCov: 'collage', igEnd: 'si', igN: '5' };
  // Imagen de Instagram: estilo y colores que vienen elegidos (se pueden cambiar en Ajustes › Apariencia).
  const IGLAYS = [['clasico', 'Clásico'], ['minimal', 'Minimal'], ['bloque', 'Bloque'], ['tarjeta', 'Tarjeta']];
  const IGBGS = [['limpio', 'Limpio'], ['degradado', 'Degradado'], ['color', 'Color']];
  const IGDOCKS = [['cupon', 'Cupón'], ['tecla', 'Tecla 3D'], ['inclinado', 'Inclinado'], ['no', 'Sin botón']];
  const IGDOCKCS = [['blanco', 'Blanco'], ['tema', 'Color del tema']];
  const IGTHS = [['morado', 'Morado'], ['fuego', 'Fuego'], ['noche', 'Noche'], ['claro', 'Claro']];
  // Publicaciones (carrusel): portada, imagen final y cuántas promociones elige sola la «Publicación del día».
  const IGCOVS = [['collage', 'Collage'], ['lista', 'Lista'], ['destacada', 'Destacada']];
  const IGENDS = [['si', 'Con imagen final'], ['no', 'Sin imagen final']];
  const IGNS = [['3', '3'], ['5', '5'], ['7', '7'], ['10', '10']];
  const hexOk = h => /^#[0-9a-f]{6}$/i.test(h || '');
  const lum = h => { const c = [1, 3, 5].map(i => { const v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const inkOn = h => lum(h) > .4 ? '#151019' : '#ffffff';
  const themeClean = t => {
    t = Object.assign({}, THEME_DEF, t || {});
    if (!hexOk(t.main)) t.main = THEME_DEF.main; if (!hexOk(t.accent)) t.accent = THEME_DEF.accent;
    if (!BTNS.some(b => b[0] === t.btn)) t.btn = THEME_DEF.btn; if (!CORNERS.some(c => c[0] === t.corner)) t.corner = THEME_DEF.corner;
    if (!NOTICES.some(c => c[0] === t.notice)) t.notice = THEME_DEF.notice;
    if (!HOWTOS.some(c => c[0] === t.howto)) t.howto = THEME_DEF.howto;
    if (!MODES.some(c => c[0] === t.mode)) t.mode = THEME_DEF.mode;
    if (!IGLAYS.some(c => c[0] === t.igLay)) t.igLay = THEME_DEF.igLay; if (!IGTHS.some(c => c[0] === t.igTh)) t.igTh = THEME_DEF.igTh; if (!IGBGS.some(c => c[0] === t.igBg)) t.igBg = THEME_DEF.igBg; if (!IGDOCKS.some(c => c[0] === t.igDock)) t.igDock = THEME_DEF.igDock; if (!IGDOCKCS.some(c => c[0] === t.igDockC)) t.igDockC = THEME_DEF.igDockC;
    if (!IGCOVS.some(c => c[0] === t.igCov)) t.igCov = THEME_DEF.igCov; if (!IGENDS.some(c => c[0] === t.igEnd)) t.igEnd = THEME_DEF.igEnd; t.igN = String(t.igN || ''); if (!IGNS.some(c => c[0] === t.igN)) t.igN = THEME_DEF.igN;
    t.menu = String(t.menu == null ? '0' : t.menu); if (!MENUS.some(c => c[0] === t.menu)) t.menu = THEME_DEF.menu;
    t.scope = ['all', 'store'].includes(t.scope) ? t.scope : 'panel'; return t;
  };
  const flashCol = h => { const n = parseInt(h.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)); return s < .45 || l > .8 || l < .25 ? '#ffc400' : h; };
  // Variables del tema. En modo oscuro, si el color principal es casi negro, los botones usan el de acento.
  const themeVars = t => {
    t = themeClean(t); const M = t.main, A = t.accent, X = lum(M) < .03 ? A : M;
    const r = (CORNERS.find(c => c[0] === t.corner) || CORNERS[1])[2];
    return {
      '--tm': M, '--ta': A, '--tai': inkOn(A),
      // Oferta flash: usa el acento si es un color vivo; si es blanco, gris o muy claro, un amarillo llamativo.
      '--tf': flashCol(A), '--tfi': inkOn(flashCol(A)),
      '--tb': 'light-dark(' + M + ',' + X + ')', '--tbi': 'light-dark(' + inkOn(M) + ',' + inkOn(X) + ')',
      '--tt': 'light-dark(' + M + ',' + (X === M ? 'color-mix(in srgb,' + M + ' 55%,#fff)' : X) + ')',
      '--tr': t.btn === 'pill' ? '999px' : r,
      // Cristal: toma el color principal del tema; el texto encima se lee claro u oscuro según ese color.
      '--tg': M, '--tgi': inkOn(M), '--tgs': inkOn(M) === '#ffffff' ? '0 1px 2px #0005' : 'none'
    };
  };
  const btnCss = t => ({
    solid: 'background:var(--tb);color:var(--tbi)!important;border:0;box-shadow:none;',
    pill: 'background:var(--tb);color:var(--tbi)!important;border:0;box-shadow:none;',
    outline: 'background:transparent;color:var(--tt)!important;border:2px solid var(--tt);box-shadow:none;',
    grad: 'background:linear-gradient(110deg,var(--tm),color-mix(in srgb,var(--tm) 45%,var(--ta)) 60%,var(--ta));color:#fff!important;border:0;text-shadow:0 1px 2px #0006;',
    soft: 'background:color-mix(in srgb,var(--tt) 16%,transparent);color:var(--tt)!important;border:0;box-shadow:none;',
    glass: 'background:linear-gradient(180deg,#ffffff59,#ffffff14 48%,#ffffff00 52%),linear-gradient(135deg,color-mix(in srgb,var(--tg) 78%,transparent),color-mix(in srgb,var(--tg) 48%,transparent));-webkit-backdrop-filter:blur(12px) saturate(1.8);backdrop-filter:blur(12px) saturate(1.8);color:var(--tgi)!important;border:1px solid color-mix(in srgb,var(--tg) 40%,#ffffff99);box-shadow:inset 0 1px 0 #ffffff80,inset 0 -1px 0 color-mix(in srgb,var(--tg) 50%,#0000),0 8px 22px color-mix(in srgb,var(--tg) 30%,transparent);text-shadow:var(--tgs);'
  })[themeClean(t).btn] + 'border-radius:var(--tr)!important;';
  const varsCss = t => Object.entries(themeVars(t)).map(([k, v]) => k + ':' + v).join(';');
  // where: 'panel' o 'store'. La tienda solo cambia si el tema dice "Panel y tienda".
  const themeCss = (t, where) => {
    if (!t) return ''; t = themeClean(t);
    const B = '.btn:not(.alt):not(.ok):not(.wa)';
    let c = ':root{' + varsCss(t) + ';--band:color-mix(in srgb,var(--tm) 42%,#000);--band2:color-mix(in srgb,var(--tm) 60%,#000);--hot:var(--tm)}' + B + '{' + btnCss(t) + '}';
    // Hover, foco y clic de los botones con los colores del tema.
    const HV = 'filter:brightness(1.1);transform:translateY(-1px);box-shadow:0 8px 18px color-mix(in srgb,var(--tm) 38%,transparent)!important;';
    c += B + ':hover,' + B + ':focus-visible{' + btnCss(t) + HV + '}' + B + ':active{transform:none;filter:brightness(.95)}';
    c += '.pager button:hover:not([disabled]):not([aria-current]){border-color:var(--tt);color:var(--tt)}.cupon:hover{box-shadow:0 6px 14px color-mix(in srgb,var(--tm) 30%,transparent),0 2px 4px rgba(0,0,0,.12)!important}.dc-bar button:hover{color:var(--tt)}';
    // Calendario de «Vence el»: el botón Listo, el día elegido y el atajo marcado usan el estilo de botón del tema.
    c += '.dp-pop .dp-ok,.dp-pop .dp-d.dp-s,.dp-pop .dp-q[aria-pressed=true]{' + btnCss(t) + '}';
    // Renovar: la pestaña activa, el filtro o atajo elegido y la sugerencia usan el estilo de botón del tema.
    if (where === 'panel') c += '.dren .ren-tabs .pch.on,.dren .ren-c.on,.dren .ren-mk button.sug{' + btnCss(t) + '}.dren .ren-tabs .pch.on i,.dren .ren-c.on i{background:#ffffff33;color:inherit;opacity:1}';
    if (where === 'panel') c += '.side{background:radial-gradient(circle at 0 0,color-mix(in srgb,var(--tm) 70%,#000),transparent 60%),linear-gradient(180deg,color-mix(in srgb,var(--tm) 34%,#000),color-mix(in srgb,var(--tm) 16%,#000))!important}.side .brand small{background:var(--ta)!important;color:var(--tai)!important}#anav button[aria-current=true]{background:linear-gradient(90deg,color-mix(in srgb,var(--ta) 22%,transparent),#ffffff08)}#anav button[aria-current=true]::before{background:var(--ta)}#anav button[aria-current=true] .ni{background:var(--ta);color:var(--tai)}.seg button[aria-pressed=true],.ctabs button[aria-selected=true]{background:var(--tb);color:var(--tbi)}';
    else c += '.deal.dc .dp-save{--dp:var(--tt)!important}.dc-go,.go{' + btnCss(t) + '}.dc-go:hover,.dc-go:focus-visible,.go:hover,.go:focus-visible{' + btnCss(t) + HV + '}.dc-go:active,.go:active{transform:none;filter:brightness(.95)}.chip:hover{border-color:color-mix(in srgb,var(--ta) 60%,transparent)}.hero{background:linear-gradient(180deg,var(--band2),color-mix(in srgb,var(--tm) 50%,#000))!important}';
    return c;
  };
  // El tema guardado trae uno para el panel y otro para la tienda: { panel, store }. Acepta el formato viejo (un solo tema con scope).
  const themeSplit = raw => {
    if (!raw || typeof raw !== 'object') return { panel: null, store: null };
    if ('panel' in raw || 'store' in raw) return { panel: raw.panel || null, store: raw.store || null };
    return { panel: raw.scope === 'store' ? null : raw, store: raw.scope === 'all' || raw.scope === 'store' ? raw : null };
  };
  const applyTheme = (raw, where) => { const t = themeSplit(raw)[where === 'store' ? 'store' : 'panel'];
    let el = document.getElementById('themecss');
    if (!el) { el = document.createElement('style'); el.id = 'themecss'; document.head.appendChild(el); }
    el.textContent = themeCss(t, where);
    // Modo claro, oscuro o automático (sigue al teléfono). Sin tema guardado, automático como siempre.
    document.documentElement.dataset.mode = t ? themeClean(t).mode : 'auto';
  };
  const isDark = () => { const m = document.documentElement.dataset.mode; return m === 'dark' || (m !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); };
  // Lee el tema guardado. missing = la base todavía no tiene la columna (falta apariencia.sql).
  const getTheme = async () => {
    if (!db) return { missing: true, theme: null };
    const r = await db.from('settings').select('theme').eq('id', 1).maybeSingle();
    if (r.error) return { missing: true, theme: null };
    const t = r.data && r.data.theme && typeof r.data.theme === 'object' ? r.data.theme : null;
    try { t ? localStorage.setItem('ofx-theme', JSON.stringify(t)) : localStorage.removeItem('ofx-theme'); } catch (e) {}
    return { missing: false, theme: t };
  };
  const cachedTheme = () => { try { return JSON.parse(localStorage.getItem('ofx-theme') || 'null'); } catch (e) { return null; } };
  const theme = { split: themeSplit, THEMES, BTNS, CORNERS, MODES, IGLAYS, IGTHS, IGBGS, IGDOCKS, IGDOCKCS, IGCOVS, IGENDS, IGNS, isDark, NOTICES, MENUS, HOWTOS, DEF: THEME_DEF, clean: themeClean, vars: themeVars, varsCss, btnCss, css: themeCss, apply: applyTheme, get: getTheme, cached: cachedTheme };
  window.CZ = { theme, pg, brandName, db, ready, CATS, GROUPS, SUBS, SUBK, subOf, subName, catPickSync, groupOf, catName, ICON, esc, safeUrl, money, pct, fitTitle, todayStr, daysLeft, live, expTxt, pic, withTag, toast, $, formHTML, readForm, fillForm, humanError, saveDeal, imgPreview, noStoreCol, STORES, SHIP, shipTxt, getSettings, copRate, fetchRate, cop, withCode, withTxt, cupOf, cupTxt, showDeal, HIDE, HIDE_NEW, hideOf, calcBox, CALC, amazonParse };
})();
