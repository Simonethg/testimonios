// Aplica el sitio y el tema guardado antes de pintar, para que no parpadee.
(function () {
  try {
    var el = document.documentElement;
    var q = new URLSearchParams(window.location.search);
    var host = (location.hostname || '').replace(/^www\./, '');
    var sitio = q.get('sitio');
    if (host === 'simonethg.com') el.setAttribute('data-sitio', 'simonethg');
    else if (host === 'academiaqa.com') el.setAttribute('data-sitio', 'academiaqa');
    else if (sitio === 'simonethg' || sitio === 'academiaqa') el.setAttribute('data-sitio', sitio);
    var p = q.get('tema');
    var g = p === 'claro' || p === 'oscuro' ? p : localStorage.getItem('aqa-tema');
    if (g === 'claro' || g === 'oscuro') el.setAttribute('data-tema', g);
  } catch (e) { /* sin almacenamiento */ }
})();
