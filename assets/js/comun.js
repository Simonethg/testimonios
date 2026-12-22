const VERSIONES_I18N = {"de":"a696e6ce03","en":"a212b331f6","es":"70db3bff58","pt":"87bb705613"};
import { publicables, CURSO_OTRO } from './validar.js?v=43776f92f5';

// es, en: los dos sitios. pt, de: solo simonethg.com/testimonios (selector de banderas homologado).
const IDIOMAS = ['es', 'en', 'pt', 'de'];
const IDIOMAS_AQA = ['es', 'en'];
export const LOCALE = { es: 'es-AR', pt: 'pt-BR', en: 'en-US', de: 'de' };
const INICIO_SG = { es: 'https://simonethg.com/es', pt: 'https://simonethg.com/pt', en: 'https://simonethg.com/', de: 'https://simonethg.com/de' };
export const esSimonethg = () => document.documentElement.dataset.sitio === 'simonethg';
const idiomasDelSitio = () => (esSimonethg() ? IDIOMAS : IDIOMAS_AQA);
let traducciones = null;
let avatares = null;
const params = new URLSearchParams(window.location.search);
let textos = {};

export const estado = { idioma: 'es', params };

function idiomaInicial() {
  const pedido = params.get('lang');
  if (idiomasDelSitio().includes(pedido)) return pedido;
  try {
    const guardado = localStorage.getItem('aqa-idioma');
    if (idiomasDelSitio().includes(guardado)) return guardado;
  } catch { /* sin almacenamiento: se usa el idioma del navegador */ }
  const nav = (navigator.language || 'es').toLowerCase();
  if (nav.startsWith('es')) return 'es';
  if (esSimonethg() && nav.startsWith('pt')) return 'pt';
  if (esSimonethg() && nav.startsWith('de')) return 'de';
  return 'en';
}

export const t = (clave) => (clave in textos ? textos[clave] : clave);

async function leerJSON(ruta) {
  const r = await fetch(ruta, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`No se pudo leer ${ruta} (${r.status})`);
  return r.json();
}

export async function cargarIdioma(idioma) {
  estado.idioma = idiomasDelSitio().includes(idioma) ? idioma : 'es';
  textos = await leerJSON(`i18n/${estado.idioma}.json?v=${VERSIONES_I18N[estado.idioma] || VERSIONES_I18N.es}`);
  document.documentElement.lang = LOCALE[estado.idioma] || estado.idioma;
  if (esSimonethg()) {
    // El logo con el nombre lleva siempre a la home del idioma actual.
    const marca = document.querySelector('.marca__sg');
    if (marca) marca.href = INICIO_SG[estado.idioma];
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('lang') !== estado.idioma) {
        url.searchParams.set('lang', estado.idioma);
        window.history.replaceState(null, '', url);
      }
    } catch { /* opcional */ }
  }
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => { el.setAttribute('alt', t(el.dataset.i18nAlt)); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  try { localStorage.setItem('aqa-idioma', estado.idioma); } catch { /* opcional */ }
}

export async function iniciarIdioma() { await cargarIdioma(idiomaInicial()); }

// Tema claro u oscuro: respeta prefers-color-scheme y se puede cambiar a mano.
export function temaActual() {
  return document.documentElement.dataset.tema
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro');
}
export function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  try { localStorage.setItem('aqa-tema', tema); } catch { /* opcional */ }
}
export function temaInicial() {
  const pedido = params.get('tema');
  let guardado = null;
  try { guardado = localStorage.getItem('aqa-tema'); } catch { /* opcional */ }
  const tema = ['claro', 'oscuro'].includes(pedido) ? pedido : guardado;
  if (['claro', 'oscuro'].includes(tema)) document.documentElement.dataset.tema = tema;
}

export function formatearFecha(iso, opciones = { day: 'numeric', month: 'short' }) {
  const d = new Date(`${iso}T12:00:00`);
  return new Intl.DateTimeFormat(LOCALE[estado.idioma] || 'en-US', opciones).format(d);
}


/** Carga cursos o eventos (data/cursos.json), países y mensajes publicados. */
export async function cargarDatos() {
  const [cursos, paises, reales] = await Promise.all([
    leerJSON('data/cursos.json?v=521fe47e1e'), leerJSON('data/paises.json?v=2c310cac8e'), leerJSON('data/testimonios.json?v=04d56ab3d5'),
  ]);
  const lista = Array.isArray(reales) ? reales : [];
  if (esSimonethg()) {
    // Traducciones y avatares: opcionales; si faltan, se usa el texto original y la inicial.
    const opcional = async (ruta) => { try { return await leerJSON(ruta); } catch { return null; } };
    [traducciones, avatares] = await Promise.all([opcional('data/traducciones.json'), opcional('data/avatares.json')]);
  }
  const ctx = { cursos: cursos.map((c) => c.id), paises };
  const mensajes = publicables(lista, ctx).sort((a, b) => b.fecha.localeCompare(a.fecha));
  return { cursos, paises, mensajes, ctx };
}

