/* Guerra de Monstros: pintura do cavaleiro. Cada elemento ganha uma folha pintada por código, com as cores tiradas de img/f/cavaleiro_*.webp:
   aço com sombra e luz, contorno escuro, friso, riscos de brilho, viseira recortada, membrana com veias ou penas. Pincel e sombreado vindos do campeão em 3D. */
import * as THREE from 'three';
import { CEL, VISEIRA, OLHO_Y, ALTO_ELMO, anguloElmo } from './cavaleiro-malha.js';
import { texturas, NUM_EL } from './dragao-tinta.js';
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, { sin, cos, PI, max, min, abs } = Math;

/* ---------- cores tiradas da arte: [sombra, meio, luz] ---------- */
const CORES = {
  agua: { chapa: ['#41598a', '#8ba8d0', '#e8f3ff'], friso: ['#6f93c2', '#d2e7fa', '#ffffff'], guarda: ['#4a6694', '#9ab6da', '#f0f8ff'], pano: ['#1a3f70', '#3a70ac', '#7cb4e4'], malha: ['#0e1736', '#1f2e5a', '#42588c'], couro: ['#101a3a', '#26355f', '#4c6090'], gema: ['#1670c4', '#48c0f6', '#e4fcff'], fio: ['#4c9cd0', '#a4dcf6', '#f8ffff'], asa: ['#3f78b0', '#84bce0', '#d4eefa'], osso: ['#7f9cc8', '#dbe8f8', '#ffffff'], chifre: ['#14506f', '#48a0c6', '#c4ecf8'], traco: '#0f2044', luz: '#58d2ff', sombra: '#8896d8' },
  vento: { chapa: ['#16402c', '#3a7e54', '#a4dca6'], friso: ['#7a4a2a', '#d49c68', '#ffe4bc'], guarda: ['#44261a', '#8e5c3a', '#dca878'], pano: ['#174a2a', '#388046', '#80c070'], malha: ['#18110c', '#362a20', '#605040'], couro: ['#1c130d', '#3c2c20', '#66503c'], gema: ['#4a9a0c', '#a4ec24', '#f4ffb8'], fio: ['#4aa690', '#a0e4d0', '#f4fffa'], asa: ['#2c846c', '#6cc498', '#ccf69c'], osso: ['#4c4430', '#988864', '#e0d4b0'], chifre: ['#4c5c20', '#98aa54', '#ecf8ac'], traco: '#14241a', luz: '#b0ff50', sombra: '#8fb0a8' },
  fogo: { chapa: ['#1c1516', '#504648', '#b8aaa8'], friso: ['#a8540c', '#f49c34', '#ffe89c'], guarda: ['#1e1718', '#524648', '#b0a09c'], pano: ['#3a0a0a', '#842018', '#cc5434'], malha: ['#140c0a', '#30221f', '#5a443c'], couro: ['#1a1110', '#3c2e2a', '#685048'], gema: ['#dc5c00', '#ffae2c', '#fff8c0'], fio: ['#d84c10', '#ffae3c', '#fff4b0'], asa: ['#9c2c0c', '#ee7418', '#ffc440'], osso: ['#1a1212', '#4e403e', '#b09c98'], chifre: ['#84260a', '#dc6a1c', '#ffe06c'], traco: '#180a0a', luz: '#ff8a1c', sombra: '#a08098' },
  luz: { chapa: ['#a2968e', '#eee8e0', '#ffffff'], friso: ['#8a5814', '#e0a834', '#fff2a8'], guarda: ['#86540e', '#dca230', '#fff0a0'], pano: ['#a49286', '#eae0d4', '#fffcf4'], malha: ['#2a2220', '#5a4c48', '#8e7c76'], couro: ['#2e2624', '#625450', '#96847e'], gema: ['#d88c0c', '#ffd24c', '#fffcdc'], fio: ['#d4922c', '#ffdc74', '#fffef0'], asa: ['#d2ac58', '#fbecbc', '#ffffff'], osso: ['#c8b280', '#f8f0d8', '#ffffff'], chifre: ['#c8b280', '#f8f0d8', '#ffffff'], traco: '#4a2c16', luz: '#ffdf70', sombra: '#b8a4c0' },
  escuridao: { chapa: ['#26144a', '#603c9c', '#bc9cec'], friso: ['#8c66c4', '#dec4fa', '#ffffff'], guarda: ['#34205c', '#6e48a8', '#c4a4f0'], pano: ['#2c0c60', '#6a28a8', '#ac6ce0'], malha: ['#0c071a', '#241838', '#483464'], couro: ['#120a22', '#2c1e44', '#52406e'], gema: ['#7012c4', '#bc50ff', '#f8e0ff'], fio: ['#7434cc', '#b888f4', '#fcf4ff'], asa: ['#4c2094', '#9054cc', '#cc9cf4'], osso: ['#9870cc', '#dec8f8', '#ffffff'], chifre: ['#2c0e60', '#6c34b4', '#b888ec'], traco: '#150a2a', luz: '#c060ff', sombra: '#9a84c8' }
};
const DESP = { agua: { friso: ['#38a4e0', '#b8f0ff', '#ffffff'], asa: ['#1c68c8', '#58c4f4', '#eaffff'] }, vento: { friso: ['#b07c14', '#f8d054', '#fffcc8'], asa: ['#0c8a5c', '#54dc88', '#f0ff90'] }, fogo: { friso: ['#c85c08', '#ffb43c', '#fff8b0'], chapa: ['#120a0c', '#403032', '#b09088'], asa: ['#b02c04', '#ff8010', '#ffe870'] }, luz: { friso: ['#b0700c', '#ffc838', '#fffccc'], pano: ['#c8a468', '#fff6dc', '#ffffff'] }, escuridao: { friso: ['#a040e0', '#f0a8ff', '#ffffff'], chapa: ['#160a32', '#46247c', '#b088f0'], asa: ['#5c14b4', '#b04cf0', '#f4b8ff'] } };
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

