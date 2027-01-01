/* Farol das Feras: malha do campeão (Jurados do Farol), modelada por peças a partir de arte-referencia/familia-campeao.jpg.
   Frente = +z, alto = +y, esquerda dele = +x; a espada fica na mão direita (-x). O alto do cabelo fica perto de 3,1.
   Toda peça tem um quadro próprio na folha pintada (CEL); a pintura fica em campeao-tinta.js.
   Cada ponto leva: mt (material, ver MT), tom (x: sombra, y: claro/escuro ou altura, z: extra) e até 4 ossos. */
import * as THREE from 'three';

export const MT = { comum: 0, rosto: 1, gema: 2, chama: 3, cabelo: 4, pano: 5, lamina: 6, energia: 7, pele: 8 };
/* folha de 16 x 16 quadros: x, y, largura, altura */
export const CEL = {
  rosto: [0, 0, 4, 4], peito: [0, 4, 4, 3], costas: [4, 4, 3, 3], corpo: [7, 4, 3, 3], ombro: [10, 4, 3, 3], lame: [13, 4, 3, 1.5], faixa: [13, 5.5, 3, 1.5],
  braco: [0, 7, 2, 3], avam: [2, 7, 3, 3], luva: [5, 7, 2, 2], perna: [7, 7, 2, 3], greva: [9, 7, 3, 3], bota: [12, 7, 2, 2], ponta: [14, 7, 2, 2],
  joelho: [12, 9, 2, 2], fivela: [14, 9, 2, 2], cinto: [0, 10, 4, 1], lamina: [4, 10, 8, 1], tasset: [0, 11, 2, 3], tabardo: [2, 11, 3, 5], capa: [5, 11, 5, 5],
  cabelo: [10, 11, 2, 4], cabelo2: [12, 11, 2, 4], orelha: [14, 11, 2, 2], guarda: [14, 13, 2, 2], cabo: [10, 15, 1, 1], pano: [11, 15, 2, 1], liso: [13, 15, 1, 1], gema: [14, 15, 2, 1], chifre: [0, 14, 2, 2]
};
const { sin, cos, PI, max, min, abs, sqrt, floor, hypot } = Math;
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mist = (a, b, k) => a + (b - a) * k, macio = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const so = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dif = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mv = (a, b, k) => a.map((v, i) => mist(v, b[i], k)), sino = (x, m, l) => Math.exp(-(((x - m) / l) ** 2)), semente = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* tabela [chave, ...valores] lida por curva suave na chave */
const tab = (T, y) => { const n = T.length - 1, sobe = T[n][0] > T[0][0]; let i = 0; while (i < n - 1 && (sobe ? y > T[i + 1][0] : y < T[i + 1][0])) i++; const a = T[max(0, i - 1)], b = T[i], c = T[i + 1], d = T[min(n, i + 2)], f = lim((y - b[0]) / (c[0] - b[0])), f2 = f * f, f3 = f2 * f; return b.slice(1).map((v, j) => { const k = j + 1; return .5 * (2 * v + (c[k] - a[k]) * f + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * f2 + (3 * v - a[k] - 3 * c[k] + d[k]) * f3); }); };
const bez = (a, b, c, u) => [0, 1, 2].map(i => a[i] * (1 - u) ** 2 + 2 * b[i] * u * (1 - u) + c[i] * u * u);

/* ---------- esqueleto ---------- */
export const P0 = { quadril: [0, 1.12, 0], col: [0, 1.36, 0], peito: [0, 1.66, 0], pesc: [0, 2.06, -.01], cabeca: [0, 2.19, 0], omb: [.285, 1.965, -.01], cot: [.405, 1.63, -.03], mao: [.475, 1.295, .01], punho: [.488, 1.225, .025], cox: [.118, 1.10, 0], joe: [.168, .625, .02], pe: [.195, .125, -.02], dpe: [.205, .045, .145] };
/* correntes de pano e cabelo: âncora e pontos. A física fica em campeao3d.js */
export const CORRENTES = {
  abF: ['quadril', [[0, 1.24, .150], [0, 1.02, .205], [0, .80, .225], [0, .56, .235]]],
  abE: ['quadril', [[.185, 1.25, -.05], [.262, 1.00, -.115], [.320, .73, -.175], [.365, .44, -.225]]],
  abC: ['quadril', [[0, 1.25, -.150], [0, 1.00, -.235], [0, .73, -.300], [0, .44, -.355]]],
  abD: ['quadril', [[-.185, 1.25, -.05], [-.262, 1.00, -.115], [-.320, .73, -.175], [-.365, .44, -.225]]],
  caE: ['cabeca', [[.115, 2.44, -.19], [.165, 2.20, -.29], [.195, 1.92, -.34], [.215, 1.62, -.37], [.225, 1.30, -.39]]],
  caC: ['cabeca', [[0, 2.46, -.23], [0, 2.20, -.35], [0, 1.90, -.41], [0, 1.58, -.44], [0, 1.24, -.45]]],
  caD: ['cabeca', [[-.115, 2.44, -.19], [-.165, 2.20, -.29], [-.195, 1.92, -.34], [-.215, 1.62, -.37], [-.225, 1.30, -.39]]]
};
export function ossos() {
  const p = P0, O = [['raiz', '', [0, 0, 0]], ['quadril', 'raiz', p.quadril], ['col', 'quadril', p.col], ['peito', 'col', p.peito], ['pesc', 'peito', p.pesc], ['cabeca', 'pesc', p.cabeca], ['orn', 'peito', [0, 1.95, -.30]]];
  for (const [L, s] of [['E', 1], ['D', -1]]) { const m = q => [q[0] * s, q[1], q[2]]; O.push(['omb' + L, 'peito', m(p.omb)], ['pad' + L, 'peito', m(p.omb)], ['cot' + L, 'omb' + L, m(p.cot)], ['mao' + L, 'cot' + L, m(p.mao)], ['cox' + L, 'quadril', m(p.cox)], ['joe' + L, 'cox' + L, m(p.joe)], ['pe' + L, 'joe' + L, m(p.pe)], ['dpe' + L, 'pe' + L, m(p.dpe)]); }
  O.push(['arma', 'maoD', [-p.punho[0], p.punho[1], p.punho[2]]]);
  for (const n in CORRENTES) CORRENTES[n][1].slice(0, -1).forEach((q, i) => O.push([n + (i + 1), i ? n + i : CORRENTES[n][0], q]));
  return O;
}

