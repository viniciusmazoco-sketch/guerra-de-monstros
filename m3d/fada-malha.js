/* Guerra de Monstros: malha das Fadas do Orvalho, modelada por peças a partir de img/f/fada_*.webp.
   Frente = +z, alto = +y, esquerda dela = +x; o cajado fica na mão esquerda (+x), como na ilustração.
   Toda peça tem um quadro próprio na folha pintada (CEL); a pintura fica em fada-tinta.js. Técnica do campeão 3D.
   Cada ponto leva: mt (material, ver MT), tom (x: sombra, y: claro/escuro ou altura, z: extra) e até 4 ossos. */
import * as THREE from 'three';

export const MT = { comum: 0, rosto: 1, gema: 2, chama: 3, cabelo: 4, pano: 5, lamina: 6, energia: 7, pele: 8, asa: 9, orbe: 10 };
/* folha de 16 x 16 quadros: x, y, largura, altura */
export const CEL = {
  rosto: [0, 0, 4, 4], asa1: [0, 4, 5, 5], asa2: [5, 4, 4, 4], corpo: [9, 4, 3, 3], aba: [12, 4, 4, 2], manga: [12, 6, 2, 2], pele: [14, 6, 2, 2],
  petala: [9, 7, 3, 3], petala2: [12, 8, 2, 3], folha: [14, 8, 2, 2], flor: [14, 10, 2, 2], cabelo: [0, 9, 2, 4], cabelo2: [2, 9, 2, 4], perna: [5, 8, 2, 3], bota: [7, 8, 2, 2], orelha: [7, 10, 2, 2],
  friso: [4, 9, 1, 2], gema: [4, 11, 1, 1], liso: [4, 12, 1, 1], cajado: [5, 11, 2, 3], pena: [9, 10, 3, 3], robe: [0, 13, 4, 3]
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
/* a cabeça cresce pelo osso (proporção de boneca da arte) */
export const HC = 1.40;
export const P0 = { quadril: [0, 1.12, 0], col: [0, 1.36, 0], peito: [0, 1.66, 0], pesc: [0, 2.04, -.01], cabeca: [0, 2.17, 0], omb: [.172, 1.925, -.01], cot: [.268, 1.645, -.025], mao: [.330, 1.385, .005], punho: [.340, 1.325, .018], cox: [.078, 1.10, 0], joe: [.098, .625, .02], pe: [.105, .125, -.02], dpe: [.108, .045, .105] };
/* correntes de pano e cabelo: âncora e pontos. A física fica em fada3d.js */
export const correntes = el => {
  const L = el === 'luz', ys = L ? [1.47, 1.14, .80, .44] : [1.47, 1.30, 1.12, .92], r = L ? [.10, .215, .33, .44] : [.10, .20, .26, .32], f = (x, z) => ['quadril', ys.map((y, i) => [x * r[i], y, z * r[i]])];
  return { abF: f(0, L ? .78 : 1), abE: f(1.06, 0), abC: f(0, -1), abD: f(-1.06, 0), ...(L ? {
    caE: ['cabeca', [[.13, 2.46, -.17], [.20, 2.24, -.24], [.235, 2.02, -.27], [.26, 1.79, -.28], [.28, 1.53, -.28]]],
    caC: ['cabeca', [[0, 2.48, -.21], [0, 2.24, -.29], [0, 2.02, -.33], [0, 1.78, -.34], [0, 1.50, -.35]]],
    caD: ['cabeca', [[-.13, 2.46, -.17], [-.20, 2.24, -.24], [-.235, 2.02, -.27], [-.26, 1.79, -.28], [-.28, 1.53, -.28]]] } : {}) };
};
export const AS1 = [.045, 1.84, -.125], AS2 = [.045, 1.75, -.125];
export function ossos(el) {
  const p = P0, C = correntes(el), O = [['raiz', '', [0, 0, 0]], ['quadril', 'raiz', p.quadril], ['col', 'quadril', p.col], ['peito', 'col', p.peito], ['pesc', 'peito', p.pesc], ['cabeca', 'pesc', p.cabeca], ['orn', 'peito', [0, 1.95, -.30]]];
  for (const [L, s] of [['E', 1], ['D', -1]]) { const m = q => [q[0] * s, q[1], q[2]]; O.push(['omb' + L, 'peito', m(p.omb)], ['pad' + L, 'peito', m(p.omb)], ['cot' + L, 'omb' + L, m(p.cot)], ['mao' + L, 'cot' + L, m(p.mao)], ['cox' + L, 'quadril', m(p.cox)], ['joe' + L, 'cox' + L, m(p.joe)], ['pe' + L, 'joe' + L, m(p.pe)], ['dpe' + L, 'pe' + L, m(p.dpe)], ['asa' + L, 'peito', m(AS1)], ['asp' + L, 'asa' + L, m([.50, 2.20, -.14])], ['asb' + L, 'peito', m(AS2)]); }
  O.push(['arma', 'maoE', p.punho]);
  for (const n in C) C[n][1].slice(0, -1).forEach((q, i) => O.push([n + (i + 1), i ? n + i : C[n][0], q]));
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
    this.grade(nu, 7, (u, v, i, j) => { const p = bez(a, b, c, u), d = nor(dif(bez(a, b, c, min(1, u + .02)), bez(a, b, c, max(0, u - .02)))), N = nor(so(n, d, -pt(n, d))), S = vet(d, N), q = L * (u > .999 ? 0 : (1 - u) ** (o.fina || .66) * (1 + .42 * sin(u * PI)) * ((o.pe ?? .82) + (1 - (o.pe ?? .82)) * min(1, u * 5))), k = [-1, -.55, 0, .55, 1, .5, -.5, -1][j], e = [0, .75, 1.05, .75, 0, -.55, -.55, 0][j];
      return { p: so(so(p, S, k * q), N, e * q * gr), uv: [j < 5 ? j / 4 : (8 - j) / 4 + .0, u], ao: mist(o.ao0 ?? .62, 1, min(1, u * 2.2)) * (j > 4 ? .6 : 1), g: u, x: o.x || 0, w: typeof o.w === 'function' ? o.w(u) : o.w || 'cabeca' }; }, { id: o.id ?? MT.cabelo, c: o.cel || ((this.vezC = !this.vezC) ? 'cabelo' : 'cabelo2'), fecha: 1, polo: [0, 1] });
  }
  geo() {
    const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.u, 2); F('tom', this.t, 3); F('mt', this.m, 1); F('skinWeight', this.bw, 4);
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.bi), 4)); g.setIndex(new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}

