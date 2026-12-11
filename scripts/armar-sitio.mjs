// Arma la carpeta estática para Hostinger, con el tema de un sitio.
//   node scripts/armar-sitio.mjs --sitio=simonethg --salida=_sitio
// Copia el muro (rutas relativas), aplica data-sitio, favicon, color de tema
// y preload, suma el .htaccess y versiona los assets (?v=<hash>). El canonical no cambia: siempre es
// https://academiaqa.com/testimonios.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { leerJSON, raiz } from './datos.mjs';
import { versionarSitio } from './versionar-assets.mjs';

const CANONICA = 'https://academiaqa.com/testimonios';

function args() {
  const out = new Map();
  for (const a of process.argv.slice(2)) {
    const i = a.indexOf('=');
    if (a.startsWith('--') && i > 0) out.set(a.slice(2, i), a.slice(i + 1));
    else if (a.startsWith('--')) out.set(a.slice(2), 'true');
  }
  return out;
}

function parchear(html, sitio) {
  const id = sitio.id;
  html = html.replace(/(<html[^>]*data-sitio=")[^"]*(")/, `$1${id}$2`);
  if (sitio.theme_color_claro) {
    html = html.replace(
      /(<meta name="theme-color" media="\(prefers-color-scheme: light\)" content=")[^"]*(")/,
      `$1${sitio.theme_color_claro}$2`,
    );
  }
  if (sitio.theme_color_oscuro) {
    html = html.replace(
      /(<meta name="theme-color" media="\(prefers-color-scheme: dark\)" content=")[^"]*(")/,
      `$1${sitio.theme_color_oscuro}$2`,
    );
  }
  if (sitio.favicon) {
    const iconos = sitio.favicon.endsWith('.svg')
      ? `<link rel="icon" href="${sitio.favicon}" type="image/svg+xml">\n  <link rel="icon" href="${sitio.favicon_32}" type="image/png" sizes="32x32">`
      : `<link rel="icon" href="${sitio.favicon}" type="image/png" sizes="32x32">`;
    html = html.replace(/<link rel="icon" href="[^"]+" type="image\/png" sizes="32x32">/, iconos);
  }
  if (sitio.icono_180) {
    html = html.replace(/<link rel="apple-touch-icon" href="[^"]+">/, `<link rel="apple-touch-icon" href="${sitio.icono_180}">`);
  }
  if (sitio.fuente_preload) {
    html = html.replace(/(<link rel="preload" href=")[^"]+(" as="font")/, `$1${sitio.fuente_preload}$2`);
  }
  return html;
}

export async function armarSitio({ sitioId = 'academiaqa', salida = '_sitio' } = {}) {
  const sitio = sitioId === 'academiaqa'
    ? await leerJSON('data/sitio.json')
    : await leerJSON(`data/sitios/${sitioId}.json`);
  if (!sitio.id) sitio.id = sitioId;
  if (sitio.url_canonica !== CANONICA) {
    throw new Error(`url_canonica debe ser ${CANONICA} (recibí ${sitio.url_canonica})`);
  }
  const dest = new URL(salida.endsWith('/') ? salida : `${salida}/`, raiz);
  await rm(dest, { recursive: true, force: true });
  await mkdir(dest, { recursive: true });
  for (const f of ['index.html', 'embed.html', 'CONTRIBUTING.md', 'LICENSE', 'LICENSE-CONTENT']) {
    await cp(new URL(f, raiz), new URL(f, dest));
  }
  for (const d of ['assets', 'data', 'i18n']) {
    await cp(new URL(d, raiz), new URL(d, dest), { recursive: true });
  }
  const ht = new URL('docs/htaccess-hostinger', raiz);
  if (existsSync(ht)) await cp(ht, new URL('.htaccess', dest));

  for (const pagina of ['index.html', 'embed.html']) {
    const ruta = new URL(pagina, dest);
    const html = await readFile(ruta, 'utf8');
    const nuevo = parchear(html, sitio);
    if (nuevo !== html) await writeFile(ruta, nuevo);
  }
  // ?v=<hash> en CSS, JS, módulos, i18n y datos, para que ninguna caché mezcle versiones.
  await versionarSitio(dest);
  return { dest, sitio };
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const a = args();
  const { dest, sitio } = await armarSitio({
    sitioId: a.get('sitio') || 'academiaqa',
    salida: a.get('salida') || '_sitio',
  });
  console.log(`✓ ${dest.pathname}: tema ${sitio.id}, canonical ${sitio.url_canonica}`);
}
