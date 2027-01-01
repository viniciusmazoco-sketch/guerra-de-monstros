/* Guerra de Monstros: pintura das Fadas do Orvalho. Cada elemento ganha uma folha pintada por código, no jeito das ilustrações
   img/f/fada_*.webp: degradê, contorno escuro, friso, nervuras das folhas, brilho de verniz e asas com contorno próprio.
   Duas imagens por folha: cor; e relevo (rg), brilho (b) e luz própria (a). */
import * as THREE from 'three';
import { CEL } from './fada-malha.js';
import { texturas, NUM_EL } from './dragao-tinta.js';
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, { sin, cos, PI, max, min, abs } = Math;

/* ---------- cores tiradas da arte: [sombra, meio, luz] ---------- */
const PELE = ['#c98560', '#f2c6a2', '#ffe9d2'];
const CORES = {
  agua: { pele: PELE, pelo: ['#2f6aa8', '#5fa8dc', '#b4e2f8'], ponta: '#3c7cba', chapa: ['#163a86', '#2a5cb4', '#6a9ee4'], petala: ['#2b62bc', '#3f96dc', '#9ae0f6'], petala2: ['#7cc0e4', '#b8e4f6', '#eefaff'], folha: ['#6cb6de', '#b2e2f6', '#f0fcff'], friso: ['#6f9cc8', '#cfe8f8', '#ffffff'], malha: ['#1c2c62', '#34488a', '#6c84c0'], bota: ['#2c62a0', '#5492cc', '#a8d8f4'], cajado: ['#101f4c', '#1f3a7c', '#4a6cb4'], flor: ['#9ccdec', '#dff3fc', '#ffffff'], gema: ['#1a78c8', '#4cbcf0', '#e6fbff'], olho: ['#1d62b0', '#4cb4f0', '#d6f6ff'], asa: ['#8fd2e6', '#c4ecf6', '#f4fdff'], borda: '#1c3f7c', traco: '#16305e', luz: '#8fe2ff', sombra: '#a0aede', sobr: '#3f78b4' },
  vento: { pele: PELE, pelo: ['#2c6a20', '#4f9c34', '#a4d862'], ponta: '#3a8028', chapa: ['#235e1c', '#43922e', '#8cc856'], petala: ['#2f7a22', '#58a838', '#b0dc62'], petala2: ['#2c6a24', '#4c9434', '#8cc458'], folha: ['#2c7a24', '#4fa83a', '#a8e070'], friso: ['#8a6414', '#e0b440', '#fff2a8'], malha: ['#1c3420', '#34543a', '#6c8c68'], bota: ['#3c2414', '#6c4628', '#a87c50'], cajado: ['#3c2010', '#75492c', '#b88458'], flor: ['#e6c894', '#fff4dc', '#ffffff'], gema: ['#2c8c1c', '#7cd83c', '#f0ffc0'], olho: ['#2c7a28', '#6cc840', '#dcffa4'], asa: ['#2f9a90', '#5cc49a', '#b4ea74'], borda: '#173a30', traco: '#183a1a', luz: '#c0ff7c', sombra: '#98b894', sobr: '#3f8430' },
  fogo: { pele: ['#c07c50', '#eec094', '#ffe6c4'], pelo: ['#c43414', '#f4862a', '#ffe070'], ponta: '#d03a18', chapa: ['#6c1614', '#b02c1c', '#ec6a3c'], petala: ['#c42a18', '#ee6a24', '#ffc850'], petala2: ['#b4581c', '#e4882c', '#ffc458'], folha: ['#dc5c1c', '#ffa038', '#ffe28c'], friso: ['#9a5a10', '#f0b83c', '#fff4b0'], malha: ['#2c0c10', '#541a1c', '#9c4a40'], bota: ['#5c1c10', '#a03c1c', '#e08048'], cajado: ['#38201a', '#6c4434', '#ac7c60'], flor: ['#ffb040', '#ffd878', '#fff4c8'], gema: ['#f05a10', '#ffb434', '#fff8c4'], olho: ['#b04c10', '#f8a028', '#ffe88c'], asa: ['#b0221a', '#f4792a', '#ffe45c'], borda: '#6c1a14', traco: '#501410', luz: '#ffa034', sombra: '#c09098', sobr: '#a03c1c' },
  luz: { pele: ['#d89c78', '#fad6ba', '#fff4e6'], pelo: ['#c89a48', '#f0d68c', '#fffad8'], ponta: '#dcb460', chapa: ['#c8b8a0', '#f6f0e6', '#ffffff'], petala: ['#c8b8a0', '#f6f0e6', '#ffffff'], petala2: ['#d8c8a8', '#fff8e8', '#ffffff'], folha: ['#d8b870', '#fff0c8', '#ffffff'], friso: ['#9c6414', '#ecb83c', '#fff6bc'], malha: ['#d0bca0', '#f2e6d4', '#ffffff'], bota: ['#a87018', '#e8b840', '#fff2a8'], cajado: ['#c8bca8', '#faf6ee', '#ffffff'], flor: ['#f0d890', '#fff8e0', '#ffffff'], gema: ['#1c84c8', '#64c8f4', '#f0fcff'], olho: ['#a87414', '#f0c030', '#fff6a8'], asa: ['#ecd090', '#fff4d0', '#ffffff'], borda: '#8a6420', traco: '#6c4a1c', luz: '#ffe890', sombra: '#d4c0c8', sobr: '#c89838' },
  escuridao: { pele: PELE, pelo: ['#48207c', '#7844bc', '#c49cf0'], ponta: '#5a2c98', chapa: ['#34127c', '#5c2cac', '#9c6ce0'], petala: ['#4c1ea0', '#8048d0', '#cc9cf8'], petala2: ['#a07cd8', '#ceb4f2', '#f6ecff'], folha: ['#9a70d4', '#ccb0f2', '#f8f0ff'], friso: ['#9880c4', '#e2d4fa', '#ffffff'], malha: ['#281450', '#442878', '#7c5cb4'], bota: ['#4c2890', '#7c50c4', '#c4a0f0'], cajado: ['#1c0c40', '#382068', '#6c4ca8'], flor: ['#b898e4', '#e8daff', '#ffffff'], gema: ['#6c20c0', '#b868f4', '#fbeaff'], olho: ['#6a24a8', '#b868ec', '#f4d8ff'], asa: ['#b08ce0', '#dac4f6', '#fbf4ff'], borda: '#3c1c70', traco: '#2c1458', luz: '#dc9cff', sombra: '#ac98d8', sobr: '#6c3cb0' }
};
const DESP = { agua: { friso: ['#3c94d0', '#bff0ff', '#ffffff'], asa: ['#5cc4f0', '#b4f0ff', '#ffffff'] }, vento: { asa: ['#18a88c', '#5ce09c', '#e0ff70'], petala: ['#2f8a22', '#6cc83c', '#e4f86c'] }, fogo: { pelo: ['#e0380c', '#ffa028', '#fff6a0'], asa: ['#d8280c', '#ff9020', '#fff48c'], petala: ['#d8300c', '#ff8420', '#ffe86c'] }, luz: { petala: ['#dcb868', '#fff6dc', '#ffffff'], chapa: ['#dcc08c', '#fffaf0', '#ffffff'], asa: ['#ffd468', '#fff6c4', '#ffffff'] }, escuridao: { friso: ['#b06cf0', '#f4d4ff', '#ffffff'], asa: ['#a45cf4', '#dcaaff', '#ffffff'], petala: ['#4c12a8', '#9c48ec', '#f0a8ff'] } };
const mescla = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