/* ---------- peças pequenas ---------- */
/* folha, pétala ou pena: lâmina curva. b: pé; d: rumo; n: frente; cur: dobra ao longo; cup: concha */
const FOLHA = u => sin(PI * u ** .72) ** .8, LARGA = u => u < .5 ? mist(.45, 1, macio(0, .5, u)) : (1 - ((u - .5) / .5) ** 1.9);
function folha(M, { b, d, n, l, w, cur = 0, cup = .30, nu = 6, nv = 4, osso, c = 'folha', id = 0, f = FOLHA, g = .5 }) {
  d = nor(d); n = nor(so(n, d, -pt(n, d))); const B = vet(n, d);
  M.grade(nu, nv, (u, v) => { const k = v * 2 - 1, q = u > .999 ? 0 : max(.02, f(u)); return { p: so(so(so(b, d, l * u), n, l * cur * u * u - cup * w * k * k * q), B, k * w * q), uv: [v, u], ao: mist(.7, 1, min(1, u * 3)), g, w: typeof osso === 'function' ? osso(u) : osso }; }, { id, c, dir: nor(so(n, d, -cur)) });
}
const bola = (M, c, r, w, o = {}) => M.grade(o.nu || 8, o.nv || 12, (u, v) => { const t = u * PI, a = v * 2 * PI; return { p: [c[0] + sin(t) * sin(a) * r, c[1] + cos(t) * r * (o.y || 1), c[2] + sin(t) * cos(a) * r], uv: [v, u], g: 1 - u, w }; }, { id: o.id ?? MT.orbe, c: o.c || 'gema', fecha: 1, polo: [1, 1], dentro: c });
/* flor de cinco pétalas virada para n */
function flor(M, c, n, r, w, miolo, gira = 0) { n = nor(n); const X = nor(vet([0, 1, 0], n)), Y = vet(n, X); for (let i = 0; i < 5; i++) { const a = gira + i / 5 * 2 * PI, d = so(esc(X, sin(a)), Y, cos(a)); folha(M, { b: so(so(c, d, r * .08), n, .004 * (i % 2)), d, n, l: r, w: r * .42, cur: .18, cup: .12, c: 'flor', osso: w, nu: 5, f: u => u < .55 ? mist(.25, 1, macio(0, .55, u)) : (1 - ((u - .55) / .45) ** 2.2) }); } bola(M, so(c, n, r * .12), r * .20, w, miolo ? { nu: 5, nv: 8 } : { nu: 5, nv: 8, id: 0, c: 'friso' }); }
/* argola fina em volta de um eixo y local */
const argola = (M, c, rx, rz, g, w, onda = 0, n = 20) => M.grade(n, 5, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, q = [sin(a), 0, cos(a)]; return { p: [c[0] + q[0] * (rx + cos(b) * g), c[1] + sin(b) * g + onda * cos(a * 3), c[2] + q[2] * (rz + cos(b) * g)], uv: [v, (u * 4) % 1], w }; }, { c: 'friso', dentro: p => { const d = nor([(p[0] - c[0]) / rx, 0, (p[2] - c[2]) / rz]); return [c[0] + d[0] * rx, c[1], c[2] + d[2] * rz]; } });
/* pedra oval com moldura de ouro */
function joia(M, c, n, rx, ry, w) { n = nor(n); const B = nor(vet([0, 1, 0], n)), Y = vet(n, B), T = [[1, 0], [.92, 1], [.72, 1.1], [.66, .7]], m = (T, h, id, cel) => M.grade(T.length - 1, 14, (u, v, i) => { const a = v * 2 * PI, q = T[i]; return { p: so(so(so(c, B, sin(a) * rx * q[0]), Y, cos(a) * ry * q[0]), n, h * q[1]), uv: [v, u], g: u, w }; }, { id, c: cel, fecha: 1, dir: n }); m(T, rx * .5, 0, 'friso'); m([[.70, .4], [.5, 1], [0, 1.2]], rx * .62, MT.orbe, 'gema'); }

/* ---------- tronco ---------- altura, meia largura, fundura da frente, fundura das costas */
const TR = [[1.00, .075, .070, .075], [1.06, .118, .094, .104], [1.14, .142, .106, .122], [1.25, .136, .100, .108], [1.38, .112, .088, .086], [1.50, .108, .086, .082], [1.64, .130, .104, .094], [1.78, .148, .110, .106], [1.88, .152, .100, .102], [1.97, .128, .082, .090], [2.03, .070, .058, .064], [2.08, .050, .048, .050], [2.24, .048, .048, .048]];
/* a = 0 na frente, positivo para a esquerda */
function tronco(y, a, sai = 0) { const [rx, rf, rt] = tab(TR, y), c = cos(a), s = sin(a), e = 2.2, k = 1 / (abs(c) ** e + abs(s) ** e) ** (1 / e), r = c > 0 ? rf : rt, n = nor([s / rx, 0, c / r]); return [s * rx * k + n[0] * sai, y, c * r * k + n[2] * sai]; }
const pTronco = y => y < 1.20 ? [['quadril', 1]] : y < 1.46 ? [['quadril', 1 - macio(1.20, 1.46, y)], ['col', macio(1.20, 1.46, y)]] : y < 1.72 ? [['col', 1 - macio(1.46, 1.72, y)], ['peito', macio(1.46, 1.72, y)]] : y < 2.00 ? [['peito', 1]] : [['peito', 1 - macio(2.00, 2.11, y)], ['pesc', macio(2.00, 2.11, y)]];
const eixo = p => [0, p[1], 0];

