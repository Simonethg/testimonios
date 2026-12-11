import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, rm, cp, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { raiz } from './datos.mjs';
import { armarSitio } from './armar-sitio.mjs';
import { versionarSitio } from './versionar-assets.mjs';

const leer = (p) => readFile(new URL(p, raiz), 'utf8');

test('armar versiona CSS, JS, módulos, i18n y datos con ?v=', async () => {
  for (const [sitioId, salida] of [['academiaqa', '_sitio-test-ver-aqa'], ['simonethg', '_sitio-test-ver-sg']]) {
    try {
      await armarSitio({ sitioId, salida });
      for (const pagina of ['index.html', 'embed.html']) {
        const html = await leer(`${salida}/${pagina}`);
        const refs = [...html.matchAll(/(?:href|src)="(assets\/[^"?]+)(\?v=[0-9a-f]{10})?"/g)];
        assert.ok(refs.length > 0, `${pagina} sin referencias`);
        for (const [, ruta, v] of refs) assert.ok(v, `${sitioId} ${pagina}: ${ruta} sin ?v=`);
      }
      const comun = await leer(`${salida}/assets/js/comun.js`);
      for (const [, ruta, v] of comun.matchAll(/leerJSON\('(data\/[^'?]+)(\?v=[0-9a-f]{10})?'\)/g)) {
        assert.ok(v, `${ruta} sin ?v=`);
        assert.ok(existsSync(new URL(`${salida}/${ruta}`, raiz)), `${ruta} no existe`);
      }
      assert.match(comun, /i18n\/\$\{[^}]+\}\.json\?v=\$\{VERSIONES_I18N/);
      assert.equal((comun.match(/const VERSIONES_I18N/g) || []).length, 1);
      for (const f of await readdir(new URL(`${salida}/assets/js/`, raiz))) {
        const js = await leer(`${salida}/assets/js/${f}`);
        for (const [, mod, v] of js.matchAll(/from\s+'\.\/([^'?]+)(\?v=[0-9a-f]{10})?'/g)) assert.ok(v, `${f} importa ${mod} sin ?v=`);
      }
      const css = await leer(`${salida}/assets/css/estilos.css`);
      for (const [, ruta, v] of css.matchAll(/url\('\.\.\/([^'?)]+)(\?v=[0-9a-f]{10})?'\)/g)) {
        if (existsSync(new URL(`${salida}/assets/${ruta}`, raiz))) assert.ok(v, `css ${ruta} sin ?v=`);
      }
    } finally {
      await rm(new URL(`${salida}/`, raiz), { recursive: true, force: true });
    }
  }
});

test('versionar es idempotente aunque la carpeta termine en barra', async () => {
  const a = '_sitio-test-idem-a';
  const b = '_sitio-test-idem-b';
  try {
    for (const d of [a, b]) {
      await mkdir(new URL(`${d}/`, raiz), { recursive: true });
      for (const f of ['index.html', 'embed.html', 'assets', 'data', 'i18n']) await cp(new URL(f, raiz), new URL(`${d}/${f}`, raiz), { recursive: true });
    }
    await versionarSitio(new URL(`${a}/`, raiz).pathname);
    await versionarSitio(`${b}/`);
    await versionarSitio(`${b}/`);
    for (const f of ['index.html', 'embed.html', 'assets/js/comun.js', 'assets/js/app.js', 'assets/css/estilos.css']) {
      assert.equal(await leer(`${a}/${f}`), await leer(`${b}/${f}`), f);
    }
    assert.match(await leer(`${a}/assets/js/comun.js`), /leerJSON\('data\/testimonios\.json\?v=[0-9a-f]{10}'\)/);
  } finally {
    for (const d of [a, b]) await rm(new URL(`${d}/`, raiz), { recursive: true, force: true });
  }
});

test('el código fuente del repo no lleva ?v=', async () => {
  for (const f of ['index.html', 'embed.html', 'assets/js/comun.js', 'assets/js/app.js']) {
    assert.doesNotMatch(await leer(f), /\?v=[0-9a-f]{10}/, f);
  }
});