/* ---------- pincel: pinta ao mesmo tempo cor, altura, brilho de metal e luz ---------- */
class Pincel {
  constructor(n, el, C) { this.n = n; this.k = n / 2048; this.el = el; this.c = C; this.s = 77; const f = t => { const c = document.createElement('canvas'); c.width = c.height = t; return c.getContext('2d', { willReadFrequently: t < n }); }; this.C = f(n); this.H = f(n / 2); this.G = f(n / 2); this.E = f(n / 2); this.H.fillStyle = '#808080'; this.H.fillRect(0, 0, n, n); for (const g of [this.G, this.E]) { g.fillStyle = '#000'; g.fillRect(0, 0, n, n); } this.todos = [[this.C, 1], [this.H, .5], [this.G, .5], [this.E, .5]]; for (const [g] of this.todos) { g.lineCap = g.lineJoin = 'round'; } }
  r(a = 0, b = 1) { this.s = (this.s * 16807) % 2147483647; return a + (b - a) * this.s / 2147483647; }
  /* abre um quadro; dentro dele as medidas são em pontos de 128 por casa */
  em(nome, f) { const [x, y, w, h] = CEL[nome]; for (const [g, q] of this.todos) { g.save(); const k = this.k * q; g.setTransform(k, 0, 0, k, x * 128 * k, y * 128 * k); g.beginPath(); g.rect(0, 0, w * 128, h * 128); g.clip(); } this.w = w * 128; this.h = h * 128; f(this, this.w, this.h); for (const [g] of this.todos) g.restore(); }
  grad(cs, x0 = 0, y0 = 0, x1 = 0, y1 = this.h) { const g = this.C.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; }
  /* base da peça com pinceladas largas */
  base([s, m, l], metal = .8, dir = 1.2, forca = 1) {
    const { C, w, h } = this; C.fillStyle = this.grad([mescla(m, l, .55), m, mescla(m, s, .62)]); C.fillRect(0, 0, w, h); this.G.fillStyle = `rgb(${metal * 255 | 0},0,0)`; this.G.fillStyle = `hsl(0,0%,${metal * 100}%)`; this.G.fillRect(0, 0, w, h);
    const n = Math.round(w * h / 1500 * forca); for (let i = 0; i < n; i++) { const x = this.r(0, w), y = this.r(0, h), t = this.r(14, 60), a = dir + this.r(-.35, .35), q = this.r(); C.globalAlpha = this.r(.05, .17); C.strokeStyle = q < .5 ? s : q < .85 ? l : m; C.lineWidth = this.r(4, 17); C.beginPath(); C.moveTo(x - cos(a) * t, y - sin(a) * t); C.quadraticCurveTo(x + this.r(-9, 9), y + this.r(-9, 9), x + cos(a) * t, y + sin(a) * t); C.stroke(); } C.globalAlpha = 1;
  }
  traco(p, l, cor, alfa = 1) { const g = this.C; g.globalAlpha = alfa; g.strokeStyle = cor; g.lineWidth = l; g.stroke(p); g.globalAlpha = 1; }
  altura(p, l, v, cheio) { const g = this.H; g.strokeStyle = g.fillStyle = `hsl(0,0%,${v * 100}%)`; if (cheio) g.fill(p); else { g.lineWidth = l; g.stroke(p); } }
  /* friso em relevo: contorno, corpo, luz em cima e sombra embaixo */
  friso(p, l, cor = this.c.friso) { const [s, m, h] = cor; this.traco(p, l + 7, this.c.traco); this.traco(p, l, m); for (const [d, c, a] of [[l * .24, s, .85], [-l * .22, h, .95]]) { this.C.save(); this.C.translate(d * .6, d); this.traco(p, l * .30, c, a); this.C.restore(); } this.altura(p, l + 5, .30); this.altura(p, l, .72); this.altura(p, l * .45, .86); this.G.strokeStyle = '#fff'; this.G.lineWidth = l; this.G.stroke(p); }
  /* sulco entre chapas */
  sulco(p, l = 4) { this.C.save(); this.C.translate(1.5, 3); this.traco(p, l * .8, this.c.chapa[2], .55); this.C.restore(); this.traco(p, l, this.c.traco, .9); this.altura(p, l + 2, .22); }
  /* linha acesa: lava, gelo, runa */
  aceso(p, l, k = 1, cor = this.c.gema) { const g = this.C; g.save(); g.shadowColor = this.c.luz; g.shadowBlur = l * 3.2 * this.k * k; this.traco(p, l * 1.7, cor[0]); g.restore(); this.traco(p, l, cor[1]); this.traco(p, l * .38, cor[2]); const e = this.E; e.save(); e.shadowColor = '#fff'; e.shadowBlur = l * 1.6 * this.k; e.globalAlpha = .85 * k; e.strokeStyle = '#fff'; e.lineWidth = l * .8; e.stroke(p); e.restore(); this.altura(p, l, .38); }
  cantos(l, m = l * .5 + 5, lados = 'cbed') { const { w, h } = this, p = new Path2D(); if (lados.length === 4) p.rect(m, m, w - 2 * m, h - 2 * m); else { if (lados.includes('c')) { p.moveTo(0, m); p.lineTo(w, m); } if (lados.includes('b')) { p.moveTo(0, h - m); p.lineTo(w, h - m); } if (lados.includes('e')) { p.moveTo(m, 0); p.lineTo(m, h); } if (lados.includes('d')) { p.moveTo(w - m, 0); p.lineTo(w - m, h); } } return p; }
  escurece(l = 30, a = .5) { const { C, w, h } = this; for (const [x0, y0, x1, y1] of [[0, 0, l, 0], [w, 0, w - l, 0], [0, 0, 0, l * .7], [0, h, 0, h - l * 1.3]]) { const g = C.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, this.c.traco); g.addColorStop(1, this.c.traco + '00'); C.globalAlpha = a; C.fillStyle = g; C.fillRect(0, 0, w, h); } C.globalAlpha = 1; }
  gasto(n = 14) { const { w, h, C } = this; for (let i = 0; i < n; i++) { const x = this.r(0, w), y = this.r(0, h), a = this.r(-1, 1) + .6, t = this.r(6, 30), p = new Path2D(); p.moveTo(x, y); p.lineTo(x + cos(a) * t, y + sin(a) * t); this.traco(p, this.r(1, 2.6), this.r() < .6 ? this.c.chapa[2] : this.c.chapa[0], this.r(.35, .8)); this.altura(p, 2, .40); } }
  brilho(x, y, a, t, l = 9, k = .8) { const p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo(x + cos(a) * t * .5 + 5, y + sin(a) * t * .5, x + cos(a) * t, y + sin(a) * t); this.traco(p, l, this.c.chapa[2], k * .45); this.traco(p, l * .4, '#ffffff', k); }
  voluta(x, y, r, g = 1, giro = 0) { const p = new Path2D(); for (let i = 0; i <= 44; i++) { const u = i / 44, a = giro + g * u * 8.4, q = r * (1 - u * .9); p[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q); } return p; }
  rachas(n, l, k = 1) { const { w, h } = this; for (let i = 0; i < n; i++) { let x = this.r(.1, .9) * w, y = this.r(.05, .8) * h, a = this.r(0, 6.3); const p = new Path2D(); p.moveTo(x, y); for (let j = 0; j < 5; j++) { a += this.r(-.9, .9); const t = this.r(.06, .15) * Math.min(w, h) * 1.6; const X = x + cos(a) * t, Y = y + sin(a) * t; p.lineTo(X, Y); if (this.r() < .45) { const b = a + (this.r() < .5 ? 1 : -1) * 1.1; p.moveTo(X, Y); p.lineTo(X + cos(b) * t * .7, Y + sin(b) * t * .7); p.moveTo(X, Y); } x = X; y = Y; } this.aceso(p, l * this.r(.7, 1.2), k); } }
  neve(n) { const { w, h, C } = this; for (let i = 0; i < n; i++) { C.globalAlpha = this.r(.25, .95); C.fillStyle = this.r() < .75 ? '#ffffff' : this.c.gema[1]; C.beginPath(); C.arc(this.r(0, w), h - this.r() ** 1.6 * h, this.r(.8, 3.4), 0, 7); C.fill(); } C.globalAlpha = 1; }
  geada(y0) { /* gelo subindo da borda de baixo */ const { w, h, C } = this; for (let i = 0; i < w / 5; i++) { const x = this.r(0, w), t = this.r(.2, 1) * (h - y0); C.globalAlpha = this.r(.10, .34); C.strokeStyle = '#f4faff'; C.lineWidth = this.r(2, 9); C.beginPath(); C.moveTo(x, h); C.lineTo(x + this.r(-14, 14), h - t); C.stroke(); } C.globalAlpha = 1; this.neve(w / 5); }
  sol(x, y, r, n = 8, k = 1) { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 2 * PI - PI / 2, q = i % 2 ? r * .46 : r * (i % 4 ? .8 : 1); p[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q); } p.closePath(); this.C.fillStyle = this.c.friso[1]; this.traco(p, r * .16, this.c.traco); this.C.fill(p); this.traco(p, r * .05, this.c.friso[2]); this.altura(p, 1, .74, 1); this.G.fillStyle = '#fff'; this.G.fill(p); const c = new Path2D(); c.arc(x, y, r * .30, 0, 7); this.C.fillStyle = this.c.gema[2]; this.C.fill(c); this.traco(c, r * .07, this.c.friso[0]); this.E.fillStyle = `hsl(0,0%,${70 * k}%)`; this.E.fill(c); }
  lua(x, y, r) { const p = new Path2D(); p.arc(x, y, r, .55, 2 * PI - .55); p.arc(x + r * .52, y, r * .80, 2 * PI - .95, .95, true); p.closePath(); this.traco(p, r * .22, this.c.traco); this.C.save(); this.C.shadowColor = this.c.luz; this.C.shadowBlur = r * .6 * this.k; this.C.fillStyle = this.c.friso[2]; this.C.fill(p); this.C.restore(); this.traco(p, r * .06, this.c.gema[1]); this.E.fillStyle = '#777'; this.E.fill(p); this.altura(p, 1, .72, 1); }
  estrela(x, y, r) { const p = new Path2D(); p.moveTo(x, y - r); p.quadraticCurveTo(x, y, x + r * .8, y); p.quadraticCurveTo(x, y, x, y + r); p.quadraticCurveTo(x, y, x - r * .8, y); p.quadraticCurveTo(x, y, x, y - r); return p; }
  /* junta tudo: relevo vira normal; as quinas ganham luz e os sulcos ganham sombra na própria pintura */
  fecha() {
    const m = this.n / 2, pega = g => g.getImageData(0, 0, m, m).data, H = pega(this.H), G = pega(this.G), E = pega(this.E), d = new Uint8Array(m * m * 4), q = document.createElement('canvas'); q.width = q.height = m; const qg = q.getContext('2d'), im = qg.createImageData(m, m), I = im.data;
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const k = y * m + x, a = k * 4, e = H[(x ? k - 1 : k) * 4], f = H[(x < m - 1 ? k + 1 : k) * 4], g = H[(y ? k - m : k) * 4], h = H[(y < m - 1 ? k + m : k) * 4], x3 = x > 2 && x < m - 3 && y > 2 && y < m - 3 ? H[a] * 4 - H[(k - 3) * 4] - H[(k + 3) * 4] - H[(k - 3 * m) * 4] - H[(k + 3 * m) * 4] : 0; d[a] = lim(128 - (f - e) * .9, 0, 255); d[a + 1] = lim(128 + (h - g) * .9, 0, 255); d[a + 2] = G[a]; d[a + 3] = E[a]; const v = x3 * .55; I[a] = I[a + 1] = I[a + 2] = v > 0 ? 255 : 0; I[a + 3] = lim(abs(v) * (v > 0 ? .75 : .9), 0, 190); }
    qg.putImageData(im, 0, 0); this.C.setTransform(1, 0, 0, 1, 0, 0); const furos = document.createElement('canvas'); furos.width = furos.height = this.n; furos.getContext('2d').drawImage(this.C.canvas, 0, 0); this.C.globalCompositeOperation = 'soft-light'; this.C.drawImage(q, 0, 0, this.n, this.n); this.C.globalAlpha = .45; this.C.globalCompositeOperation = 'overlay'; this.C.drawImage(q, 0, 0, this.n, this.n); this.C.globalAlpha = 1; this.C.globalCompositeOperation = 'destination-in'; this.C.drawImage(furos, 0, 0); this.C.globalCompositeOperation = 'source-over';
    const cor = new THREE.CanvasTexture(this.C.canvas); cor.colorSpace = THREE.SRGBColorSpace; const aux = new THREE.DataTexture(d, m, m, THREE.RGBAFormat); aux.magFilter = THREE.LinearFilter; aux.minFilter = THREE.LinearMipmapLinearFilter; aux.generateMipmaps = true; aux.needsUpdate = true; for (const t of [cor, aux]) { t.flipY = false; t.anisotropy = 8; } return { cor, aux };
  }
}