/* ---------- construtor ---------- */
/* na luta a fera aparece pequena: menos pontos, mesma forma */
let QD = 1; const men = (n, m) => QD === 1 || n < m ? n : max(m, 2 * Math.round(n * QD / 2));
class Malha {
  constructor(idx) { this.idx = idx; this.p = []; this.n = []; this.u = []; this.t = []; this.m = []; this.bi = []; this.bw = []; this.i = []; }
  /* f(u, v) devolve { p, uv, ao, g, x, w }. o: { id, c: quadro, fecha: v dá a volta, polo: [começo, fim], dentro: ponto ou função(p) de dentro, dir: para fora } */
  grade(nu, nv, f, o) {
    if (f.length < 3) { nu = men(nu, 6); nv = men(nv, 6); }
    const b0 = this.p.length / 3, N = (nu + 1) * (nv + 1), P = new Array(N), nn = new Float32Array(N * 3), at = (i, j) => i * (nv + 1) + j, R = CEL[o.c || 'liso'], mg = .035;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv, i, j); P[at(i, j)] = q.p; this.p.push(...q.p); const uv = q.uv || [j / nv, i / nu]; this.u.push((R[0] + mg + lim(uv[0]) * (R[2] - 2 * mg)) / 16, (R[1] + mg + lim(uv[1]) * (R[3] - 2 * mg)) / 16); this.t.push(q.ao ?? 1, q.g ?? .5, q.x ?? 0); this.m.push(q.id ?? o.id ?? 0); this.peso(q.w || o.w); }
    const T = [], tri = (a, b, c) => { const A = P[a], n = vet(dif(P[b], A), dif(P[c], A)); if (pt(n, n) < 1e-15) return; T.push(a, b, c); for (const k of [a, b, c]) { nn[k * 3] += n[0]; nn[k * 3 + 1] += n[1]; nn[k * 3 + 2] += n[2]; } };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); tri(a, b, c); tri(a, c, d); }
    const junta = l => { const s = [0, 0, 0]; for (const k of l) for (let c = 0; c < 3; c++) s[c] += nn[k * 3 + c]; for (const k of l) for (let c = 0; c < 3; c++) nn[k * 3 + c] = s[c]; };
    if (o.fecha) for (let i = 0; i <= nu; i++) junta([at(i, 0), at(i, nv)]);
    if (o.polo) o.polo.forEach((v, e) => { if (v) junta([...Array(nv + 1)].map((_, j) => at(e ? nu : 0, j))); });
    let s = 0; for (let i = 0; i <= nu; i++) { let c = null; if (!o.dir) { if (typeof o.dentro === 'function') c = 0; else if (o.dentro) c = o.dentro; else { c = [0, 0, 0]; for (let j = 0; j < nv; j++) c = so(c, P[at(i, j)], 1 / nv); } } for (let j = 0; j <= nv; j++) { const k = at(i, j), n = nor([nn[k * 3], nn[k * 3 + 1], nn[k * 3 + 2]]); s += o.dir ? pt(n, o.dir) : pt(n, nor(dif(P[k], c === 0 ? o.dentro(P[k]) : c))); } }
    const e = s < 0 ? -1 : 1; for (let k = 0; k < N; k++) this.n.push(...nor([nn[k * 3] * e, nn[k * 3 + 1] * e, nn[k * 3 + 2] * e]));
    for (let k = 0; k < T.length; k += 3) e > 0 ? this.i.push(b0 + T[k], b0 + T[k + 1], b0 + T[k + 2]) : this.i.push(b0 + T[k], b0 + T[k + 2], b0 + T[k + 1]);
  }
  peso(w) { const l = (typeof w === 'string' ? [[w, 1]] : [...w]).filter(q => q[1] > .001).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, q) => a + q[1], 0) || 1; for (let k = 0; k < 4; k++) { this.bi.push(l[k] ? this.idx[l[k][0]] : 0); this.bw.push(l[k] ? l[k][1] / s : 0); } }
  /* chapa de armadura com espessura e borda chanfrada. S(u, v, sai) devolve o ponto; h: altura; a borda entra no corpo */
  placa(S, o) {
    const { h = .02, fundo = .018, q = .05 } = o, nu = men(o.nu, 4), nv = men(o.nv, 6), faz = n => { const l = [[0, -fundo], [0, h * .55], [q * .6, h]]; for (let i = 1; i < n; i++) l.push([mist(q, 1 - q, i / n), h]); l.push([1 - q * .6, h], [1, h * .55], [1, -fundo]); return l; }, U = faz(nu), Vv = o.fecha ? [...Array(nv + 1)].map((_, j) => [j / nv, h]) : faz(nv);
    this.grade(U.length - 1, Vv.length - 1, (_, __, i, j) => { const [u, a] = U[i], [v, b] = Vv[j], s = min(a, b), r = o.f ? o.f(u, v) : {}; return { p: S(u, v, s), uv: [v, u], ao: s < 0 ? .35 : s < h ? .8 : 1, ...r }; }, o);
  }
  /* cone curvo. chato achata um lado; faces duras quando id é gema */
  cone(b, dir, l, r, { cur = [0, 0, 0], nu = 6, nv = 6, chato = 1, id = 0, c = 'liso', w, lado = [1, 0, 0], gordo = .85, base = 1, anel = 0, g0 = .2, g1 = 1, x = 0, folha = 0, gira = 0, deita = 0 }) {
    dir = nor(dir); const ce = k => so(so(b, dir, l * k), cur, l * k * k), refe = nor(lado);
    this.grade(nu, nv, (u, v) => { const o = ce(u), d = nor(dif(ce(u + .03), ce(u - .03))), A = nor(so(refe, d, -pt(refe, d))), B = vet(d, A), a = v * 2 * PI + gira, q = r * (folha ? (.35 + 1.5 * sin(min(1, u * 1.05) * PI * .93)) * .62 * (u > .999 ? 0 : 1) : (1 - u) ** gordo * mist(base, 1, min(1, u * 3))) * (1 + anel * .012 * sin(u * anel * 6.283)); return { p: u > .999 ? o : so(so(o, A, cos(a) * q * chato), B, sin(a) * q), uv: deita ? [.1 + u * .9, v < .5 ? v * 2 : 2 - v * 2] : [v, u], ao: mist(.6, 1, min(1, u * 2)), g: deita ? (abs(v < .5 ? v * 4 - 1 : v * 4 - 3) > .7 ? 1 : .3) : mist(g0, g1, u), x, w: typeof w === 'function' ? w(u) : w }; }, { id, c, fecha: 1, polo: [0, 1] });
  }
  /* cristal lapidado: seis lados e ponta */
  cristal(b, dir, l, r, w, o = {}) { dir = nor(dir); const refe = abs(dir[1]) > .9 ? [1, 0, 0] : [0, 1, 0], A = nor(vet(dir, refe)), B = vet(dir, A), T = [[0, .72], [.55, 1], [1, 0]]; this.grade(2, 6, (u, v, i, j) => { const a = j / 6 * 2 * PI + (o.gira || 0), q = r * T[i][1]; return { p: so(so(so(b, dir, l * T[i][0]), A, cos(a) * q), B, sin(a) * q * (o.chato || 1)), uv: [v, u], g: T[i][0], w }; }, { id: MT.gema, c: 'gema', fecha: 1 }); }
  /* tubo: T(u) devolve [centro, raioA, raioB]; ref: direção do raio A */
  tubo(T, nu, nv, o) { this.grade(nu, nv, (u, v) => { const [c, ra, rb] = T(u), d = nor(dif(T(min(1, u + .03))[0], T(max(0, u - .03))[0])), A = nor(so(o.ref || [1, 0, 0], d, -pt(o.ref || [1, 0, 0], d))), B = vet(d, A), a = v * 2 * PI + (o.ini || 0), k = o.forma ? o.forma(u, a) : 1; return { p: so(so(c, A, cos(a) * ra * k), B, sin(a) * rb * k), uv: [v, u], ao: o.ao ? o.ao(u, a) : 1, g: o.g ? o.g(u) : .5, w: typeof o.w === 'function' ? o.w(u) : o.w }; }, { ...o, w: 0, fecha: 1 }); }
  /* mecha de cabelo: fita gorda com quina, da raiz à ponta. n: para fora */
  mecha(a, b, c, L, n, o = {}) {
    const nu = QD < 1 ? (o.nu > 9 ? 8 : 5) : o.nu || 7, gr = o.gr || .42; n = nor(n);
    this.grade(nu, 7, (u, v, i, j) => { const p = bez(a, b, c, u), d = nor(dif(bez(a, b, c, min(1, u + .02)), bez(a, b, c, max(0, u - .02)))), N = nor(so(n, d, -pt(n, d))), S = vet(d, N), q = L * (u > .999 ? 0 : (1 - u) ** (o.fina || .66) * (1 + .42 * sin(u * PI)) * (.82 + .18 * min(1, u * 6))), k = [-1, -.55, 0, .55, 1, .5, -.5, -1][j], e = [0, .75, 1.05, .75, 0, -.55, -.55, 0][j];
      return { p: so(so(p, S, k * q), N, e * q * gr), uv: [j < 5 ? j / 4 : (8 - j) / 4 + .0, u], ao: mist(o.ao0 ?? .62, 1, min(1, u * 2.2)) * (j > 4 ? .6 : 1), g: u, x: o.x || 0, w: typeof o.w === 'function' ? o.w(u) : o.w || 'cabeca' }; }, { id: o.id ?? MT.cabelo, c: o.cel || ((this.vezC = !this.vezC) ? 'cabelo' : 'cabelo2'), fecha: 1, polo: [0, 1] });
  }
  geo() {
    const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.u, 2); F('tom', this.t, 3); F('mt', this.m, 1); F('skinWeight', this.bw, 4);
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.bi), 4)); g.setIndex(new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}