const caminho = f => { const p = new Path2D(); f(p); return p; };
const filete = (P, m) => { /* segundo fio gravado, por dentro da moldura */ const p = P.cantos(4, m); P.C.save(); P.C.translate(1.5, 2.5); P.traco(p, 3, P.c.chapa[2], .8); P.C.restore(); P.traco(p, 4, mescla(P.c.chapa[0], P.c.traco, .35), .9); P.altura(p, 6, .26); };
const riscos = (P, el, n = 2) => { if (el !== 'fogo') return; /* brasa: cortes curvos e acesos, como na arte */ for (let i = 0; i < n; i++) { const x = P.r(.2, .8) * P.w, y = P.r(.2, .7) * P.h, t = P.r(.10, .17) * min(P.w, P.h) * 1.4, d = P.r() < .5 ? 1 : -1; P.aceso(caminho(p => { p.moveTo(x, y); p.quadraticCurveTo(x + d * t * .7, y + t * .5, x + d * t * .2, y + t * 1.5); }), 7); } };
/* chapa lisa de aço: pouco desgaste, sulcos curvos e riscos claros */
function chapa(P, el, { l = 13, lados = 'cbed', metal = .9, sujo = 5 } = {}) { P.base(P.c.chapa, metal, 1.2, .7); P.escurece(30, .40); P.gasto(sujo); if (l) P.friso(P.cantos(l, undefined, lados), l); }
const curva = (P, x0, y0, xm, ym, x1, y1, l = 5) => P.sulco(caminho(p => { p.moveTo(P.w * x0, P.h * y0); p.quadraticCurveTo(P.w * xm, P.h * ym, P.w * x1, P.h * y1); }), l);