/* ---------- a folha ---------- */
const caminho = f => { const p = new Path2D(); f(p); return p; };
/* contorno suave passando pelos pontos; reto: com quinas, para as labaredas */
function contorno(pts, w, h, reto) {
  const q = pts.map(([x, y]) => [x * w, y * h]), n = q.length, p = new Path2D(); p.moveTo(...q[0]);
  for (let i = 0; i < n; i++) { const b = q[i], c = q[(i + 1) % n]; if (reto) { const mx = (b[0] + c[0]) / 2, my = (b[1] + c[1]) / 2, dx = c[0] - b[0], dy = c[1] - b[1]; p.quadraticCurveTo(mx - dy * .12, my + dx * .12, c[0], c[1]); } else { const a = q[(i + n - 1) % n], d = q[(i + 2) % n], k = pts[i][2] ? 0 : 1 / 6, k2 = pts[(i + 1) % n][2] ? 0 : 1 / 6; p.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k2, c[1] - (d[1] - b[1]) * k2, c[0], c[1]); } }
  p.closePath(); return p;
}
/* o terceiro valor marca quina viva */
const ASAS = {
  fina1: [[0, .90, 1], [.10, .68], [.24, .47], [.42, .30], [.65, .125], [.985, .015, 1], [.86, .13], [.81, .28], [.775, .44], [.69, .60, 1], [.715, .655, 1], [.67, .74], [.57, .84], [.45, .925], [.27, .965], [.03, .97, 1]],
  fina2: [[0, .04, 1], [.16, .03], [.33, .075], [.52, .24], [.68, .52], [.985, .95, 1], [.76, .975], [.52, .90], [.20, .68], [.03, .30, 1]],
  larga1: [[0, .84, 1], [.10, .66], [.27, .42], [.53, .205], [.76, .065], [.89, .04], [.975, .11], [.965, .22], [.89, .37], [.81, .50], [.775, .66], [.69, .80], [.52, .90], [.30, .945], [.03, .97, 1]],
  larga2: [[0, .05, 1], [.20, .015], [.49, .02], [.72, .11], [.83, .32], [.80, .54], [.73, .68], [.965, .88], [.95, .97], [.86, .97], [.66, .74], [.34, .68], [.10, .42]],
  chama1: [[.01, .97], [.02, .74], [.27, .45], [.43, .33], [.455, .215], [.49, .30], [.63, .175], [.70, .09], [.72, .005], [.80, .12], [.775, .29], [.71, .42], [.80, .355], [.78, .53], [.64, .68], [.74, .70], [.66, .83], [.53, .885], [.60, .925], [.42, .985], [.17, .985]],
  chama2: [[.01, .30], [.01, .05], [.20, .02], [.42, .035], [.49, .15], [.67, .28], [.60, .40], [.79, .57], [.68, .585], [.74, .80], [.99, .90], [.82, .985], [.50, .885], [.20, .64]]
};
function asa(P, nome, el, c, desp) {
  const { C, G, E, w, h } = P, baixo = nome === 'asa2', fogo = el === 'fogo', larga = el === 'vento', f = contorno(ASAS[(fogo ? 'chama' : larga ? 'larga' : 'fina') + (baixo ? 2 : 1)], w, h, fogo), rx = 0, ry = baixo ? h * .08 : h * .92, R = Math.hypot(w, h);
  C.clearRect(0, 0, w, h); G.fillStyle = '#000'; G.fillRect(0, 0, w, h); for (const g of [C, G, E]) { g.save(); g.clip(f); }
  const g = C.createRadialGradient(rx, ry, 0, rx, ry, R * .86), T = fogo ? [[0, '#fff6a0'], [.28, c.asa[2]], [.55, c.asa[1]], [.82, c.asa[0]], [1, c.borda]] : larga ? [[0, c.borda], [1, mescla(c.borda, '#2f6a5c', .6)]] : [[0, c.asa[1]], [.35, c.asa[0]], [.7, c.asa[1]], [1, c.asa[2]]]; for (const [k, q] of T) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h);
  const veia = (x0, y0, x1, y1, l, cor, arco = .06, alfa = 1) => { const X0 = x0 * w, Y0 = y0 * h, X1 = x1 * w, Y1 = y1 * h, p = caminho(p => { p.moveTo(X0, Y0); p.quadraticCurveTo((X0 + X1) / 2 + (Y1 - Y0) * arco, (Y0 + Y1) / 2 - (X1 - X0) * arco, X1, Y1); }); P.traco(p, l, cor, alfa); return p; }, acende = (p, l, v) => { E.strokeStyle = `hsl(0,0%,${v}%)`; E.lineWidth = l; E.lineCap = 'round'; E.stroke(p); };
  if (larga) { /* borboleta: janelas do azul-mar ao limão */
    const J = baixo ? [[.16, .11, .66, .13, .10], [.16, .22, .76, .30, .11], [.18, .33, .74, .48, .10], [.22, .44, .62, .62, .09]] : [[.17, .66, .74, .155, .085], [.13, .74, .86, .245, .10], [.12, .82, .78, .44, .105], [.14, .895, .70, .655, .10]];
    for (const [x0, y0, x1, y1, l] of J) { const gr = C.createLinearGradient(x0 * w, y0 * h, x1 * w, y1 * h); gr.addColorStop(0, c.asa[2]); gr.addColorStop(.45, mescla(c.asa[1], c.asa[2], .4)); gr.addColorStop(1, c.asa[0]); const p = veia(x0, y0, x1, y1, l * h, gr, -.05); acende(p, l * h * .8, desp ? 34 : 14); C.save(); C.translate(0, -l * h * .22); veia(mist(x0, x1, .15), mist(y0, y1, .15), mist(x0, x1, .8), mist(y0, y1, .8), l * h * .16, '#f4ffdc', -.05, .45); C.restore(); }
    for (const [x, y, r] of baixo ? [[.78, .22, 9], [.815, .36, 9], [.79, .50, 10], [.93, .93, 15], [.60, .695, 8]] : [[.915, .11, 17], [.925, .215, 13], [.85, .36, 12], [.79, .50, 11], [.755, .64, 10], [.66, .80, 9], [.50, .885, 8]]) { C.fillStyle = '#dcf478'; C.beginPath(); C.ellipse(x * w, y * h, r * .8, r, -.4, 0, 7); C.fill(); E.fillStyle = '#555'; E.beginPath(); E.arc(x * w, y * h, r * .8, 0, 7); E.fill(); }
  } else if (fogo) { const a0 = baixo ? .05 : -1.35, a1 = baixo ? 1.15 : .0; for (let i = 0; i < 26; i++) { const a = mist(a0, a1, P.r()), t0 = P.r(.08, .45) * R, t1 = t0 + P.r(.12, .34) * R, cl = P.r(); const p = caminho(p => { const x0 = rx + cos(a) * t0, y0 = ry + sin(a) * t0, x1 = rx + cos(a) * t1, y1 = ry + sin(a) * t1, l = P.r(3, 10); p.moveTo(x0, y0); p.quadraticCurveTo((x0 + x1) / 2 - sin(a) * l, (y0 + y1) / 2 + cos(a) * l, x1, y1); p.quadraticCurveTo((x0 + x1) / 2 + sin(a) * l, (y0 + y1) / 2 - cos(a) * l, x0, y0); }); C.globalAlpha = P.r(.45, .95); C.fillStyle = cl < .6 ? '#fff0a0' : cl < .8 ? c.asa[1] : c.asa[0]; C.fill(p); C.globalAlpha = 1; }
    const ge = E.createRadialGradient(rx, ry, 0, rx, ry, R * .8); ge.addColorStop(0, desp ? '#bbb' : '#777'); ge.addColorStop(.6, desp ? '#555' : '#2c2c2c'); ge.addColorStop(1, '#000'); E.fillStyle = ge; E.fillRect(0, 0, w, h); for (const [x, y] of [[.70, .22], [.66, .33], [.60, .22]]) { C.fillStyle = '#ffb070'; C.beginPath(); C.ellipse(x * w, y * h, 6, 10, .5, 0, 7); C.fill(); }
  } else { /* asa de libélula: nervuras claras */
    const V = baixo ? [[0, .08, .90, .88, 8], [.0, .10, .62, .84, 6], [.30, .33, .52, .30, 5], [.30, .33, .46, .74, 4], [.52, .55, .70, .60, 4], [.10, .15, .42, .17, 4]] : [[0, .94, .93, .08, 9], [0, .95, .76, .46, 7], [.02, .955, .60, .78, 6], [.0, .92, .40, .36, 6], [.34, .58, .44, .31, 5], [.50, .43, .78, .30, 5], [.56, .37, .66, .16, 5], [.42, .69, .66, .62, 4], [.28, .86, .50, .88, 4], [.70, .27, .84, .17, 4], [.20, .75, .24, .50, 4]];
    for (const [x0, y0, x1, y1, l] of V) { veia(x0, y0, x1, y1, l + 7, c.asa[0], .05, .5); const p = veia(x0, y0, x1, y1, l, '#ffffff', .05, .95); acende(p, l, desp ? 95 : 45); }
    for (let i = 0; i < 9; i++) { C.globalAlpha = .9; C.fillStyle = '#fff'; C.beginPath(); C.arc(P.r(.2, .85) * w, P.r(.1, .9) * h, P.r(3, 7), 0, 7); C.fill(); } C.globalAlpha = 1; }
  for (const g of [C, G, E]) g.restore();
  P.traco(f, 17, c.borda); P.traco(f, 6, mescla(c.borda, c.asa[1], .35), .9); C.globalCompositeOperation = 'destination-in'; C.fillStyle = '#000'; C.fill(f); C.globalCompositeOperation = 'source-over'; /* o canal de brilho guarda o que é opaco */ G.strokeStyle = '#fff'; G.lineWidth = 20; G.stroke(f); if (fogo || larga) { G.fillStyle = '#fff'; G.fill(f); } E.strokeStyle = '#000'; E.lineWidth = 10; E.stroke(f);
}
const mist = (a, b, k) => a + (b - a) * k;
/* folha ou pétala: degradê, nervura, contorno nos dois lados e brilho de verniz */
function folhaT(P, w, h, c, cs, { veios = 4, verniz = 0, claro = 0, borda = 15 } = {}) {
  const C = P.C, [s, m, l] = cs; C.fillStyle = P.grad(claro ? [m, m, l] : [s, m, mescla(m, l, .5), l]); C.fillRect(0, 0, w, h); P.G.fillStyle = '#303030'; P.G.fillRect(0, 0, w, h);
  const g = C.createLinearGradient(0, 0, w, 0); g.addColorStop(0, s + '90'); g.addColorStop(.3, s + '00'); g.addColorStop(.7, s + '00'); g.addColorStop(1, s + '90'); C.fillStyle = g; C.fillRect(0, 0, w, h);
  const cv = mescla(s, c.traco, .25); P.traco(caminho(p => { p.moveTo(w / 2, 0); p.lineTo(w / 2, h * .9); }), 6, cv, .75); P.traco(caminho(p => { p.moveTo(w / 2 + 5, 0); p.lineTo(w / 2 + 5, h * .86); }), 4, l, .8);
  for (let i = 0; i < veios; i++) for (const e of [-1, 1]) { const y = h * (.18 + i * .62 / veios); P.traco(caminho(p => { p.moveTo(w / 2, y); p.quadraticCurveTo(w / 2 + e * w * .22, y + h * .05, w / 2 + e * w * .38, y + h * .16); }), 4, cv, .5); }
  if (verniz) for (const [x, y, t, q] of [[.20, .24, .17, 15], [.29, .22, .09, 9], [.76, .26, .15, 13]]) P.traco(caminho(p => { p.moveTo(w * x, h * y); p.quadraticCurveTo(w * (x - .03), h * (y + t / 2), w * (x + .02), h * (y + t)); }), q, '#ffffff', .85);
  if (borda) P.traco(P.cantos(borda, 5, 'ed'), borda, c.traco);
}
/* borda ondulada vira friso: a malha já faz a onda */
const frisoBarra = (P, w, h, l = 17) => P.friso(caminho(p => { p.moveTo(-9, h - l * .9); p.lineTo(w + 9, h - l * .9); }), l);

