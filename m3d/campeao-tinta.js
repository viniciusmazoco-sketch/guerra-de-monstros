/* Farol das Feras: pintura do campeão. Cada elemento ganha uma folha pintada por código, no jeito da ilustração
   (arte-referencia/familia-campeao.jpg): base com sombra e luz, contorno escuro, friso, volutas, rachaduras, gelo, brilho nas quinas gastas.
   Duas imagens por folha: cor; e relevo (rg), brilho de metal (b) e luz própria (a). */
import * as THREE from 'three';
import { CEL } from './campeao-malha.js';
import { texturas, NUM_EL } from './dragao-tinta.js';
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, { sin, cos, PI, max, min, abs } = Math;

/* ---------- cores tiradas da arte: [sombra, meio, luz] ---------- */
const CORES = {
  agua: { pele: ['#7f9ccc', '#b6cfec', '#e4f1fd'], pelo: ['#6f88bc', '#c3d4ee', '#ffffff'], ponta: '#dfeaff', chapa: ['#3f5c95', '#86a5d6', '#dcebff'], friso: ['#5a7ab4', '#b4cdf0', '#ffffff'], pano: ['#1d3a7a', '#3f6cb8', '#8ab4e8'], malha: ['#131f48', '#26376c', '#4a62a4'], couro: ['#161f42', '#2c3b6c', '#5468a4'], gema: ['#1468c0', '#3cc4f6', '#e4fdff'], fio: ['#4f86d8', '#8fc6f6', '#f2fdff'], olho: ['#0c4aa8', '#38b8ff', '#d8fbff'], traco: '#17244e', luz: '#58d2ff', sombra: '#8896d8', sobr: '#6c86ba' },
  vento: { pele: ['#c98a62', '#f0c69c', '#fff0d6'], pelo: ['#6b9a52', '#c9d68c', '#fdf8cf'], ponta: '#8fc070', chapa: ['#1d5436', '#3f8f54', '#a4da8c'], friso: ['#6a5626', '#b89f58', '#f4e6a8'], pano: ['#1b4a2c', '#3a8046', '#86c06e'], malha: ['#123524', '#1f5238', '#3f7e54'], couro: ['#3a2212', '#70482a', '#b48456'], gema: ['#0c8a48', '#3ee07e', '#e6ffe8'], fio: ['#1f9a50', '#56da80', '#eafff0'], olho: ['#0a6a3c', '#2ecc78', '#c8ffd8'], traco: '#152e1e', luz: '#8cff9c', sombra: '#8fb0a8', sobr: '#5f8a48' },
  fogo: { pele: ['#a05c40', '#dca078', '#ffd8ac'], pelo: ['#2c1a1c', '#5c2c22', '#b0563a'], ponta: '#ff9a20', chapa: ['#17121a', '#423a42', '#92848a'], friso: ['#2c2428', '#6c5e62', '#c4b4ac'], pano: ['#4c100a', '#a8301a', '#e87038'], malha: ['#24100f', '#48201c', '#7c3c2c'], couro: ['#241210', '#54281c', '#94543a'], gema: ['#e04400', '#ff9a24', '#fff4b4'], fio: ['#5a1a10', '#b84414', '#ffc24a'], olho: ['#b03400', '#ff9c10', '#ffeb90'], traco: '#1c0c10', luz: '#ff7a18', sombra: '#a08098', sobr: '#2e1a1a' },
  luz: { pele: ['#cf9470', '#f4d0ae', '#fff4e0'], pelo: ['#c49e5c', '#f4e4b4', '#fffdf0'], ponta: '#fff4cc', chapa: ['#9c90a0', '#ece6e4', '#ffffff'], friso: ['#8a5616', '#dba63a', '#ffefa6'], pano: ['#a89a98', '#eee6da', '#ffffff'], malha: ['#2c2424', '#54484a', '#8c7c78'], couro: ['#40281a', '#74502e', '#bc9058'], gema: ['#e08c10', '#ffd454', '#fffbe0'], fio: ['#dc9a2c', '#ffdc7c', '#fffdf0'], olho: ['#a86800', '#ffc024', '#fff4b4'], traco: '#4c3420', luz: '#ffdf70', sombra: '#b8a4c0', sobr: '#c8a868' },
  escuridao: { pele: ['#6c5a94', '#b09ccc', '#e8dcf8'], pelo: ['#5c4888', '#b8a6dc', '#f8f0ff'], ponta: '#e4d4ff', chapa: ['#1a1030', '#46306e', '#9c7cd0'], friso: ['#54447c', '#a890d4', '#f0e4ff'], pano: ['#220c44', '#5a2690', '#a464d8'], malha: ['#120a22', '#281a42', '#4e3a74'], couro: ['#160c26', '#38244e', '#6c5088'], gema: ['#8010b4', '#e850f0', '#ffe8ff'], fio: ['#40188c', '#8c48e0', '#f4dcff'], olho: ['#7a0c8c', '#f04ce0', '#ffdcff'], traco: '#170b28', luz: '#e060ff', sombra: '#9a84c8', sobr: '#6e5a9c' }
};
const DESP = { agua: { friso: ['#3aa0dc', '#c4f0ff', '#ffffff'] }, vento: { friso: ['#a07c14', '#f0ce54', '#fffbc8'], chapa: ['#0f5a48', '#2fa86c', '#b8f8a4'] }, fogo: { friso: ['#8a3408', '#f09428', '#ffee9c'], pelo: ['#5c1408', '#e0480c', '#ffc038'], ponta: '#ffe060' }, luz: { friso: ['#a8660c', '#ffc838', '#fffccc'], pano: ['#c49a58', '#fff4d8', '#ffffff'] }, escuridao: { friso: ['#8a38b0', '#ec9cff', '#ffffff'], chapa: ['#0e0620', '#34205c', '#9468e0'], pelo: ['#8450c0', '#e0ccff', '#ffffff'] } };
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
function motivo(P, x, y, r, el, lado = 1) { /* desenho da família do elemento em cima da chapa */
  if (el === 'vento') { const p = P.voluta(x, y, r, lado, lado > 0 ? 2.4 : .7); P.C.save(); P.C.shadowColor = P.c.luz; P.C.shadowBlur = 8 * P.k; P.traco(p, r * .20, P.c.chapa[2]); P.C.restore(); P.traco(p, r * .08, '#f0ffd8', .9); P.altura(p, r * .2, .66); P.E.globalAlpha = .22; P.E.strokeStyle = '#fff'; P.E.lineWidth = r * .12; P.E.stroke(p); P.E.globalAlpha = 1; }
  else if (el === 'luz') P.sol(x, y, r, 8, .5); else if (el === 'escuridao') P.lua(x, y, r * .8); else if (el === 'fogo') P.rachas(2, 7);
}
function chapa(P, el, { l = 13, lados = 'cbed', metal = .85, sujo = 12 } = {}) { P.base(P.c.chapa, metal); P.escurece(34, .45); if (el === 'fogo') { P.rachas(2 + P.w * P.h / 42000 | 0, 6.5); } if (el === 'agua') P.geada(P.h * .45); P.gasto(sujo); if (l) P.friso(P.cantos(l, undefined, lados), l); }
const caminho = f => { const p = new Path2D(); f(p); return p; };