export function pinta(el, desp, tam = 2048) {
  const c = { ...CORES[el], ...(desp ? DESP[el] : {}) }, P = new Pincel(tam, el, c);
  P.C.fillStyle = c.chapa[1]; P.C.fillRect(0, 0, tam, tam);
  olhar(P, desp);
  P.em('elmo', (P, w, h) => elmoPintado(P, w, h, el, c));
  P.em('crista', (P, w, h) => { const b = el === 'fogo' ? c.chifre : el === 'agua' || el === 'escuridao' ? c.friso : c.guarda; P.base(b, .95, 1.55, .6); P.C.globalAlpha = .6; P.C.fillStyle = b[0]; P.C.fillRect(w * .5, 0, w * .5, h); P.C.globalAlpha = 1; P.traco(caminho(p => { p.moveTo(w / 2, 0); p.lineTo(w / 2, h); }), 12, b[2], .95); for (const x of [3, w - 3]) P.traco(caminho(p => { p.moveTo(x, 0); p.lineTo(x, h); }), 22, c.traco, .9); });
  P.em('peito', (P, w, h) => { chapa(P, el, { l: 0, sujo: 8 }); const C = P.C; for (const s of [-1, 1]) { const g = C.createRadialGradient(w / 2 + s * w * .16, h * .34, 4, w / 2 + s * w * .17, h * .40, w * .22); g.addColorStop(0, c.chapa[2] + 'e0'); g.addColorStop(.6, c.chapa[1] + '60'); g.addColorStop(1, c.chapa[0] + '00'); C.fillStyle = g; C.fillRect(0, 0, w, h); }
    P.sulco(caminho(p => { p.moveTo(w * .5, 0); p.lineTo(w * .5, h); }), 4); for (const s of [-1, 1]) { const X = k => .5 + s * k; curva(P, X(.02), .30, X(.17), .12, X(.42), .36); curva(P, X(.03), .66, X(.20), .44, X(.45), .70); }
    if (el === 'vento') for (const s of [-1, 1]) P.friso(P.voluta(w / 2 + s * w * .20, h * .46, 40, s, s > 0 ? 3.4 : -.3), 9);
    if (el === 'fogo') for (const s of [-1, 1]) { P.aceso(caminho(p => { p.moveTo(w * (.5 + s * .30), h * .40); p.quadraticCurveTo(w * (.5 + s * .20), h * .44, w * (.5 + s * .17), h * .66); p.moveTo(w * (.5 + s * .07), h * .66); p.lineTo(w * (.5 + s * .11), h * .80); }), 8); }
    P.brilho(w * .30, h * .15, 1.9, 56, 12); P.brilho(w * .66, h * .15, 1.3, 44, 9, .7); P.friso(P.cantos(16), 16); filete(P, 40); });
  P.em('costas', (P, w, h) => { chapa(P, el, { l: 14 }); curva(P, .06, .3, .5, .55, .94, .3); curva(P, .06, .62, .5, .88, .94, .62); P.sulco(caminho(p => { p.moveTo(w / 2, 0); p.lineTo(w / 2, h); })); riscos(P, el, 3); });
  P.em('corpo', (P, w, h) => { const b = el === 'luz' ? c.pano : c.malha; P.base(b, .15, 1.5); for (let i = 0; i < 9; i++) { const y = h * (.30 + i * .07); P.traco(caminho(p => { p.moveTo(0, y); p.quadraticCurveTo(w * .25, y + 24, w / 2, y); p.quadraticCurveTo(w * .75, y + 24, w, y); }), 5, i % 2 ? b[0] : b[2], .35); } if (el === 'luz') for (let i = -5; i < 6; i++) { const x = w / 2 + i * w * .07; P.traco(caminho(p => { p.moveTo(x, h * .2); p.quadraticCurveTo(x - i * 3, h * .6, x + i * 5, h); }), 5, b[0], .5); } P.C.fillStyle = P.grad([c.traco, c.traco + '00'], 0, 0, 0, h * .2); P.C.fillRect(0, 0, w, h * .2); });
  P.em('ombro', (P, w, h) => { chapa(P, el, { l: 0, sujo: 8 }); const C = P.C, g = C.createRadialGradient(w * .42, h * .36, 4, w * .45, h * .42, w * .42); g.addColorStop(0, c.chapa[2] + 'f0'); g.addColorStop(.55, c.chapa[1] + '70'); g.addColorStop(1, c.chapa[1] + '00'); C.fillStyle = g; C.fillRect(0, 0, w, h); curva(P, 0, .78, .5, .88, 1, .78, 6); curva(P, 0, .16, .5, .24, 1, .16, 5);
    if (el === 'vento') { P.friso(P.voluta(w * .5, h * .58, 62, 1, 2.6), 12); } if (el === 'luz') { const p = P.estrela(w * .5, h * .60, 74); P.traco(p, 12, c.traco); C.fillStyle = c.friso[1]; C.fill(p); P.traco(p, 3, c.friso[2]); P.altura(p, 1, .76, 1); P.G.fillStyle = '#fff'; P.G.fill(p); }
    if (el === 'fogo') { for (const x of [.3, .62]) P.aceso(caminho(p => { p.moveTo(w * x, h * .28); p.quadraticCurveTo(w * (x + .12), h * .42, w * (x + .04), h * .62); }), 9); } P.brilho(w * .20, h * .30, .3, 70, 13); P.friso(P.cantos(19), 19); filete(P, 42); });
  P.em('lame', (P, w, h) => { chapa(P, el, { l: 9 }); P.brilho(w * .15, h * .30, .05, w * .5, 10, .9); });
  P.em('faixa', (P, w, h) => { const b = el === 'agua' || el === 'escuridao' ? c.chapa : c.friso; P.base(b, .95, 0, .8); P.friso(P.cantos(11, 10, 'cb'), 11); });
  P.em('braco', (P, w, h) => tecido(P, w, h, c.malha)); P.em('perna', (P, w, h) => tecido(P, w, h, c.malha));
  P.em('avam', (P, w, h) => { chapa(P, el, { l: 0, sujo: 7 }); for (const s of [0, 1]) { const X = k => s ? 1 - k : k; curva(P, X(.02), .52, X(.20), .48, X(.28), .86); curva(P, X(0), .74, X(.25), .82, X(.5), .74); P.brilho(w * X(.10), h * .34, 1.5, h * .28, 11); } if (el === 'fogo') for (const x of [.08, .92]) P.aceso(caminho(p => { p.moveTo(w * x, h * .42); p.quadraticCurveTo(w * (x + .05), h * .56, w * (x - .02), h * .72); }), 8); P.friso(P.cantos(17, 14, 'cb'), 17); });
  P.em('luva', (P, w, h) => { P.base(el === 'luz' ? c.couro : c.couro, .2, .4); P.sulco(caminho(p => { for (let i = 1; i < 6; i++) { p.moveTo(0, h * i / 6); p.lineTo(w, h * i / 6 + 6); } }), 3); });
  P.em('greva', (P, w, h) => { chapa(P, el, { l: 0, sujo: 8 }); P.traco(caminho(p => { p.moveTo(w * .5, 0); p.lineTo(w * .5, h); }), 14, c.chapa[2], .7); P.sulco(caminho(p => { p.moveTo(w * .53, 0); p.lineTo(w * .53, h); p.moveTo(3, 0); p.lineTo(3, h); }), 4); for (const s of [-1, 1]) curva(P, .5 + s * .03, .30, .5 + s * .14, .24, .5 + s * .30, .34); if (el === 'fogo') for (const s of [-1, 1]) P.aceso(caminho(p => { p.moveTo(w * (.5 + s * .10), h * .38); p.quadraticCurveTo(w * (.5 + s * .17), h * .54, w * (.5 + s * .09), h * .74); }), 9); P.brilho(w * .41, h * .44, 1.6, h * .38, 14); P.brilho(w * .62, h * .5, 1.6, h * .2, 8, .6); P.friso(P.cantos(16, 13, 'cb'), 16); });
  P.em('bota', (P, w, h) => { chapa(P, el, { l: 0 }); for (const y of [.30, .46, .62, .78]) { P.sulco(caminho(p => { p.moveTo(0, h * y); p.quadraticCurveTo(w * .25, h * (y + .09), w * .5, h * y); p.lineTo(w, h * y); }), 6); } P.brilho(w * .16, h * .30, 1.3, h * .5, 10, .7); });
  P.em('joelho', (P, w, h) => { P.base(c.chapa, .95, 1.2, .6); const C = P.C; C.globalAlpha = .6; C.fillStyle = c.chapa[0]; C.beginPath(); C.moveTo(w / 2, 0); C.lineTo(w, 0); C.lineTo(w, h); C.lineTo(w / 2, h); C.closePath(); C.fill(); C.globalAlpha = 1; const o = k => caminho(p => { p.moveTo(w / 2, h * (.5 - k)); p.lineTo(w * (.5 + k * .62), h * (.5 - k * .5)); p.lineTo(w * (.5 + k * .62), h * (.5 + k * .45)); p.lineTo(w / 2, h * (.5 + k)); p.lineTo(w * (.5 - k * .62), h * (.5 + k * .45)); p.lineTo(w * (.5 - k * .62), h * (.5 - k * .5)); p.closePath(); }); P.sulco(o(.33), 6); P.brilho(w * .34, h * .30, 1.6, h * .3, 9); });
  for (const n of ['fivela', 'guarda']) P.em(n, (P, w, h) => { const b = n === 'fivela' ? (el === 'agua' || el === 'escuridao' ? c.friso : c.friso) : c.guarda; P.base(b, 1, .8); P.escurece(20, .35); for (let i = 0; i < 5; i++) { const a = P.r(0, 6.3); P.traco(caminho(p => { p.moveTo(w / 2 + cos(a) * w * .15, h / 2 + sin(a) * h * .15); p.quadraticCurveTo(w / 2 + cos(a + .5) * w * .3, h / 2 + sin(a + .5) * h * .3, w / 2 + cos(a + .2) * w * .48, h / 2 + sin(a + .2) * h * .48); }), 6, i % 2 ? b[0] : b[2], .7); } });
  P.em('cinto', (P, w, h) => { P.base(c.chapa, .9, 0); for (let i = 1; i < 9; i++) P.sulco(caminho(p => { p.moveTo(w * i / 9, 0); p.lineTo(w * i / 9 + 8, h); }), 5); P.friso(P.cantos(13, 9, 'b'), 13); P.traco(P.cantos(7, 5, 'c'), 6, c.chapa[2], .9); });
  P.em('lamina', (P, w, h) => lamina(P, w, h, el, c));
  P.em('tasset', (P, w, h) => { chapa(P, el, { l: 0, sujo: 7 }); curva(P, 0, .24, .5, .34, 1, .24); curva(P, 0, .50, .5, .62, 1, .50); riscos(P, el, 1); P.brilho(w * .24, h * .12, 1.5, h * .5, 12); P.friso(P.cantos(17), 17); filete(P, 38); });
  P.em('tabardo', (P, w, h) => pano(P, w, h, el, c, 0)); P.em('capa', (P, w, h) => pano(P, w, h, el, c, 1));
  P.em('asa', (P, w, h) => membrana(P, w, h, el, c, desp)); P.em('pena', (P, w, h) => pena(P, w, h, c));
  P.em('cabo', (P, w, h) => { P.base(c.couro, .1, .2); for (let i = 0; i < 8; i++) { P.sulco(caminho(p => { p.moveTo(0, h * i / 7); p.lineTo(w, h * i / 7 - 14); }), 6); if (i % 2) P.traco(caminho(p => { p.moveTo(0, h * i / 7 + 8); p.lineTo(w, h * i / 7 - 6); }), 6, c.friso[1], .9); } });
  P.em('pano', (P, w, h) => { const b = c.malha; P.base(b, .06, .1, 1.2); for (let i = 0; i < 7; i++) { const y = h * i / 6; P.traco(caminho(p => { p.moveTo(0, y); p.bezierCurveTo(w * .3, y + 22, w * .6, y - 22, w, y); }), P.r(5, 11), i % 2 ? b[0] : b[2], .5); } });
  P.em('liso', (P, w, h) => { P.base(c.chapa, .9); P.brilho(w * .3, h * .2, 1.5, h * .5, 8); });
  P.em('osso', (P, w, h) => { const b = c.osso; P.C.fillStyle = P.grad([b[1], b[1], b[0]]); P.C.fillRect(0, 0, w, h); for (const [x, q, l] of [[.28, b[2], 22], [.75, b[0], 26]]) P.traco(caminho(p => { p.moveTo(w * x, 0); p.lineTo(w * x, h); }), l, q, .7); P.G.fillStyle = '#999'; P.G.fillRect(0, 0, w, h); });
  P.em('gema', (P, w, h) => { P.C.fillStyle = P.grad([c.gema[0], c.gema[1], c.gema[2]]); P.C.fillRect(0, 0, w, h); P.E.fillStyle = '#555'; P.E.fillRect(0, 0, w, h); });
  P.em('chifre', (P, w, h) => { const b = c.chifre; P.C.fillStyle = P.grad([b[0], b[1], b[1], b[2]]); P.C.fillRect(0, 0, w, h); P.G.fillStyle = '#777'; P.G.fillRect(0, 0, w, h); for (const [x, q, l] of [[.25, b[2], 34], [.72, b[0], 44]]) P.traco(caminho(p => { p.moveTo(w * x, 0); p.lineTo(w * x, h); }), l, q, .35); for (let i = 1; i < 8; i++) { const y = h * i / 9; P.traco(caminho(p => { p.moveTo(0, y); p.quadraticCurveTo(w / 2, y + 24, w, y); }), 7, c.traco, .55); P.altura(caminho(p => { p.moveTo(0, y); p.quadraticCurveTo(w / 2, y + 24, w, y); }), 9, .25); } });
  return P.fecha();
}
function tecido(P, w, h, b) { P.base(b, .14, 1.4, 1); for (let i = 0; i < 11; i++) { const y = h * (i + .3) / 11, d = P.r(-16, 16); P.traco(caminho(p => { p.moveTo(0, y); p.quadraticCurveTo(w * .5, y + 20 + d, w, y); }), P.r(5, 9), b[0], .5); P.traco(caminho(p => { p.moveTo(0, y - 9); p.quadraticCurveTo(w * .5, y + 9 + d, w, y - 9); }), P.r(3, 6), b[2], .38); } }

