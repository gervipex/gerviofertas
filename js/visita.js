// Cuenta las visitas y de dónde llegan (Instagram, WhatsApp, Google…). No guarda datos personales:
// solo un número al azar por visita, la hora, el origen y si esa visita terminó yendo a la tienda.
// Lo usan la portada (index.html) y las páginas de cada promoción (/p/…).
(function () {
  'use strict';
  var me = document.currentScript, dealId = (me && me.getAttribute('data-id')) || '';
  var q = new URLSearchParams(location.search), de = (q.get('de') || '').toLowerCase();

  // Link compartido (/p/…/?de=wa): WhatsApp y Facebook leen de aquí la foto y el precio, y la persona sigue a la tienda.
  // Sin ?de= (por ejemplo desde Google) la página se queda como está.
  if (dealId && de) { location.replace('../../?de=' + encodeURIComponent(de) + '#p-' + dealId); return; }

  // Quita ?de= de la barra para que, si copian la dirección, no arrastre el origen de otra persona.
  if (de) { q.delete('de'); var s = q.toString(); try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {} }

  var cfg = window.OFERTIX_CONFIG || {}, UA = navigator.userAgent || '';
  var get = function (st, k) { try { return window[st].getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} };
  // No cuenta robots ni los aparatos donde alguien del equipo entró al panel.
  if (!cfg.supabaseUrl || !cfg.supabaseKey || /TU-/.test(cfg.supabaseUrl + cfg.supabaseKey)) return;
  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit|preview/i.test(UA)) return;
  if (get('localStorage', 'ofx-team') === '1') return;

  function rpc(fn, body) {
    try {
      return fetch(cfg.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', keepalive: true, headers: { apikey: cfg.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(function () {});
    } catch (e) { return Promise.resolve(); }
  }
  function origin() {
    if (/^(ig|wa|fb|x|link)$/.test(de)) return de;
    var h = ''; try { h = new URL(document.referrer).hostname.toLowerCase(); } catch (e) {}
    if (/Instagram/i.test(UA) || /(^|\.)instagram\.com$/.test(h) || h === 'com.instagram.android') return 'ig';
    if (/WhatsApp/i.test(UA) || /(^|\.)(whatsapp\.com|wa\.me)$/.test(h) || h === 'com.whatsapp') return 'wa';
    if (/FBAN|FBAV|FB_IAB/.test(UA) || /(^|\.)(facebook\.com|fb\.com|messenger\.com)$/.test(h) || h === 'com.facebook.katana') return 'fb';
    if (/(^|\.)google\.[a-z.]+$/.test(h) || /^com\.google\.android\.(googlequicksearchbox|gm)$/.test(h)) return 'go';
    if (/(^|\.)(t\.co|x\.com|twitter\.com)$/.test(h)) return 'x';
    return !h || h === location.hostname ? 'dir' : 'otro';
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
  }

  // Una visita por pestaña, aunque la persona recargue o pase de una promoción a la portada.
  var id = get('sessionStorage', 'ofx-vid'), sent = Promise.resolve();
  if (!id) { id = uuid(); set('ofx-vid', id); sent = rpc('add_visit', { vid: id, origin: origin() }); }

  // Todos los botones que llevan a la tienda tienen rel="sponsored": con el primero, la visita queda como «fue a la tienda».
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[rel~="sponsored"]'); if (!a) return;
    if (dealId) rpc('add_click', { did: dealId });
    if (get('sessionStorage', 'ofx-went') === '1') return;
    set('ofx-went', '1'); sent.then(function () { rpc('visit_went', { vid: id }); });
  }, true);

  // Página de una promoción: cuenta la vista (la portada ya cuenta las suyas al abrir el detalle).
  if (dealId && !get('sessionStorage', 'ofx-v-' + dealId)) { set('ofx-v-' + dealId, '1'); rpc('add_view', { did: dealId }); }
})();