export function pinta(el, desp, tam = 2048) {
  const c = { ...CORES[el], ...(desp ? DESP[el] : {}) }, P = new Pincel(tam, el, c), clara = el === 'agua' || el === 'luz';
  /* fundo neutro, para o serrilhado das bordas não puxar preto */
  P.C.fillStyle = c.chapa[1]; P.C.fillRect(0, 0, tam, tam);
  rosto(P, el, desp);
  P.em('peito', (P, w, h) => { chapa(P, el, { l: 0, sujo: 20 });
    /* músculo e quilha pintados */ const C = P.C; for (const s of [-1, 1]) { const g = C.createRadialGradient(w / 2 + s * w * .17, h * .34, 4, w / 2 + s * w * .17, h * .38, w * .20); g.addColorStop(0, c.chapa[2] + 'd0'); g.addColorStop(.6, c.chapa[1] + '60'); g.addColorStop(1, c.chapa[0] + '00'); C.fillStyle = g; C.fillRect(0, 0, w, h); }
    if (el === 'fogo') { P.rachas(5, 8); P.aceso(caminho(p => { p.moveTo(w * .5, h * .56); p.lineTo(w * .40, h * .30); p.moveTo(w * .5, h * .56); p.lineTo(w * .60, h * .30); p.moveTo(w * .5, h * .56); p.lineTo(w * .5, h * .92); }), 9); }
    P.sulco(caminho(p => { p.moveTo(w * .5, h * .02); p.lineTo(w * .5, h); }), 4); P.sulco(caminho(p => { p.moveTo(w * .06, h * .60); p.quadraticCurveTo(w * .30, h * .82, w * .5, h * .70); p.quadraticCurveTo(w * .70, h * .82, w * .94, h * .60); }), 6);
    if (el === 'vento') { for (const s of [-1, 1]) motivo(P, w / 2 + s * w * .17, h * .40, 58, el, s); P.friso(caminho(p => { p.moveTo(w * .28, 0); p.lineTo(w * .5, h * .60); p.lineTo(w * .72, 0); }), 15); }
    if (el === 'luz') { P.sol(w / 2, h * .46, 118, 10); for (const s of [-1, 1]) P.friso(caminho(p => { p.moveTo(w / 2 + s * w * .20, 0); p.quadraticCurveTo(w / 2 + s * w * .16, h * .3, w / 2 + s * w * .36, h * .56); }), 8); }
    if (el === 'escuridao') { for (const s of [-1, 1]) P.friso(caminho(p => { p.moveTo(w / 2 + s * w * .06, h * .1); p.quadraticCurveTo(w / 2 + s * w * .34, h * .2, w / 2 + s * w * .30, h * .56); }), 9); }
    if (el === 'agua') for (const s of [-1, 1]) P.sulco(caminho(p => { p.moveTo(w / 2 + s * w * .06, h * .22); p.lineTo(w / 2 + s * w * .26, h * .06); p.moveTo(w / 2 + s * w * .10, h * .50); p.lineTo(w / 2 + s * w * .38, h * .36); }), 5);
    P.brilho(w * .30, h * .16, 1.9, 60, 13); P.brilho(w * .64, h * .16, 1.4, 44, 9, .6); P.friso(P.cantos(15), 15); });
  P.em('costas', (P, w, h) => { chapa(P, el, { l: 14 }); P.sulco(caminho(p => { p.moveTo(w / 2, 0); p.lineTo(w / 2, h); p.moveTo(w * .06, h * .3); p.quadraticCurveTo(w * .5, h * .52, w * .94, h * .3); p.moveTo(w * .06, h * .62); p.quadraticCurveTo(w * .5, h * .84, w * .94, h * .62); }), 5); motivo(P, w / 2, h * .28, 52, el); });
  P.em('corpo', (P, w, h) => { const tun = el === 'vento' || el === 'luz', b = tun ? (el === 'luz' ? c.pano : c.pano) : c.malha; P.base(b, tun ? .15 : .2, 1.5); const C = P.C;
    for (let i = -7; i < 8; i++) { const x = w / 2 + i * w * .055; P.traco(caminho(p => { p.moveTo(x, 0); p.quadraticCurveTo(x - i * 3, h * .55, x + i * 5, h); }), 3, b[0], .55); }
    if (tun) { P.friso(caminho(p => { p.moveTo(w * .40, h * .3); p.lineTo(w * .42, h); p.moveTo(w * .60, h * .3); p.lineTo(w * .58, h); }), 7); P.sulco(caminho(p => { p.moveTo(w * .5, h * .3); p.lineTo(w * .5, h); })); if (el === 'vento') for (const s of [-1, 1]) P.traco(caminho(p => { p.moveTo(w / 2, h * .70); p.quadraticCurveTo(w / 2 + s * 40, h * .58, w / 2 + s * 34, h * .45); }), 8, c.chapa[2], .8); }
    else if (el === 'fogo') P.rachas(16, 6); else P.neve(el === 'agua' ? 130 : 60);
    for (let i = 0; i < 8; i++) P.traco(caminho(p => { const y = h * (.35 + i * .07); p.moveTo(0, y); p.quadraticCurveTo(w / 2, y + 26, w, y); }), 5, b[0], .30); C.fillStyle = P.grad([c.traco, c.traco + '00'], 0, 0, 0, h * .2); C.fillRect(0, 0, w, h * .2); });
  P.em('ombro', (P, w, h) => { chapa(P, el, { l: 0, sujo: 18 }); P.sulco(caminho(p => { p.moveTo(0, h * .20); p.lineTo(w, h * .20); p.moveTo(0, h * .72); p.quadraticCurveTo(w / 2, h * .82, w, h * .72); }), 6); if (el === 'fogo') P.rachas(4, 9); if (el === 'agua') { for (let i = 0; i < 6; i++) { const x = w * (.1 + i * .16); P.sulco(caminho(p => { p.moveTo(x, h * .7); p.lineTo(x + P.r(-20, 20), h * .24); }), 3); } } motivo(P, w * .5, h * .47, el === 'luz' ? 82 : 66, el); if (el === 'vento') { motivo(P, w * .22, h * .50, 34, el, -1); motivo(P, w * .79, h * .50, 34, el); } P.brilho(w * .24, h * .30, .2, 90, 14); P.friso(P.cantos(18), 18); });
  P.em('lame', (P, w, h) => { chapa(P, el, { l: 11, lados: 'cbed' }); P.brilho(w * .2, h * .32, .05, w * .4, 9, .7); });
  P.em('faixa', (P, w, h) => { chapa(P, el, { l: 14 }); });
  P.em('braco', (P, w, h) => { const b = el === 'vento' ? c.pano : c.malha; P.base(b, .15, .2, 1.2); for (let i = 0; i < 13; i++) { const y = h * (i + .3) / 13, d = P.r(-14, 14); P.traco(caminho(p => { p.moveTo(0, y); p.quadraticCurveTo(w * .5, y + 18 + d, w, y); }), P.r(5, 10), b[0], .55); P.traco(caminho(p => { p.moveTo(0, y - 9); p.quadraticCurveTo(w * .5, y + 9 + d, w, y - 9); }), P.r(3, 6), b[2], .40); P.altura(caminho(p => { p.moveTo(0, y); p.quadraticCurveTo(w * .5, y + 18 + d, w, y); }), 8, .36); } if (el === 'fogo') P.rachas(11, 6.5); if (el === 'agua') P.neve(70); if (el === 'luz' || el === 'escuridao') { const C = P.C; C.globalAlpha = .35; C.strokeStyle = b[2]; C.lineWidth = 1.6; for (let y = 0; y < h; y += 9) for (let x = (y / 9 % 2) * 5; x < w; x += 10) { C.beginPath(); C.arc(x, y, 4, .3, 2.8); C.stroke(); } C.globalAlpha = 1; } });
  P.em('avam', (P, w, h) => { chapa(P, el, { l: 0, sujo: 18 }); for (const x of [0, w]) { /* o lado de fora fica na emenda: os dois meios se completam */ if (el === 'vento') motivo(P, x, h * .42, 54, el, x ? -1 : 1); else if (el === 'luz') { P.C.fillStyle = c.friso[1]; const p = P.estrela(x, h * .42, 74); P.traco(p, 9, c.traco); P.C.fill(p); P.altura(p, 1, .74, 1); } else if (el === 'escuridao') P.lua(x, h * .42, 40); else P.sulco(caminho(p => { p.moveTo(x, h * .1); p.lineTo(x, h * .9); }), 5); } P.sulco(caminho(p => { p.moveTo(w * .5, 0); p.lineTo(w * .5, h); p.moveTo(0, h * .74); p.quadraticCurveTo(w * .25, h * .66, w * .5, h * .74); p.quadraticCurveTo(w * .75, h * .66, w, h * .74); }), 5); if (el === 'fogo') P.rachas(4, 8); P.brilho(w * .2, h * .2, 1.5, h * .4, 12); P.brilho(w * .8, h * .2, 1.5, h * .4, 10, .6); P.friso(P.cantos(16, 13, 'cb'), 16); });
  P.em('luva', (P, w, h) => { const b = el === 'luz' ? c.chapa : el === 'agua' || el === 'escuridao' ? c.couro : c.couro; P.base(b, el === 'luz' ? .7 : .15, .4); P.sulco(caminho(p => { for (let i = 1; i < 6; i++) { p.moveTo(0, h * i / 6); p.lineTo(w, h * i / 6 + 6); } }), 3); });
  P.em('perna', (P, w, h) => { const b = el === 'luz' ? c.malha : c.malha; P.base(b, .12, 1.5); for (let i = 0; i < 12; i++) { const x = P.r(0, w), y = P.r(0, h * .5), t = P.r(60, 150); P.traco(caminho(p => { p.moveTo(x, y); p.quadraticCurveTo(x + P.r(-26, 26), y + t * .5, x + P.r(-20, 20), y + t); }), P.r(6, 14), i % 2 ? b[0] : b[2], .42); } if (el === 'fogo') P.rachas(7, 6); if (el === 'agua') { P.neve(90); } });
  P.em('greva', (P, w, h) => { chapa(P, el, { l: 0, sujo: 26 }); P.traco(caminho(p => { p.moveTo(w * .5, 0); p.lineTo(w * .5, h); }), 16, c.chapa[2], .6); P.sulco(caminho(p => { for (const s of [-1, 1]) { p.moveTo(w * .5, h * .16); p.quadraticCurveTo(w * (.5 + s * .10), h * .42, w * (.5 + s * .22), h * .52); p.moveTo(w * .5, h * .56); p.quadraticCurveTo(w * (.5 + s * .10), h * .74, w * (.5 + s * .24), h * .80); } p.moveTo(w * .02, 0); p.lineTo(w * .02, h); }), 5); if (el === 'vento' || el === 'luz' || el === 'escuridao') for (const s of [-1, 1]) P.friso(caminho(p => { p.moveTo(w * (.5 + s * .02), h * .10); p.quadraticCurveTo(w * (.5 + s * .12), h * .24, w * (.5 + s * .05), h * .46); }), 7); if (el === 'fogo') P.rachas(5, 9); if (el === 'agua') P.geada(h * .3); P.brilho(w * .40, h * .16, 1.6, h * .5, 14); P.friso(P.cantos(15, 12, 'cb'), 15); });
  P.em('bota', (P, w, h) => { chapa(P, el, { l: 0 }); for (const y of [.26, .40, .54, .68]) { P.sulco(caminho(p => { p.moveTo(0, h * y); p.quadraticCurveTo(w * .25, h * (y + .07), w * .5, h * y); p.lineTo(w, h * y); }), 6); P.traco(caminho(p => { p.moveTo(0, h * y + 9); p.quadraticCurveTo(w * .25, h * (y + .07) + 9, w * .5, h * y + 9); }), 5, c.chapa[2], .7); } });
  P.em('ponta', (P, w, h) => { const o = el === 'vento'; P.base(o ? c.friso : c.chapa, .9); if (el === 'agua') P.geada(0); P.traco(caminho(p => { p.moveTo(w / 2, 0); p.lineTo(w / 2, h); }), 14, o ? c.friso[2] : c.chapa[2], .8); P.gasto(12); P.friso(P.cantos(16, 13, 'c'), 16); });
  P.em('joelho', (P, w, h) => { P.base(clara ? c.chapa : el === 'vento' ? c.chapa : c.chapa, .95); const C = P.C; for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + PI / 6, b = a + PI / 3; const p = caminho(p => { p.moveTo(w / 2, h / 2); p.lineTo(w / 2 + cos(a) * w, h / 2 - sin(a) * w); p.lineTo(w / 2 + cos(b) * w, h / 2 - sin(b) * w); p.closePath(); }); C.globalAlpha = .55; C.fillStyle = [c.chapa[1], c.chapa[2], c.chapa[2], c.chapa[0], c.chapa[0], c.chapa[1]][i]; C.fill(p); C.globalAlpha = 1; P.traco(p, 3, c.chapa[2], .8); } if (el === 'fogo') P.rachas(2, 7); P.gasto(10); });
  for (const n of ['fivela', 'guarda']) P.em(n, (P, w, h) => { const b = el === 'fogo' && n === 'guarda' ? ['#3a1810', '#8a4224', '#f0a050'] : c.friso; P.base(b, 1, .8); P.escurece(20, .4); for (let i = 0; i < 4; i++) { const a = i * PI / 2; P.traco(caminho(p => { p.moveTo(w / 2, h / 2); p.lineTo(w / 2 + cos(a) * w * .5, h / 2 + sin(a) * h * .5); }), 5, b[2], .8); } P.altura(caminho(p => { p.moveTo(w / 2, h * .04); p.lineTo(w * .96, h / 2); p.lineTo(w / 2, h * .96); p.lineTo(w * .04, h / 2); p.closePath(); }), 12, .8); if (el === 'agua') P.neve(30); });
  P.em('cinto', (P, w, h) => { const couro = el === 'vento'; P.base(couro ? c.couro : c.chapa, couro ? .25 : .85, 0); if (el === 'fogo') P.rachas(5, 6); for (let i = 0; i < 9; i++) { const x = w * (i + .5) / 9; if (abs(i - 4) < 1) continue; const p = new Path2D(); p.arc(x, h / 2, 13, 0, 7); P.C.fillStyle = c.friso[1]; P.traco(p, 7, c.traco); P.C.fill(p); P.altura(p, 1, .85, 1); P.C.fillStyle = c.friso[2]; P.C.beginPath(); P.C.arc(x - 4, h / 2 - 4, 4, 0, 7); P.C.fill(); } P.friso(P.cantos(couro ? 9 : 12, 11, 'cb'), couro ? 9 : 12, couro ? c.couro : c.friso); });
  P.em('lamina', (P, w, h) => { const C = P.C, [s, m, l] = c.fio; const g = C.createLinearGradient(0, 0, 0, h); for (const [k, q] of [[0, l], [.13, l], [.17, m], [.20, s], [.48, m], [.5, l], [.52, m], [.80, s], [.83, m], [.87, l], [1, l]]) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h); const e = P.E.createLinearGradient(0, 0, 0, h); for (const [k, q] of [[0, '#999'], [.14, '#777'], [.2, '#222'], [.5, '#444'], [.8, '#222'], [.86, '#777'], [1, '#999']]) e.addColorStop(k, q); P.E.fillStyle = e; P.E.fillRect(0, 0, w, h); P.G.fillStyle = '#ddd'; P.G.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = P.r(0, w), y = h * P.r(.22, .78), t = P.r(40, 150); P.traco(caminho(p => { p.moveTo(x, y); p.quadraticCurveTo(x + t * .5, y + P.r(-12, 12), x + t, y + P.r(-7, 7)); }), P.r(2, 9), P.r() < .5 ? l : s, P.r(.15, .5)); }
    if (el === 'fogo') { P.rachas(9, 6); P.aceso(caminho(p => { p.moveTo(0, h * .5); for (let i = 1; i <= 16; i++) p.lineTo(w * i / 16, h * (.5 + (i % 2 ? .12 : -.12) * P.r(.4, 1))); }), 8); } else if (el === 'agua') { P.aceso(caminho(p => { for (let i = 0; i < 6; i++) { const x = w * (.06 + i * .09); p.moveTo(x, h * .5); p.lineTo(x + 28, h * .34); p.lineTo(x + 56, h * .5); p.lineTo(x + 84, h * .62); } }), 5, .7); P.neve(50); } else if (el === 'vento') P.aceso(caminho(p => { for (let i = 0; i < 5; i++) { const x = w * (.05 + i * .17); p.moveTo(x, h * .58); p.bezierCurveTo(x + 50, h * .1, x + 90, h * .95, x + 150, h * .42); } }), 6, .6); else if (el === 'luz') P.aceso(caminho(p => { p.moveTo(w * .02, h * .5); p.lineTo(w * .86, h * .5); }), 7, .8); else { P.aceso(caminho(p => { for (let i = 0; i < 7; i++) { const x = w * (.08 + i * .11); p.moveTo(x + 22, h * .34); p.quadraticCurveTo(x - 14, h * .5, x + 22, h * .66); } }), 6, .8); }
    P.sulco(caminho(p => { p.moveTo(0, h * .185); p.lineTo(w * .9, h * .185); p.moveTo(0, h * .815); p.lineTo(w * .9, h * .815); }), 3); for (let i = 0; i < 16; i++) { const x = P.r(.1, 1) * w, y = P.r() < .5 ? P.r(0, .12) * h : P.r(.88, 1) * h; P.traco(caminho(p => { p.moveTo(x, y); p.lineTo(x + P.r(-14, 14), y + P.r(-6, 6)); }), 2.4, m, .8); } });
  P.em('tasset', (P, w, h) => { chapa(P, el, { l: 0, sujo: 16 }); motivo(P, w * .5, h * .42, 46, el, -1); P.sulco(caminho(p => { p.moveTo(0, h * .30); p.quadraticCurveTo(w / 2, h * .42, w, h * .30); if (el !== 'vento' && el !== 'luz') { p.moveTo(0, h * .58); p.quadraticCurveTo(w / 2, h * .72, w, h * .58); } }), 5); P.brilho(w * .25, h * .1, 1.5, h * .5, 12); P.friso(P.cantos(15), 15); });
  P.em('tabardo', (P, w, h) => pano(P, w, h, el, c, 0)); P.em('capa', (P, w, h) => pano(P, w, h, el, c, 1));
  P.em('cabelo', (P, w, h) => mechas(P, w, h, el, c, desp)); P.em('cabelo2', (P, w, h) => mechas(P, w, h, el, c, desp));
  P.em('orelha', (P, w, h) => { const [s, m, l] = c.pele; P.C.fillStyle = m; P.C.fillRect(0, 0, w, h); P.C.fillStyle = P.grad([mescla(m, s, .75), mescla(m, s, .35), m]); P.C.fillRect(0, 0, w, h); const g = P.C.createRadialGradient(w * .5, h * .3, 5, w * .5, h * .35, w * .42); g.addColorStop(0, el === 'agua' || el === 'escuridao' ? s : '#b85a48'); g.addColorStop(1, m + '00'); P.C.globalAlpha = .8; P.C.fillStyle = g; P.C.fillRect(0, 0, w, h); P.C.globalAlpha = 1; P.traco(caminho(p => { p.moveTo(w * .18, 0); p.quadraticCurveTo(w * .24, h * .6, w * .5, h * .95); }), 9, l, .8); P.traco(caminho(p => { p.moveTo(w * .36, h * .05); p.quadraticCurveTo(w * .40, h * .4, w * .52, h * .62); }), 7, s, .8); });
  P.em('cabo', (P, w, h) => { P.base(c.couro, .1, .2); for (let i = 0; i < 8; i++) P.sulco(caminho(p => { p.moveTo(0, h * i / 7); p.lineTo(w, h * i / 7 - 14); }), 6); });
  P.em('pano', (P, w, h) => { P.base(c.pano, .06, .1, 1.6); for (let i = 0; i < 7; i++) { const y = h * i / 6; P.traco(caminho(p => { p.moveTo(0, y); p.bezierCurveTo(w * .3, y + 22, w * .6, y - 22, w, y); }), P.r(5, 11), i % 2 ? c.pano[0] : c.pano[2], .6); } });
  P.em('liso', (P, w, h) => { P.base(c.chapa, .8); P.gasto(4); });
  P.em('gema', (P, w, h) => { P.C.fillStyle = P.grad([c.gema[0], c.gema[1], c.gema[2]]); P.C.fillRect(0, 0, w, h); P.E.fillStyle = '#555'; P.E.fillRect(0, 0, w, h); });
  P.em('chifre', (P, w, h) => { const b = { vento: ['#4a2e18', '#a8803e', '#fff0b4'], luz: c.friso, fogo: ['#1c0e10', '#5a2c1c', '#ff9830'], agua: c.friso, escuridao: ['#140a26', '#46306c', '#e8d0ff'] }[el]; P.C.fillStyle = P.grad([b[0], b[1], b[2]]); P.C.fillRect(0, 0, w, h); P.G.fillStyle = '#aaa'; P.G.fillRect(0, 0, w, h); for (let i = 0; i < 11; i++) { const y = h * (i / 11) ** .9; P.traco(caminho(p => { p.moveTo(0, y); p.quadraticCurveTo(w / 2, y + 12, w, y); }), 6, b[0], .55 * (1 - i / 12)); P.traco(caminho(p => { p.moveTo(0, y + 7); p.quadraticCurveTo(w / 2, y + 19, w, y + 7); }), 3, b[2], .4); } if (el === 'fogo') { P.E.fillStyle = '#fff'; const g = P.E.createLinearGradient(0, h * .6, 0, h); g.addColorStop(0, '#000'); g.addColorStop(1, '#888'); P.E.fillStyle = g; P.E.fillRect(0, h * .6, w, h * .4); } });
  return P.fecha();
}