/* ---------- tronco ---------- altura, meia largura, fundura da frente, fundura das costas */
const TR = [[1.00, .10, .085, .10], [1.06, .175, .118, .130], [1.14, .202, .132, .146], [1.25, .186, .124, .130], [1.38, .152, .108, .106], [1.50, .162, .116, .112], [1.64, .205, .142, .134], [1.78, .238, .160, .148], [1.90, .246, .150, .144], [1.99, .212, .122, .128], [2.05, .125, .092, .100], [2.10, .080, .074, .078], [2.26, .074, .072, .074]];
/* a = 0 na frente, positivo para a esquerda */
function tronco(y, a, sai = 0) { const [rx, rf, rt] = tab(TR, y), c = cos(a), s = sin(a), e = 2.35, k = 1 / (abs(c) ** e + abs(s) ** e) ** (1 / e), r = c > 0 ? rf : rt, n = nor([s / rx, 0, c / r]); return [s * rx * k + n[0] * sai, y, c * r * k + n[2] * sai]; }
const pTronco = y => y < 1.20 ? [['quadril', 1]] : y < 1.46 ? [['quadril', 1 - macio(1.20, 1.46, y)], ['col', macio(1.20, 1.46, y)]] : y < 1.72 ? [['col', 1 - macio(1.46, 1.72, y)], ['peito', macio(1.46, 1.72, y)]] : y < 2.02 ? [['peito', 1]] : [['peito', 1 - macio(2.02, 2.14, y)], ['pesc', macio(2.02, 2.14, y)]];
const eixo = p => [0, p[1], 0];

/* ---------- cabeça ---------- altura, meia largura, frente, trás */
const CB = [[2.178, .012, .150, .10], [2.190, .050, .166, .06], [2.215, .092, .178, .02], [2.255, .140, .184, -.05], [2.32, .188, .190, -.13], [2.40, .219, .194, -.19], [2.49, .231, .192, -.220], [2.59, .226, .178, -.222], [2.68, .195, .142, -.195], [2.75, .135, .088, -.135], [2.79, .062, .030, -.065], [2.80, .004, -.015, -.020]];
export const OLHO_Y = 2.385;
function cranio(y, a, sai = 0) {
  const [w, f, t] = tab(CB, y), c = cos(a), s = sin(a), e = c > 0 ? 2.5 : 2.1, k = 1 / (abs(c) ** e + abs(s) ** e) ** (1 / e), m = min(0, f - .02), r = c > 0 ? f - m : m - t; const x = s * w * k; let z = m + c * max(.004, r) * k;
  if (c > 0) { z += .026 * sino(y, 2.300, .020) * sino(x, 0, .020) + .012 * sino(y, 2.335, .040) * sino(x, 0, .016) - .015 * (sino(x, .10, .05) + sino(x, -.10, .05)) * sino(y, 2.385, .034) + .006 * sino(y, 2.247, .010) * sino(x, 0, .032) - .005 * sino(y, 2.272, .009) * sino(x, 0, .03); }
  const n = nor([s / w, .0, c / max(.02, r)]); return [x + n[0] * sai, y + (y > 2.62 ? sai * macio(2.62, 2.80, y) : 0), z + n[2] * sai];
}
function cabeca(M, X) {
  M.grade(30, 40, (u, v) => { const y = 2.178 + .622 * (u < .5 ? .5 * (2 * u) ** 1.12 : u), a = (v - .5) * 2 * PI, p = cranio(y, a), fr = cos(a); return { p, uv: [lim(.5 + p[0] / .56, .01, .99), 1 - (p[1] - 2.16) / .66], ao: mist(.55, 1, macio(-.35, .25, fr)) * mist(.75, 1, macio(2.18, 2.24, y)), g: fr > 0 ? 1 : 0 }; }, { id: MT.rosto, c: 'rosto', w: 'cabeca', fecha: 1, polo: [1, 1], dentro: [0, 2.48, -.02] });
  /* orelhas pontudas */
  for (const s of [1, -1]) M.grade(7, 10, (u, v) => { const a = v * 2 * PI, l = .058 * (1 - u ** 1.7) * (.72 + .8 * sin(min(1, u * 1.6) * PI * .5)), c = [s * (.205 + .185 * u + .015 * sin(u * PI)), 2.365 + .115 * u + .015 * sin(u * PI), -.015 - .115 * u], up = [-s * .32, .92, .10], ft = [s * .25, .02, .96], g = .016 * (1 - u * .7) * (cos(a) > .2 || 1); let p = so(so(c, up, sin(a) * l), ft, cos(a) * g); if (cos(a) > .3) p = so(p, ft, -.020 * (1 - u) * (1 - abs(sin(a)) ** 2)); return { p, uv: [.5 + .5 * sin(a) * (cos(a) > 0 ? 1 : .98), u], ao: cos(a) > 0 ? .9 : .8, g: cos(a) > 0 ? 1 : 0 }; }, { id: MT.pele, c: 'orelha', w: 'cabeca', fecha: 1, polo: [0, 1] });
  cabelo(M, X);
}
/* direção no cranio e ponto na superfície: az 0 = frente, + = esquerda; el = altura */
const noCranio = (az, el, sai = 0) => { const c = [0, 2.50, -.02], d = [sin(az) * cos(el), sin(el), cos(az) * cos(el)]; return so(c, d, 1 / sqrt((d[0] / .238) ** 2 + (d[1] / .305) ** 2 + (d[2] / (d[2] > 0 ? .205 : .215)) ** 2) + sai); }, dirDe = (az, el) => [sin(az) * cos(el), sin(el), cos(az) * cos(el)];
function cabelo(M, X) {
  const R = semente(X.seed || 11), r = (a, b) => a + (b - a) * R(), H = X.cabelo, pesoCa = (u, x) => { const t = lim(u * 4.2 - .15, 0, 3.999), i = floor(t), f = macio(.25, 1, t - i), lado = lim(abs(x) / .17), L = x > 0 ? 'caE' : 'caD', w = [], poe = (n, k) => { if (u < .06) w.push(['cabeca', k]); else { w.push([n + (i + 1), k * (1 - (i < 3 ? f : 0))]); if (i < 3) w.push([n + (i + 2), k * f]); } }; poe(L, lado); poe('caC', 1 - lado); return w; };
  /* touca: cobre o cranio por baixo das mechas */
  const linha = a => { const q = abs(a); return q < .95 ? 2.615 + .045 * sino(q, 0, .16) - .02 * macio(.4, .95, q) : q < 1.5 ? mist(2.595, 2.44, macio(.95, 1.5, q)) : mist(2.44, 2.215, macio(1.5, 2.3, q)); };
  M.grade(12, 30, (u, v) => { const a = (v - .5) * 2 * PI, y = mist(linha(a), 2.80, u), p = cranio(y, a, u > .97 ? .018 : .006 + .018 * macio(0, .25, u)); return { p, uv: [(v * 5) % 1, 1 - u * .6], ao: mist(.45, .8, u), g: .15 + .2 * (1 - u) }; }, { id: MT.cabelo, c: 'cabelo', w: 'cabeca', fecha: 1, polo: [0, 1], dentro: [0, 2.48, -.02] });
  const mecha = (a, b, c, L, n, o) => M.mecha(a, b, c, L, n, o), esp = H !== 'caido';
  for (const s of [1, -1]) {
    if (esp) { /* franja aberta no meio, varrida para os lados, e mecha na frente da orelha */
      mecha([.012 * s, 2.735, .115], [.085 * s, 2.70, .275], [.178 * s, 2.462, .232], .056, [0, .25, 1], { ao0: .8 });
      mecha([.045 * s, 2.755, .105], [.200 * s, 2.72, .235], [.268 * s, 2.375, .158], .066, [.5 * s, .2, .85], { ao0: .8 });
      mecha([.125 * s, 2.72, .070], [.285 * s, 2.62, .130], [.262 * s, 2.225, .125], .058, [.85 * s, .1, .5], { ao0: .75 });
      mecha([.170 * s, 2.64, .030], [.300 * s, 2.50, .055], [.300 * s, 2.30, .020], .050, [1 * s, 0, .25], { ao0: .7 });
    } else { /* franja caída entre os olhos e mechas compridas à frente dos ombros */
      mecha([.02 * s, 2.755, .100], [(s > 0 ? .10 : -.03), 2.71, .275], [(s > 0 ? .020 : -.075), 2.490, .250], .054, [0, .2, 1], { ao0: .85, nu: 9 });
      mecha([.050 * s, 2.755, .095], [.170 * s, 2.71, .265], [(s > 0 ? .165 : -.185), 2.500, .228], .058, [.25 * s, .2, 1], { ao0: .85, nu: 9 });
      mecha([.085 * s, 2.755, .080], [.265 * s, 2.70, .205], [.262 * s, 2.29, .165], .070, [.6 * s, .1, .8], { ao0: .8 });
      const lw = u => u < .5 ? 'cabeca' : [['cabeca', 1 - macio(.5, 1, u) * .75], ['peito', macio(.5, 1, u) * .75]];
      mecha([.150 * s, 2.68, .050], [.330 * s, 2.35, .160], [.190 * s, 1.80, .235], .056, [.8 * s, 0, .6], { ao0: .75, nu: 10, w: lw });
      mecha([.180 * s, 2.62, .020], [.335 * s, 2.30, .080], [.262 * s, 1.96, .180], .050, [1 * s, 0, .3], { ao0: .7, nu: 9, w: lw });
    }
  }
  /* topete e coroa: espinhos grandes para cima e para trás */
  const cresce = X.desp ? .94 : .80, ponta = (az, el, l, L, d, cur, o) => { const b = noCranio(az, el, -.035), n = dirDe(az, el), e = nor(d); mecha(b, so(so(b, e, l * .5), n, l * (o && o.ar || .16)), so(so(b, e, l), cur, l), L, so(n, e, -.2), o); };
  const sob = esp ? 1 : .80;
  for (const [az, el, l, L, dx, dy, dz] of [[.05, .95, .30, .058, .16, .85, -.45], [.42, .92, .40, .060, .40, .92, -.62], [-.42, .92, .50, .064, -.10, 1, -.50], [-.15, 1.15, .56, .066, .10, 1, -.72], [.85, .85, .30, .056, .52, .62, -.80], [-.85, .85, .40, .060, -.42, .74, -.78], [-.60, 1.05, .28, .046, -.42, .95, -.35], [.62, 1.05, .26, .046, .50, .90, -.40], [0, 1.35, .54, .070, .02, .74, -.95], [2.2, 1.12, .48, .068, .26, .56, -1], [-2.2, 1.12, .56, .070, -.24, .66, -1], [1.25, .70, .24, .044, .55, .34, -.85], [-1.25, .70, .30, .046, -.58, .42, -.80]]) ponta(az, el, l * sob * cresce, L, [dx, dy + (esp ? 0 : -.10), dz], [dx * .30, esp ? .02 : -.10, -.22], { ar: .24, x: 1, nu: 9 });
  for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1, az = PI + k * 1.75, el = .52 + .12 * (i % 2), d = dirDe(az, .35 + .15 * (i % 2)); ponta(az, el, r(.34, .54) * (esp ? 1 : .86) * cresce, r(.058, .078), so([d[0] * .72, d[1], d[2]], [0, .20, -.95]), [d[0] * .10, esp ? .10 : -.20, -.06], { ar: .20, x: 1, nu: 8 }); }
  for (let i = 0; i < 8; i++) { const k = i / 7 * 2 - 1, az = PI + k * 1.62, d = dirDe(az, 0); ponta(az, .10 + .1 * (i % 2), r(.26, .42) * (esp ? 1 : .9), r(.052, .070), so([d[0] * .66, 0, d[2]], [0, -.14, -.90]), [0, esp ? .04 : -.36, 0], { ar: .16, nu: 8 }); }
  for (let i = 0; i < 6; i++) { const k = i / 5 * 2 - 1, az = PI + k * 1.25, d = dirDe(az, 0); ponta(az, -.38, r(.20, .27), r(.050, .062), so(esc(d, .6), [0, -.72, -.10]), [0, -.12, 0], { ar: .06, ao0: .5 }); }
  /* juba comprida, presa às correntes */
  if (X.juba) { const n = 15, L = X.juba; for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, f = i % 3, x0 = k * .165, y1 = mist(2.50, 1.30, L * [1, .80, .92][f]) + abs(k) * .12, zf = -.17 - .06 * (1 - k * k); mecha([x0, 2.50 - .05 * abs(k), zf], [k * .27, mist(2.50, y1, .55), -.40 - .04 * f], [k * .29 + r(-.03, .03), y1, -.36 - .03 * f], r(.074, .092), [k * .8, .1, -1], { nu: 13, gr: .30, ao0: .55, w: u => pesoCa(u * L, x0 * .7 + k * .05) }); } }
}