/* ---------- cabeça ---------- rosto redondo de boneca */
const CB = [[2.178, .012, .150, .10], [2.190, .078, .168, .06], [2.215, .130, .184, .02], [2.255, .176, .193, -.05], [2.32, .214, .198, -.13], [2.40, .230, .198, -.19], [2.49, .237, .194, -.220], [2.59, .230, .180, -.222], [2.68, .197, .145, -.195], [2.75, .137, .090, -.135], [2.79, .062, .030, -.065], [2.80, .004, -.015, -.020]];
function cranio(y, a, sai = 0) {
  const [w, f, t] = tab(CB, y), c = cos(a), s = sin(a), e = c > 0 ? 2.4 : 2.1, k = 1 / (abs(c) ** e + abs(s) ** e) ** (1 / e), m = min(0, f - .02), r = c > 0 ? f - m : m - t; const x = s * w * k; let z = m + c * max(.004, r) * k;
  if (c > 0) { z += .019 * sino(y, 2.305, .016) * sino(x, 0, .016) - .012 * (sino(x, .10, .05) + sino(x, -.10, .05)) * sino(y, 2.385, .034) + .006 * sino(y, 2.250, .010) * sino(x, 0, .030); }
  const n = nor([s / w, .0, c / max(.02, r)]); return [x + n[0] * sai, y + (y > 2.62 ? sai * macio(2.62, 2.80, y) : 0), z + n[2] * sai];
}
const noCranio = (az, el, sai = 0) => { const c = [0, 2.50, -.02], d = [sin(az) * cos(el), sin(el), cos(az) * cos(el)]; return so(c, d, 1 / sqrt((d[0] / .242) ** 2 + (d[1] / .305) ** 2 + (d[2] / (d[2] > 0 ? .210 : .215)) ** 2) + sai); }, dirDe = (az, el) => [sin(az) * cos(el), sin(el), cos(az) * cos(el)];
function cabeca(M, X) {
  M.grade(30, 36, (u, v) => { const y = 2.178 + .622 * (u < .5 ? .5 * (2 * u) ** 1.12 : u), a = (v - .5) * 2 * PI, p = cranio(y, a), fr = cos(a); return { p, uv: [lim(.5 + p[0] / .56, .01, .99), 1 - (p[1] - 2.16) / .66], ao: mist(.55, 1, macio(-.35, .25, fr)) * mist(.75, 1, macio(2.18, 2.24, y)), g: fr > 0 ? 1 : 0 }; }, { id: MT.rosto, c: 'rosto', w: 'cabeca', fecha: 1, polo: [1, 1], dentro: [0, 2.48, -.02] });
  /* orelhas compridas e pontudas, abertas para os lados */
  for (const s of [1, -1]) M.grade(8, 10, (u, v) => { const a = v * 2 * PI, l = .066 * (1 - u ** 1.6) * (.70 + .8 * sin(min(1, u * 1.6) * PI * .5)), c = [s * (.212 + .255 * u), 2.375 + .125 * u + .018 * sin(u * PI), .015 - .075 * u], up = [-s * .36, .92, .06], ft = [-s * .05, .02, .99], g = .018 * (1 - u * .7); let p = so(so(c, up, sin(a) * l), ft, cos(a) * g); if (cos(a) > .3) p = so(p, ft, -.024 * (1 - u) * (1 - abs(sin(a)) ** 2)); return { p, uv: [.5 + .5 * sin(a), u], ao: cos(a) > 0 ? .95 : .8, g: cos(a) > 0 ? 1 : 0 }; }, { id: MT.pele, c: 'orelha', w: 'cabeca', fecha: 1, polo: [0, 1] });
  cabelo(M, X);
}
/* ---------- cabelo ---------- mechas gordas de a até c, passando por m */
function cabelo(M, X) {
  const R = semente(X.seed || 11), r = (a, b) => a + (b - a) * R(), H = X.cabelo, fio = (a, m, c, L, n, o = {}) => M.mecha(a, so(esc(m, 2), so(a, c), -.5), c, L * 1.16, n, { gr: .46, ao0: .8, fina: .50, ...o });
  const linha = a => { const q = abs(a); return q < .95 ? 2.600 + (H === 'luz' ? .035 * sino(q, 0, .22) : H === 'fogo' ? .02 : .0) - .01 * q : q < 1.5 ? mist(2.59, 2.44, macio(.95, 1.5, q)) : mist(2.44, 2.20, macio(1.5, 2.3, q)); };
  M.grade(10, 28, (u, v) => { const a = (v - .5) * 2 * PI, y = mist(linha(a), 2.80, u), p = cranio(y, a, u > .97 ? .018 : .006 + .018 * macio(0, .25, u)); return { p, uv: [(v * 5) % 1, 1 - u * .6], ao: mist(.55, .9, u), g: .3 }; }, { id: MT.cabelo, c: 'cabelo', w: 'cabeca', fecha: 1, polo: [0, 1], dentro: [0, 2.48, -.02] });
  const topo = [0, 2.772, -.02], de = (az, k = .025) => so(topo, [sin(az), 0, cos(az)], k);
  /* mecha que desce do alto até a altura y1, com raio r1 na ponta */
  const cai = (az, y1, r1, L, o = {}) => fio(de(az), noCranio(az, o.el ?? .22, .050 + (o.sai || 0)), [sin(az + (o.tor || 0)) * r1, y1, cos(az + (o.tor || 0)) * r1 * .92 - .02], L, dirDe(az, .2), { nu: 10, ...o });
  const franja = (x0, az, y1, L, o = {}) => { const c = noCranio(az, Math.asin(lim((y1 - 2.5) / .305, -1, 1)), .030); fio([x0 * .5, 2.775, .020], so(noCranio(mist(x0 * 2, az, .55), .62, .050), [0, 0, 0]), c, L, dirDe(az, .25), { nu: 9, ...o }); };
  if (H === 'caido' || H === 'lado') {
    for (let i = 0; i < 15; i++) { const k = i / 14 * 2 - 1, az = PI + k * 1.92, f = i % 2; cai(az, 2.115 + .050 * f + .02 * abs(k), .285 + .018 * f, .082 - .008 * f, { sai: .026 + .020 * f, tor: .07 * (f ? 1 : -1) }); } /* volta toda */
    for (let i = 0; i < 8; i++) { const k = i / 7 * 2 - 1, az = PI + k * 1.6; cai(az, 2.27, .285, .078, { sai: .060, gr: .36 }); }
    for (const s of [1, -1]) { cai(s * 1.18, 2.03, .275, .066, { sai: .030, tor: -.14 * s, nu: 12 }); cai(s * 1.46, 2.10, .320, .072, { sai: .045, tor: .05 * s }); }
    if (H === 'caido') { /* franja em dentes, até a sobrancelha */
      [[-.155, -.98, 2.43, .056], [-.105, -.66, 2.49, .056], [-.055, -.36, 2.455, .054], [-.005, -.05, 2.495, .050], [.045, .24, 2.445, .054], [.10, .56, 2.495, .056], [.155, .92, 2.43, .056]].forEach(q => franja(...q));
      /* fiapo enrolado no alto */ M.tubo(u => { const a = u * 3.5, q = .085 * (1 - u * .15); return [[.03 - .085 + cos(a) * q, 2.795 + sin(a) * q * .9 + .05 * min(1, u * 3), .01], .024 * (1 - u) ** .6 + .002, .020 * (1 - u) ** .6 + .002]; }, 14, 7, { id: MT.cabelo, c: 'cabelo', w: 'cabeca', ref: [0, 0, 1], polo: [1, 1] });
    } else { /* repartido do lado, varrido */
      [[.10, .30, 2.535, .052], [.085, -.02, 2.515, .058], [.065, -.34, 2.475, .060], [.03, -.64, 2.445, .060], [-.02, -.94, 2.41, .060]].forEach(q => franja(...q)); [[.115, .62, 2.53, .050], [.13, .92, 2.43, .056]].forEach(q => franja(...q));
    }
  } else if (H === 'luz') { /* repartido no meio, muito comprido, preso às correntes */
    const peso = (u, x) => { const t = lim(u * 4.2 - .15, 0, 3.999), i = floor(t), f = macio(.25, 1, t - i), lado = lim(abs(x) / .17), L = x > 0 ? 'caE' : 'caD', w = [], poe = (n, k) => { if (u < .06) w.push(['cabeca', k]); else { w.push([n + (i + 1), k * (1 - (i < 3 ? f : 0))]); if (i < 3) w.push([n + (i + 2), k * f]); } }; poe(L, lado); poe('caC', 1 - lado); return w; };
    for (let i = 0; i < 13; i++) { const k = i / 12 * 2 - 1, f = i % 3; M.mecha([k * .17, 2.52, -.16 - .05 * (1 - k * k)], [k * .34, 2.20, -.34 - .03 * f], [k * .33 + r(-.03, .03), [1.50, 1.62, 1.56][f] + .10 * abs(k), -.30 - .03 * f], r(.078, .094), [k * .8, .1, -1], { nu: 12, gr: .30, ao0: .6, w: u => peso(u * .98, k * .2) }); }
    for (let i = 0; i < 11; i++) { const k = i / 10 * 2 - 1, az = PI + k * 1.75; cai(az, [1.96, 2.10, 2.02][i % 3], .270, .084, { sai: .010 + .012 * (i % 2), nu: 12, w: u => u < .5 ? 'cabeca' : [['cabeca', 1 - .55 * macio(.5, 1, u)], ['peito', .55 * macio(.5, 1, u)]] }); }
    for (const s of [1, -1]) { franja(.006 * s, s * .40, 2.585, .056); franja(.02 * s, s * .74, 2.50, .062); franja(.05 * s, s * 1.06, 2.38, .062);
      const lw = u => u < .45 ? 'cabeca' : [['cabeca', 1 - macio(.45, .9, u) * .8], ['peito', macio(.45, .9, u) * .8]]; fio([.10 * s, 2.78, .06], [.272 * s, 2.38, .125], [.165 * s, 1.90, .165], .056, [.7 * s, .1, .7], { nu: 13, w: lw }); fio([.12 * s, 2.76, .02], [.300 * s, 2.34, .045], [.255 * s, 1.84, .09], .060, [1 * s, 0, .3], { nu: 13, w: lw }); }
  } else { /* fogo: puxado para cima, em labaredas */
    const sobe = (az, e0, l, L, dx, o = {}) => { const a = noCranio(az, e0, .012), n = dirDe(az, e0 + .2), m = so(noCranio(az, e0 + .55, .075), [0, 0, 0]), c = [sin(az) * .12 + dx + n[0] * .16 * (1.2 - l), 2.80 + l, cos(az) * .10 - .05 + (o.tz || 0)]; fio(a, m, c, L, n, { nu: 11, fina: .62, pe: .12, ...o }); };
    for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1; sobe(k * 1.25, .36 - .10 * k * k, [.10, .20, .16, .30, .22, .32, .18, .22, .10][i], .070, k * .15, { x: 1 }); }
    for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1, az = PI + k * 1.7; sobe(az, -.35 + .25 * (i % 2), [.12, .24, .18, .34, .26, .30, .20, .24, .12][i], .084, sin(az) * .12, { x: 1 }); }
    for (let i = 0; i < 7; i++) { const k = i / 6 * 2 - 1, az = PI + k * 1.9; sobe(az, -.62, .02 + .05 * (i % 2), .078, sin(az) * .22, {}); }
    /* a ponta mais alta e as línguas dos lados */ M.mecha([0, 2.78, 0], [.10, 3.02, -.02], [-.03, 3.24, -.03], .095, [0, .1, 1], { nu: 12, gr: .5, fina: .9 }); for (const s of [1, -1]) { M.mecha([.10 * s, 2.77, 0], [.19 * s, 2.92, 0], [.13 * s, 3.06 - .03 * s, -.02], .066, [.4 * s, .1, 1], { nu: 10, gr: .5, fina: .9 }); M.mecha([.19 * s, 2.62, 0], [.33 * s, 2.74, 0], [.27 * s, 2.90 + .02 * s, -.02], .052, [1 * s, .1, .5], { nu: 9, gr: .5, fina: .9 }); M.mecha([.21 * s, 2.50, -.06], [.36 * s, 2.58, -.06], [.33 * s, 2.72, -.08], .046, [1 * s, .1, .3], { nu: 8, gr: .5, fina: .9 }); cai(s * 1.20, 2.16, .262, .050, { sai: .012, tor: -.10 * s, el: .05 }); cai(s * 1.44, 2.24, .282, .050, { sai: .012 }); }
    /* língua clara no meio da testa */ for (const [x, y, L] of [[0, 2.565, .066], [-.085, 2.60, .050], [.085, 2.60, .050]]) fio([x * .8, 2.89, .05], [x * 1.1, 2.76, .175], [x, y, .215], L, [x * 2, .25, 1], { nu: 9, x: 1 });
  }
}
function enfeitesCabeca(M, X) {
  const w = 'cabeca', el = X.el;
  if (X.flor) { const c = noCranio(-.80, .52, .088), n = dirDe(-.62, .28); if (el === 'vento') for (const [a, l] of [[2.2, .15], [1.1, .13], [.3, .12]]) { const Y = [0, 1, 0], B = nor(vet(Y, n)), U = vet(n, B); folha(M, { b: so(c, n, -.012), d: so(esc(B, -sin(a)), U, cos(a)), n, l: l, w: .042, cur: .1, osso: w }); } flor(M, c, n, .125, w, el !== 'vento', .2);
    const c2 = noCranio(.95, .50, .075), m = dirDe(.85, .25); if (el === 'vento') { /* raminho dourado na franja */ M.tubo(u => [noCranio(mist(.10, .98, u), mist(.24, .44, u) + .05 * sin(u * PI), .085), .007, .007], 10, 5, { c: 'friso', w }); for (let i = 0; i < 6; i++) { const u = .12 + i * .16; folha(M, { b: noCranio(mist(.10, .98, u), mist(.24, .44, u), .086), d: [.3, i % 2 ? 1 : -1, 0], n: dirDe(u, .2), l: .050, w: .017, c: 'friso', nu: 4, nv: 2, osso: w }); } }
    else for (const [dx, dy, l] of [[-.2, 1, .12], [.9, .45, .09], [.5, -.9, .09]]) folha(M, { b: so(c2, [dx, dy, 0], .015), d: [dx, dy, 0], n: m, l, w: .034, cur: .1, osso: w }); }
  if (X.diadema) { /* arco de ouro com três pedras */ for (const s of [1, -1]) { M.tubo(u => [cranio(2.572 + .050 * sin(u * PI) ** .8, s * u * 1.30, .070), .0105, .0105], 14, 6, { c: 'friso', w }); joia(M, cranio(2.580, s * 1.22, .086), [s, 0, .35], .026, .036, w); for (let i = 0; i < 3; i++) folha(M, { b: [s * (.235 + .010 * i), 2.62 - .035 * i, -.02 - .02 * i], d: [s * (.28 + .30 * i), 1, -.18], n: [-s * .3, 0, 1], l: .25 - .055 * i, w: .044, cur: .05, c: 'pena', osso: w }); } joia(M, cranio(2.568, 0, .072), [0, 0, 1], .030, .042, w); }
  if (X.halo) M.grade(34, 8, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, q = .175 + cos(b) * .013; return { p: [sin(a) * q, 3.02 + sin(b) * .013 + cos(a) * .018, cos(a) * q - .02], uv: [v, (u * 4) % 1], w }; }, { c: 'friso', dentro: p => { const d = nor([p[0], 0, p[2] + .02]); return [d[0] * .175, 3.02 + d[2] * .018, d[2] * .175 - .02]; } });
}