/* pano: dobras, barra e desgaste. O furo e o rasgado saem do canal alfa */
function pano(P, w, h, el, c, capa) {
  const [s, m, l] = c.pano, C = P.C; P.base(c.pano, .06, 1.55, 1.2);
  const n = capa ? 15 : 6; for (let i = 0; i <= n; i++) { const x = w * i / n + P.r(-8, 8), a = P.r(.5, 1); P.traco(caminho(p => { p.moveTo(w * .5 + (x - w * .5) * .82, 0); p.quadraticCurveTo(x + P.r(-14, 14), h * .5, x, h); }), P.r(12, 26) * (capa ? 1 : .8), i % 2 ? s : l, (i % 2 ? .55 : .30) * a); P.altura(caminho(p => { p.moveTo(w * .5 + (x - w * .5) * .82, 0); p.lineTo(x, h); }), 16, i % 2 ? .40 : .58); }
  if (el === 'agua') P.geada(h * .42); if (el === 'escuridao') P.neve(40);
  C.fillStyle = P.grad([c.traco + 'cc', c.traco + '00'], 0, 0, 0, h * .16); C.fillRect(0, 0, w, h * .16);
  const rasga = el === 'agua' || el === 'fogo' || el === 'escuridao';
  if (rasga) { const p = new Path2D(), y0 = h * (capa ? .70 : .74); let x = 0; p.moveTo(-5, h + 5); p.lineTo(-5, y0 + h * .2); const N = capa ? 17 : 6; for (let i = 0; i <= N; i++) { const k = i / N, fora = capa ? abs(k * 2 - 1) : 0; const fundo = i % 2 ? P.r(.72, 1.02) : P.r(-.05, .42); x = w * k; p.lineTo(x, y0 + (h - y0) * (fundo * (.75 + .25 * fora) + .10 * fora)); if (i < N && i % 2) { p.lineTo(x + w / N * .32, y0 + (h - y0) * P.r(.45, .62)); } } p.lineTo(w + 5, h + 5); p.closePath();
    if (el === 'fogo') { P.aceso(p, 12, 1); for (let i = 0; i < (capa ? 12 : 4); i++) { const q = new Path2D(), x = P.r(.06, .94) * w, y = P.r(.35, .72) * h, r = P.r(6, 17); q.ellipse(x, y, r * .7, r, .3, 0, 7); P.aceso(q, 6); C.fillStyle = '#000'; C.globalCompositeOperation = 'destination-out'; C.fill(q); C.globalCompositeOperation = 'source-over'; } } else { P.traco(p, 13, el === 'agua' ? '#eaf6ff' : c.friso[1], .85); P.traco(p, 5, l, .9); }
    C.fillStyle = '#000'; C.globalCompositeOperation = 'destination-out'; C.fill(p); C.globalCompositeOperation = 'source-over'; if (capa) for (const e of ['e', 'd']) P.friso(P.cantos(9, 8, e), 9, el === 'fogo' ? c.pano : c.friso); }
  else { if (!capa) { /* ponta em bico */ const p = caminho(p => { p.moveTo(12, -20); p.lineTo(12, h * .76); p.lineTo(w / 2, h - 12); p.lineTo(w - 12, h * .76); p.lineTo(w - 12, -20); }); P.friso(p, 14); const f = caminho(p => { p.moveTo(-5, h * .77); p.lineTo(w / 2, h + 2); p.lineTo(w + 5, h * .77); p.lineTo(w + 5, h + 5); p.lineTo(-5, h + 5); p.closePath(); }); C.fillStyle = '#000'; C.globalCompositeOperation = 'destination-out'; C.fill(f); C.globalCompositeOperation = 'source-over';
      if (el === 'vento') for (const s of [-1, 1]) { const q = new Path2D(); q.arc(w / 2 + s * 54, h * .66, 22, 0, 7); P.traco(q, 9, c.friso[1]); P.altura(q, 9, .7); } else { P.friso(caminho(p => { p.moveTo(w / 2, h * .52); p.lineTo(w * .30, h * .70); p.lineTo(w / 2, h * .88); p.lineTo(w * .70, h * .70); p.closePath(); p.moveTo(w * .36, h * .58); p.lineTo(w * .64, h * .82); p.moveTo(w * .64, h * .58); p.lineTo(w * .36, h * .82); }), 9); } }
    else { P.friso(P.cantos(16, 13), 16); for (const s of [0, 1]) { const x = s ? w * .90 : w * .10; if (el === 'vento') { P.friso(P.voluta(x, h * .74, 44, s ? 1 : -1, 1.2), 8); P.friso(P.voluta(x, h * .56, 30, s ? -1 : 1, 4), 6); } else for (let i = 0; i < 3; i++) P.friso(caminho(p => { p.moveTo(x - 30, h * (.62 + i * .1)); p.lineTo(x, h * (.67 + i * .1)); p.lineTo(x + 30, h * (.60 + i * .1)); }), 7); } } }
}
/* mecha: raiz escura, fios, ponta clara */
function mechas(P, w, h, el, c, desp) {
  const [s, m, l] = c.pelo, C = P.C, fogo = el === 'fogo', vento = el === 'vento'; const g = C.createLinearGradient(0, 0, 0, h), T = fogo ? [[0, s], [.30, m], [.52, desp ? '#ff7a10' : '#b8330e'], [.74, '#f4701a'], [1, c.ponta]] : vento ? [[0, mescla(m, s, .5)], [.25, m], [.6, l], [.85, m], [1, c.ponta]] : [[0, mescla(m, s, .75)], [.22, m], [.62, l], [1, c.ponta]]; for (const [k, q] of T) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h); P.G.fillStyle = '#383838'; P.G.fillRect(0, 0, w, h);
  /* lado da sombra e lado da luz, como na arte */
  C.globalAlpha = .55; C.fillStyle = P.grad([fogo ? '#1c0c10' : s, s + '00'], w, 0, w * .45, 0); C.fillRect(0, 0, w, h); C.globalAlpha = 1;
  for (let i = 0; i < 34; i++) { const x = P.r(0, w), q = P.r(), y0 = P.r(-.1, .5) * h, y1 = y0 + P.r(.3, .8) * h, X = x + P.r(-14, 14), cl = q < .55; const p = caminho(p => { p.moveTo(x, y0); p.quadraticCurveTo(X, (y0 + y1) / 2, w / 2 + (x - w / 2) * .7, y1); }); P.traco(p, P.r(2.5, 10), cl ? s : (fogo ? (y0 > h * .2 ? '#ffc050' : '#a85a3c') : l), cl ? P.r(.16, .42) : P.r(.25, .7)); P.altura(p, 5, cl ? .40 : .62); }
  P.traco(caminho(p => { p.moveTo(w * .5, 0); p.lineTo(w * .5, h); }), 7, fogo ? '#ffb060' : l, fogo ? .35 : .8); for (const x of [2, w - 2]) P.traco(caminho(p => { p.moveTo(x, 0); p.lineTo(x, h); }), 12, mescla(s, c.traco, .45), .8);
  if (fogo) { const e = P.E.createLinearGradient(0, h * .4, 0, h); e.addColorStop(0, '#000'); e.addColorStop(1, desp ? '#ccc' : '#777'); P.E.fillStyle = e; P.E.fillRect(0, h * .4, w, h * .6); }
}