/* ---------- roupa e armadura ---------- */
function corpo(M, X) {
  M.grade(26, 28, (u, v) => { const y = 1.00 + 1.24 * u, a = (v - .5) * 2 * PI; return { p: tronco(y, a), uv: [v, 1 - u], ao: mist(.6, 1, macio(1.02, 1.2, y)) * mist(1, .5, macio(2.05, 2.18, y)), w: pTronco(y) }; }, { c: 'corpo', fecha: 1, polo: [1, 0], dentro: eixo });
  /* peitoral: decote, cava do braço e bico embaixo */
  const cima = a => { const q = abs(a); return q < .55 ? 1.985 + .040 * macio(0, .55, q) : mist(2.025, 1.80, macio(.55, 1.42, q)); }, baixo = a => { const q = abs(a); return 1.475 + .115 * macio(0, .62, q) - .035 * macio(.7, 1.5, q); };
  M.placa((u, v, s) => { const a = (v - .5) * 2.96, y = mist(cima(a), baixo(a), u), x = abs(a); return so(tronco(y, a, s), [0, 0, 1], .020 * sino(x, .55, .38) * sino(y, 1.82, .10) + .014 * sino(a, 0, .10) * sino(y, 1.72, .22)); }, { nu: 9, nv: 16, h: .030, c: 'peito', w: 'peito', dentro: eixo });
  M.placa((u, v, s) => { const a = PI + (v - .5) * 2.96, q = abs(a - PI), y = mist(q < .6 ? 2.035 : mist(2.035, 1.80, macio(.6, 1.42, q)), 1.50 + .10 * macio(0, .8, q), u); return tronco(y, a, s); }, { nu: 7, nv: 12, h: .028, c: 'costas', w: 'peito', dentro: eixo });
  /* lâminas da barriga, uma sobre a outra */
  if (X.barriga) for (let i = 0; i < 3; i++) M.placa((u, v, s) => { const a = (v - .5) * (2.1 - i * .25), y0 = 1.555 - i * .080, q = abs(v - .5) * 2, y = mist(y0 + .045 * q, y0 - .098 + .050 * q, u); return tronco(y, a, s + .006 * (3 - i)); }, { nu: 2, nv: 8, h: .016, c: 'lame', w: pTronco(1.50 - i * .08), dentro: eixo });
  /* gola */
  if (X.cachecol) { const Rr = semente(5); for (let i = 0; i < 3; i++) { const y0 = 2.005 + i * .045, rr = [.150, .138, .118][i], gr = [.046, .042, .036][i]; M.grade(26, 9, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, on = .010 * sin(a * 3 + i * 2) + .006 * sin(a * 7 + i), R = rr * (1 + .10 * sin(a) ** 2), c = [sin(a) * R * 1.12, y0 + on - .030 * cos(a) - .012 * i * cos(a), cos(a) * R * .92 + .012]; const n = [sin(a), 0, cos(a)]; return { p: so(so(c, n, cos(b) * gr * (1 + .15 * sin(a * 5 + i))), [0, 1, 0], sin(b) * gr * .85), uv: [(u * 3) % 1, .5 + .45 * sin(b)], ao: .62 + .38 * lim(.5 + .5 * sin(b) + .3 * cos(b)), w: [['peito', .7], ['pesc', .3]] }; }, { id: MT.pano, c: 'pano', fecha: 1, dentro: null }); }
    M.mecha([.10, 2.0, .10], [.13, 1.93, .22], [.115, 1.70, .215], .045, [0, .1, 1], { w: 'peito', id: MT.pano, cel: 'pano' }); } /* e a ponta do cachecol */
  else M.placa((u, v, s) => { const a = .30 + v * (2 * PI - .60), y = mist(2.150 + .035 * cos(a - PI) * .5, 2.005, u), r = mist(.128, .150, u) + s; return [sin(a) * r * 1.10, y + .02 * macio(.8, .3, abs(sin(a / 2))), cos(a) * r * .92 - .005]; }, { nu: 3, nv: 16, h: .012, fundo: .010, c: 'faixa', w: [['peito', .75], ['pesc', .25]], dentro: eixo });
  /* joia do peito */
  const pz = tronco(1.80, 0, .055); if (X.joia === 'losango') { losango(M, [0, 1.815, pz[2] + .004], [0, 0, 1], .046, .090, .030, 'peito', 1); }
  else if (X.joia === 'sol') { M.grade(5, 14, (u, v) => { const a = v * 2 * PI; return { p: [cos(a) * .040 * (1 - u), 1.80 + sin(a) * .040 * (1 - u), pz[2] - .012 + .030 * sin(u * PI / 2)], uv: [.5 + .3 * cos(a) * (1 - u), .5 + .3 * sin(a) * (1 - u)], g: u }; }, { id: MT.gema, c: 'gema', w: 'peito', fecha: 1, polo: [0, 1], dir: [0, 0, 1] }); }
  else { const t = tronco(1.60, 0, .036); losango(M, [0, 1.60, t[2] + .012], [0, 0, 1], .050, .070, .022, 'peito', 0); losango(M, [0, 1.60, t[2] + .024], [0, 0, 1], .026, .040, .018, 'peito', 1); }
  /* cinto e fivela */
  M.placa((u, v, s) => { const a = (v - .5) * 2 * PI; return tronco(mist(1.325, 1.232, u) - .020 * cos(a), a, s + .008); }, { nu: 2, nv: 30, h: .020, c: 'cinto', w: [['quadril', .85], ['col', .15]], fecha: 1, dentro: eixo });
  const f = tronco(1.26, 0, .030); losango(M, [0, 1.262, f[2]], [0, .02, 1], .096, .092, .026, 'quadril', 0, 'fivela'); losango(M, [0, 1.264, f[2] + .014], [0, .02, 1], .042, .056, .026, 'quadril', 1);
  /* saiote de placas dos lados: duas camadas */
  for (const s of [1, -1]) for (let k = 0; k < 2; k++) M.placa((u, v, h) => { const a = s * (1.18 + (v - .5) * 1.25 + k * .10), pon = 1 - (2 * abs(v - .42)) ** 1.8 * .55, y = mist(1.262 - k * .05, 1.262 - (k ? .36 : .26) * pon, u); const q = tronco(max(1.13, y), a, h + .020 + (k ? 0 : .016) + .060 * u * u); q[1] = y; return q; }, { nu: 5, nv: 7, h: .016, c: 'tasset', dentro: eixo, f: u => ({ w: [['quadril', 1 - u * .55], ['cox' + (s > 0 ? 'E' : 'D'), u * .55]] }) });
  /* panos: frente e abas do casaco */
  const cor = (n, t) => { const i = min(2, floor(t)), f = macio(.35, 1, t - i); return i < 2 ? [[n + (i + 1), 1 - f], [n + (i + 2), f]] : [[n + 3, 1]]; }, pega = (n, t) => { const P = CORRENTES[n][1], i = min(2, floor(t)), f = t - i; return mv(P[i], P[i + 1], f); };
  const lf = X.tabardo; M.grade(14, 8, (u, v) => { const k = (v - .5) * 2, t = u * 3 * lf, c = pega('abF', min(3.5, t)), larg = mist(.098, .128, u); return { p: [k * larg, c[1], c[2] - .035 * k * k + .012 * sin(k * 5 + u * 3) * u], uv: [v, u], ao: mist(.55, 1, macio(0, .22, u)), g: u, w: cor('abF', min(2.99, t)) }; }, { id: MT.pano, c: 'tabardo', dir: [0, 0, 1] });
  const lc = X.capa; M.grade(16, 30, (u, v) => { const k = (v - .5) * 2, ka = abs(k), L = k > 0 ? 'abE' : 'abD', t = u * 3 * lc * (1 - .10 * (1 - ka)), a = PI - k * (PI - .98), T = min(3.6, t), base = tronco(1.255, a, .022), i = min(2, floor(T)), f = T - i, P = CORRENTES[L][1], q = mv(P[i], P[i + 1], f), fl = (P[0][1] - q[1]); /* abre em sino, com pregas */
    const r = 1 + fl * (.95 + .10 * sin(k * 15)) * mist(.9, 1.05, ka), w = []; const m = lim((ka - .06) / .55); for (const [n, z] of cor(L, min(2.99, t))) w.push([n, z * m]); for (const [n, z] of cor('abC', min(2.99, t))) w.push([n, z * (1 - m)]);
    return { p: [base[0] * r, 1.255 - fl, base[2] * r - fl * .10], uv: [v, u], ao: mist(.5, 1, macio(0, .2, u)) * (.86 + .14 * sin(k * 15)), g: u, w }; }, { id: MT.pano, c: 'capa', dentro: eixo });
}
/* losango em relevo: moldura (0) ou pedra (1) */
function losango(M, c, n, lx, ly, h, w, gema, cel) { n = nor(n); const B = nor(vet(n, abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), A = vet(n, B), X = esc(B, -1), T = gema ? [[1, -.35], [.96, .25], [.45, 1], [0, 1.12]] : [[1, -.5], [1, .5], [.86, 1], [0, 1]];
  M.grade(3, 16, (u, v, i) => { const a = v * 2 * PI, ca = cos(a), sa = sin(a), q = T[i][0] / (abs(ca) + abs(sa)); return { p: so(so(so(c, X, ca * q * lx), A, sa * q * ly), n, h * T[i][1]), uv: [.5 + .5 * ca * q, .5 - .5 * sa * q], g: 1 - T[i][0], ao: i ? 1 : .6, w }; }, { id: gema ? MT.gema : 0, c: gema ? 'gema' : cel || 'guarda', fecha: 1, polo: [0, 1], dir: n }); }

function braco(M, X, s) {
  const L = s > 0 ? 'E' : 'D', m = q => [q[0] * s, q[1], q[2]], S = m(P0.omb), C = m(P0.cot), W = m(P0.mao), F = m(P0.punho), on = 'omb' + L, cn = 'cot' + L, mn = 'mao' + L, pn = 'pad' + L;
  const du = nor(dif(C, S)), df = nor(dif(W, C));
  /* manga, com o cotovelo dobrando macio */
  M.tubo(u => { const t = u * 2, p = t < 1 ? mv(S, C, t) : mv(C, W, t - 1), r = tab([[0, .078], [.35, .074], [.8, .060], [1, .059], [1.3, .060], [2, .044]], t)[0]; return [p, r, r * 1.05]; }, 16, 12, { c: 'braco', polo: [1, 0], w: u => { const k = macio(.40, .60, u); return u < .08 ? [['peito', .4], [on, .6]] : [[on, 1 - k], [cn, k]]; } });
  /* braçadeira: abre no cotovelo com uma ponta do lado de fora */
  const lado = [s, 0, -.25]; M.placa((u, v, h) => { const a = v * 2 * PI, fora = max(0, cos(a)), t = mist(.16 - .30 * fora ** 3 * (X.desp ? 1.35 : 1), .985, u), c = so(C, dif(W, C), t), r = tab([[-.3, .100], [0, .088], [.25, .078], [.7, .060], [1, .063]], t)[0] + h, A = nor(so(lado, df, -pt(lado, df))), B = vet(df, A); return so(so(c, A, cos(a) * r * (1 + .10 * fora)), B, sin(a) * r); }, { nu: 6, nv: 18, h: .010, fundo: .012, c: 'avam', w: cn, fecha: 1 });
  /* punho fechado: palma, quatro dedos enrolados no cabo (eixo z) e polegar */
  M.grade(6, 10, (u, v) => { const a = v * 2 * PI, k = sin(u * PI) ** .45, q = 1 / (abs(cos(a)) ** 3 + abs(sin(a)) ** 3) ** (1 / 3); return { p: [F[0] + s * .018 + cos(a) * .034 * k * q, F[1] + .062 - .120 * u, F[2] + sin(a) * .050 * k * q], uv: [v, u * .5], w: mn }; }, { c: 'luva', fecha: 1, polo: [1, 1] });
  for (let i = 0; i < 4; i++) { const z = F[2] + (i - 1.5) * -.0245, r = .0150 - .0008 * i, q = [[.040, -.022], [.030, -.056], [-.002, -.066], [-.034, -.050], [-.038, -.012], [-.016, .006]].map(([x, y]) => [F[0] + s * x, F[1] + y, z]); M.tubo(u => { const t = u * 5, k = min(4, floor(t)); return [mv(q[k], q[k + 1], t - k), r * (u > .97 ? .5 : 1), r]; }, 9, 6, { c: 'luva', w: mn, ref: [0, 0, 1], polo: [0, 1], g: () => .8, ao: (u, a) => .72 + .28 * cos(a) ** 2 }); }
  { const q = [[-.004, .040, .030], [-.036, .022, .050], [-.050, -.010, .046], [-.040, -.036, .034]].map(p => [F[0] + s * p[0], F[1] + p[1], F[2] + p[2]]); M.tubo(u => { const t = u * 3, k = min(2, floor(t)); return [mv(q[k], q[k + 1], t - k), .0175 * (u > .95 ? .55 : 1), .0165]; }, 7, 6, { c: 'luva', w: mn, ref: [0, 0, 1], polo: [1, 1] }); }
  /* ombreira: três chapas abauladas, a de cima com aba levantada para o pescoço */
  const k = X.ombro * (X.desp ? 1.16 : 1), O = [S[0] + s * .020, S[1] - .005, S[2]], dom = (R, f0, f1, tt, bico, aba) => (u, v, h) => { const th = (v - .5) * 2, q = 1 - (abs(th) ** 2.2) * bico, f = mist(f0, mist(f0, f1, .62 + .38 * q), u), t = th * tt * mist(.78, 1, macio(0, .5, u)), r = R * k * (1 + .13 * u ** 3 + aba * (1 - macio(0, .16, u))) + h; return [O[0] + s * (sin(f) * cos(t) * r * 1.04 - .012), O[1] + cos(f) * cos(t) * r * .98, O[2] + sin(t) * r * 1.02]; };
  M.placa(dom(.158, 1.42, 2.02, 1.15, .7, 0), { nu: 3, nv: 9, h: .012, c: 'lame', w: pn, dentro: O });
  M.placa(dom(.172, .98, 1.68, 1.22, .7, 0), { nu: 3, nv: 9, h: .014, c: 'lame', w: pn, dentro: O });
  M.placa(dom(.188, -.62, 1.22, 1.28, .75, .16), { nu: 8, nv: 12, h: .018, c: 'ombro', w: pn, dentro: O });
  /* medalhão de prender a capa */
  { const c = [S[0] - s * .055, S[1] - .035, S[2] + .182 * k], n = [-s * .28, .12, 1]; losango(M, c, n, .050, .056, .018, 'peito', 0); losango(M, so(c, nor(n), .012), n, .026, .032, .018, 'peito', 1); }
  X.enfeite(M, s, { O, pn, cn, C, W, k, L });
}
function perna(M, X, s) {
  const L = s > 0 ? 'E' : 'D', m = q => [q[0] * s, q[1], q[2]], H = m(P0.cox), J = m(P0.joe), A = m(P0.pe), D = m(P0.dpe), cx = 'cox' + L, jo = 'joe' + L, pe = 'pe' + L, dp = 'dpe' + L;
  M.tubo(u => { const t = u * 2, p = t < 1 ? mv(so(H, [0, .03, 0]), J, t) : mv(J, A, t - 1), r = tab([[0, .116], [.3, .118], [.8, .088], [1, .080], [1.3, .076], [2, .050]], t)[0]; return [so(p, [0, 0, 1], -.018 * sino(t, 1.3, .25)), r, r * 1.05]; }, 20, 14, { c: 'perna', polo: [1, 0], w: u => { const k = macio(.41, .59, u); return u < .14 ? [['quadril', .5 - u * 3], [cx, .5 + u * 3]] : [[cx, 1 - k], [jo, k]]; } });
  /* greva com quina na canela */
  M.placa((u, v, h) => { const a = (v - .5) * 2 * PI, fr = max(0, cos(a)), t = mist(.13 - .07 * fr ** 4, .93, u), c = so(J, dif(A, J), t), r = tab([[0, .098], [.2, .094], [.45, .092], [.8, .064], [1, .072]], t)[0] + h + .016 * sino(a, 0, .22) * (1 - u * .5) + .014 * macio(.86, 1, u); return [c[0] + sin(a) * r, c[1], c[2] + cos(a) * r * 1.06 - .008 * (cos(a) < 0)]; }, { nu: 8, nv: 20, h: .010, fundo: .012, c: 'greva', w: jo, fecha: 1 });
  /* joelheira lapidada com moldura */
  { const c = so(J, [s * .004, .020, .082]), n = [s * .10, .10, 1], w = [[jo, .55], [cx, .45]]; losango(M, so(c, [0, 0, -.022]), n, .092, .132, .036, w, 0); const T = [[1, 0], [.62, .8], [0, 1.25]], q = nor(n), B = nor(vet([0, 1, 0], q)), Y = vet(q, B); M.grade(2, 6, (u, v, i, j) => { const a = j / 6 * 2 * PI + PI / 6, r = T[i][0]; return { p: so(so(so(so(c, q, .010), B, cos(a) * r * .066), Y, sin(a) * r * .088), q, .036 * T[i][1]), uv: [.5 + .5 * cos(a) * r, .5 - .5 * sin(a) * r], g: i / 2, w }; }, { id: X.pedraJoelho ? MT.gema : 0, c: X.pedraJoelho ? 'gema' : 'joelho', fecha: 1, dir: q }); }
  /* bota: cano em sino, lâminas no peito do pé e bico */
  M.placa((u, v, h) => { const a = v * 2 * PI, y = mist(.205, .085, u), r = mist(.066, .094, u ** 1.5) + h; return [A[0] + sin(a) * r, y, A[2] + cos(a) * r * 1.15 + .01]; }, { nu: 3, nv: 14, h: .010, fundo: .010, c: 'faixa', w: [[jo, .4], [pe, .6]], fecha: 1 });
  const PF = [[-.115, .030, .075, 0], [-.085, .066, .100, 0], [-.02, .076, .130, 0], [.05, .080, .118, 0], [.12, .080, .088, 0], [.19, .070, .066, 0], [.25, .046, .046, 0], [.295, .018, .024, 0], [.31, .002, .012, 0]];
  M.grade(22, 14, (u, v) => { const z = -.115 + .425 * u, [w, h] = tab(PF, z), a = v * 2 * PI, c = cos(a), e = sin(a), deg = z > -.02 && z < .20 ? .006 * ((z + .02) / .055 % 1) : 0, x = s * (.006 + .05 * macio(.05, .31, z)); return { p: [A[0] + x + c * (w + deg) * (e < 0 ? 1.04 : 1), max(0, e) ** .8 * (h + deg) + .012 * (e >= 0), z + .0], uv: [v, u], ao: e < .05 ? .35 : .75 + .25 * e, id: 0, w: [[pe, 1 - macio(.09, .17, z)], [dp, macio(.09, .17, z)]] }; }, { c: 'bota', fecha: 1, polo: [1, 1], dentro: p => [A[0], .05, p[2]] });
  M.grade(8, 12, (u, v) => { const z = .165 + .152 * u, [w, h] = tab(PF, z), a = -.08 + v * (PI + .16), g = .010 * (u < .999); return { p: [A[0] + s * (.006 + .05 * macio(.05, .31, z)) + cos(a) * (w + g), max(.004, sin(a) ** .8 || 0) * (h + g) + .014 + .010 * sino(a, PI / 2, .3), z], uv: [v, u], w: dp }; }, { c: 'ponta', dentro: p => [A[0], .02, p[2]] });
}

/* ---------- espada ---------- osso arma: cabo no eixo y, lâmina para cima */
export const ARMA = d => ({ base: .15, ponta: d ? 1.72 : 1.50 });
function espada(M, X) {
  const [ox, oy, oz] = [-P0.punho[0], P0.punho[1], P0.punho[2]], q = (x, y, z) => [ox + x, oy + y, oz + z], D = X.desp, { ponta } = ARMA(D), e = D ? 1.36 : 1.18, w = 'arma';
  /* lâmina: entrada estreita, gancho, corpo largo e ponta em bisel */
  const PER = [[.10, .040], [.165, .046], [.185, .088], [.235, .076], [.40, .080], [.75, .083], [1.10, .080], [1.215, .078], [1.42, .0]], l = PER.map(([y, r]) => [y < .3 ? y : mist(.3, ponta, (y - .3) / 1.12), r * e]), rr = y => { let i = 0; while (i < l.length - 2 && y > l[i + 1][0]) i++; return mist(l[i][1], l[i + 1][1], lim((y - l[i][0]) / (l[i + 1][0] - l[i][0]))); }, ys = [.10, .165, .185, .235, .32, .45, .6, .75, .9, 1.02, 1.12, 1.215, 1.27, 1.33, 1.38, 1.42].map(y => y < .3 ? y : mist(.3, ponta, (y - .3) / 1.12));
  for (const f of [1, -1]) M.grade(ys.length - 1, 6, (u, v, i, j) => { const k = [-1, -.70, -.62, 0, .62, .70, 1][j], y = ys[i], r = rr(y), g = [0, .022, .015, .017, .015, .022, 0][j] * min(1, r / .05) * e; return { p: q(k * r, y, f * g), uv: [(y - .10) / (ponta - .10), .5 + .5 * k * (r / (.088 * e))], g: abs(k) > .9 ? 1 : abs(k) > .6 ? .8 : .3, x: y / ponta, w }; }, { id: MT.lamina, c: 'lamina', dir: [0, 0, f] });
  /* guarda em estrela com asas curvas */
  losango(M, q(0, .085, 0), [0, 0, 1], .078 * e, .098 * e, .034, w, 0); losango(M, q(0, .085, 0), [0, 0, -1], .078 * e, .098 * e, .034, w, 0); for (const f of [1, -1]) losango(M, q(0, .085, f * .026), [0, 0, f], .036 * e, .048 * e, .022, w, 1);
  for (const s of [1, -1]) { M.cone(q(s * .035, .080, 0), [s, .10, 0], .175 * e, .036, { cur: [s * -.05, .62, 0], chato: .62, lado: [0, 0, 1], c: 'guarda', w, nu: 8, nv: 6, gordo: .7 }); M.cone(q(s * .060, .070, 0), [s, -.55, 0], .095 * e, .028, { cur: [0, -.35, 0], chato: .6, lado: [0, 0, 1], c: 'guarda', w, nu: 5 }); if (D) M.cone(q(s * .05, .12, 0), [s * .75, .8, 0], .20, .026, { cur: [s * .2, .25, 0], chato: .6, lado: [0, 0, 1], id: MT.gema, c: 'gema', w, nu: 4, nv: 4 }); }
  M.tubo(u => [q(0, mist(.05, -.255, u), 0), .0205 + .003 * sin(u * 34), .0225 + .003 * sin(u * 34)], 26, 8, { c: 'cabo', w });
  M.tubo(u => [q(0, mist(-.245, -.285, u), 0), .032, .032], 2, 8, { c: 'guarda', w, polo: [1, 1] });
  M.grade(3, 6, (u, v, i, j) => { const T = [[-.275, .016], [-.310, .040], [-.345, .030], [-.42, 0]][i], a = j / 6 * 2 * PI; return { p: q(cos(a) * T[1], T[0], sin(a) * T[1] * .8), uv: [v, u], g: u, w }; }, { id: MT.gema, c: 'gema', fecha: 1 });
  if (X.chamaLamina) for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const y = .32 + i * (ponta - .55) / 8.6 + (s > 0 ? .05 : 0); M.cone(q(s * .066 * e, y, 0), [s * .8, .75, 0], .13 + .05 * sin(i * 2.3 + s), .036, { cur: [s * -.12, .55, 0], chato: .35, lado: [0, 0, 1], id: MT.chama, w, nu: 5, nv: 6, g0: 0, g1: 1, x: i * .13 + (s > 0 ? .4 : 0) }); }
  if (D && !X.chamaLamina) for (let i = 0; i < 4; i++) for (const s of [1, -1]) M.cristal(q(s * (.115 + .01 * i), .48 + i * .24, 0), [s * .42, 1, 0], .17 - i * .015, .022, w, { chato: .5 });
}