/* ---------- roupa ---------- */
const pesoAba = (a, t, max3 = 2.99) => { t = min(max3, t); const i = min(2, floor(t)), f = macio(.35, 1, t - i), c = cos(a), s = sin(a), w = []; for (const [n, k] of [['abF', max(0, c) ** 2], ['abC', max(0, -c) ** 2], ['abE', max(0, s) ** 2], ['abD', max(0, -s) ** 2]]) if (k > .01) { w.push([n + (i + 1), k * (i < 2 ? 1 - f : 1)]); if (i < 2) w.push([n + (i + 2), k * f]); } return w; };
function saia(M, X) {
  const pet = (a0, larg, comp, sai, cel, k0) => M.grade(9, 6, (u, v) => { const k = v * 2 - 1, q = u > .999 ? 0 : LARGA(u), y = 1.50 - comp * (u ** 1.12) + .012 * k0, r = .100 + sai * sin(min(1, u * 1.25) * PI / 2) + (.11 + .03 * k0) * u ** 2.2 - .035 * k * k * q, a = a0 + k * larg * q / (r + .06); return { p: [sin(a) * r * 1.06, y, cos(a) * r], uv: [v, u], ao: mist(.55, 1, macio(0, .25, u)) * (k0 ? 1 : .8), g: u, w: u < .05 ? 'quadril' : pesoAba(a, u * 3 * comp / .55) }; }, { id: MT.pano, c: cel, dentro: eixo });
  const d = X.desp ? 1.24 : 1.08; for (let i = 0; i < 8; i++) pet(i / 8 * 2 * PI + PI / 8, .135, .60 * d, .150, 'petala2', 0); for (let i = 0; i < 8; i++) pet(i / 8 * 2 * PI, i % 2 ? .135 : .150, (i % 2 ? .48 : .54) * d, i % 2 ? .190 : .205, 'petala', 1);
  /* fitas que saem da cintura e correm atrás do voo */
  for (const s of [1, -1]) for (let i = 0; i < 2; i++) { const L = [1.02, .78][i] * d, a0 = PI - s * (.42 + .55 * i); M.grade(14, 3, (u, v) => { const k = v * 2 - 1, r = .125 + .36 * u ** .8, a = a0 + k * .048 / r * (1 - .35 * u) + .10 * sin(u * 6 + i * 2) * u, pon = u > .93 ? (abs(k) - .5) * .07 : 0; return { p: [sin(a) * r * 1.05, 1.50 - L * u - pon, cos(a) * r], uv: [v, u], ao: mist(.6, 1, macio(0, .2, u)), g: u, w: pesoAba(a, u * 3) }; }, { id: MT.pano, c: 'petala2', dentro: eixo }); }
  /* laço atrás */ for (const s of [1, -1]) for (const [y, l] of [[.35, .20], [-.25, .16]]) folha(M, { b: [0, 1.50, -.105], d: [s, y, -.35], n: [0, .2, -1], l, w: .058, cur: .25, c: 'petala2', osso: 'quadril' });
  if (X.desp) for (const a of [-.55, -.18, .18, .55]) pet(PI + a, .13, .95 - abs(a) * .2, .17, 'petala2', .5);
}
function robe(M, X) { /* vestido comprido da fada da luz */
  const d = X.desp ? 1.06 : 1, barra = a => 1.06 * d - .20 * sino(Math.sin(a / 2), 0, .22) * 1 + .07 * cos(a * 4);
  M.grade(16, 48, (u, v) => { const a = (v - .5) * 2 * PI, L = barra(a), y = 1.50 - L * u, r = .100 + .40 * u ** 1.05 * (L / 1.06) + .020 * u * sin(a * 11) + .05 * sin(min(1, u * 3) * PI / 2), z = cos(a) > 0 ? .80 : 1; return { p: [sin(a) * r * 1.05, y, cos(a) * r * z], uv: [v, u], ao: mist(.6, 1, macio(0, .2, u)) * (.88 + .12 * sin(a * 11)), g: u, w: u < .04 ? 'quadril' : pesoAba(a, u * 3) }; }, { id: MT.pano, c: 'robe', fecha: 1, dentro: eixo });
}
function corpo(M, X) {
  const L = X.el === 'luz';
  M.grade(24, 24, (u, v) => { const y = 1.00 + 1.22 * u, a = (v - .5) * 2 * PI; return { p: tronco(y, a), uv: [v, 1 - u], ao: mist(.6, 1, macio(1.02, 1.2, y)) * mist(1, .7, macio(2.03, 2.14, y)), w: pTronco(y), id: y > 2.045 ? MT.pele : 0 }; }, { c: 'corpo', fecha: 1, polo: [1, 0], dentro: eixo });
  if (L) robe(M, X); else { saia(M, X); /* barra do corpete: bico na frente, ondas e friso */
    M.grade(4, 44, (u, v) => { const a = (v - .5) * 2 * PI, h = 1.415 - .165 * sino(a, 0, .34) + .030 * cos(a * 5) - .03 * sino(abs(a), PI, .5), y = mist(1.535, h, u), q = tronco(1.50, a, .010 + .100 * u ** 1.2); return { p: [q[0], y, q[2]], uv: [v, u], w: [['quadril', .5 + .4 * u], ['col', .5 - .4 * u]] }; }, { c: 'aba', fecha: 1, dentro: eixo });
    if (X.flor) flor(M, [-.135, 1.485, .150], [-.5, .1, 1], .082, 'quadril', X.el !== 'vento', .3);
    if (X.el === 'vento') M.grade(30, 5, (u, v) => { const a = (u - .5) * 2 * PI, b = v * 2 * PI, q = tronco(1.525 - .035 * sin(a * 1.0 + .6), a, .016 + cos(b) * .009); return { p: [q[0], q[1] + sin(b) * .010, q[2]], uv: [v, (u * 5) % 1], w: 'col' }; }, { c: 'cajado', dentro: eixo }); }
  /* gola: aro, pedra e folhas */
  if (!L) { argola(M, [0, 2.035, 0], .074, .068, .013, [['peito', .7], ['pesc', .3]], -.008); for (const [x, a, l] of [[-.030, -.55, .115], [.030, .55, .115], [0, 0, .150], [-.055, -1.1, .085], [.055, 1.1, .085]]) folha(M, { b: [x, 2.020 - abs(x) * .1, .070 - abs(x) * .25], d: [sin(a), -cos(a), .30], n: [sin(a) * .3, .35, 1], l: l * 1.28, w: .042, cur: -.14, osso: 'peito' }); joia(M, [0, 2.006, .092], [0, .1, 1], .031, .041, 'peito'); }
  else { /* luz: faixas em V com pedras, cinto */
    argola(M, [0, 2.020, 0], .088, .078, .012, 'peito', -.010); joia(M, [0, 1.975, .098], [0, .2, 1], .024, .032, 'peito');
    const fx = (y0, v0, w, pf) => M.grade(36, 5, (u, v) => { const a = (u - .5) * 2 * PI, b = v * 2 * PI, q = tronco(y0 - v0 * sino(a, 0, .5), a, .010 + cos(b) * .010); return { p: [q[0], q[1] + sin(b) * .014, q[2]], uv: [v, (u * 6) % 1], w }; }, { c: 'friso', dentro: eixo }); fx(1.795, .075, 'peito'); fx(1.515, .075, 'col'); fx(1.47, -.02, 'quadril'); joia(M, [0, 1.715, .124], [0, 0, 1], .028, .038, 'peito'); joia(M, [0, 1.44, .108], [0, 0, 1], .036, .046, 'col'); }
  if (X.estrela) for (const f of [1, .5]) M.grade(1, 8, (u, v, i, j) => { const a = j / 8 * 2 * PI, q = (j % 2 ? .30 : 1) * (1 - u) * (f === 1 ? 1 : .55); return { p: [sin(a) * .036 * q, 1.735 + cos(a) * .058 * q, tronco(1.735, 0, 0)[2] + .006 + .012 * u + (f === 1 ? 0 : .004)], uv: [.5, .2 + .6 * u], g: u, w: 'peito' }; }, { id: f === 1 ? 0 : MT.orbe, c: f === 1 ? 'friso' : 'gema', fecha: 1, dir: [0, 0, 1] });
}
function braco(M, X, s) {
  const L = s > 0 ? 'E' : 'D', m = q => [q[0] * s, q[1], q[2]], S = m(P0.omb), C = m(P0.cot), W = m(P0.mao), F = m(P0.punho), on = 'omb' + L, cn = 'cot' + L, mn = 'mao' + L, luz = X.el === 'luz';
  M.tubo(u => { const t = u * 2, p = t < 1 ? mv(S, C, t) : mv(C, W, t - 1), r = tab([[0, .052], [.4, .046], [.9, .040], [1.25, .041], [2, .029]], t)[0]; return [p, r, r * 1.04]; }, 16, 10, { id: MT.pele, c: 'pele', polo: [1, 0], w: u => { const k = macio(.40, .60, u); return u < .08 ? [['peito', .4], [on, .6]] : [[on, 1 - k], [cn, k]]; } });
  /* manga */
  const A = nor([s, 0, 0]); if (!luz) M.tubo(u => { const p = mist(-.16, .56, u), c = so(S, dif(C, S), p), r = tab([[0, .030], [.12, .066], [.35, .088], [.7, .092], [1, .082]], u)[0]; return [c, r, r * 1.04]; }, 10, 16, { c: 'manga', polo: [1, 0], ref: [1, 0, 0], forma: (u, a) => 1 + .05 * macio(.8, 1, u) * cos(a * 5) + .03 * sin(a * 6) * sin(u * PI), w: u => u < .18 ? [['peito', .55], [on, .45]] : on });
  else M.tubo(u => { const t = mist(-.12, 2.02, u), p = t < 1 ? so(S, dif(C, S), t) : mv(C, W, t - 1), r = tab([[0, .030], [.08, .060], [.25, .066], [.5, .074], [.75, .110], [1, .165]], u)[0]; return [so(p, [0, -1, -.15], .10 * u ** 3), r * .72, r]; }, 16, 18, { id: MT.pano, c: 'manga', polo: [1, 0], ref: [1, 0, 0], forma: (u, a) => 1 + .05 * u * sin(a * 6), w: u => { const k = macio(.42, .62, u); return u < .12 ? [['peito', .5], [on, .5]] : [[on, 1 - k], [cn, k]]; } });
  /* ombreira: três folhas sobre a manga */
  if (!luz) for (const [a, l] of [[-.75, .15], [.75, .15], [0, .19]]) folha(M, { b: [S[0] - s * .020, S[1] + .062, S[2] + a * .035], d: [s * 1, -.10, a * .9], n: [s * .25, 1, 0], l, w: .048, cur: -.34, cup: .2, osso: [['peito', .35], [on, .65]] });
  /* pulseira de folhas */
  if (!luz) { const c = so(W, dif(C, W), .16), d = nor(dif(C, W)), X1 = nor(vet(d, [0, 0, 1])), Z = vet(d, X1); M.grade(14, 5, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, q = so(esc(X1, sin(a)), Z, cos(a)); return { p: so(so(c, q, .037 + cos(b) * .0095), d, sin(b) * .0095), uv: [v, (u * 3) % 1], w: cn }; }, { c: 'friso', dentro: p => { const e = dif(p, c), h = pt(e, d), q = nor(so(e, d, -h)); return so(c, q, .037); } }); for (let i = 0; i < 5; i++) { const a = (i - 2) * .85 + (s > 0 ? .8 : -.8), q = so(esc(X1, sin(a)), Z, cos(a)); folha(M, { b: so(so(c, q, .040), d, .004), d: so(d, q, .48), n: so(q, d, -.3), l: i === 2 ? .135 : .105, w: .028, cur: -.10, osso: cn, nu: 5 }); } }
  const pel = { id: MT.pele, c: 'pele' }, g = .84;
  if (s > 0) { /* punho fechado no cajado (eixo z) */
    M.grade(6, 10, (u, v) => { const a = v * 2 * PI, k = sin(u * PI) ** .45, q = 1 / (abs(cos(a)) ** 3 + abs(sin(a)) ** 3) ** (1 / 3); return { p: [F[0] + s * .018 * g + cos(a) * .032 * g * k * q, F[1] + (.062 - .120 * u) * g, F[2] + sin(a) * .050 * g * k * q], uv: [v, u * .5], w: mn }; }, { ...pel, fecha: 1, polo: [1, 1] });
    for (let i = 0; i < 4; i++) { const z = F[2] + (i - 1.5) * -.0245 * g, r = (.0155 - .0008 * i) * g, q = [[.040, -.022], [.030, -.056], [-.002, -.066], [-.034, -.050], [-.038, -.012], [-.016, .006]].map(([x, y]) => [F[0] + s * x * g, F[1] + y * g, z]); M.tubo(u => { const t = u * 5, k = min(4, floor(t)); return [mv(q[k], q[k + 1], t - k), r * (u > .97 ? .5 : 1), r]; }, 8, 6, { ...pel, w: mn, ref: [0, 0, 1], polo: [0, 1], ao: (u, a) => .72 + .28 * cos(a) ** 2 }); }
    { const q = [[-.004, .040, .030], [-.036, .022, .050], [-.050, -.010, .046], [-.040, -.036, .034]].map(p => [F[0] + s * p[0] * g, F[1] + p[1] * g, F[2] + p[2] * g]); M.tubo(u => { const t = u * 3, k = min(2, floor(t)); return [mv(q[k], q[k + 1], t - k), .0165 * g * (u > .95 ? .55 : 1), .0155 * g]; }, 7, 6, { ...pel, w: mn, ref: [0, 0, 1], polo: [1, 1] }); }
  } else { /* mão aberta e leve */
    M.grade(7, 10, (u, v) => { const a = v * 2 * PI, k = sin(min(1, .14 + u) * PI * .86) ** .5; return { p: [F[0] + cos(a) * .0165 * k, F[1] + .070 - .125 * u, F[2] + sin(a) * mist(.030, .040, u) * k], uv: [v, u * .5], w: mn }; }, { ...pel, fecha: 1, polo: [1, 1] });
    for (let i = 0; i < 4; i++) { const z = (1.5 - i) * .0185, l = [.072, .084, .078, .060][i], q0 = [F[0], F[1] - .038, F[2] + z]; M.tubo(u => [[q0[0] + s * -.030 * u * u * (1 + .25 * i), q0[1] - l * u, q0[2] + z * .55 * u], .0108 * (u > .9 ? .6 : 1), .0112 * (u > .9 ? .6 : 1)], 6, 6, { ...pel, w: mn, polo: [0, 1] }); }
    M.tubo(u => [[F[0] - s * .012 * u, F[1] + .030 - .060 * u, F[2] + .026 + .042 * sin(u * 1.9)], .0125 * (u > .9 ? .6 : 1), .0125 * (u > .9 ? .6 : 1)], 6, 6, { ...pel, w: mn, polo: [1, 1] });
  }
}
function perna(M, X, s) {
  const L = s > 0 ? 'E' : 'D', m = q => [q[0] * s, q[1], q[2]], H = m(P0.cox), J = m(P0.joe), A = m(P0.pe), cx = 'cox' + L, jo = 'joe' + L, pe = 'pe' + L, dp = 'dpe' + L;
  M.tubo(u => { const t = u * 2, p = t < 1 ? mv(so(H, [0, .03, 0]), J, t) : mv(J, A, t - 1), r = tab([[0, .084], [.3, .084], [.8, .064], [1, .058], [1.3, .058], [2, .036]], t)[0]; return [so(p, [0, 0, 1], -.016 * sino(t, 1.3, .25)), r, r * 1.05]; }, 18, 12, { c: 'perna', polo: [1, 0], w: u => { const k = macio(.41, .59, u); return u < .14 ? [['quadril', .5 - u * 3], [cx, .5 + u * 3]] : [[cx, 1 - k], [jo, k]]; } });
  /* cano da bota, aro e folhas */
  M.tubo(u => [so(A, [0, mist(.185, -.03, u), 0]), mist(.056, .046, u), mist(.060, .052, u)], 4, 12, { c: 'bota', w: u => [[jo, 1 - u * .6], [pe, u * .6]] });
  const c = so(A, [0, .175, 0]); argola(M, c, .061, .064, .0115, jo, -.008, 14); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, q = [sin(a), 0, cos(a)]; folha(M, { b: so(c, q, .062), d: so([0, 1, 0], q, .42), n: so(q, [0, 1, 0], -.3), l: X.el === 'luz' ? .10 : .135, w: .031, cur: -.10, osso: jo, nu: 5, c: X.el === 'luz' ? 'friso' : 'folha' }); }
  const PF = [[-.085, .020, .060, 0], [-.060, .046, .090, 0], [-.01, .054, .110, 0], [.05, .056, .088, 0], [.11, .056, .066, 0], [.16, .048, .050, 0], [.205, .030, .036, 0], [.232, .012, .018, 0], [.240, .002, .010, 0]];
  M.grade(16, 12, (u, v) => { const z = -.085 + .325 * u, [w, h] = tab(PF, z), a = v * 2 * PI, c = cos(a), e = sin(a), x = s * (.004 + .018 * macio(.05, .22, z)); return { p: [A[0] + x + c * w, max(0, e) ** .8 * h + .010 * (e >= 0), z], uv: [v, .35 + .65 * u], ao: e < .05 ? .4 : .75 + .25 * e, w: [[pe, 1 - macio(.06, .13, z)], [dp, macio(.06, .13, z)]] }; }, { c: 'bota', fecha: 1, polo: [1, 1], dentro: p => [A[0], .045, p[2]] });
}

