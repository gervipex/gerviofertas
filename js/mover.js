// La tienda vive en https://gerviofertas.com. Quien entra por la dirección vieja (GitHub) o con www
// pasa a la nueva, a la misma promoción o página.
(function () {
  var h = location.hostname, p = location.pathname;
  if (h === 'gervipex.github.io') p = p.replace(/^\/[^\/]+/, '') || '/';
  else if (h !== 'www.gerviofertas.com') return;
  location.replace('https://gerviofertas.com' + p + location.search + location.hash);
})();
