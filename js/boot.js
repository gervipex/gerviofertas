// Se carga en el <head> de la tienda, antes de que se pinte nada: pone enseguida los colores
// y el modo (claro/oscuro) de la última visita, para que al actualizar no se vea el tema por defecto un instante.
(function () {
  try {
    var b = JSON.parse(localStorage.getItem('ofx-boot-store') || 'null');
    if (!b) return;
    if (b.mode) document.documentElement.dataset.mode = b.mode;
    if (b.css) { var el = document.createElement('style'); el.id = 'themecss'; el.textContent = b.css; document.head.appendChild(el); }
  } catch (e) {}
})();