/* ---------- o que muda por elemento ---------- */
const FEIXE = (M, b, d, w, k = 1, n = 5, s = 1) => { const T = [[0, 1, .034], [.38, .72, .028], [-.38, .76, .028], [.72, .46, .022], [-.70, .50, .022], [.15, .52, .024]]; for (let i = 0; i < n; i++) { const [a, l, r] = T[i], e = nor(d), B = nor(vet(e, [0, 0, 1])), z = [0, 0, (i % 2 ? 1 : -1) * .28 * (i ? 1 : 0)]; M.cristal(so(b, e, -.03), so(so(e, B, a * s), z), l * .27 * k, r * k * 1.15, w, { gira: i }); } };
const LABA = (M, b, d, w, k = 1, n = 4, s = 1) => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .42, e = nor(d); M.cone(so(b, [s * a * .10, -.02, a * .16]), so(e, [s * a * .3, 0, a * .6]), (.26 - abs(a) * .12) * k, .058 * k, { base: .12, cur: [s * .10, .55, -.12], chato: .55, id: MT.chama, w, nu: 7, nv: 7, g0: 0, g1: 1, x: i * .27 + (s > 0 ? .5 : 0) }); } };
const POR = {
  agua: d => ({ cabelo: 'caido', juba: d ? 1.12 : .92, seed: 11, barriga: 1, joia: 'losango', ombro: 1, tabardo: .92, capa: 1.08, pedraJoelho: 1, enfeite(M, s, q) { FEIXE(M, so(q.O, [s * .055, .165 * q.k, 0]), [s * .42, 1, -.05], q.pn, d ? 1.45 : 1.02, 6, s); FEIXE(M, so(q.O, [s * .165 * q.k, .085, 0]), [s * 1, .42, 0], q.pn, d ? 1.0 : .62, 3, s); FEIXE(M, so(q.C, [s * .082, .02, -.02]), [s * .30, 1, -.12], q.cn, d ? 1.05 : .72, 4, s); } }),
  vento: d => ({ cabelo: 'espeto', juba: d ? .95 : 0, seed: 23, joia: 'vento', cachecol: 1, ombro: 1, tabardo: .78, capa: 1.08, enfeite(M, s, q) { voluta(M, so(q.O, [-s * .035, .070, .172 * q.k]), s, .056, q.pn); if (d) for (let i = 0; i < 3; i++) folha(M, so(q.O, [s * (.07 + i * .045), .15 - i * .06, -.02]), [s * (.55 + i * .3), .9 - i * .3, -.35], .34 - i * .05, .050, q.pn, s); } }),
  fogo: d => ({ cabelo: 'espeto', juba: d ? .9 : 0, seed: 37, barriga: 1, joia: 'losango', ombro: 1, tabardo: .92, capa: 1.08, chamaLamina: 1, enfeite(M, s, q) { LABA(M, so(q.O, [s * .045, .155 * q.k, 0]), [s * .30, 1, -.05], q.pn, d ? 1.6 : 1.05, d ? 5 : 4, s); LABA(M, so(q.C, [s * .095, .03, -.03]), [s * .45, 1, -.1], q.cn, d ? 1.05 : .72, 3, s); } }),
  luz: d => ({ cabelo: 'espeto', juba: d ? 1 : 0, seed: 29, joia: 'sol', ombro: 1.05, tabardo: 1.06, capa: 1.08, enfeite(M, s, q) { M.cone(so(q.C, [s * .09, .02, -.02]), [s * .25, 1, -.1], .20, .036, { cur: [s * .3, .1, 0], chato: .4, lado: [0, 0, 1], c: 'guarda', w: q.cn }); if (d) for (let i = 0; i < 3; i++) M.cone(so(q.O, [s * (.05 + i * .05), .165 - i * .06, 0]), [s * (.45 + i * .35), 1 - i * .3, 0], .24 - i * .03, .042, { cur: [s * .2, .2, -.1], chato: .4, lado: [0, 0, 1], c: 'guarda', w: q.pn }); } }),
  escuridao: d => ({ cabelo: 'caido', juba: d ? 1.12 : .60, seed: 41, barriga: 1, joia: 'losango', ombro: 1, tabardo: .92, capa: 1.12, enfeite(M, s, q) { for (let i = 0; i < (d ? 4 : 3); i++) M.cone(so(q.O, [s * (.02 + i * .055), .155 - i * .045, -.03 * i]), [s * (.25 + i * .32), 1, -.15], (d ? .36 : .25) - i * .035, .042, { cur: [s * .55, .15, -.1], chato: .42, lado: [0, 0, 1], id: i === 1 ? MT.gema : 0, c: i === 1 ? 'gema' : 'guarda', w: q.pn, nu: 7 }); M.cone(so(q.C, [s * .088, .02, -.02]), [s * .25, 1, -.15], d ? .30 : .20, .034, { cur: [s * .5, .1, 0], chato: .4, lado: [0, 0, 1], c: 'guarda', w: q.cn }); } })
};
/* folha de vento: lâmina curva e fina */
function folha(M, b, d, l, r, w, s) { M.cone(b, d, l, r, { cur: [s * .25, .18, -.25], chato: .20, lado: [0, .3, 1], folha: 1, id: MT.lamina, c: 'lamina', deita: 1, gira: -PI / 2, w, nu: 9, nv: 12, x: 1 }); }
/* voluta dourada: espiral em relevo */
function voluta(M, c, s, r, w) { M.tubo(u => { const a = u * 8.2, q = r * (1 - u * .86); return [so(c, [s * cos(a) * q, sin(a) * q, .012 + .016 * u]), .012 * (1 - u * .35), .012 * (1 - u * .35)]; }, 30, 6, { c: 'guarda', w, ref: [0, 0, 1], polo: [1, 1] }); }
/* forma desperta: chifres, tiara e o ornamento que flutua nas costas */
function desperta(M, el) {
  for (const s of [1, -1]) {
    M.cone([s * .135, 2.685, .055], [s * .55, .95, .20], .50, .046, { cur: [s * -.10, .30, -.62], chato: .85, anel: 7, id: el === 'agua' ? MT.gema : 0, c: el === 'agua' ? 'gema' : 'chifre', w: 'cabeca', nu: 14, nv: 8, gordo: .8 });
    if (el !== 'luz') M.cone([s * .165, 2.64, .02], [s * .9, .55, .05], .20, .028, { cur: [s * .05, .5, -.2], chato: .85, id: el === 'agua' ? MT.gema : 0, c: el === 'agua' ? 'gema' : 'chifre', w: 'cabeca', nu: 7, nv: 6 });
    /* tiara */ M.placa((u, v, h) => { const a = s * (.10 + v * 1.15), p = cranio(mist(2.600 + .055 * sino(v, 0, .5), 2.555 + .02 * v, u), a, h + .034); return p; }, { nu: 1, nv: 8, h: .008, fundo: .01, c: 'faixa', w: 'cabeca', dentro: [0, 2.5, 0] });
  }
  { const z = cranio(2.60, 0, .040)[2]; losango(M, [0, 2.605, z], [0, .1, 1], .040, .070, .014, 'cabeca', 0); losango(M, [0, 2.605, z + .010], [0, .1, 1], .024, .046, .018, 'cabeca', 1); }
  const w = 'orn', c = [0, 1.98, -.40];
  if (el === 'luz') { /* disco do sol */ M.grade(48, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, r = .50 + cos(b) * .020; return { p: [sin(a) * r, c[1] + .10 + cos(a) * r, c[2] + sin(b) * .014], uv: [(u * 6) % 1, v], w }; }, { c: 'guarda', fecha: 1, dentro: p => { const d = nor([p[0], p[1] - c[1] - .10, 0]); return [d[0] * .5, c[1] + .10 + d[1] * .5, c[2]]; } });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, d = [sin(a), cos(a), 0]; M.cone(so([0, c[1] + .10, c[2]], d, .51), d, i % 2 ? .15 : .30, .040, { chato: .32, lado: [0, 0, 1], id: i % 2 ? 0 : MT.gema, c: i % 2 ? 'guarda' : 'gema', w, nu: 3, nv: 4 }); } M.grade(2, 36, (u, v) => { const a = v * 2 * PI, r = mist(.40, .455, u); return { p: [sin(a) * r, c[1] + .10 + cos(a) * r, c[2]], g: u, w }; }, { id: MT.energia, dir: [0, 0, 1] }); }
  else if (el === 'escuridao') { /* lua partida */ for (const f of [1, -1]) M.grade(26, 6, (u, v) => { const a = -2.35 + u * 4.7, k = (v - .5) * 2, g = .135 * sin(u * PI) ** .8, r = .54 - g + k * g; return { p: [sin(a + PI) * r, c[1] + .14 + cos(a + PI) * r, c[2] + f * .030 * (1 - k * k) * sin(u * PI)], uv: [u, v], ao: .85, w }; }, { c: 'chifre', dir: [0, 0, f] }); for (let i = 0; i < 7; i++) { const a = (i - 3) * .44, d = [sin(a), cos(a), 0]; M.cristal(so([0, c[1] + .12, c[2]], d, .42 + .05 * (i % 2)), d, .20 - abs(i - 3) * .018, .030, w, { chato: .6, gira: i }); } }
  else for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const a = .50 + i * .42, d = [s * sin(a), cos(a), -.12], l = [.74, .82, .66, .46][i], b = so([s * .10, c[1] - .02, c[2] + .05], d, .16);
    if (el === 'agua') { M.cristal(b, d, l * .92, .070 - i * .006, w, { chato: .42, gira: .3 }); M.cristal(so(b, [s * .03, -.04, -.03]), so(d, [s * .25, -.1, 0]), l * .48, .036, w, { chato: .5 }); }
    else if (el === 'vento') M.cone(b, d, l, .085 - i * .006, { cur: [s * .10, -.10, -.14], chato: .20, lado: [0, 0, 1], folha: 1, id: MT.lamina, c: 'lamina', deita: 1, gira: -PI / 2, w, nu: 10, nv: 12, x: 1 });
    else { M.cone(b, d, l * .62, .050, { cur: [s * .18, .22, -.1], chato: .45, lado: [0, 0, 1], c: 'chifre', w, nu: 8 }); M.cone(so(b, d, .05), d, l * 1.0, .112 - i * .008, { base: .15, cur: [s * .05, .32, -.12], chato: .30, lado: [0, 0, 1], id: MT.chama, w, nu: 9, nv: 8, g0: 0, g1: 1, x: i * .21 + (s > 0 ? .5 : 0) }); } }
}

const prontas = new Map();
export function malhaCampeao(el, desp, leve) {
  const ch = el + (desp ? '+' : '') + (leve ? '-' : ''); QD = leve ? .62 : 1; if (prontas.has(ch)) return prontas.get(ch);
  const O = ossos(), M = new Malha(Object.fromEntries(O.map((o, i) => [o[0], i]))), X = (POR[el] || POR.fogo)(!!desp); X.desp = !!desp; if (desp) X.capa *= 1.12;
  corpo(M, X); cabeca(M, X); for (const s of [1, -1]) { braco(M, X, s); perna(M, X, s); } espada(M, X); if (desp) desperta(M, el);
  const g = M.geo(); g.userData = { tri: M.i.length / 3, pontos: M.p.length / 3 }; const r = { geo: g, ossos: O }; prontas.set(ch, r); return r;
}
