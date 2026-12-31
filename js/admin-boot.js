// Protección contra "clickjacking": el panel nunca se muestra dentro de otra página (iframe).
if (window.top !== window.self) { document.documentElement.style.display = 'none'; try { window.top.location = window.location.href; } catch (e) {} }
// Si el panel no arranca en 15 segundos, muestra por qué en vez de quedarse cargando.
(function () {
  var errs = [];
  addEventListener('error', function (e) { errs.push((e.message || 'Error') + (e.filename ? ' · ' + e.filename.split('/').pop() + ':' + e.lineno : '')); });
  addEventListener('unhandledrejection', function (e) { errs.push(String((e.reason && (e.reason.message || e.reason)) || 'Error')); });
  setTimeout(function () {
    var b = document.getElementById('boot'); if (!b || b.hidden) return;
    var why = !window.supabase ? 'No se pudo cargar la conexión con la base de datos (supabase.js).' : errs.length ? errs.slice(-3).join(' | ') : 'La base de datos no respondió a tiempo.';
    b.innerHTML = '<div style="max-width:520px;text-align:center;color:#e9e3f0;display:grid;gap:12px;padding:20px"><b style="font-size:20px">El panel no pudo cargar</b><span style="color:#c9bfd6">Toma una captura de este mensaje y mándala:</span><code style="background:#ffffff14;border-radius:10px;padding:10px;font-size:13px;word-break:break-word"></code><button type="button" style="justify-self:center;border:0;border-radius:999px;padding:12px 22px;background:#e8293f;color:#fff;font-weight:700">Intentar de nuevo</button></div>';
    b.querySelector('code').textContent = why; b.querySelector('button').onclick = function () { location.reload(); };
  }, 15000);
})();