/* elmo aberto em cilindro: o vão da viseira é furo de verdade e mostra os olhos lá dentro */
function elmoPintado(P, w, h, el, c) {
  const mg = .035 * 128, [y0, y1] = ALTO_ELMO, X = (x, y) => mg + (.5 + anguloElmo(x, y) / (2 * PI)) * (w - 2 * mg), Y = y => mg + (1 - (y - y0) / (y1 - y0)) * (h - 2 * mg), pt = (p, x, y, m) => p[m ? 'moveTo' : 'lineTo'](X(x, y), Y(y)), a = g => mg + (.5 + g / (2 * PI)) * (w - 2 * mg);
  P.base(c.chapa, .95, 1.5, .8); const C = P.C; for (const s of [-1, 1]) { const g = C.createRadialGradient(a(s * .55), Y(2.66), 4, a(s * .6), Y(2.62), 120); g.addColorStop(0, c.chapa[2] + 'f0'); g.addColorStop(1, c.chapa[1] + '00'); C.fillStyle = g; C.fillRect(0, 0, w, h); const q = C.createRadialGradient(a(s * .55), Y(2.30), 4, a(s * .55), Y(2.28), 90); q.addColorStop(0, c.chapa[2] + 'b0'); q.addColorStop(1, c.chapa[1] + '00'); C.fillStyle = q; C.fillRect(0, 0, w, h); }
  for (let i = -3; i < 5; i++) { const g = i * .785 - .39; if (abs(g) < .3) continue; P.sulco(caminho(p => { p.moveTo(a(g), Y(2.49)); p.quadraticCurveTo(a(g * 1.03), Y(2.66), a(g), 0); }), 4); }
  C.fillStyle = P.grad([c.traco + '00', c.traco + '90'], 0, Y(2.26), 0, h); C.fillRect(0, Y(2.26), w, h);
  /* testeira: desce em V na frente e dá a volta */
  P.friso(caminho(p => { p.moveTo(0, Y(2.475)); p.lineTo(a(-1.5), Y(2.480)); p.lineTo(X(-.182, 2.522), Y(2.522)); p.lineTo(X(-.11, 2.478), Y(2.478)); p.lineTo(a(0), Y(2.402)); p.lineTo(X(.11, 2.478), Y(2.478)); p.lineTo(X(.182, 2.522), Y(2.522)); p.lineTo(a(1.5), Y(2.480)); p.lineTo(w, Y(2.475)); }), 11);
  /* moldura em T e o segundo fio na bochecha */
  const mold = f => caminho(p => { for (const s of [-1, 1]) { VISEIRA.slice(4).forEach(([x, y], i) => pt(p, s * (x + f), y - f * .35, !i)); } });
  P.sulco(caminho(p => { for (const s of [-1, 1]) { pt(p, s * .190, 2.395, 1); pt(p, s * .135, 2.345); pt(p, s * .098, 2.300); pt(p, s * .086, 2.170); } }), 4); P.friso(mold(.012), 11);
  for (const s of [-1, 1]) P.brilho(a(s * .95), Y(2.62), 1.2 + s * .1, 46, 10);
  P.friso(P.cantos(8, 7, 'b'), 8);
  const f = caminho(p => { VISEIRA.forEach(([x, y], i) => pt(p, x, y, !i)); [...VISEIRA].reverse().forEach(([x, y]) => pt(p, -x, y)); p.closePath(); }); P.traco(f, 5, c.traco); C.globalCompositeOperation = 'destination-out'; C.fillStyle = '#000'; C.fill(f); C.globalCompositeOperation = 'source-over';
}