/* ---------- cajado ---------- osso arma: cabo no eixo y, cabeça para cima */
export const ARMA = d => ({ base: -1.18, ponta: d ? 1.06 : .96, orbe: .86 });
function cajado(M, X) {
  const [ox, oy, oz] = P0.punho, q = (x, y, z = 0) => [ox + x, oy + y, oz + z], w = 'arma', el = X.el, E = X.desp ? 1.18 : 1, mad = el === 'vento' || el === 'fogo', vara = (y0, y1, r0, r1, on, n) => M.tubo(u => { const y = mist(y0, y1, u); return [q(on * sin(y * 5.2) * .5 + on * .5 * sin(y * 2.3), y), mist(r0, r1, u) * (mad ? 1 + .10 * sin(y * 23) : 1) * (u < .001 || u > .999 ? 0 : 1), mist(r0, r1, u) * (u < .001 || u > .999 ? 0 : 1)]; }, n, 8, { c: 'cajado', w, polo: [1, 1] });
  if (el === 'agua' || el === 'escuridao') {
    vara(-1.05, .44, .022, .026, 0, 6); M.tubo(u => [q(0, mist(.40, .46, u)), .034, .034], 2, 10, { c: 'friso', w, polo: [1, 1] });
    /* nó trançado e meia-lua */ for (const s of [1, -1]) { M.tubo(u => { const a = u * 5.2; return [q(s * sin(a) * .052 * (1 - .2 * u), .44 + .20 * u, s * cos(a) * .020), .027, .025]; }, 14, 7, { c: 'folha', w, polo: [1, 1] }); M.tubo(u => { const a = mist(-.35, 2.05, u), R = .205 * E; return [q(s * sin(a) * R, .66 + R - cos(a) * R, s * .012 * (1 - u)), .032 * (1 - u) ** .7 + .004, .026 * (1 - u) ** .7 + .004]; }, 14, 7, { c: 'folha', w, ref: [0, 0, 1], polo: [1, 1] }); }
    bola(M, q(0, .90 * (E * .4 + .6)), .105 * E, w, { nu: 12, nv: 18 }); bola(M, q(0, -1.07), .036, w, { id: 0, c: 'friso', nu: 5, nv: 8 }); M.cone(q(0, -1.09), [0, -1, 0], .20, .045, { folha: 1, id: MT.gema, c: 'gema', w, nu: 6, nv: 8 });
    if (X.desp) for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .3; M.cristal(q(sin(a) * .20, .96 + .03 * cos(a * 2), cos(a) * .20), [sin(a) * .3, 1, cos(a) * .3], .10, .018, w); }
  } else if (el === 'vento') {
    vara(-1.18, .36, .020, .029, .034, 20); /* gancho em espiral */ const x0 = .034 * (sin(.36 * 5.2) * .5 + .5 * sin(.36 * 2.3)); M.tubo(u => { const t = u * 1.0, a = -1.35 + t * 7.0, R = mist(.215, .05, t ** 1.15) * E; return u < .14 ? [mv(q(x0, .36), q(.160, .60), u / .14), .029 * (u > .001), .029 * (u > .001)] : [q(-.055 + cos(a) * R * 1.0, .78 + sin(a) * R), .028 * (1 - .45 * t), .028 * (1 - .45 * t)]; }, 34, 7, { c: 'cajado', w, ref: [0, 0, 1], polo: [1, 1] });
    for (const [x, y, dx, dy, l] of [[.05, .40, 1, .15, .17], [.02, .30, 1, -.45, .15], [.0, .42, -.7, .9, .13], [-.02, .24, -1, .5, .12], [.16, .72, 1, .1, .16], [.14, .90, .8, .8, .13]]) { folha(M, { b: q(x, y, .012), d: [dx, dy, .1], n: [0, .1, 1], l: l * E, w: .036 * E, cur: .05, osso: w }); } flor(M, q(.075, .985, .03), [.15, .3, 1], .085 * E, w, 0, .4);
    if (X.desp) bola(M, q(-.055, .80), .062, w, { nu: 8, nv: 12 });
  } else if (el === 'fogo') {
    vara(-1.05, .44, .026, .036, .010, 12); for (const s of [1, -1]) M.tubo(u => { const a = u * 5.5; return [q(s * sin(a) * .040, .36 + .26 * u, s * cos(a) * .030), .032, .030]; }, 12, 7, { c: 'cajado', w, polo: [1, 1] });
    for (const [s, l, k] of [[1, .40, 1], [-1, .40, 1], [.12, .36, .7]]) M.tubo(u => [q(s * (.20 * sin(u * 2.4) * k + .015), .58 + l * u, -.02 * (k < 1)), .040 * (1 - u) ** .6 + .004, .034 * (1 - u) ** .6 + .004], 12, 7, { c: 'cajado', w, ref: [0, 0, 1], polo: [1, 1] });
    M.cone(q(0, .74), [0, 1, 0], .34 * E, .085 * E, { base: .2, cur: [.1, .2, 0], id: MT.chama, w, nu: 8, nv: 8, g0: 0, g1: 1 }); if (X.desp) for (const s of [1, -1]) M.cone(q(s * .06, .72), [s * .5, 1, 0], .26, .055, { base: .2, cur: [-s * .2, .2, 0], id: MT.chama, w, nu: 7, nv: 7, g0: 0, g1: 1, x: .4 + s * .2 });
    for (const y of [-1.04, -1.085]) bola(M, q(0, y), .042, w, { id: 0, c: 'friso', nu: 5, nv: 10, y: .62 }); M.cone(q(0, -1.10), [0, -1, 0], .17, .046, { folha: 1, id: MT.orbe, c: 'gema', w, nu: 7, nv: 8 });
  } else {
    vara(-1.02, .36, .021, .021, 0, 4); M.tubo(u => [q(0, mist(.34, .70, u)), .030 + .010 * sin(u * 9), .030 + .010 * sin(u * 9)], 10, 9, { c: 'friso', w, polo: [1, 1] }); bola(M, q(0, .82), .088 * E, w, { id: 0, c: 'friso', nu: 10, nv: 16 }); bola(M, q(0, .82, .030), .070 * E, w, { nu: 8, nv: 12 });
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI, d = [sin(a), cos(a), 0]; M.cone(so(q(0, .82), d, .065 * E), d, (i % 2 ? .17 : .22) * E, .042, { chato: .5, lado: [0, 0, 1], c: 'friso', w, nu: 3, nv: 4, gordo: 1 }); }
    bola(M, q(0, -1.04), .045, w, { id: 0, c: 'friso', nu: 5, nv: 10, y: .8 }); M.cone(q(0, -1.05), [0, -1, 0], .22, .044, { folha: 1, c: 'friso', w, nu: 6, nv: 8 });
  }
}

