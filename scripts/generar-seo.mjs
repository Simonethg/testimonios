// Escribe en index.html los datos que leen buscadores y asistentes de IA sin ejecutar JavaScript:
// canonical, Open Graph, Twitter Card, JSON-LD (schema.org) y una lista <noscript> con los mensajes.
// Solo usa datos reales: los mensajes validados y data/cursos.json. NUNCA genera calificaciones
// (ni aggregateRating ni reviewRating), porque el muro no las tiene.
// Lo corre `npm run generar` (y por eso la acción «Publicar ramas de Hostinger»); es idempotente.
import { readFile, writeFile } from 'node:fs/promises';
import { leerJSON, raiz } from './datos.mjs';

const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escJsonLd = (obj) => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
const ES = 'es';

/** Construye el grafo JSON-LD. Exportada para los tests. */
export function construirJsonLd(sitio, cursos, mensajes, paises = {}) {
  const org = `${sitio.url_organizacion}#organization`;
  const grafo = [
    {
      '@type': 'EducationalOrganization',
      '@id': org,
      name: sitio.nombre,
      url: sitio.url_organizacion,
      logo: sitio.logo_url,
    },
    {
      '@type': ['WebPage', 'CollectionPage'],
      '@id': `${sitio.url_canonica}#pagina`,
      url: sitio.url_canonica,
      name: sitio.titulo,
      description: sitio.descripcion,
      inLanguage: sitio.idioma,
      isPartOf: { '@type': 'WebSite', name: sitio.nombre, url: sitio.url_organizacion },
      about: { '@id': org },
      publisher: { '@id': org },
    },
  ];
  const resena = (m) => {
      const autor = { '@type': 'Person', name: m.nombre_visible };
      const rol = m.rol || null;
      if (rol) autor.jobTitle = rol;
      if (m.pais && paises[m.pais]) autor.homeLocation = { '@type': 'Country', name: paises[m.pais] };
      return { '@type': 'Review', author: autor, datePublished: m.fecha, inLanguage: sitio.idioma, reviewBody: m.mensaje };
  };
  for (const c of cursos) {
    const resenas = mensajes.filter((m) => m.curso === c.id).map(resena);
    if (!resenas.length) continue; // sin mensajes no se inventa nada
    const nombre = c.nombre[ES] || c.nombre.es;
    const nodo = c.tipo === 'evento'
      ? { '@type': 'Event', name: nombre, organizer: { '@id': org } }
      : { '@type': 'Course', name: nombre, provider: { '@id': org } };
    if (c.url) nodo.url = c.url;
    nodo.review = resenas;
    grafo.push(nodo);
  }
  // «Otro»: el nombre escrito a mano va como itemReviewed de cada reseña (un `Thing` no admite `review`).
  for (const m of mensajes.filter((x) => x.curso === 'otro')) {
    grafo.push({ ...resena(m), itemReviewed: { '@type': 'Thing', name: m.curso_otro } });
  }
  return { '@context': 'https://schema.org', '@graph': grafo };
}

function bloqueCabecera(sitio, jsonld) {
  const imagen = new URL(sitio.imagen_og, `${sitio.url_canonica}/`).href;
  const t = escHtml(sitio.titulo);
  const d = escHtml(sitio.descripcion);
  return `<!-- seo:inicio (generado por scripts/generar-seo.mjs; no editar a mano) -->
  <link rel="canonical" href="${escHtml(sitio.url_canonica)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escHtml(sitio.nombre)}">
  <meta property="og:title" content="${t}">
  <meta property="og:description" content="${d}">
  <meta property="og:url" content="${escHtml(sitio.url_canonica)}">
  <meta property="og:locale" content="es_ES">
  <meta property="og:locale:alternate" content="en_US">
  <meta property="og:image" content="${escHtml(imagen)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Muro de gratitud de AcademiaQA">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${t}">
  <meta name="twitter:description" content="${d}">
  <meta name="twitter:image" content="${escHtml(imagen)}">
  <script type="application/ld+json">
${escJsonLd(jsonld)}
  </script>
  <!-- seo:fin -->`;
}

function bloqueNoscript(cursos, mensajes) {
  if (!mensajes.length) return '<!-- seo-lista:inicio --><!-- seo-lista:fin -->';
  const nombreCurso = (id, otro) => { if (id === 'otro') return otro; const c = cursos.find((x) => x.id === id); return c ? (c.nombre_corto || c.nombre)[ES] : id; };
  const items = mensajes.map((m) => `      <li><blockquote><p>${escHtml(m.mensaje)}</p></blockquote><p>${escHtml(m.nombre_visible)} · ${escHtml(nombreCurso(m.curso, m.curso_otro))} · <time datetime="${escHtml(m.fecha)}">${escHtml(m.fecha)}</time></p></li>`).join('\n');
  return `<!-- seo-lista:inicio -->
    <noscript>
    <ul>
${items}
    </ul>
    </noscript>
    <!-- seo-lista:fin -->`;
}

export function aplicar(html, sitio, cursos, mensajes, paises) {
  const cab = bloqueCabecera(sitio, construirJsonLd(sitio, cursos, mensajes, paises));
  const lista = bloqueNoscript(cursos, mensajes);
  const reemplazar = (texto, ini, fin, nuevo) => {
    const a = texto.indexOf(ini); const b = texto.indexOf(fin);
    if (a < 0 || b < 0 || b < a) throw new Error(`index.html: faltan las marcas ${ini} … ${fin}`);
    return texto.slice(0, a) + nuevo + texto.slice(b + fin.length);
  };
  let salida = reemplazar(html, '<!-- seo:inicio', '<!-- seo:fin -->', cab);
  salida = reemplazar(salida, '<!-- seo-lista:inicio -->', '<!-- seo-lista:fin -->', lista);
  return salida;
}

export async function generarSeo() {
  const sitio = await leerJSON('data/sitio.json');
  const cursos = await leerJSON('data/cursos.json');
  const mensajes = await leerJSON('data/testimonios.json');
  const codigos = await leerJSON('data/paises.json');
  const dn = new Intl.DisplayNames('es', { type: 'region' });
  const paises = Object.fromEntries(codigos.map((c) => [c, dn.of(c)]));
  const ruta = new URL('index.html', raiz);
  const html = await readFile(ruta, 'utf8');
  const nuevo = aplicar(html, sitio, cursos, mensajes, paises);
  if (nuevo !== html) await writeFile(ruta, nuevo);
  console.log(`✓ index.html: canonical, Open Graph y JSON-LD con ${mensajes.length} mensaje(s)`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await generarSeo();
