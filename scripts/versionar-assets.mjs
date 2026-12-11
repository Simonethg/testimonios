// Evita que una caché (Cloudflare, Hostinger o el navegador) sirva CSS o JS viejos junto con un HTML nuevo.
// Los archivos estáticos de assets/ se publican con caché larga, así que cada referencia lleva ?v=<hash>:
// el hash sale del contenido de ese archivo y, en los JS, también del de los módulos y datos que carga.
// Si cambia un archivo, cambia su URL y la caché no puede devolver la versión anterior.
// No toca configuraciones del servidor ni del CDN.
// Se usa sobre la copia publicada (lo llama scripts/armar-sitio.mjs); el código fuente del repo no lleva ?v=.
//   node scripts/versionar-assets.mjs --dir=_sitio-academiaqa
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { raiz } from './datos.mjs';

const hash = (texto) => createHash('sha256').update(texto).digest('hex').slice(0, 10);
const sinVersion = (ruta) => ruta.replace(/\?v=[0-9a-f]+/g, '');
// Deja el contenido como en el código fuente: sin ?v= y sin el import del módulo de versiones de i18n.
const normalizar = (texto) => sinVersion(texto)
  .replace(/\?v=\$\{VERSIONES_I18N\[estado\.idioma\] \|\| VERSIONES_I18N\.es\}/g, '')
  .replace(/^const VERSIONES_I18N = \{[^}]*\};\n/, '');

async function listar(dir, filtro) {
  if (!existsSync(dir)) return [];
  return (await readdir(dir)).filter(filtro).sort().map((f) => join(dir, f));
}

export async function versionarSitio(dir) {
  // Sin barra final: las rutas relativas se calculan con relative().
  const base = resolve(typeof dir === 'string' ? dir : new URL(dir).pathname);
  const jsDir = join(base, 'assets/js');
  const archivos = {
    css: join(base, 'assets/css/estilos.css'),
    js: await listar(jsDir, (f) => f.endsWith('.js')),
    img: await listar(join(base, 'assets/img'), (f) => /\.(svg|png|webp|jpe?g)$/.test(f)),
    fuentes: await listar(join(base, 'assets/fonts'), (f) => f.endsWith('.woff2')),
    i18n: await listar(join(base, 'i18n'), (f) => f.endsWith('.json')),
    datos: await listar(join(base, 'data'), (f) => f.endsWith('.json')),
  };
  const contenido = new Map();
  for (const ruta of [archivos.css, ...archivos.js, ...archivos.img, ...archivos.fuentes, ...archivos.i18n, ...archivos.datos]) {
    contenido.set(ruta, normalizar(await readFile(ruta, 'utf8')));
  }

  // Versión de cada archivo: su contenido más el de todo lo que carga (imports, fetch, url() del CSS).
  const dependencias = (ruta) => {
    const texto = contenido.get(ruta);
    const deps = [];
    if (ruta.endsWith('.js')) {
      for (const m of texto.matchAll(/from\s+'\.\/([^'?]+)(?:\?v=[0-9a-f]+)?'/g)) deps.push(join(jsDir, m[1]));
      if (/i18n\/\$\{/.test(texto)) deps.push(...archivos.i18n);
      for (const m of texto.matchAll(/leerJSON\('(data\/[^'?]+)'\)/g)) deps.push(join(base, m[1]));
    }
    if (ruta.endsWith('.css')) {
      for (const m of texto.matchAll(/url\('\.\.\/([^'?)]+)(?:\?v=[0-9a-f]+)?'\)/g)) deps.push(join(base, 'assets', m[1]));
    }
    return deps.filter((d) => contenido.has(d));
  };
  const versiones = new Map();
  const version = (ruta, vistos = new Set()) => {
    if (versiones.has(ruta)) return versiones.get(ruta);
    if (vistos.has(ruta)) return '';
    vistos.add(ruta);
    const partes = [contenido.get(ruta), ...dependencias(ruta).map((d) => version(d, vistos))];
    const v = hash(partes.join('\u0000'));
    versiones.set(ruta, v);
    return v;
  };
  const conVersion = (ruta) => `${ruta}?v=${version(ruta)}`;

  // JS: imports relativos y rutas de fetch.
  for (const ruta of archivos.js) {
    let texto = contenido.get(ruta);
    texto = texto.replace(/(from\s+'\.\/)([^'?]+)(?:\?v=[0-9a-f]+)?(')/g, (_, a, mod, z) => `${a}${mod}?v=${version(join(jsDir, mod))}${z}`);
    // i18n/<idioma>.json lleva la versión combinada de los textos; la constante se agrega una sola vez.
    texto = texto.replace(/`(i18n\/\$\{[^}]+\}\.json)(?:\?v=[^`]*)?`/g,
      (_, p) => '`' + p + '?v=${VERSIONES_I18N[estado.idioma] || VERSIONES_I18N.es}`');
    if (/VERSIONES_I18N\[/.test(texto) && !/const VERSIONES_I18N/.test(texto)) {
      const mapa = Object.fromEntries(archivos.i18n.map((r) => [r.split('/').pop().replace('.json', ''), version(r)]));
      texto = `const VERSIONES_I18N = ${JSON.stringify(mapa)};\n${texto}`;
    }
    texto = texto.replace(/(leerJSON\(')(data\/[^'?]+)(?:\?v=[0-9a-f]+)?('\))/g, (_, a, d, z) => `${a}${d}?v=${version(join(base, d))}${z}`);
    await writeFile(ruta, texto);
  }

  // CSS: imágenes y fuentes.
  {
    let texto = contenido.get(archivos.css);
    texto = texto.replace(/(url\('\.\.\/)([^'?)]+)(?:\?v=[0-9a-f]+)?('\))/g, (_, a, f, z) => {
      const ruta = join(base, 'assets', f);
      return contenido.has(ruta) ? `${a}${f}?v=${version(ruta)}${z}` : `${a}${f}${z}`;
    });
    await writeFile(archivos.css, texto);
  }

  // HTML: hojas de estilo, scripts, precargas, íconos e imágenes.
  const paginas = [];
  for (const pagina of ['index.html', 'embed.html']) {
    const ruta = join(base, pagina);
    if (!existsSync(ruta)) continue;
    let html = await readFile(ruta, 'utf8');
    html = html.replace(/((?:href|src)=")((?:assets|i18n|data)\/[^"?]+)(?:\?v=[0-9a-f]+)?(")/g, (_, a, f, z) => {
      const r = join(base, f);
      return contenido.has(r) ? `${a}${f}?v=${version(r)}${z}` : `${a}${f}${z}`;
    });
    await writeFile(ruta, html);
    paginas.push(pagina);
  }
  return { paginas, versiones: Object.fromEntries([...versiones].map(([r, v]) => [relative(base, r), v])) };
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const arg = process.argv.find((a) => a.startsWith('--dir='));
  const dir = arg ? arg.slice(6) : new URL('.', raiz).pathname;
  const { paginas, versiones } = await versionarSitio(dir);
  console.log(`✓ assets versionados en ${paginas.join(', ')}: ${Object.entries(versiones).map(([k, v]) => `${k}=${v}`).join(', ')}`);
}