/* ---------- asas ---------- contorno, nervuras e cores são pintados; a da luz é feita de penas */
function asas(M, X) {
  const E = X.desp ? 1.32 : 1.08;
  for (const s of [1, -1]) { const L = s > 0 ? 'E' : 'D', an = 'asa' + L, ap = 'asp' + L, ab = 'asb' + L, r1 = [AS1[0] * s, AS1[1], AS1[2]], r2 = [AS2[0] * s, AS2[1], AS2[2]], pesoA = x => { const k = macio(.35, .95, x); return [[an, 1 - k], [ap, k]]; };
    if (X.el === 'luz') {
      const pena = (r, dx, dy, l, w, z, b) => { const d = nor([dx * s, dy, 0]); folha(M, { b: so(so(r, d, l * .08), [0, 0, 1], z), d, n: [0, 0, 1], l: l * E * .94, w: w * E, cur: -.07, cup: .12, c: 'pena', id: MT.asa, nu: 8, nv: 4, g: .5, f: u => sin(PI * min(1, u ** .85)) ** .62, osso: b || (u => pesoA(u * l * .8)) }); };
      [[-345, 474, 1.40, .135], [-371, 332, 1.22, .125], [-366, 218, 1.05, .115], [-344, 132, .92, .10], [-303, 55, .78, .088], [-245, -12, .62, .075]].forEach(([x, y, l, w], i) => pena(r1, -x, y, l, w, -.010 * i)); [[-250, 300, .88, .11], [-250, 195, .76, .10], [-240, 110, .64, .088], [-220, 35, .52, .075]].forEach(([x, y, l, w], i) => pena(r1, -x, y, l, w, .030 - .006 * i));
      pena(r2, 326, -488, 1.28, .135, -.03, ab); pena(r2, 300, -330, .92, .11, -.015, ab); pena(r2, 240, -420, .78, .09, .0, ab); if (X.desp) { pena(r2, 430, -300, 1.15, .12, -.05, ab); pena(r1, 250, 560, 1.20, .12, -.05); pena(r2, 420, -140, .95, .10, -.06, ab); }
    } else {
      const chapa = (r, W, H, y0, cel, b, z0, tor = 0, k = 1) => M.grade(8, 8, (u, v) => { const x = v * W * k, y = (y0 - H * u) * k, ct = cos(tor), st = sin(tor), X1 = x * ct - y * st, Y1 = x * st + y * ct; return { p: [r[0] + s * X1, r[1] + Y1, r[2] + z0 - .07 * x * x + .05 * sin(v * PI) * sin(u * PI)], uv: [v, u], g: v, x: u, w: typeof b === 'function' ? b(hypot(X1, Y1)) : b }; }, { id: MT.asa, c: cel, dir: [0, 0, 1] });
      if (X.desp) chapa(r2, .95 * 1.04, .74, .10, 'asa2', ab, -.045, .62); chapa(r2, .95 * 1.08, .76, .06, 'asa2', ab, -.02, 0, X.desp ? 1.10 : 1); chapa(r1, 1.08 * E, 1.24 * E, 1.18 * E, 'asa1', pesoA, 0);
    } }
}
/* ---------- forma desperta ---------- tiara e ornamento que flutua nas costas */
function desperta(M, X) {
  const w = 'cabeca', el = X.el, o = 'orn', c = [0, 1.98, -.34];
  if (!X.diadema) { for (const s of [1, -1]) M.tubo(u => [cranio(2.600 + .035 * u, s * u * 1.15, .082), .0095, .0095], 12, 6, { c: 'friso', w }); joia(M, cranio(2.600, 0, .088), [0, .1, 1], .030, .044, w); for (const [x, l] of [[0, .15], [.065, .11], [-.065, .11]]) folha(M, { b: [x, 2.64, .262 - abs(x) * .4], d: [x * 2.2, 1, .25], n: [0, -.2, 1], l, w: .030, cur: -.15, c: el === 'fogo' ? 'folha' : 'friso', osso: w, nu: 5 }); }
  const anel = (r, g) => M.grade(44, 5, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, q = r + cos(b) * g; return { p: [sin(a) * q, c[1] + cos(a) * q, c[2] + sin(b) * g], uv: [v, (u * 6) % 1], w: o }; }, { c: 'friso', dentro: p => { const d = nor([p[0], p[1] - c[1], 0]); return [d[0] * r, c[1] + d[1] * r, c[2]]; } });
  if (el === 'luz') { anel(.56, .013); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, d = [sin(a), cos(a), 0]; M.cone(so(c, d, .57), d, i % 2 ? .12 : .20, .030, { chato: .35, lado: [0, 0, 1], c: 'friso', w: o, nu: 3, nv: 4 }); } }
  else for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI, d = [sin(a), cos(a), 0], b = so(c, d, .62); if (el === 'agua') { bola(M, b, .036 + .012 * (i % 2), o, { nu: 6, nv: 10 }); M.cone(so(b, [0, .02, 0]), [0, 1, 0], .085, .030, { id: MT.orbe, c: 'gema', w: o, nu: 4, nv: 8 }); } else if (el === 'vento') folha(M, { b, d: [d[0] + d[1] * .8, d[1] - d[0] * .8, 0], n: [0, 0, 1], l: .18, w: .05, cur: .15, osso: o }); else if (el === 'fogo') M.cone(b, d, .20 + .05 * (i % 2), .045, { base: .2, cur: [0, .25, 0], chato: .6, lado: [0, 0, 1], id: MT.chama, w: o, nu: 6, nv: 7, g0: 0, g1: 1, x: i * .17 }); else M.cristal(b, d, .17 + .04 * (i % 2), .026, o, { chato: .6, gira: i }); }
}

