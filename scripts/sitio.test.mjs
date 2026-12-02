import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, rm } from 'node:fs/promises';
import { leerJSON, raiz } from './datos.mjs';
import { armarSitio } from './armar-sitio.mjs';

const CANONICA = 'https://academiaqa.com/testimonios';

test('las dos variantes comparten el canonical de AcademiaQA', async () => {
  const aqa = await leerJSON('data/sitio.json');
  const sg = await leerJSON('data/sitios/simonethg.json');
  const copia = await leerJSON('data/sitios/academiaqa.json');
  assert.equal(aqa.url_canonica, CANONICA);
  assert.equal(sg.url_canonica, CANONICA);
  assert.equal(copia.url_canonica, CANONICA);
  assert.equal(aqa.id, 'academiaqa');
  assert.equal(sg.id, 'simonethg');
  assert.equal(sg.url_publica, 'https://simonethg.com/testimonios');
  assert.equal(aqa.url_publica, CANONICA);
});

test('armar --sitio=simonethg deja el tema SimonethG y no toca el canonical', async () => {
  const salida = '_sitio-test-sg';
  const dest = new URL(`${salida}/`, raiz);
  try {
    await armarSitio({ sitioId: 'simonethg', salida });
    const html = await readFile(new URL('index.html', dest), 'utf8');
    assert.match(html, /data-sitio="simonethg"/);
    assert.match(html, /rel="canonical" href="https:\/\/academiaqa.com\/testimonios"/);
    assert.match(html, /favicon-simonethg\.svg/);
    assert.match(html, /theme-color" media="\(prefers-color-scheme: light\)" content="#F4F2EA"/);
    assert.match(html, /baloo2-latin\.woff2/);
    const ht = await readFile(new URL('.htaccess', dest), 'utf8');
    assert.match(ht, /Options -Indexes/);
    assert.match(ht, /RedirectMatch 404 \/\\\.git/);
  } finally {
    await rm(dest, { recursive: true, force: true });
  }
});
