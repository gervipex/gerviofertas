// La tienda vive en https://gerviofertas.com. Quien entra por la dirección vieja (GitHub) o con www
// pasa a la nueva, a la misma promoción o página.
(function () {
  var N = 'https://gerviofertas.com', h = location.hostname, p = location.pathname;
  var go = function () { location.replace(N + p + location.search + location.hash); };
  if (h === 'www.gerviofertas.com') return go();
  if (h !== 'gervipex.github.io') return;
  p = p.replace(/^\/[^\/]+/, '') || '/';
  // Solo pasa si el dominio nuevo responde de verdad con la tienda: mientras no abra, la dirección vieja sigue funcionando.
  var i = new Image(); i.onload = go; i.src = N + '/assets/icon-192.png?m=' + Math.floor(Date.now() / 6e5);
})();