/* ---------- rosto ---------- quatro expressões: firme, olhos fechados, grito, dor. Medidas em milésimos, com o zero na linha dos olhos */
function rosto(P, el, desp) {
  const c = P.c, [s, m, l] = c.pele, fria = el === 'agua' || el === 'escuridao', C0 = P.C, G0 = P.G, E0 = P.E, corado = fria ? s : '#e07858';
  for (let ex = 0; ex < 4; ex++) {
    for (const [g, q] of [[C0, 1], [G0, .5], [E0, .5]]) { g.save(); const k = P.k * q, u = 512 * k; g.setTransform(k, 0, 0, k, ex * u, 0); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); const mg = .035 / 4 * 512, S = 512 - 2 * mg; g.translate(mg + S / 2, mg + S * (1 - (2.385 - 2.16) / .66)); g.scale(S / 560, S / 660); }
    const C = C0; C.fillStyle = m; C.fillRect(-300, -500, 600, 1000); G0.fillStyle = '#222'; G0.fillRect(-300, -500, 600, 1000); E0.fillStyle = '#000'; E0.fillRect(-300, -500, 600, 1000);
    const mancha = (x, y, rx, ry, cor, a) => { C.save(); C.translate(x, y); C.scale(rx, ry); const g = C.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, cor); g.addColorStop(1, cor + '00'); C.globalAlpha = a; C.fillStyle = g; C.fillRect(-1, -1, 2, 2); C.restore(); };
    const P2 = caminho, ri = (p, w, cor, a = 1) => { C.globalAlpha = a; C.strokeStyle = cor; C.lineWidth = w; C.stroke(p); C.globalAlpha = 1; };
    /* sombra do cabelo na testa, lados do rosto, queixo; luz no nariz, na testa e no queixo */
    mancha(0, -260, 330, 190, s, 1); mancha(0, -190, 280, 70, s, .7); for (const e of [-1, 1]) { mancha(e * 225, 60, 80, 260, s, .9); mancha(e * 118, 78, 62, 36, corado, fria ? .35 : .42); mancha(e * 95, -8, 82, 52, s, .55); } mancha(0, 215, 150, 46, s, .8); mancha(0, 62, 34, 60, l, .85); mancha(0, 176, 46, 26, l, .5); for (const e of [-1, 1]) mancha(e * 118, 48, 50, 20, l, .6);
    const dor = ex === 3, fecha = ex === 1, grita = ex === 2;
    for (const e of [-1, 1]) {
      C.save(); C.scale(e, 1); E0.save(); E0.scale(e, 1); for (const g of [C, E0]) { g.translate(100, 6); g.scale(1.14, 1.30); g.translate(-100, -6); } /* olho maior: na luta a câmera olha de cima e achata o rosto */
      if (fecha || dor) { const y = dor ? 6 : 16; ri(P2(p => { p.moveTo(52, y + (dor ? 12 : 2)); p.quadraticCurveTo(100, y + (dor ? -14 : 18), 152, y - (dor ? 10 : 8)); }), 9, c.traco); ri(P2(p => { p.moveTo(140, y - 4); p.lineTo(164, y - (dor ? 18 : 2)); }), 6, c.traco); if (dor) ri(P2(p => { p.moveTo(56, y + 18); p.quadraticCurveTo(80, y + 12, 104, y + 20); p.moveTo(40, y - 12); p.lineTo(50, y + 2); }), 4, s, .9); ri(P2(p => { p.moveTo(62, y - 18); p.quadraticCurveTo(100, y - 30, 146, y - 22); }), 3, s, .9); }
      else {
        const olho = P2(p => { p.moveTo(48, 16); p.quadraticCurveTo(70, -12, 110, grita ? -30 : -25); p.quadraticCurveTo(142, -26, 160, -12); p.quadraticCurveTo(150, 24, 128, 33); p.quadraticCurveTo(88, 40, 66, 26); p.closePath(); });
        C.save(); C.fillStyle = mescla('#ffffff', c.olho[1], .12); C.fill(olho); C.clip(olho); const ix = 100, iy = 0, rx = grita ? 26 : 31, ry = grita ? 32 : 38;
        const g = C.createLinearGradient(0, iy - ry, 0, iy + ry); g.addColorStop(0, mescla(c.olho[0], c.traco, .6)); g.addColorStop(.42, c.olho[0]); g.addColorStop(.7, c.olho[1]); g.addColorStop(1, c.olho[2]); C.fillStyle = g; C.beginPath(); C.ellipse(ix, iy, rx, ry, 0, 0, 7); C.fill(); C.strokeStyle = mescla(c.olho[0], c.traco, .85); C.lineWidth = 9; C.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; C.globalAlpha = .35; C.strokeStyle = c.olho[2]; C.lineWidth = 2; C.beginPath(); C.moveTo(ix + cos(a) * 12, iy + sin(a) * 15); C.lineTo(ix + cos(a) * rx * .85, iy + sin(a) * ry * .85); C.stroke(); } C.globalAlpha = 1;
        C.fillStyle = mescla(c.olho[0], '#080410', .75); C.beginPath(); C.ellipse(ix, iy, 13, 19, 0, 0, 7); C.fill();
        const q = C.createLinearGradient(0, -38, 0, 0); q.addColorStop(0, c.traco + 'd0'); q.addColorStop(1, c.traco + '00'); C.fillStyle = q; C.fillRect(40, -40, 130, 42); C.fillStyle = '#fff'; C.beginPath(); C.ellipse(ix - e * 11, iy - 13, 9, 11, 0, 0, 7); C.fill(); C.globalAlpha = .8; C.beginPath(); C.ellipse(ix + e * 11, iy + 17, 5, 6, 0, 0, 7); C.fill(); C.globalAlpha = 1; C.restore();
        /* cílios e pálpebras */ C.fillStyle = c.traco; C.fill(P2(p => { p.moveTo(38, 20); p.quadraticCurveTo(66, -26, 112, grita ? -42 : -38); p.quadraticCurveTo(150, -40, 184, -30); p.quadraticCurveTo(168, -18, 162, -4); p.quadraticCurveTo(144, -26, 110, grita ? -27 : -22); p.quadraticCurveTo(74, -10, 50, 18); p.closePath(); })); ri(P2(p => { p.moveTo(74, 32); p.quadraticCurveTo(104, 42, 142, 26); }), 7, mescla(s, c.traco, .8), 1); ri(P2(p => { p.moveTo(70, -36); p.quadraticCurveTo(108, -56, 160, -50); }), 3.5, mescla(s, c.traco, .3), .8);
        E0.globalAlpha = desp ? 1 : .55; E0.fillStyle = '#fff'; E0.beginPath(); E0.ellipse(ix, 5, rx * .85, 24, 0, 0, 7); E0.fill(); E0.globalAlpha = 1;
      }
      /* sobrancelha: grossa por dentro, franzida */
      const y = dor ? 4 : fecha ? 8 : grita ? -6 : 0; C.fillStyle = mescla(c.sobr, c.traco, .45); C.fill(P2(p => { p.moveTo(24, -30 + y); p.quadraticCurveTo(80, -62 + y, 176, -92 + y * .3); p.quadraticCurveTo(100, -92 + y, 28, -58 + y); p.closePath(); })); ri(P2(p => { p.moveTo(46, -56 + y); p.quadraticCurveTo(90, -82 + y, 150, -90 + y * .3); }), 4, mescla(c.sobr, '#ffffff', .35), .7); ri(P2(p => { p.moveTo(16, -52); p.lineTo(24, -30); }), 4, s, .9);
      C.restore(); E0.restore();
    }
    /* nariz e boca */
    ri(P2(p => { p.moveTo(-13, 92); p.quadraticCurveTo(-2, 101, 12, 92); }), 5, mescla(s, c.traco, .45), .85); ri(P2(p => { p.moveTo(16, 40); p.quadraticCurveTo(10, 66, 18, 84); }), 5, s, .7);
    if (grita) { const b = P2(p => { p.moveTo(-46, 122); p.quadraticCurveTo(0, 112, 46, 122); p.quadraticCurveTo(40, 176, 0, 182); p.quadraticCurveTo(-40, 176, -46, 122); p.closePath(); }); C.save(); C.fillStyle = '#4a0e18'; C.fill(b); C.clip(b); C.fillStyle = '#c8505a'; C.beginPath(); C.ellipse(0, 180, 30, 20, 0, 0, 7); C.fill(); C.fillStyle = '#fffaf0'; C.fillRect(-50, 108, 100, 21); C.restore(); ri(b, 6, c.traco); }
    else if (dor) { const b = P2(p => { p.moveTo(-38, 130); p.quadraticCurveTo(0, 116, 38, 128); p.quadraticCurveTo(34, 152, 0, 152); p.quadraticCurveTo(-32, 152, -38, 130); p.closePath(); }); C.fillStyle = '#fff8ee'; C.fill(b); ri(P2(p => { p.moveTo(-34, 138); p.lineTo(34, 137); p.moveTo(-14, 124); p.lineTo(-14, 150); p.moveTo(12, 122); p.lineTo(12, 150); }), 2.5, mescla(s, c.traco, .5), .7); ri(b, 6, c.traco); }
    else { ri(P2(p => { p.moveTo(-32, 139); p.quadraticCurveTo(0, 129, 30, 137); }), 6.5, mescla(s, c.traco, .78)); ri(P2(p => { p.moveTo(-15, 157); p.quadraticCurveTo(0, 162, 15, 156); }), 5, s, .8); }
    /* marcas do elemento */
    const marca = (p, w) => { C.save(); C.shadowColor = c.luz; C.shadowBlur = 14 * P.k; ri(p, w * 1.5, c.gema[0], .8); C.restore(); ri(p, w * .8, c.gema[1]); E0.globalAlpha = .8; E0.strokeStyle = '#fff'; E0.lineWidth = w; E0.stroke(p); E0.globalAlpha = 1; };
    if (el === 'fogo' || desp && el === 'escuridao') marca(P2(p => { p.moveTo(74, -168); p.lineTo(86, -132); p.lineTo(72, -112); p.moveTo(-96, -150); p.lineTo(-76, -120); p.moveTo(-170, 54); p.lineTo(-146, 74); p.lineTo(-152, 100); p.lineTo(-130, 116); p.moveTo(-146, 74); p.lineTo(-124, 70); p.moveTo(160, 62); p.lineTo(140, 84); p.lineTo(146, 106); }), 6);
    if (el === 'luz') { const p = P.estrela(0, -140, 48); C.fillStyle = c.gema[1]; C.fill(p); marca(p, 4); marca(P2(p => { p.moveTo(-84, -150); p.lineTo(-44, -138); p.moveTo(84, -150); p.lineTo(44, -138); }), 4); }
    if (el === 'escuridao') marca(P2(p => { p.moveTo(-156, 58); p.quadraticCurveTo(-138, 92, -104, 92); p.quadraticCurveTo(-130, 80, -138, 56); }), 4); if (el === 'agua' && desp) marca(P2(p => { p.moveTo(-160, 60); p.lineTo(-120, 74); p.moveTo(-152, 82); p.lineTo(-122, 90); p.moveTo(160, 60); p.lineTo(120, 74); p.moveTo(152, 82); p.lineTo(122, 90); }), 5); if (el === 'vento' && desp) marca(P2(p => { for (const e of [-1, 1]) { p.moveTo(e * 168, 50); p.quadraticCurveTo(e * 120, 60, e * 112, 96); p.moveTo(e * 162, 76); p.quadraticCurveTo(e * 136, 80, e * 130, 104); } }), 5);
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
vQ=transformed;vY=position.y;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vN=normalize(mat3(modelMatrix)*objectNormal);
if(traco>0.){if(k==3||k==7){gl_Position=vec4(0.,0.,2.,0.);vW=w.xyz;return;}float d=length(cameraPosition-w.xyz);w.xyz+=vN*min(.013,.0011*d)*traco*(k==1?.8:1.)+normalize(w.xyz-cameraPosition)*.012;}
vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `
precision highp float;
uniform sampler2D cor,aux,det;uniform vec3 L,kc,cc,sc,rc,ar,aura,brilha,lzc,lzp,tinge,somb,tinta,gA,gB,gC;uniform vec2 tingeK;uniform float t,desp,fl,som,silh,dist,facho,el,lzi,gelo,queima,traco,lamina;
uniform float chaoY;varying vec3 vW,vN,vQ,vT;varying vec2 vU;varying float vK,vY;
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
if(k==1||k==8)x+=b*vec3(.40,.10,.05)*float(el>.5&&el<3.5)*exp(-pow((lz-.62)*4.,2.))*.30;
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
x*=1.-.96*silh;gl_FragColor=vec4(x,1.);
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
  const f = folha(el, desp, tam), q = cores(el, desp), un = { cor: uv(f.cor), aux: uv(f.aux), det: uv(texturas().det), t: uv(Math.random() * 9), L: uv(new THREE.Vector3(-.42, .76, .50).normalize()), aura: uv(cor(aura)), el: uv(NUM_EL[el] ?? 2), desp: uv(desp ? .8 : 0), fl: uv(0), som: uv(0), silh: uv(0), dist: uv(0), facho: uv(0), lzc: uv(new THREE.Color()), lzp: uv(new THREE.Vector3()), lzi: uv(0), gelo: uv(0), queima: uv(0), tinge: uv(cor('#000')), tingeK: uv(new THREE.Vector2()), op: uv(1), chaoY: uv(.03), face: uv(0), mexe: uv(1), lamina: uv(0) };
  for (const n in q) un[n] = uv(q[n]); Object.assign(un, luz);
  const m = new THREE.ShaderMaterial({ uniforms: { ...un, traco: uv(0) }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true });
  const c = new THREE.ShaderMaterial({ uniforms: { ...un, traco: uv(1) }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, transparent: true });
  const s = new THREE.ShaderMaterial({ uniforms: un, vertexShader: VERTS, fragmentShader: FRAGS, transparent: true, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  return { un, m, c, s };
}
export function trocaDesperto(el, un, tam, desp = true) { const f = folha(el, desp, tam), q = cores(el, desp); un.cor.value = f.cor; un.aux.value = f.aux; for (const n in q) un[n].value = q[n]; }