/* olhar: metade direita do vazio do elmo, em milésimos (x do centro para fora, y para baixo a partir do olho) */
function olhar(P, desp) {
  const c = P.c, [go, gm, gl] = c.gema, mg = .035 * 128, S = 256 - 2 * mg;
  for (let ex = 0; ex < 4; ex++) {
    for (const [g, q] of P.todos) { g.save(); const k = P.k * q; g.setTransform(k, 0, 0, k, ex * 256 * k, 0); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); g.translate(mg, mg + S * (2.56 - OLHO_Y) / .36); g.scale(S / 200, S / 360); }
    const C = P.C, E = P.E; C.fillStyle = '#050308'; C.fillRect(-20, -300, 400, 700); P.G.fillStyle = '#000'; P.G.fillRect(-20, -300, 400, 700); E.fillStyle = '#000'; E.fillRect(-20, -300, 400, 700);
    const ri = (g, p, l, cor, a = 1) => { g.globalAlpha = a; g.strokeStyle = cor; g.lineWidth = l; g.stroke(p); g.globalAlpha = 1; };
    if (ex === 1 || ex === 3) { const y = ex === 1 ? 8 : 0, p = caminho(p => { p.moveTo(40, y + (ex === 3 ? 14 : 2)); p.quadraticCurveTo(86, y + (ex === 3 ? 4 : 16), 138, y - (ex === 3 ? 26 : 10)); }); C.save(); C.shadowColor = c.luz; C.shadowBlur = 20 * P.k; ri(C, p, 13, go); C.restore(); ri(C, p, 7, gm); ri(E, p, 9, '#fff', ex === 3 ? .9 : .5); }
    else { const k = ex === 2 ? 1.30 : 1.1, olho = caminho(p => { p.moveTo(30, 8); p.quadraticCurveTo(66, -18 * k, 148, -40 * k); p.quadraticCurveTo(150, 6, 120, 28 * k); p.quadraticCurveTo(70, 42 * k, 30, 8); p.closePath(); });
      C.save(); C.shadowColor = c.luz; C.shadowBlur = (ex === 2 || desp ? 46 : 20) * P.k; C.fillStyle = ex === 2 || desp ? gm : '#f4f2f6'; C.fill(olho); C.restore(); C.save(); C.clip(olho); if (desp && ex !== 2) { C.fillStyle = gl; C.fill(olho); }
      const g = C.createRadialGradient(92, 0, 4, 92, 2, 36); g.addColorStop(0, gl); g.addColorStop(.45, gm); g.addColorStop(1, go); C.fillStyle = g; C.beginPath(); C.ellipse(92, 0, 30, 37, 0, 0, 7); C.fill(); C.strokeStyle = c.traco; C.lineWidth = 5; C.stroke(); if (ex !== 2) { C.fillStyle = '#08040c'; C.beginPath(); C.ellipse(92, 0, 12, 17, 0, 0, 7); C.fill(); } else { C.fillStyle = gl; C.beginPath(); C.ellipse(92, 0, 20, 25, 0, 0, 7); C.fill(); } C.fillStyle = '#fff'; C.beginPath(); C.ellipse(80, -12, 7, 9, 0, 0, 7); C.fill(); C.restore();
      ri(C, caminho(p => { p.moveTo(24, 12); p.quadraticCurveTo(66, -22 * k, 152, -46 * k); }), 9, '#000'); E.globalAlpha = ex === 2 ? 1 : desp ? .9 : .6; E.fillStyle = '#fff'; E.beginPath(); E.ellipse(92, 2, 30, 34, 0, 0, 7); E.fill(); if (ex === 2 || desp) { E.globalAlpha *= .6; E.fill(olho); } E.globalAlpha = 1; }
    for (const [g] of P.todos) g.restore();
  }
}
function lamina(P, w, h, el, c) {
  const C = P.C, [s, m, l] = c.fio, g = C.createLinearGradient(0, 0, 0, h); for (const [k, q] of [[0, m], [.12, l], [.17, m], [.30, l], [.46, l], [.5, s], [.54, m], [.80, s], [.86, m], [1, s]]) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h); const d = C.createLinearGradient(0, 0, w, 0); d.addColorStop(0, l + 'b0'); d.addColorStop(.4, l + '00'); d.addColorStop(.6, s + '00'); d.addColorStop(1, s + 'b0'); C.fillStyle = d; C.fillRect(0, 0, w, h);
  const e = P.E.createLinearGradient(0, 0, 0, h); for (const [k, q] of [[0, '#666'], [.14, '#444'], [.2, '#1a1a1a'], [.5, '#333'], [.8, '#1a1a1a'], [.86, '#444'], [1, '#666']]) e.addColorStop(k, q); P.E.fillStyle = e; P.E.fillRect(0, 0, w, h); P.G.fillStyle = '#eee'; P.G.fillRect(0, 0, w, h);
  for (let i = 0; i < 22; i++) { const x = P.r(0, w), y = h * P.r(.2, .8), t = P.r(60, 200); P.traco(caminho(p => { p.moveTo(x, y); p.quadraticCurveTo(x + t * .5, y + P.r(-8, 8), x + t, y + P.r(-5, 5)); }), P.r(3, 9), P.r() < .6 ? l : s, P.r(.15, .40)); }
  P.traco(caminho(p => { p.moveTo(0, h * .5); p.lineTo(w * .92, h * .5); }), 7, s, .9); P.traco(caminho(p => { p.moveTo(0, h * .5 - 6); p.lineTo(w * .92, h * .5 - 6); }), 4, '#ffffff', .8); P.altura(caminho(p => { p.moveTo(0, h * .5); p.lineTo(w * .92, h * .5); }), 8, .25);
  if (el === 'fogo') P.aceso(caminho(p => { for (const [x, y] of [[.22, .40], [.55, .60], [.74, .38]]) { p.moveTo(w * x, h * y); p.quadraticCurveTo(w * (x + .03), h * (y + .16), w * (x + .09), h * (y + .10)); } }), 6, .8);
  P.sulco(caminho(p => { p.moveTo(0, h * .155); p.lineTo(w * .88, h * .155); p.moveTo(0, h * .845); p.lineTo(w * .88, h * .845); }), 3); for (const y of [2, h - 2]) P.traco(caminho(p => { p.moveTo(0, y); p.lineTo(w, y); }), 7, c.traco, .8);
}
/* membrana: claro na borda, sombra perto do nó, veias e barra escura. y: do nó para fora */
function membrana(P, w, h, el, c, desp) {
  const C = P.C, [s, m, l] = c.asa; const g = C.createLinearGradient(0, 0, 0, h); for (const [k, q] of [[0, s], [.28, s], [.62, m], [1, l]]) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h); P.G.fillStyle = '#1a1a1a'; P.G.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const x = P.r(0, w), y = P.r(.1, 1) * h, t = P.r(40, 150); P.traco(caminho(p => { p.moveTo(x, y); p.quadraticCurveTo(x + P.r(-14, 14), y - t * .5, x + (w / 2 - x) * .04, y - t); }), P.r(8, 24), P.r() < .5 ? s : l, P.r(.05, .14)); }
  for (let i = 0; i < 3; i++) { const X = k => w * (i + k) / 3; /* sombra junto dos dedos */ for (const k of [0, 1]) { const g2 = C.createLinearGradient(X(k), 0, X(k ? .72 : .28), 0); g2.addColorStop(0, s + 'c0'); g2.addColorStop(1, s + '00'); C.fillStyle = g2; C.fillRect(X(0), 0, w / 3, h); }
    if (el === 'vento') { C.save(); C.translate(X(.5), h * .60); C.scale(.70, 1); { const q = caminho(p => { for (let i = 0; i <= 40; i++) { const a = 2.9 + i / 40 * 7.2, q = 46 * (1 - i / 40 * .78); p[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } }); P.traco(q, 15, s, .5); P.traco(q, 9, '#eaffb8', .95); } C.restore(); } else { const v = el === 'fogo' ? '#ffd25c' : l; const p = caminho(p => { p.moveTo(X(.30), h * .34); p.quadraticCurveTo(X(.40), h * .56, X(.46), h * .82); p.moveTo(X(.38), h * .52); p.quadraticCurveTo(X(.56), h * .58, X(.74), h * .76); p.moveTo(X(.42), h * .66); p.lineTo(X(.28), h * .78); }); P.traco(p, 11, s, .5); P.traco(p, 6, v, .95); P.altura(p, 8, .7); if (desp || el === 'fogo') { P.E.globalAlpha = desp ? .9 : .4; P.E.strokeStyle = '#fff'; P.E.lineWidth = 8; P.E.stroke(p); P.E.globalAlpha = 1; } } }
  if (desp) { const e = P.E.createLinearGradient(0, h * .45, 0, h); e.addColorStop(0, '#000'); e.addColorStop(1, '#444'); P.E.globalCompositeOperation = 'lighter'; P.E.fillStyle = e; P.E.fillRect(0, h * .45, w, h); P.E.globalCompositeOperation = 'source-over'; }
  P.traco(caminho(p => { p.moveTo(0, h - 5); p.lineTo(w, h - 5); }), 15, c.traco);
}
function pena(P, w, h, c) {
  const C = P.C, [s, m, l] = c.asa; const g = C.createLinearGradient(0, 0, w, 0); for (const [k, q] of [[0, s], [.25, m], [.7, l], [1, m]]) g.addColorStop(k, q); C.fillStyle = g; C.fillRect(0, 0, w, h); const g2 = C.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#ffffff60'); g2.addColorStop(.5, '#ffffff00'); g2.addColorStop(1, s + 'a0'); C.fillStyle = g2; C.fillRect(0, 0, w, h); P.G.fillStyle = '#222'; P.G.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) for (const d of [-1, 1]) { const x = w * i / 26; P.traco(caminho(p => { p.moveTo(x, h / 2); p.quadraticCurveTo(x + 34, h / 2 + d * h * .28, x + 78, h / 2 + d * h * .5); }), 3.5, s, .6); } P.traco(caminho(p => { p.moveTo(0, h / 2); p.lineTo(w * .96, h / 2); }), 9, c.friso[1], .95); P.altura(caminho(p => { p.moveTo(0, h / 2); p.lineTo(w, h / 2); }), 9, .7);
  for (const y of [3, h - 3]) P.traco(caminho(p => { p.moveTo(w * .03, y); p.lineTo(w, y); }), 22, c.traco, .95); P.traco(caminho(p => { p.moveTo(w - 4, 0); p.lineTo(w - 4, h); }), 18, c.traco);
}
function pano(P, w, h, el, c, capa) {
  const [s, m, l] = c.pano, C = P.C; P.base(c.pano, .06, 1.55, 1.2);
  const n = capa ? 15 : 6; for (let i = 0; i <= n; i++) { const x = w * i / n + P.r(-8, 8), a = P.r(.5, 1); P.traco(caminho(p => { p.moveTo(w * .5 + (x - w * .5) * .82, 0); p.quadraticCurveTo(x + P.r(-14, 14), h * .5, x, h); }), P.r(12, 26) * (capa ? 1 : .8), i % 2 ? s : l, (i % 2 ? .55 : .30) * a); P.altura(caminho(p => { p.moveTo(w * .5 + (x - w * .5) * .82, 0); p.lineTo(x, h); }), 16, i % 2 ? .40 : .58); }
  
  C.fillStyle = P.grad([c.traco + 'cc', c.traco + '00'], 0, 0, 0, h * .16); C.fillRect(0, 0, w, h * .16);
  const rasga = el === 'agua' || el === 'fogo' || el === 'escuridao' || el === 'vento' && capa;
  if (rasga) { const p = new Path2D(), y0 = h * (capa ? .70 : .74); let x = 0; p.moveTo(-5, h + 5); p.lineTo(-5, y0 + h * .2); const N = capa ? 17 : 6; for (let i = 0; i <= N; i++) { const k = i / N, fora = capa ? abs(k * 2 - 1) : 0; const fundo = i % 2 ? P.r(.72, 1.02) : P.r(-.05, .42); x = w * k; p.lineTo(x, y0 + (h - y0) * (fundo * (.75 + .25 * fora) + .10 * fora)); if (i < N && i % 2) { p.lineTo(x + w / N * .32, y0 + (h - y0) * P.r(.45, .62)); } } p.lineTo(w + 5, h + 5); p.closePath();
    if (el === 'brasa') { P.aceso(p, 12, 1); for (let i = 0; i < (capa ? 12 : 4); i++) { const q = new Path2D(), x = P.r(.06, .94) * w, y = P.r(.35, .72) * h, r = P.r(6, 17); q.ellipse(x, y, r * .7, r, .3, 0, 7); P.aceso(q, 6); C.fillStyle = '#000'; C.globalCompositeOperation = 'destination-out'; C.fill(q); C.globalCompositeOperation = 'source-over'; } } else { P.traco(p, 20, s, .9); P.traco(p, 9, c.traco); }
    C.fillStyle = '#000'; C.globalCompositeOperation = 'destination-out'; C.fill(p); C.globalCompositeOperation = 'source-over'; if (capa) for (const e of ['e', 'd']) P.friso(P.cantos(10, 9, e), 10); }
  else { if (!capa) { /* ponta em bico */ const p = caminho(p => { p.moveTo(12, -20); p.lineTo(12, h * .76); p.lineTo(w / 2, h - 12); p.lineTo(w - 12, h * .76); p.lineTo(w - 12, -20); }); P.friso(p, 14); const f = caminho(p => { p.moveTo(-5, h * .77); p.lineTo(w / 2, h + 2); p.lineTo(w + 5, h * .77); p.lineTo(w + 5, h + 5); p.lineTo(-5, h + 5); p.closePath(); }); C.fillStyle = '#000'; C.globalCompositeOperation = 'destination-out'; C.fill(f); C.globalCompositeOperation = 'source-over';
      { const q = P.estrela(w / 2, h * .70, el === 'luz' ? 78 : 52); P.traco(q, 10, c.traco); C.fillStyle = c.friso[1]; C.fill(q); P.altura(q, 1, .74, 1); } }
    else { P.friso(P.cantos(16, 13), 16); } }
}
/* ---------- sombreado ---------- */
const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute float mt;attribute vec3 tom;uniform float t,face,traco,passa,mexe;varying vec3 vW,vN,vQ,vT;varying vec2 vU;varying float vK,vY;
void main(){int k=int(mt+.5);vK=mt;vU=uv;vT=tom;if(k==1)vU.x+=face*.125;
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
if(k==1||k==8)lz=mix(.38,1.,lz);if(k==5){lz=max(lz,.40*smoothstep(-.1,.9,-nl));if(verso)b*=vec3(.50,.50,.58);}if(k==9){/* asa: a luz atravessa */lz=max(lz,.58+.30*smoothstep(-.1,.9,-nl));if(verso)b*=vec3(.84,.84,.90);}
/* nuvem de pincel: nada fica liso */float nu=texture2D(det,vQ.xy*.9+vQ.zz*.5).r;b*=.88+.24*nu;
/* cor da sombra puxa para o céu, nunca para o cinza */
vec3 x;{vec3 Kc=mix(kc,vec3(max(kc.r,max(kc.g,kc.b))),.35);float ceu=.5+.5*N.y;vec3 luz=Kc*lz*1.10+mix(sc,cc,ceu)*mix(.50,.30,lz)*mix(.5,1.,ao);vec3 tom=mix(somb*1.05,vec3(1.),smoothstep(0.,.85,lz*mix(.55,1.,ao)));luz*=mix(.70,1.,smoothstep(0.,1.1,vY));x=b*tom*luz;
if(k==1||k==8)x=b*.9;
/* metal: faixa de céu refletida, como pincelada, e brilho curto */
vec3 Hh=normalize(L+V);float nh=max(0.,dot(N,Hh));vec3 R=reflect(-V,N);float m=smoothstep(.02,.62,R.y+.22*sin(R.x*4.+R.z*3.));if(k==0||k==6)x*=mix(1.,mix(.74,1.34,m),gl);
float e=pow(nh,mix(9.,64.,gl));x+=(mix(b,vec3(1.),.55)*Kc)*e*gl*.75*ao;
/* clarão de golpe perto */vec3 d=lzp-vW;float q=dot(d,d);x+=b*lzc*lzi*max(0.,dot(N,normalize(d))*.7+.3)/(1.+q*.9);
/* contorno de luz */float fr=1.-nv,rim=fr*fr*fr;float at=smoothstep(-.1,.8,dot(N,normalize(vec3(.62,.35,-.70))));x+=rc*rim*at*.75*ao*(.30+b);x+=Kc*rim*smoothstep(.2,1.,nl)*.30*(b+.1);
em+=b*A.a*(1.25+.35*sin(t*2.1+vQ.y*5.))*(k==1?1.5:1.)*(1.+.4*desp);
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