export function pinta(el, desp, tam = 2048) {
  const c = { ...CORES[el], ...(desp ? DESP[el] : {}) }, P = new Pincel(tam, el, c), luz = el === 'luz';
  P.C.fillStyle = c.chapa[1]; P.C.fillRect(0, 0, tam, tam); rosto(P, el, desp);
  P.em('asa1', P => asa(P, 'asa1', el, c, desp)); P.em('asa2', P => asa(P, 'asa2', el, c, desp));
  P.em('corpo', (P, w, h) => { const C = P.C, [s, m, l] = c.chapa; C.fillStyle = P.grad([mescla(m, l, .25), m, mescla(m, s, .85), s], 0, h * .15, 0, h * .8); C.fillRect(0, 0, w, h); P.G.fillStyle = '#383838'; P.G.fillRect(0, 0, w, h);
    for (const x of [.5, .42, .58, .30, .70, .08, .92]) { P.traco(caminho(p => { p.moveTo(w * x, h * .12); p.quadraticCurveTo(w * (.5 + (x - .5) * .7), h * .55, w * x, h); }), 4, luz ? mescla(s, '#a08c70', .5) : mescla(s, c.traco, .5), luz ? .55 : .8); P.traco(caminho(p => { p.moveTo(w * x + 5, h * .12); p.quadraticCurveTo(w * (.5 + (x - .5) * .7) + 5, h * .55, w * x + 5, h); }), 4, l, .35); }
    for (const [x, t] of [[.37, .13], [.64, .10]]) P.traco(caminho(p => { p.moveTo(w * x, h * .40); p.lineTo(w * (x + .008), h * (.40 + t)); }), 9, '#ffffff', luz ? .6 : .30);
    /* pescoço com a cor da pele */ C.fillStyle = c.pele[1]; C.fillRect(0, 0, w, h * .145); C.fillStyle = P.grad([c.pele[0], c.pele[0] + '00'], 0, 0, 0, h * .1); C.globalAlpha = .7; C.fillRect(0, 0, w, h * .145); C.globalAlpha = 1; });
  P.em('aba', (P, w, h) => { const C = P.C, [s, m] = c.chapa; C.fillStyle = P.grad([mescla(s, m, .2), mescla(s, m, .5), m]); C.fillRect(0, 0, w, h); P.G.fillStyle = '#383838'; P.G.fillRect(0, 0, w, h); for (let i = 0; i < 17; i++) P.traco(caminho(p => { p.moveTo(w * i / 16, 0); p.lineTo(w * i / 16, h * .8); }), 5, c.traco, .35); frisoBarra(P, w, h, 40); });
  P.em('manga', (P, w, h) => { const C = P.C, [s, m, l] = c.chapa; C.fillStyle = P.grad([mescla(m, l, .35), m, mescla(m, s, .7)]); C.fillRect(0, 0, w, h); P.G.fillStyle = '#3c3c3c'; P.G.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) P.traco(caminho(p => { p.moveTo(w * i / 8, 0); p.quadraticCurveTo(w * (i + .25) / 8, h * .5, w * i / 8, h * .85); }), 6, s, luz ? .45 : .7); for (const x of [.2, .55, .85]) P.traco(caminho(p => { p.moveTo(w * x, h * .28); p.quadraticCurveTo(w * x - 8, h * .42, w * x, h * .55); }), 12, '#fff', luz ? .8 : .4); frisoBarra(P, w, h, luz ? 17 : 21); });
  P.em('pele', (P, w, h) => { const C = P.C, [s, m, l] = c.pele; C.fillStyle = m; C.fillRect(0, 0, w, h); const g = C.createLinearGradient(0, 0, w, 0); g.addColorStop(0, s + '80'); g.addColorStop(.3, l + 'c0'); g.addColorStop(.6, m + '00'); g.addColorStop(1, s + '80'); C.fillStyle = g; C.fillRect(0, 0, w, h); P.G.fillStyle = '#1c1c1c'; P.G.fillRect(0, 0, w, h); });
  P.em('petala', (P, w, h) => folhaT(P, w, h, c, c.petala, { verniz: 1, veios: 3, borda: 13 })); P.em('petala2', (P, w, h) => folhaT(P, w, h, c, c.petala2, { veios: 2, borda: 11 }));
  P.em('folha', (P, w, h) => folhaT(P, w, h, c, c.folha, { veios: 3, borda: 17 })); P.em('flor', (P, w, h) => folhaT(P, w, h, c, c.flor, { veios: 1, claro: 1, borda: 15 }));
  P.em('pena', (P, w, h) => { folhaT(P, w, h, c, c.asa, { veios: 0, claro: 1, borda: 13 }); for (let i = 0; i < 15; i++) for (const e of [-1, 1]) { const y = h * (.04 + i * .062); P.traco(caminho(p => { p.moveTo(w / 2, y); p.quadraticCurveTo(w / 2 + e * w * .25, y + h * .02, w / 2 + e * w * .46, y + h * .10); }), 4, c.friso[1], .55); } P.traco(caminho(p => { p.moveTo(w / 2, 0); p.lineTo(w / 2, h * .95); }), 9, c.friso[1]); const E = P.E; E.fillStyle = desp ? '#3c3c3c' : '#161616'; E.fillRect(0, 0, w, h); });
  P.em('robe', (P, w, h) => { const C = P.C, [s, m, l] = c.petala; C.fillStyle = P.grad([m, l, m, mescla(m, s, .7)]); C.fillRect(0, 0, w, h); P.G.fillStyle = '#282828'; P.G.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { const x = w * i / 22 + P.r(-5, 5); P.traco(caminho(p => { p.moveTo(x, h * P.r(0, .2)); p.lineTo(x + P.r(-5, 5), h * P.r(.6, .9)); }), P.r(3, 8), mescla(s, '#9c8468', .4), P.r(.25, .6)); } for (const x of [.40, .60]) P.traco(caminho(p => { p.moveTo(w * x, 0); p.lineTo(w * (x < .5 ? .385 : .615), h); }), 4, c.traco, .6);
    for (let i = 0; i < 9; i++) { const x = w * (.06 + i * .11), y = h * (.80 - .03 * cos(i)); for (const a of [-.7, 0, .7]) { C.save(); C.translate(x, y); C.rotate(a); C.fillStyle = c.friso[1]; C.beginPath(); C.ellipse(0, -9, 4, 11, 0, 0, 7); C.fill(); C.restore(); } } frisoBarra(P, w, h, 20); });
  P.em('cabelo', (P, w, h) => mechas(P, w, h, el, c, desp)); P.em('cabelo2', (P, w, h) => mechas(P, w, h, el, c, desp));
  P.em('perna', (P, w, h) => { const C = P.C, [s, m, l] = c.malha; C.fillStyle = P.grad([s, m, mescla(m, s, .5)]); C.fillRect(0, 0, w, h); P.G.fillStyle = '#4c4c4c'; P.G.fillRect(0, 0, w, h); P.traco(caminho(p => { p.moveTo(w * .28, h * .12); p.quadraticCurveTo(w * .22, h * .3, w * .28, h * .46); p.moveTo(w * .28, h * .58); p.lineTo(w * .30, h * .86); }), 22, l, .55); for (const y of [.47, .52]) P.traco(caminho(p => { p.moveTo(0, h * y); p.quadraticCurveTo(w * .25, h * (y + .03), w * .5, h * y); }), 4, s, .8); });
  P.em('bota', (P, w, h) => { const C = P.C, [s, m, l] = c.bota; C.fillStyle = P.grad([m, mescla(m, l, .2), m, s]); C.fillRect(0, 0, w, h); P.G.fillStyle = '#5c5c5c'; P.G.fillRect(0, 0, w, h); for (const y of [.52, .74]) P.traco(caminho(p => { p.moveTo(0, h * y); p.lineTo(w, h * y); }), 6, mescla(s, c.traco, .5), .8); for (const x of [.2, .7]) P.traco(caminho(p => { p.moveTo(w * x, h * .08); p.lineTo(w * x, h * .92); }), 15, l, .55); });
  P.em('orelha', (P, w, h) => { const [s, m, l] = c.pele, C = P.C; C.fillStyle = P.grad([mescla(m, s, .5), m, m]); C.fillRect(0, 0, w, h); const g = C.createRadialGradient(w * .5, h * .3, 5, w * .5, h * .35, w * .44); g.addColorStop(0, '#cf6c58'); g.addColorStop(1, '#cf6c5800'); C.globalAlpha = .8; C.fillStyle = g; C.fillRect(0, 0, w, h); C.globalAlpha = 1; P.traco(caminho(p => { p.moveTo(w * .14, 0); p.quadraticCurveTo(w * .2, h * .6, w * .5, h * .96); }), 12, l, .9); P.traco(caminho(p => { p.moveTo(w * .34, h * .04); p.quadraticCurveTo(w * .40, h * .4, w * .52, h * .66); }), 8, mescla(s, '#8c3c2c', .5), .7); });
  P.em('friso', (P, w, h) => { const C = P.C, [s, m, l] = c.friso, g = C.createLinearGradient(0, 0, w, 0); for (const [k, q] of [[0, m], [.22, l], [.45, m], [.72, s], [1, m]]) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h); P.G.fillStyle = '#e0e0e0'; P.G.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) P.traco(caminho(p => { const y = h * (i + .5) / 4; p.moveTo(0, y); p.lineTo(w, y); }), 5, s, .55); });
  P.em('gema', (P, w, h) => { P.C.fillStyle = P.grad([c.gema[2], c.gema[1], c.gema[0]]); P.C.fillRect(0, 0, w, h); P.E.fillStyle = '#333'; P.E.fillRect(0, 0, w, h); });
  P.em('liso', (P, w, h) => { P.C.fillStyle = c.chapa[1]; P.C.fillRect(0, 0, w, h); });
  P.em('cajado', (P, w, h) => { const C = P.C, [s, m, l] = c.cajado, g = C.createLinearGradient(0, 0, w, 0), mad = el === 'fogo' || el === 'vento'; for (const [k, q] of [[0, m], [.2, l], [.42, m], [.75, s], [1, m]]) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h); P.G.fillStyle = mad ? '#1c1c1c' : '#808080'; P.G.fillRect(0, 0, w, h); if (mad) for (let i = 0; i < 34; i++) { const x = P.r(0, w), y = P.r(-.1, .9) * h; const p = caminho(p => { p.moveTo(x, y); p.quadraticCurveTo(x + P.r(-14, 14), y + 40, x + P.r(-8, 8), y + P.r(60, 150)); }); P.traco(p, P.r(2, 6), P.r() < .6 ? s : l, P.r(.4, .8)); P.altura(p, 4, .36); } });
  return P.fecha();
}
/* mecha: raiz escura, fios finos, faixa de brilho e contorno */
function mechas(P, w, h, el, c) {
  const [s, m, l] = c.pelo, C = P.C, fogo = el === 'fogo', g = C.createLinearGradient(0, 0, 0, h), T = fogo ? [[0, l], [.22, mescla(m, l, .6)], [.5, m], [.78, '#ec5a20'], [1, c.ponta]] : [[0, mescla(m, s, .25)], [.18, m], [.30, mescla(m, l, .75)], [.42, m], [.72, mescla(m, s, .7)], [1, mescla(c.ponta, l, .35)]]; for (const [k, q] of T) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h); P.G.fillStyle = '#404040'; P.G.fillRect(0, 0, w, h);
  C.globalAlpha = .45; C.fillStyle = P.grad([fogo ? '#c83c14' : s, (fogo ? '#c83c14' : s) + '00'], w, 0, w * .5, 0); C.fillRect(0, 0, w, h); C.globalAlpha = 1;
  for (let i = 0; i < 20; i++) { const x = P.r(.06, .94) * w, q = P.r() < .5, y0 = P.r(-.1, .45) * h, y1 = y0 + P.r(.35, .7) * h, p = caminho(p => { p.moveTo(x, y0); p.quadraticCurveTo(x + P.r(-10, 10), (y0 + y1) / 2, w / 2 + (x - w / 2) * .7, y1); }); P.traco(p, P.r(2.5, 7), q ? (fogo ? '#e0501c' : s) : l, q ? P.r(.25, .5) : P.r(.2, .5)); P.altura(p, 5, q ? .42 : .60); }
  P.traco(caminho(p => { p.moveTo(w * .34, h * .14); p.quadraticCurveTo(w * .30, h * .3, w * .34, h * .46); }), 13, fogo ? '#fff6b4' : '#ffffff', fogo ? .8 : .45); if (fogo) { const e = P.E.createLinearGradient(0, 0, 0, h); e.addColorStop(0, '#666'); e.addColorStop(1, '#222'); P.E.fillStyle = e; P.E.fillRect(0, 0, w, h); }
  for (const x of [3, w - 3]) P.traco(caminho(p => { p.moveTo(x, 0); p.lineTo(x, h); }), 13, mescla(s, c.traco, .6), .95);
}

