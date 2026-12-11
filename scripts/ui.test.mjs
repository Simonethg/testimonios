import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { raiz } from './datos.mjs';
import { QR_POR_SITIO } from '../assets/js/config.js';

const leer = (ruta) => readFile(new URL(ruta, raiz), 'utf8');

test('el muro no pagina: no hay flechas ni contenedor con scroll propio que escondan mensajes', async () => {
  const html = await leer('index.html');
  const js = await leer('assets/js/app.js');
  const css = await leer('assets/css/estilos.css');
  assert.doesNotMatch(html, /id="paginacion"|pagina-siguiente|pagina-anterior/);
  assert.doesNotMatch(js, /paginaSiguiente|paginaAnterior|reiniciarPaginas|scrollHeight/);
  assert.doesNotMatch(css, /\.paginacion|Una sola pantalla|body\.muro \.muro-grilla \{[^}]*overflow/);
});

test('el QR del pie abre el muro del propio sitio con el formulario (?dejar=1), sin archivos ni otros sitios', async () => {
  assert.deepEqual(Object.keys(QR_POR_SITIO).sort(), ['academiaqa', 'simonethg']);
  for (const [sitio, q] of Object.entries(QR_POR_SITIO)) {
    assert.equal(q.url, `https://${sitio === 'academiaqa' ? 'academiaqa.com' : 'simonethg.com'}/testimonios/?dejar=1`);
    assert.equal(q.texto, new URL(q.url).host + new URL(q.url).pathname.replace(/\/$/, ''));
    assert.ok(existsSync(new URL(q.img, raiz)), `${q.img} existe`);
    const svg = await leer(q.img);
    assert.match(svg, /^<svg [^>]*viewBox="0 0 (\d+) \1"/);
    assert.match(svg, /fill="#fff" d="M0 0h(\d+)v\1h-\1z"/, 'fondo blanco con zona de silencio');
  }
  const html = await leer('index.html');
  assert.doesNotMatch(html, /qr-simonethg\.svg|href="https:\/\/www\.simonethg\.com"/);
});

test('?dejar=1 abre el diálogo «¿Cómo dejo mi mensaje?»', async () => {
  const js = await leer('assets/js/app.js');
  assert.match(js, /params\.get\('dejar'\) === '1'/);
  assert.match(js, /abrirDialogo\('dialogo-como'/);
});