const POR = {
  agua: { cabelo: 'caido', flor: 1, seed: 11 }, vento: { cabelo: 'lado', flor: 1, seed: 23 }, fogo: { cabelo: 'fogo', estrela: 1, seed: 37 }, luz: { cabelo: 'luz', diadema: 1, halo: 1, seed: 29 }, escuridao: { cabelo: 'caido', flor: 1, seed: 41 }
};
const prontas = new Map();
export function malhaFada(el, desp, leve) {
  const ch = el + (desp ? '+' : '') + (leve ? '-' : ''); QD = leve ? .72 : 1; if (prontas.has(ch)) return prontas.get(ch);
  const O = ossos(el), M = new Malha(Object.fromEntries(O.map((o, i) => [o[0], i]))), X = { ...(POR[el] || POR.fogo), el, desp: !!desp };
  corpo(M, X); cabeca(M, X); enfeitesCabeca(M, X); for (const s of [1, -1]) { braco(M, X, s); perna(M, X, s); } cajado(M, X); if (desp) desperta(M, X); asas(M, X); /* asas por último: são translúcidas */
  const g = M.geo(); g.userData = { tri: M.i.length / 3, pontos: M.p.length / 3 }; const r = { geo: g, ossos: O }; prontas.set(ch, r); return r;
}