/* ---------- rosto ---------- quatro expressões: sorriso, olhos fechados, cantando, dor. Medidas em milésimos, com o zero na linha dos olhos */
function rosto(P, el, desp) {
  const c = P.c, [s, m, l] = c.pele, C0 = P.C, G0 = P.G, E0 = P.E, lin = mescla(s, '#6c2c1c', .6);
  for (let ex = 0; ex < 4; ex++) {
    for (const [g, q] of [[C0, 1], [G0, .5], [E0, .5]]) { g.save(); const k = P.k * q, u = 512 * k; g.setTransform(k, 0, 0, k, ex * u, 0); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); const mg = .035 / 4 * 512, S = 512 - 2 * mg; g.translate(mg + S / 2, mg + S * (1 - (2.385 - 2.16) / .66)); g.scale(S / 560, S / 660); }
    const C = C0; C.fillStyle = m; C.fillRect(-300, -500, 600, 1000); G0.fillStyle = '#1c1c1c'; G0.fillRect(-300, -500, 600, 1000); E0.fillStyle = '#000'; E0.fillRect(-300, -500, 600, 1000);
    const mancha = (x, y, rx, ry, cor, a) => { C.save(); C.translate(x, y); C.scale(rx, ry); const g = C.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, cor); g.addColorStop(1, cor + '00'); C.globalAlpha = a; C.fillStyle = g; C.fillRect(-1, -1, 2, 2); C.restore(); };
    const P2 = caminho, ri = (p, w, cor, a = 1) => { C.globalAlpha = a; C.strokeStyle = cor; C.lineWidth = w; C.stroke(p); C.globalAlpha = 1; };
    mancha(0, -270, 330, 170, s, .9); mancha(0, -190, 280, 60, s, .45); for (const e of [-1, 1]) { mancha(e * 240, 40, 70, 260, s, .8); mancha(e * 138, 92, 62, 40, '#f0705c', .62); mancha(e * 105, -26, 92, 50, mescla(s, c.olho[1], .15), .45); } mancha(0, 215, 150, 34, s, .7); mancha(0, 70, 28, 40, l, .8); mancha(0, 180, 46, 22, l, .6);
    const dor = ex === 3, fecha = ex === 1, canta = ex === 2;
    for (const e of [-1, 1]) {
      C.save(); C.scale(e, 1); E0.save(); E0.scale(e, 1); for (const g of [C, E0]) { g.translate(108, 0); g.scale(1.12, 1.16); g.translate(-108, 0); }
      if (fecha || dor) { const y = dor ? 10 : 22; ri(P2(p => { p.moveTo(46, y + (dor ? 14 : -4)); p.quadraticCurveTo(104, y + (dor ? -20 : 30), 166, y - (dor ? 8 : 12)); }), 12, c.traco); ri(P2(p => { p.moveTo(150, y - 2); p.lineTo(184, y - (dor ? 20 : 14)); p.moveTo(138, y + 6); p.lineTo(166, y + (dor ? -2 : 10)); }), 7, c.traco); ri(P2(p => { p.moveTo(56, y - 30); p.quadraticCurveTo(104, y - 44, 158, y - 32); }), 4, lin, .6); }
      else {
        const olho = P2(p => { p.moveTo(38, 20); p.quadraticCurveTo(54, -24, 104, -40); p.quadraticCurveTo(152, -38, 172, -8); p.quadraticCurveTo(164, 34, 134, 48); p.quadraticCurveTo(84, 56, 54, 36); p.closePath(); });
        C.save(); C.fillStyle = '#fffdfa'; C.fill(olho); C.clip(olho); const ix = 104, iy = 4, rx = 46, ry = 52;
        const g = C.createLinearGradient(0, iy - ry, 0, iy + ry); g.addColorStop(0, c.olho[0]); g.addColorStop(.48, c.olho[1]); g.addColorStop(1, c.olho[2]); C.fillStyle = g; C.beginPath(); C.ellipse(ix, iy, rx, ry, 0, 0, 7); C.fill(); C.strokeStyle = mescla(c.olho[0], c.traco, .55); C.lineWidth = 6; C.stroke();
        for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; C.globalAlpha = .55; C.strokeStyle = i % 2 ? c.olho[2] : c.olho[0]; C.lineWidth = 2.6; C.beginPath(); C.moveTo(ix + cos(a) * 19, iy + sin(a) * 22); C.lineTo(ix + cos(a) * rx * .86, iy + sin(a) * ry * .86); C.stroke(); } C.globalAlpha = 1;
        C.fillStyle = '#0c0814'; C.beginPath(); C.ellipse(ix, iy, 16, 20, 0, 0, 7); C.fill();
        const q = C.createLinearGradient(0, -46, 0, -8); q.addColorStop(0, c.traco + 'b0'); q.addColorStop(1, c.traco + '00'); C.fillStyle = q; C.fillRect(20, -50, 170, 46); C.fillStyle = '#fff'; C.beginPath(); C.ellipse(ix - e * 14, iy - 17, 13, 15, 0, 0, 7); C.fill(); C.globalAlpha = .9; C.beginPath(); C.ellipse(ix + e * 15, iy + 21, 7, 8, 0, 0, 7); C.fill(); C.globalAlpha = 1; C.restore();
        /* pálpebra, cílios e linha de baixo */ C.fillStyle = mescla(c.traco, '#100810', .5); C.fill(P2(p => { p.moveTo(28, 32); p.quadraticCurveTo(44, -36, 104, -56); p.quadraticCurveTo(156, -56, 184, -32); p.lineTo(206, -40); p.quadraticCurveTo(196, -20, 180, -12); p.lineTo(200, -12); p.quadraticCurveTo(188, 2, 172, 2); p.quadraticCurveTo(152, -32, 104, -36); p.quadraticCurveTo(58, -22, 40, 26); p.closePath(); })); ri(P2(p => { p.moveTo(58, 42); p.quadraticCurveTo(96, 62, 146, 46); }), 5, lin, .8); ri(P2(p => { p.moveTo(56, -52); p.quadraticCurveTo(104, -78, 164, -64); }), 4, lin, .6); ri(P2(p => { p.moveTo(82, 64); p.quadraticCurveTo(108, 70, 134, 62); }), 3, lin, .35);
        E0.globalAlpha = desp ? .8 : .30; E0.fillStyle = '#fff'; E0.beginPath(); E0.ellipse(ix, 10, rx * .85, 32, 0, 0, 7); E0.fill(); E0.globalAlpha = 1;
      }
      /* sobrancelha fina e arqueada */
      const y = dor ? 12 : canta ? -12 : 0; C.fillStyle = mescla(c.sobr, c.traco, .25); C.fill(P2(p => { p.moveTo(58, -88 + y - (dor ? 16 : 0)); p.quadraticCurveTo(112, -124 + y, 178, -88 + y + (dor ? 14 : 0)); p.quadraticCurveTo(112, -108 + y, 62, -76 + y - (dor ? 16 : 0)); p.closePath(); }));
      C.restore(); E0.restore();
    }
    /* nariz e boca */
    ri(P2(p => { p.moveTo(4, 78); p.quadraticCurveTo(13, 86, 3, 93); }), 5, lin, .8);
    if (canta) { const b = P2(p => { p.moveTo(-36, 124); p.quadraticCurveTo(0, 134, 36, 124); p.quadraticCurveTo(30, 172, 0, 174); p.quadraticCurveTo(-30, 172, -36, 124); p.closePath(); }); C.save(); C.fillStyle = '#7c1c28'; C.fill(b); C.clip(b); C.fillStyle = '#f08080'; C.beginPath(); C.ellipse(0, 172, 24, 18, 0, 0, 7); C.fill(); C.fillStyle = '#fffaf4'; C.fillRect(-50, 112, 100, 23); C.restore(); ri(b, 5, lin); }
    else if (dor) { ri(P2(p => { p.moveTo(-28, 148); p.quadraticCurveTo(-10, 130, 4, 142); p.quadraticCurveTo(18, 150, 28, 138); }), 7, lin); }
    else { ri(P2(p => { p.moveTo(-36, 128); p.quadraticCurveTo(0, 156, 36, 128); }), 6.5, lin); ri(P2(p => { p.moveTo(-41, 122); p.lineTo(-32, 131); p.moveTo(41, 122); p.lineTo(32, 131); }), 4, lin, .7); ri(P2(p => { p.moveTo(-12, 160); p.quadraticCurveTo(0, 165, 12, 160); }), 5, s, .7); }
    /* marca da forma desperta nas bochechas e na testa */
    if (desp) { C.save(); C.shadowColor = c.luz; C.shadowBlur = 12 * P.k; for (const e of [-1, 1]) for (const [x, y, r] of [[150, 104, 8], [168, 84, 6], [132, 122, 6]]) { C.fillStyle = mescla(c.luz, '#ffffff', .4); C.beginPath(); C.ellipse(e * x, y, r, r * 1.3, 0, 0, 7); C.fill(); E0.fillStyle = '#aaa'; E0.beginPath(); E0.ellipse(e * x, y, r, r * 1.3, 0, 0, 7); E0.fill(); } C.restore(); }
    for (const g of [C0, G0, E0]) g.restore();
  }
}