/** Nombre del país en el idioma de la página (ISO 3166-1 → texto), con el código como último recurso. */
export function nombrePais(codigo) {
  try { return new Intl.DisplayNames(LOCALE[estado.idioma] || estado.idioma, { type: 'region' }).of(codigo) || codigo; } catch { return codigo; }
}
/** Países ordenados alfabéticamente según el idioma de la página. */
export function paisesOrdenados(codigos) {
  const col = new Intl.Collator(estado.idioma);
  return codigos.map((codigo) => ({ codigo, nombre: nombrePais(codigo) })).sort((a, b) => col.compare(a.nombre, b.nombre));
}

/** Color (0 a 3) del curso o evento: el que indica data/cursos.json o, si no, según su posición. */
export function tonoDe(cursos, id) {
  if (id === CURSO_OTRO) return 3;
  const i = cursos.findIndex((c) => c.id === id);
  const c = cursos[i];
  return c && Number.isInteger(c.tono) && c.tono >= 0 && c.tono <= 3 ? c.tono : Math.max(0, i) % 4;
}

export function nombreCurso(cursos, id, corto = false) {
  if (id === CURSO_OTRO) return t('curso_otro_opcion');
  const c = cursos.find((x) => x.id === id);
  if (!c) return id;
  const n = corto && c.nombre_corto ? c.nombre_corto : c.nombre;
  return n[estado.idioma] || n.es;
}

// Crea elementos sin innerHTML: todo el texto de los alumnos va por textContent.
export function el(etiqueta, props = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') nodo.className = v;
    else if (k === 'text') nodo.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') nodo.addEventListener(k.slice(2), v);
    else nodo.setAttribute(k, v === true ? '' : String(v));
  }
  for (const h of hijos.flat()) if (h) nodo.append(h);
  return nodo;
}

const ICONO_OK = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Avatar de GitHub si la persona tiene foto real; si no, o si la imagen falla, la inicial. */
function avatarDe(m, inicial) {
  const letra = inicial.toUpperCase();
  const info = esSimonethg() && avatares ? avatares[m.id] : null;
  const base = el('span', { class: 'tarjeta__avatar', 'aria-hidden': 'true', text: letra });
  if (!info || !info.foto) return base;
  const img = el('img', {
    class: 'tarjeta__foto', src: info.foto, alt: '', width: '40', height: '40', loading: 'lazy', decoding: 'async',
  });
  img.addEventListener('error', () => { img.remove(); base.textContent = letra; base.classList.remove('tarjeta__avatar--foto'); });
  base.textContent = '';
  base.classList.add('tarjeta__avatar--foto');
  base.append(img);
  return base;
}

/** Tarjeta de un mensaje: autor, estado «Aprobado» (pasó la revisión del PR), texto y etiquetas de curso o evento y fecha. */
export function tarjetaMensaje(m, { cursos }, indice = 0) {
  const tono = tonoDe(cursos, m.curso);
  // Formato nuevo: rol + país (ISO). Los archivos viejos traen rol_o_pais en un solo texto.
  const tr = esSimonethg() && estado.idioma !== 'es' && traducciones && traducciones.mensajes ? (traducciones.mensajes[m.id] || {})[estado.idioma] : null;
  const rol = (tr && tr.rol) || m.rol;
  const mensaje = (tr && tr.mensaje) || m.mensaje;
  const subtitulo = [rol, m.pais ? nombrePais(m.pais) : null].filter(Boolean).join(' · ') || m.rol_o_pais || '';
  const otroTr = esSimonethg() && estado.idioma !== 'es' && traducciones && traducciones.curso_otro && m.curso_otro
    ? (traducciones.curso_otro[m.curso_otro] || {})[estado.idioma] : null;
  const inicial = [...m.nombre_visible.trim()][0] || '·';
  const aprobado = el('span', { class: 'estado-aprobado' });
  aprobado.insertAdjacentHTML('afterbegin', ICONO_OK); // SVG fijo del código, sin datos de alumnos
  aprobado.append(t('aprobado'));
  const li = el('li', { class: 'tarjeta', 'data-tono': String(tono) },
    el('div', { class: 'tarjeta__cab' },
      avatarDe(m, inicial),
      el('div', { class: 'tarjeta__autor' },
        el('p', { class: 'tarjeta__nombre', text: m.nombre_visible }),
        subtitulo ? el('p', { class: 'tarjeta__rol', text: subtitulo }) : null),
      aprobado),
    el('blockquote', { class: 'tarjeta__mensaje' }, el('p', { text: mensaje, lang: tr && tr.mensaje ? null : (estado.idioma !== 'es' && esSimonethg() ? 'es' : null) })),
    el('ul', { class: 'tarjeta__etiquetas', 'aria-label': t('etiquetas') },
      el('li', { class: 'etiqueta etiqueta--curso', text: m.curso === CURSO_OTRO ? (otroTr || m.curso_otro) : nombreCurso(cursos, m.curso, true) }),
      el('li', { class: 'tarjeta__fecha' },
        el('time', { datetime: m.fecha, text: formatearFecha(m.fecha, { day: '2-digit', month: '2-digit', year: 'numeric' }) }))));
  // Variable de animación por CSSOM (permitido por la CSP, a diferencia de style="...").
  li.style.setProperty('--orden', String(indice));
  return li;
}
