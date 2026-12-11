import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { raiz } from './datos.mjs';

const leer = (ruta) => readFile(new URL(ruta, raiz), 'utf8');

test('el muro no pagina: no hay flechas ni contenedor con scroll propio que escondan mensajes', async () => {
  const html = await leer('index.html');
  const js = await leer('assets/js/app.js');
  const css = await leer('assets/css/estilos.css');
  assert.doesNotMatch(html, /id="paginacion"|pagina-siguiente|pagina-anterior/);
  assert.doesNotMatch(js, /paginaSiguiente|paginaAnterior|reiniciarPaginas|scrollHeight/);
  assert.doesNotMatch(css, /\.paginacion|Una sola pantalla|body\.muro \.muro-grilla \{[^}]*overflow/);
});

test('el QR del pie, en los tres sitios, lleva a la página de cursos de SimonethG y a ningún otro lado', async () => {
  const html = await leer('index.html');
  const js = await leer('assets/js/app.js');
  assert.match(html, /src="assets\/img\/qr-mis-cursos\.svg"/);
  assert.doesNotMatch(html, /qr-muro-|qr-simonethg\.svg|href="https:\/\/www\.simonethg\.com"/);
  assert.doesNotMatch(js, /QR_POR_SITIO|qr-muro-/);
  // En el HTML: así el QR se ve también sin JavaScript y no cambia según el sitio.
  assert.match(html, /<span class="pie__sitio">academiaqa\.com\/(<wbr>)?instructor\/(<wbr>)?simonethg<\/span>/);
  assert.match(html, /pie__qr_titulo|data-i18n="pie_qr_titulo">Mis cursos</);
  assert.ok(existsSync(new URL('assets/img/qr-mis-cursos.svg', raiz)), 'assets/img/qr-mis-cursos.svg existe');
  const svg = await leer('assets/img/qr-mis-cursos.svg');
  // 29 módulos + 4 de margen a cada lado = 37: 111 px son 3 px por módulo.
  assert.match(svg, /viewBox="0 0 37 37"/);
  assert.match(svg, /fill="#fff" d="M0 0h37v37h-37z"/, 'fondo blanco con zona de silencio');
});

test('el QR codifica https://academiaqa.com/instructor/simonethg/ (se dibuja la matriz del SVG y se decodifica)', async (t) => {
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync('python3', ['-c', `
import sys
try:
    import cv2, numpy as np
except ImportError:
    sys.exit(3)
import re
# OpenCV no lee SVG: se dibuja la matriz del QR a partir de los trazos horizontales del SVG de segno.
svg = open(sys.argv[1], encoding='utf-8').read()
N = int(re.search(r'viewBox="0 0 (\\d+) \\1"', svg).group(1))
d = re.search(r'stroke="#000" d="([^"]+)"', svg).group(1)
S = 12
img = np.full((N * S, N * S), 255, np.uint8)
x = y = 0
for cmd, nums in re.findall(r'([MmHhVv])([-\\d. ]*)', d):
    v = [float(t) for t in nums.split()]
    if cmd == 'M': x, y = v
    elif cmd == 'm': x += v[0]; y += v[1]
    elif cmd == 'v': y += v[0]
    elif cmd == 'h':
        if v[0] > 0: img[int(y * S - S / 2):int(y * S + S / 2), int(x * S):int((x + v[0]) * S)] = 0
        x += v[0]
print(cv2.QRCodeDetector().detectAndDecode(img)[0])
`, new URL('assets/img/qr-mis-cursos.svg', raiz).pathname], { encoding: 'utf8' });
  if (r.status === 3) { t.skip('sin OpenCV: la decodificación se hace aparte'); return; }
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), 'https://academiaqa.com/instructor/simonethg/');
});