/* ---------- sombreado ---------- */
const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute float mt;attribute vec3 tom;uniform float t,face,traco,passa,mexe;varying vec3 vW,vN,vQ,vT;varying vec2 vU;varying float vK,vY;
void main(){int k=int(mt+.5);vK=mt;vU=uv;vT=tom;if(k==1)vU.x+=face*.25;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
if(k==3){float a=tom.y;transformed+=vec3(sin(t*7.5+position.y*11.+tom.z*20.),.5*sin(t*12.+position.x*9.+tom.z*9.),cos(t*6.5+position.y*8.+tom.z*13.))*.055*a*a;}
if(k==9){float a=length(position.xy-vec2(0.,1.84));transformed.z+=(sin(t*3.1+position.x*4.+position.y*2.)*.022+sin(t*5.3+position.y*7.)*.008)*a*mexe;}
vQ=transformed;vY=position.y;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vN=normalize(mat3(modelMatrix)*objectNormal);
if(traco>0.){if(k==3||k==7||k==9){gl_Position=vec4(0.,0.,2.,0.);vW=w.xyz;return;}float d=length(cameraPosition-w.xyz);w.xyz+=vN*min(.013,.0011*d)*traco*(k==1?.8:1.)+normalize(w.xyz-cameraPosition)*.012;}
vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `
precision highp float;
uniform sampler2D cor,aux,det;uniform vec3 L,kc,cc,sc,rc,ar,aura,brilha,lzc,lzp,tinge,somb,tinta,gA,gB,gC;uniform vec2 tingeK;uniform float t,desp,fl,som,silh,dist,facho,el,lzi,gelo,queima,traco,lamina;
uniform float chaoY,vidro;varying vec3 vW,vN,vQ,vT;varying vec2 vU;varying float vK,vY;
void main(){if(vW.y<chaoY-.035)discard;int k=int(vK+.5);vec4 T=texture2D(cor,vU);if(T.a<.5)discard;
float fim=1.;if(som>0.){fim=texture2D(det,vQ.xy*.55+vQ.z*.3).r*.75+.25*texture2D(det,vQ.zy*1.7).a-som*1.25+.12;if(fim<0.)discard;}
if(traco>0.){vec3 x=tinta*(.6+.4*max(kc.r,kc.g));x=mix(x,brilha*.5,desp*.25);x=mix(x,vec3(1.),fl*.6);x*=1.-.9*silh;if(som>0.)x=mix(x,brilha,smoothstep(.14,0.,fim));gl_FragColor=vec4(x,1.);
#include <colorspace_fragment>
return;}
vec3 N=normalize(vN),V=normalize(cameraPosition-vW);bool verso=!gl_FrontFacing;if(verso)N=-N;vec4 A=texture2D(aux,vU);vec3 b=T.rgb,em=vec3(0.);float ao=vT.x,gl=A.b;
vec3 dx=dFdx(vW),dy=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);
if(k!=1&&k!=2&&k!=3&&k!=7){float q=ux.x*uy.y-ux.y*uy.x;vec3 Ta=(dx*uy.y-dy*ux.y)*sign(q),Bi=(dy*ux.x-dx*uy.x)*sign(q);float tl=inversesqrt(max(max(dot(Ta,Ta),dot(Bi,Bi)),1e-14));N=normalize(N+(Ta*(A.r*2.-1.004)-Bi*(A.g*2.-1.004))*tl*1.1);}
if(k==1){/* rosto: luz limpa, sem sombra dura do nariz */N=normalize(N*vec3(1.,.55,1.)+vec3(0.,.12,0.));}
if(k==4)N=normalize(N+vec3(0.,.18,0.));
float nl=dot(N,L),nv=max(0.,dot(N,V));float lz=smoothstep(-.40,.62,nl);lz=mix(lz,smoothstep(.30,.62,lz),.38);
if(k==1||k==8)lz=mix(.38,1.,lz);if(k==5){lz=max(lz,.40*smoothstep(-.1,.9,-nl));if(verso)b*=vec3(.50,.50,.58);}
/* nuvem de pincel: nada fica liso */float nu=texture2D(det,vQ.xy*.9+vQ.zz*.5).r;b*=.88+.24*nu;
/* cor da sombra puxa para o céu, nunca para o cinza */
vec3 x;{vec3 Kc=mix(kc,vec3(max(kc.r,max(kc.g,kc.b))),.35);float ceu=.5+.5*N.y;vec3 luz=Kc*lz*1.10+mix(sc,cc,ceu)*mix(.50,.30,lz)*mix(.5,1.,ao);vec3 tom=mix(somb*1.05,vec3(1.),smoothstep(0.,.85,lz*mix(.55,1.,ao)));luz*=mix(.70,1.,smoothstep(0.,1.1,vY));x=b*tom*luz;
if(k==1||k==8)x+=b*vec3(.40,.10,.05)*exp(-pow((lz-.62)*4.,2.))*.30;
/* metal: faixa de céu refletida, como pincelada, e brilho curto */
vec3 Hh=normalize(L+V);float nh=max(0.,dot(N,Hh));vec3 R=reflect(-V,N);float m=smoothstep(.02,.62,R.y+.22*sin(R.x*4.+R.z*3.));if(k==0||k==6)x*=mix(1.,mix(.74,1.34,m),gl);
float e=pow(nh,mix(9.,64.,gl));x+=(mix(b,vec3(1.),.55)*Kc)*e*gl*.75*ao;
/* clarão de golpe perto */vec3 d=lzp-vW;float q=dot(d,d);x+=b*lzc*lzi*max(0.,dot(N,normalize(d))*.7+.3)/(1.+q*.9);
/* contorno de luz */float fr=1.-nv,rim=fr*fr*fr;float at=smoothstep(-.1,.8,dot(N,normalize(vec3(.62,.35,-.70))));x+=rc*rim*at*.75*ao*(.30+b);x+=Kc*rim*smoothstep(.2,1.,nl)*.30*(b+.1);
em+=b*A.a*(1.25+.35*sin(t*2.1+vQ.y*5.))*(k==1?.75:1.)*(1.+.4*desp);
if(k==2){vec3 n=normalize(cross(dx,dy));if(dot(n,V)<0.)n=-n;n=normalize(mix(N,n,.8));float f=.5+.5*dot(n,normalize(vec3(-.35,.85,.4))),g=pow(max(0.,dot(n,Hh)),26.),c=1.-max(0.,dot(n,V));float veio=texture2D(det,vQ.xy*1.3+n.xy*.5).g;x=mix(gA,mix(gB,gC,smoothstep(.55,.95,f+.25*vT.y)),smoothstep(.15,.62,f+.20*vT.y))*(.62+.55*lz);x+=gC*(g*1.1+c*c*.45+veio*.16)+gB*(.22+.10*sin(t*2.3+vQ.y*4.))*(1.+desp*.6);em=vec3(0.);}
if(k==6){float bo=vT.y;em*=.55+.9*lamina;x+=brilha*lamina*(.25+.5*bo);x+=vec3(1.)*pow(nh,40.)*.8;float c=smoothstep(.10,0.,abs(fract(t*.16)*2.4-.4-vT.z));x+=mix(brilha,vec3(1.),.6)*c*.35;}
if(k==3){float q2=clamp(1.-vT.y+.24*sin(t*9.+vQ.y*9.+vT.z*31.),0.,1.);vec3 f=q2>.60?mix(vec3(1.,.50,.06),vec3(1.,.93,.55),(q2-.60)*2.5):mix(vec3(.72,.08,.01),vec3(1.,.50,.06),q2/.60);x=f*1.12;em=vec3(0.);if(vT.y>.30&&texture2D(det,vec2(vU.x*9.+vT.z,vQ.y*.9-t*.75)).r<(vT.y-.28)*.60)discard;}
if(k==7){float c=.55+.45*sin(t*3.+vQ.y*7.+vQ.x*3.);x=mix(brilha*.55,mix(brilha,vec3(1.),.65),smoothstep(.2,1.,fr*.7+.45*vT.y*c));em=vec3(0.);}
if(k==9){/* asa: a luz atravessa */float a=.5+.5*abs(nl);x=b*(mix(sc,cc,.65)*.50+kc*(.42+.50*a));x+=brilha*rim*.22+vec3(1.)*pow(max(0.,dot(N,Hh)),36.)*.30;em=b*A.a*(.55+.25*sin(t*2.3+vQ.y*4.-vQ.x*3.))*(1.+.7*desp);}
if(k==10){/* pérola: degradê, janela de luz e fundo claro */float f=.5+.5*N.y,c=pow(max(0.,dot(N,normalize(vec3(-.45,.72,.55)+V*.3))),40.);x=mix(gA,mix(gB,gC,smoothstep(.45,1.,f)),smoothstep(.05,.62,f))*(.80+.35*lz);x+=gC*smoothstep(.30,.0,f)*fr*.9+vec3(1.)*(smoothstep(.35,.6,c)*.9+pow(nh,60.)*.5)+brilha*(rim*.8+lamina*.35);em=vec3(0.);}
x+=em;
/* desperto: onda de luz que sobe pelo corpo */float on=smoothstep(.16,0.,abs(fract(t*.2)*4.-.4-vY));x+=brilha*desp*(rim*.55+on*.16*(.4+nu));
x+=facho*vec3(1.,.8,.46)*(b*(.3+.7*max(0.,N.y)));
if(queima>0.){vec4 q1=texture2D(det,vQ.xy*.42+vQ.z*.31),q2=texture2D(det,vQ.zy*.42+vQ.x*.27+.4);vec3 an=abs(N);float r=mix(q1.g,q2.g,step(an.z,an.x)),m2=smoothstep(.30,.48,mix(q1.r,q2.r,step(an.z,an.x))+.10*sin(t*1.7+vQ.y*2.)),p=.72+.28*sin(t*6.+vQ.y*7.+nu*9.);x=mix(x,x*vec3(.30,.20,.17),m2*queima*.82);float f=smoothstep(.25,.85,r)*m2;x+=queima*(mix(vec3(1.,.12,.01),vec3(1.,.72,.20),smoothstep(.45,1.,f*p))*f*p*2.1+vec3(1.,.30,.04)*m2*.13*p+vec3(1.,.35,.06)*rim*.8);}
x=mix(x,dot(x,vec3(.3,.59,.11))*tinge*1.6+tinge*.05,tingeK.x);x+=tinge*tingeK.y*(rim*1.4+.25*smoothstep(.45,.75,texture2D(det,vQ.xy*.8-vec2(0.,t*.8)).r));
if(gelo>0.){vec3 fc=normalize(floor(N*2.6+.5)+.001);float gz=dot(fc,L)*.5+.5,tr=smoothstep(.45,.9,texture2D(det,vQ.xy*.55+vQ.z*.4).g),ge=pow(max(0.,dot(fc,Hh)),18.);vec3 z=mix(vec3(.05,.22,.50),vec3(.62,.88,1.),gz*gz);x=mix(x*vec3(.55,.80,1.10),z,(.38+.24*N.y)*gelo);x+=gelo*(vec3(.8,.95,1.)*(tr*.55+ge*.9+rim*.9)+vec3(.85,.95,1.)*smoothstep(.55,.95,N.y)*.45);}
}
x=mix(x,ar*(.35+.65*dot(b,vec3(.3,.59,.11))),dist*.12);
x=mix(x,1.-exp(-x*1.45),smoothstep(.72,1.25,max(x.r,max(x.g,x.b)))*.8);
x=mix(x,vec3(1.),fl*.75);x+=aura*.45*fl;if(som>0.)x=mix(x*.8,mix(brilha*1.5,vec3(1.),smoothstep(.05,0.,fim)),smoothstep(.14,0.,fim));
x*=1.-.96*silh;gl_FragColor=vec4(x,k==9?mix(vidro,1.,max(A.b,silh)):1.);
#include <colorspace_fragment>
}`;
/* sombra deitada no chão, para os cenários sem sombra de verdade */
const VERTS = `
#include <common>
#include <skinning_pars_vertex>
uniform vec3 L;uniform float chaoY;varying float vH;
void main(){
#include <skinbase_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);float h=max(0.,w.y-chaoY);vH=h;w.xz-=L.xz/L.y*h*.85;w.y=chaoY;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAGS = `uniform vec3 breu;uniform float op,som;varying float vH;void main(){gl_FragColor=vec4(breu,op*(1.-som)*mix(.62,.40,clamp(vH*.4,0.,1.)));
#include <colorspace_fragment>
}`;
const uv = v => ({ value: v }), cor = h => new THREE.Color(h);
/* folhas prontas, uma por elemento e forma; várias feras iguais dividem a mesma */
const FOLHAS = new Map();
export function folha(el, desp, tam) { const ch = el + (desp ? '+' : ''); let f = FOLHAS.get(ch); if (!f) FOLHAS.set(ch, f = pinta(el, desp, tam)); return f; }
const cores = (el, desp) => { const c = { ...CORES[el], ...(desp ? DESP[el] : {}) }; return { brilha: cor(c.luz), somb: cor(c.sombra), tinta: cor(c.traco), gA: cor(c.gema[0]), gB: cor(c.gema[1]), gC: cor(c.gema[2]) }; };
export function materiais(el, desp, luz, aura, tam) {
  const f = folha(el, desp, tam), q = cores(el, desp), un = { cor: uv(f.cor), aux: uv(f.aux), det: uv(texturas().det), t: uv(Math.random() * 9), L: uv(new THREE.Vector3(-.42, .76, .50).normalize()), aura: uv(cor(aura)), el: uv(NUM_EL[el] ?? 2), desp: uv(desp ? .8 : 0), fl: uv(0), som: uv(0), silh: uv(0), dist: uv(0), facho: uv(0), lzc: uv(new THREE.Color()), lzp: uv(new THREE.Vector3()), lzi: uv(0), gelo: uv(0), queima: uv(0), tinge: uv(cor('#000')), tingeK: uv(new THREE.Vector2()), op: uv(1), chaoY: uv(.03), face: uv(0), mexe: uv(1), lamina: uv(0), vidro: uv(el === 'agua' || el === 'escuridao' ? .80 : 1) };
  for (const n in q) un[n] = uv(q[n]); Object.assign(un, luz);
  const m = new THREE.ShaderMaterial({ uniforms: { ...un, traco: uv(0) }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true });
  const c = new THREE.ShaderMaterial({ uniforms: { ...un, traco: uv(1) }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, transparent: true });
  const s = new THREE.ShaderMaterial({ uniforms: un, vertexShader: VERTS, fragmentShader: FRAGS, transparent: true, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  return { un, m, c, s };
}
export function trocaDesperto(el, un, tam, desp = true) { const f = folha(el, desp, tam), q = cores(el, desp); un.cor.value = f.cor; un.aux.value = f.aux; for (const n in q) un[n].value = q[n]; }
