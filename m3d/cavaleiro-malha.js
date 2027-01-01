/* Guerra de Monstros: malha do cavaleiro (Elmos da Vigília), modelada por peças a partir de img/f/cavaleiro_*.webp.
   Construtor de peças e técnica de ossos reaproveitados do campeão em 3D. Frente = +z, alto = +y, esquerda dele = +x; espada na mão direita (-x).
   As peças são escritas numa altura de trabalho e sobe() alonga as pernas; a espada e as mãos não esticam. */
import * as THREE from 'three';

export const MT = { comum: 0, rosto: 1, gema: 2, chama: 3, cabelo: 4, pano: 5, lamina: 6, energia: 7, pele: 8, asa: 9 };
/* folha de 16 x 16 quadros: x, y, largura, altura. O olhar usa 4 quadros seguidos: aberto, fechado, aceso, dor */
export const CEL = {
  rosto: [0, 0, 2, 2], pena: [0, 2, 8, 2], elmo: [8, 0, 8, 4], peito: [0, 4, 4, 3], costas: [4, 4, 3, 3], corpo: [7, 4, 3, 3], ombro: [10, 4, 3, 3], lame: [13, 4, 3, 1.5], faixa: [13, 5.5, 3, 1.5],
  braco: [0, 7, 2, 3], avam: [2, 7, 3, 3], luva: [5, 7, 2, 2], perna: [7, 7, 2, 3], greva: [9, 7, 3, 3], bota: [12, 7, 2, 2], ponta: [14, 7, 2, 2],
  joelho: [12, 9, 2, 2], fivela: [14, 9, 2, 2], cinto: [0, 10, 4, 1], lamina: [4, 10, 8, 1], tasset: [0, 11, 2, 3], tabardo: [2, 11, 3, 5], capa: [5, 11, 5, 5],
  asa: [10, 11, 4, 4], crista: [14, 11, 2, 2], guarda: [14, 13, 2, 2], cabo: [10, 15, 1, 1], pano: [11, 15, 2, 1], liso: [13, 15, 1, 1], gema: [14, 15, 1, 1], osso: [15, 15, 1, 1], chifre: [0, 14, 2, 2]
};
const { sin, cos, PI, max, min, abs, sqrt, floor, hypot } = Math;
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mist = (a, b, k) => a + (b - a) * k, macio = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const so = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dif = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mv = (a, b, k) => a.map((v, i) => mist(v, b[i], k)), sino = (x, m, l) => Math.exp(-(((x - m) / l) ** 2)), semente = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* tabela [chave, ...valores] lida por curva suave na chave */
const tab = (T, y) => { const n = T.length - 1, sobe = T[n][0] > T[0][0]; let i = 0; while (i < n - 1 && (sobe ? y > T[i + 1][0] : y < T[i + 1][0])) i++; const a = T[max(0, i - 1)], b = T[i], c = T[i + 1], d = T[min(n, i + 2)], f = lim((y - b[0]) / (c[0] - b[0])), f2 = f * f, f3 = f2 * f; return b.slice(1).map((v, j) => { const k = j + 1; return .5 * (2 * v + (c[k] - a[k]) * f + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * f2 + (3 * v - a[k] - 3 * c[k] + d[k]) * f3); }); };
const bez = (a, b, c, u) => [0, 1, 2].map(i => a[i] * (1 - u) ** 2 + 2 * b[i] * u * (1 - u) + c[i] * u * u);
/* pernas mais longas, como na arte */
const sobe = p => [p[0], p[1] <= 1.10 ? p[1] * 1.1637 : p[1] + .18, p[2]];

/* ---------- esqueleto ---------- */
const R0 = { quadril: [0, 1.12, 0], col: [0, 1.36, 0], peito: [0, 1.66, 0], pesc: [0, 2.06, -.01], cabeca: [0, 2.19, 0], omb: [.330, 1.975, -.01], cot: [.452, 1.63, -.03], mao: [.520, 1.295, .01], punho: [.533, 1.225, .025], cox: [.122, 1.10, 0], joe: [.172, .625, .02], pe: [.200, .125, -.02], dpe: [.210, .045, .145] };
export const P0 = Object.fromEntries(Object.entries(R0).map(([k, p]) => [k, sobe(p)]));
const FIOS = {
  abF: ['quadril', [[0, 1.24, .150], [0, 1.02, .205], [0, .80, .225], [0, .56, .235]]],
  abE: ['quadril', [[.185, 1.25, -.05], [.275, 1.00, -.115], [.350, .73, -.175], [.415, .42, -.225]]],
  abC: ['quadril', [[0, 1.25, -.150], [0, 1.00, -.235], [0, .73, -.300], [0, .42, -.355]]],
  abD: ['quadril', [[-.185, 1.25, -.05], [-.275, 1.00, -.115], [-.350, .73, -.175], [-.415, .42, -.225]]]
};
export const CORRENTES = Object.fromEntries(Object.entries(FIOS).map(([n, [a, ps]]) => [n, [a, ps.map(sobe)]]));
/* asa: raiz nas costas, nó e três dedos */
const AR = [.14, 1.90, -.17], AJ = [.43, 2.72, -.36];
export function ossos() {
  const p = P0, O = [['raiz', '', [0, 0, 0]], ['quadril', 'raiz', p.quadril], ['col', 'quadril', p.col], ['peito', 'col', p.peito], ['pesc', 'peito', p.pesc], ['cabeca', 'pesc', p.cabeca], ['orn', 'peito', sobe([0, 1.95, -.30])]];
  for (const [L, s] of [['E', 1], ['D', -1]]) { const m = q => [q[0] * s, q[1], q[2]]; O.push(['omb' + L, 'peito', m(p.omb)], ['pad' + L, 'peito', m(p.omb)], ['cot' + L, 'omb' + L, m(p.cot)], ['mao' + L, 'cot' + L, m(p.mao)], ['cox' + L, 'quadril', m(p.cox)], ['joe' + L, 'cox' + L, m(p.joe)], ['pe' + L, 'joe' + L, m(p.pe)], ['dpe' + L, 'pe' + L, m(p.dpe)]); O.push(['asa' + L, 'peito', m(sobe(AR))]); for (let i = 1; i < 4; i++) O.push(['ded' + i + L, 'asa' + L, m(sobe(AJ))]); }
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
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv, i, j); if (!this.rig) q.p = sobe(q.p); P[at(i, j)] = q.p; this.p.push(...q.p); const uv = q.uv || [j / nv, i / nu]; this.u.push((R[0] + mg + lim(uv[0]) * (R[2] - 2 * mg)) / 16, (R[1] + mg + lim(uv[1]) * (R[3] - 2 * mg)) / 16); this.t.push(q.ao ?? 1, q.g ?? .5, q.x ?? 0); this.m.push(q.id ?? o.id ?? 0); this.peso(q.w || o.w); }
    const T = [], tri = (a, b, c) => { const A = P[a], n = vet(dif(P[b], A), dif(P[c], A)); if (pt(n, n) < 1e-15) return; T.push(a, b, c); for (const k of [a, b, c]) { nn[k * 3] += n[0]; nn[k * 3 + 1] += n[1]; nn[k * 3 + 2] += n[2]; } };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); tri(a, b, c); tri(a, c, d); }
    const junta = l => { const s = [0, 0, 0]; for (const k of l) for (let c = 0; c < 3; c++) s[c] += nn[k * 3 + c]; for (const k of l) for (let c = 0; c < 3; c++) nn[k * 3 + c] = s[c]; };
    if (o.fecha) for (let i = 0; i <= nu; i++) junta([at(i, 0), at(i, nv)]);
    if (o.polo) o.polo.forEach((v, e) => { if (v) junta([...Array(nv + 1)].map((_, j) => at(e ? nu : 0, j))); });
    let s = 0; for (let i = 0; i <= nu; i++) { let c = null; if (!o.dir) { if (typeof o.dentro === 'function') c = 0; else if (o.dentro) c = this.rig ? o.dentro : sobe(o.dentro); else { c = [0, 0, 0]; for (let j = 0; j < nv; j++) c = so(c, P[at(i, j)], 1 / nv); } } for (let j = 0; j <= nv; j++) { const k = at(i, j), n = nor([nn[k * 3], nn[k * 3 + 1], nn[k * 3 + 2]]); s += o.dir ? pt(n, o.dir) : pt(n, nor(dif(P[k], c === 0 ? o.dentro(P[k]) : c))); } }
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
/* losango em relevo: moldura (0) ou pedra (1) */
function losango(M, c, n, lx, ly, h, w, gema, cel) { n = nor(n); const B = nor(vet(n, abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), A = vet(n, B), X = esc(B, -1), T = gema ? [[1, -.35], [.96, .25], [.45, 1], [0, 1.12]] : [[1, -.5], [1, .5], [.86, 1], [0, 1]];
  M.grade(3, 16, (u, v, i) => { const a = v * 2 * PI, ca = cos(a), sa = sin(a), q = T[i][0] / (abs(ca) + abs(sa)); return { p: so(so(so(c, X, ca * q * lx), A, sa * q * ly), n, h * T[i][1]), uv: [.5 + .5 * ca * q, .5 - .5 * sa * q], g: 1 - T[i][0], ao: i ? 1 : .6, w }; }, { id: gema ? MT.gema : 0, c: gema ? 'gema' : cel || 'guarda', fecha: 1, polo: [0, 1], dir: n }); }
/* folha com quina no meio, de a até c: crista, pena do elmo, emblema */
function lanca(M, a, b, c, L, n, o = {}) {
  n = nor(n); const nu = men(o.nu || 7, 4), gr = o.gr ?? .35;
  M.grade(nu, 6, (u, v, i, j) => { const p = bez(a, b, c, u), d = nor(dif(bez(a, b, c, min(1, u + .02)), bez(a, b, c, max(0, u - .02)))), N = nor(so(n, d, -pt(n, d))), S = vet(d, N), q = L * (u > .999 ? 0 : o.larg ? o.larg(u) : sin(PI * min(1, u * .95 + .03)) ** .8), k = [-1, -.5, 0, .5, 1, 0, -1][j], e = [0, .7, 1, .7, 0, -.6, 0][j], w = [j < 5 ? j / 4 : .5, u]; return { p: so(so(p, S, k * q), N, e * q * gr), uv: o.deita ? [w[1], w[0]] : w, g: u, ao: j === 5 ? .6 : 1, w: o.w || 'cabeca' }; }, { id: o.id ?? 0, c: o.c || 'crista', fecha: 1, polo: [1, 1] });
}
/* peça recortada com espessura: pts em volta do centro, no plano X, Y */
function recorte(M, c, X, Y, pts, h, o) { X = nor(X); Y = nor(Y); const Z = vet(X, Y), n = pts.length, R = max(...pts.map(p => max(abs(p[0]), abs(p[1])))), T = o.frente ? [[1, -.5], [1, .5], [.84, 1], [0, 1.15]] : [[0, -1], [.84, -1], [1, -.45], [1, .45], [.84, 1], [0, 1]]; M.grade(T.length - 1, n, (u, v, i, j) => { const p = pts[j % n], [q, z] = T[i]; return { p: so(so(so(c, X, p[0] * q), Y, p[1] * q), Z, z * h), uv: [.5 + p[0] * q / (2 * R), .5 - p[1] * q / (2 * R)], g: 1 - q, w: o.w }; }, { id: o.id ?? 0, c: o.c || 'guarda', fecha: 1, polo: [o.frente ? 0 : 1, 1], dentro: so(c, Z, o.frente ? -h * 2 : 0) }); }

/* ---------- tronco ---------- altura, meia largura, fundura da frente, fundura das costas */
const TR = [[1.00, .10, .085, .10], [1.06, .178, .118, .130], [1.14, .204, .132, .146], [1.25, .184, .124, .130], [1.38, .152, .108, .106], [1.50, .168, .118, .114], [1.64, .222, .150, .140], [1.78, .264, .172, .156], [1.90, .278, .160, .150], [1.99, .240, .128, .132], [2.05, .135, .095, .102], [2.10, .088, .080, .084], [2.26, .080, .078, .080]];
/* a = 0 na frente, positivo para a esquerda */
function tronco(y, a, sai = 0) { const [rx, rf, rt] = tab(TR, y), c = cos(a), s = sin(a), e = 2.35, k = 1 / (abs(c) ** e + abs(s) ** e) ** (1 / e), r = c > 0 ? rf : rt, n = nor([s / rx, 0, c / r]); return [s * rx * k + n[0] * sai, y, c * r * k + n[2] * sai]; }
const pTronco = y => y < 1.20 ? [['quadril', 1]] : y < 1.46 ? [['quadril', 1 - macio(1.20, 1.46, y)], ['col', macio(1.20, 1.46, y)]] : y < 1.72 ? [['col', 1 - macio(1.46, 1.72, y)], ['peito', macio(1.46, 1.72, y)]] : y < 2.02 ? [['peito', 1]] : [['peito', 1 - macio(2.02, 2.14, y)], ['pesc', macio(2.02, 2.14, y)]];
const eixo = p => [0, p[1], 0];

/* ---------- elmo ---------- altura, meia largura, frente, trás */
const EL = [[2.150, .088, .150, -.050], [2.180, .118, .176, -.085], [2.25, .168, .203, -.145], [2.34, .204, .216, -.190], [2.44, .220, .216, -.214], [2.54, .219, .203, -.220], [2.64, .198, .172, -.204], [2.72, .158, .122, -.164], [2.78, .100, .058, -.108], [2.815, .040, .002, -.055], [2.822, .003, -.022, -.030]];
export const ALTO_ELMO = [2.150, 2.822];
export function elmo(y, a, sai = 0) { const [w, f, t] = tab(EL, y), c = cos(a), s = sin(a), e = c > 0 ? 2.2 : 2.1, k = 1 / (abs(c) ** e + abs(s) ** e) ** (1 / e), m = min(0, f - .02), r = c > 0 ? f - m : m - t, x = s * w * k; let z = m + c * max(.004, r) * k; if (c > 0) z += .020 * Math.exp(-((x / .035) ** 2)) * macio(2.16, 2.25, y); const n = nor([s / w, 0, c / max(.02, r)]); return [x + n[0] * sai, y + (y > 2.62 ? sai * macio(2.62, 2.80, y) : 0), z + n[2] * sai]; }
const noElmo = (x, y, sai = 0) => { let a = 0, b = PI / 2; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (elmo(y, m)[0] < abs(x)) a = m; else b = m; } return elmo(y, x < 0 ? -a : a, sai); };
/* ângulo do elmo onde a largura vale x: a pintura usa para recortar a viseira */
export const anguloElmo = (x, y) => { let a = 0, b = PI / 2; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (elmo(y, m)[0] < abs(x)) a = m; else b = m; } return x < 0 ? -a : a; };
/* vão da viseira (lado direito do desenho): sobrancelha em V, olho e fenda descendo */
export const VISEIRA = [[0, 2.392], [.050, 2.418], [.110, 2.462], [.178, 2.508], [.188, 2.468], [.168, 2.410], [.118, 2.362], [.066, 2.340], [.042, 2.312], [.036, 2.260], [.032, 2.196], [0, 2.186]];
export const OLHO_Y = 2.418;
function cabeca(M, X) {
  const D = X.desp;
  /* o vazio de dentro, com os olhos; metade da folha, espelhada */
  M.grade(14, 16, (u, v) => { const y = mist(2.20, 2.56, u), a = (v - .5) * 2.7, p = elmo(y, a, -.030); p[2] -= .012; return { p, uv: [lim(abs(p[0]) / .20, .004, .996), 1 - u], ao: 1, g: 1 }; }, { id: MT.rosto, c: 'rosto', w: 'cabeca', dentro: p => [0, p[1], -.02] });
  M.grade(26, 44, (u, v) => { const y = mist(ALTO_ELMO[0], ALTO_ELMO[1], u < .5 ? u : 1 - (1 - u) ** 1.15 * .5 / .5 ** 1.15), a = (v - .5) * 2 * PI; return { p: elmo(y, a), uv: [v, 1 - (y - ALTO_ELMO[0]) / (ALTO_ELMO[1] - ALTO_ELMO[0])], ao: mist(.55, 1, macio(2.15, 2.22, y)) }; }, { c: 'elmo', w: 'cabeca', fecha: 1, polo: [0, 1], dentro: p => [0, min(2.78, p[1]), -.02] });
  /* crista: lâmina do nariz até passar do topo, com a pedra */
  const zf = elmo(2.40, 0, .006)[2], topo = D ? 3.10 : 2.985; lanca(M, [0, 2.395, zf + .004], [0, 2.70, zf + .070], [0, topo, -.055], .050, [0, .15, 1], { nu: 10, gr: .55, larg: u => min(1, u * 2.6) ** .8 * (1 - u) ** .62 * 1.28 });
  { const q = elmo(2.590, 0, .052); losango(M, [0, 2.598, q[2] + .004], [0, .34, 1], .025, .044, .020, 'cabeca', 1); }
  for (const s of [1, -1]) {
    /* ponta de trás da orelha */
    M.cone([s * .200, 2.47, -.03], [s * .80, .62, -.42], .135, .050, { cur: [s * -.05, .25, 0], chato: .45, lado: [s * .5, 0, 1], c: 'liso', w: 'cabeca', nu: 5 });
    if (X.penas) { for (let i = 0; i < 3; i++) lanca(M, [s * (.185 + i * .010), 2.50 - i * .035, .02 - i * .05], [s * (.300 + i * .035), 2.66 - i * .05, -.02 - i * .07], [s * (.285 + i * .055), (D ? 3.06 : 2.96) - i * .10, -.08 - i * .09], .066, [s * .35, .1, 1], { c: 'pena', deita: 1, gr: .22 }); }
    else { const e = D ? 1.28 : 1.06, H = [[0, .130, 2.630, .010, .064], [.18, .215, 2.655, .012, .066], [.38, .272, 2.755, .008, .060], [.58, .238, 2.880, -.004, .046], [.78, .190, 2.985, -.020, .029], [1, .218, 3.125, -.050, .002]].map(([u, x, y, z, r]) => [u, .130 + (x - .130) * e, 2.63 + (y - 2.63) * e, z, r * (D ? 1.1 : 1.04)]); M.tubo(u => { const [x, y, z, r] = tab(H, u); return [[s * x, y, z], r, r]; }, men(16, 8), 8, { c: 'chifre', polo: [1, 1], w: 'cabeca', forma: (u) => 1 + .035 * sin(u * 52) * (1 - u) });
      if (D) M.cone([s * .165, 2.60, -.05], [s * 1, .25, -.25], .24, .038, { cur: [s * .02, .55, -.15], chato: .9, c: 'chifre', w: 'cabeca', nu: 7 }); }
  }
  if (X.halo || D) { /* luz: coroa do sol; despertos: diadema de espinhos */
    if (X.halo) { const c = [0, D ? 3.13 : 3.06, -.10], R = D ? .235 : .185; M.grade(men(32, 20), 7, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, r = R + cos(b) * .026; return { p: [sin(a) * r, c[1] + cos(a) * r, c[2] + sin(b) * .020], uv: [(u * 4) % 1, v], w: 'cabeca' }; }, { c: 'guarda', fecha: 1, dentro: p => { const d = nor([p[0], p[1] - c[1] - .18, 0]); return [d[0] * R, c[1] + .18 + d[1] * R, c[2]]; } }); for (let i = 0; i < (D ? 16 : 8); i++) { const n = D ? 16 : 8, a = i / n * 2 * PI, d = [sin(a), cos(a), 0]; M.cone(so(c, d, R + .016), d, (i % 2 ? .055 : D ? .17 : .125), .026, { chato: .5, lado: [0, 0, 1], c: 'guarda', w: 'cabeca', nu: 2, nv: 4 }); } }
    else for (const s of [1, -1]) for (let i = 0; i < 2; i++) { const p = noElmo(s * (.075 + i * .065), 2.57 + .0 * i, .010); M.cone(p, [s * (.25 + i * .2), 1, .25], .16 - i * .04, .026, { cur: [0, .1, -.3], chato: .5, id: MT.gema, c: 'gema', w: 'cabeca', nu: 4, nv: 5 }); }
  }
}

/* ---------- roupa e armadura ---------- */
function corpo(M, X) {
  M.grade(18, 20, (u, v) => { const y = 1.00 + 1.24 * u, a = (v - .5) * 2 * PI; return { p: tronco(y, a), uv: [v, 1 - u], ao: mist(.6, 1, macio(1.02, 1.2, y)) * mist(1, .5, macio(2.05, 2.18, y)), w: pTronco(y) }; }, { c: 'corpo', fecha: 1, polo: [1, 0], dentro: eixo });
  /* peitoral cheio, com a barra em ondas */
  const cima = a => { const q = abs(a); return q < .55 ? 2.020 + .018 * macio(0, .55, q) : mist(2.038, 1.80, macio(.55, 1.42, q)); }, baixo = a => { const q = abs(a); return 1.600 - .034 * cos(q * 6.3) + .030 * macio(.6, 1.48, q); };
  M.placa((u, v, s) => { const a = (v - .5) * 3.0, y = mist(cima(a), baixo(a), u), x = abs(a); return so(tronco(y, a, s), [0, 0, 1], .030 * sino(x, .55, .42) * sino(y, 1.78, .12) + .012 * sino(a, 0, .10) * sino(y, 1.75, .2)); }, { nu: 9, nv: 24, h: .034, c: 'peito', w: 'peito', dentro: eixo });
  M.placa((u, v, s) => { const a = PI + (v - .5) * 2.96, q = abs(a - PI), y = mist(q < .6 ? 2.035 : mist(2.035, 1.80, macio(.6, 1.42, q)), 1.52 + .10 * macio(0, .8, q), u); return tronco(y, a, s); }, { nu: 6, nv: 12, h: .030, c: 'costas', w: 'peito', dentro: eixo });
  /* escudete da barriga */
  if (!X.tunica) M.placa((u, v, s) => { const q = abs(v - .5) * 2, a = (v - .5) * 1.75 * mist(1, .8, u), y = mist(1.535 + .035 * q, 1.405 + .085 * q, u); return tronco(y, a, s + .004); }, { nu: 3, nv: 10, h: .020, c: 'lame', w: pTronco(1.47), dentro: eixo });
  /* gola de metal e pano escuro em volta do pescoço */
  M.placa((u, v, s) => { const a = v * 2 * PI, r = mist(.150, .185, u) + s; return [sin(a) * r * 1.10, mist(2.085, 1.995, u) - .022 * cos(a), cos(a) * r * .92 + .004]; }, { nu: 2, nv: 22, h: .014, fundo: .012, c: 'faixa', w: [['peito', .9], ['pesc', .1]], fecha: 1, dentro: eixo });
  for (let i = 0; i < 2; i++) { const y0 = 2.085 + i * .052, rr = [.148, .150][i], gr = [.046, .044][i]; M.grade(22, 8, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, on = .008 * sin(a * 3 + i * 2) + .005 * sin(a * 7 + i), c = [sin(a) * rr * 1.06, y0 + on - .012 * cos(a), cos(a) * rr + .012], n = [sin(a), 0, cos(a)]; return { p: so(so(c, n, cos(b) * gr), [0, 1, 0], sin(b) * gr * .9), uv: [(u * 3) % 1, .5 + .45 * sin(b)], ao: .55 + .45 * lim(.5 + .5 * sin(b) + .3 * cos(b)), w: [['peito', .45 - i * .3], ['pesc', .55 + i * .1], ['cabeca', i * .2]] }; }, { id: MT.pano, c: 'pano', fecha: 1, dentro: p => { const d = nor([p[0], 0, p[2] - .012]); return [d[0] * rr, y0 + .18, d[2] * rr + .012]; } }); }
  /* emblema do peito */
  const pz = tronco(1.79, 0, .058)[2] + .012;
  if (X.emblema === 'losango') { losango(M, [0, 1.795, pz - .006], [0, 0, 1], .048, .078, .020, 'peito', 0, 'pano'); losango(M, [0, 1.795, pz + .006], [0, 0, 1], .029, .049, .026, 'peito', 1); }
  else if (X.emblema === 'chifre') recorte(M, [0, 1.80, pz - .004], [1, 0, 0], [0, 1, 0], [[.03, .035], [.07, .045], [.135, .095], [.115, .030], [.062, -.020], [.045, -.075], [0, -.110], [-.045, -.075], [-.062, -.020], [-.115, .030], [-.135, .095], [-.07, .045], [-.03, .035], [0, .030]], .024, { frente: 1, w: 'peito', c: 'fivela' });
  else { const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, r = i % 4 === 0 ? .122 : i % 4 === 2 ? .034 : .046; P.push([sin(a) * r, cos(a) * r]); } recorte(M, [0, 1.80, pz - .008], [1, 0, 0], [0, 1, 0], P, .022, { frente: 1, w: 'peito' }); losango(M, [0, 1.80, pz + .012], [0, 0, 1], .026, .040, .020, 'peito', 1); }
  /* cinto em V e a grande fivela */
  M.placa((u, v, s) => { const a = (v - .5) * 2 * PI; return tronco(mist(1.345, 1.235, u) - .040 * cos(a) * (cos(a) > 0), a, s + .008); }, { nu: 2, nv: 30, h: .022, c: 'cinto', w: [['quadril', .85], ['col', .15]], fecha: 1, dentro: eixo });
  const f = tronco(1.25, 0, .032); losango(M, [0, 1.250, f[2]], [0, .02, 1], .105, .138, .028, 'quadril', 0, 'fivela'); losango(M, [0, 1.250, f[2] + .016], [0, .02, 1], .064, .088, .032, 'quadril', 1);
  /* placas do quadril, redondas embaixo */
  for (const s of [1, -1]) for (let k = 0; k < 2; k++) M.placa((u, v, h) => { const a = s * ((k ? 2.0 : 1.02) + (v - .5) * 1.22), pon = 1 - (2 * abs(v - .46)) ** 2.4 * .62, y = mist(1.265, 1.265 - (k ? .30 : .40) * pon, u), q = tronco(max(1.13, y), a, h + (k ? .018 : .034) + .075 * u * u); q[1] = y; return q; }, { nu: 6, nv: 8, h: .018, c: 'tasset', dentro: eixo, f: u => ({ w: [['quadril', 1 - u * .6], ['cox' + (s > 0 ? 'E' : 'D'), u * .6]] }) });
  /* pano da frente e saia rasgada de trás */
  const cor = (n, t) => { const i = min(2, floor(t)), f = macio(.35, 1, t - i); return i < 2 ? [[n + (i + 1), 1 - f], [n + (i + 2), f]] : [[n + 3, 1]]; }, pega = (n, t) => { const P = FIOS[n][1], i = min(2, floor(t)); return mv(P[i], P[i + 1], t - i); };
  const lf = X.tabardo; M.grade(12, 8, (u, v) => { const k = (v - .5) * 2, t = u * 3 * lf, c = pega('abF', min(3.5, t)), larg = mist(.115, .150, u); return { p: [k * larg, c[1], c[2] - .035 * k * k + .014 * sin(k * 5 + u * 3) * u], uv: [v, u], ao: mist(.5, 1, macio(0, .22, u)), g: u, w: cor('abF', min(2.99, t)) }; }, { id: MT.pano, c: 'tabardo', dir: [0, 0, 1] });
  for (const [lc, aba, esc, NU, NV] of [[X.capa, 1.30, .74, 13, 28], [X.capa * .60, 1.62, 1, 8, 24]]) M.grade(NU, NV, (u, v) => { const k = (v - .5) * 2, ka = abs(k), L = k > 0 ? 'abE' : 'abD', t = u * 3 * lc * (1 - .06 * (1 - ka)), a = PI - k * (PI - .92), T = min(3.6, t), base = tronco(1.255, a, .022), i = min(2, floor(T)), q = mv(FIOS[L][1][i], FIOS[L][1][i + 1], T - i), fl = FIOS[L][1][0][1] - q[1];
    const r = 1 + fl * (aba + .13 * sin(k * 15)) * mist(.9, 1.10, ka), w = [], m = lim((ka - .06) / .55); for (const [n, z] of cor(L, min(2.99, t))) w.push([n, z * m]); for (const [n, z] of cor('abC', min(2.99, t))) w.push([n, z * (1 - m)]);
    return { p: [base[0] * r, 1.255 - fl, base[2] * r - fl * .10], uv: [v, u], ao: esc * mist(.5, 1, macio(0, .2, u)) * (.84 + .16 * sin(k * 15)), g: u, w }; }, { id: MT.pano, c: 'capa', dentro: eixo });
}

function braco(M, X, s) {
  const D = X.desp, L = s > 0 ? 'E' : 'D', m = q => [q[0] * s, q[1], q[2]], S = m(R0.omb), C = m(R0.cot), W = m(R0.mao), F = m(R0.punho), on = 'omb' + L, cn = 'cot' + L, mn = 'mao' + L, pn = 'pad' + L, df = nor(dif(W, C));
  M.tubo(u => { const t = u * 2, p = t < 1 ? mv(S, C, t) : mv(C, W, t - 1), r = tab([[0, .088], [.35, .086], [.8, .068], [1, .066], [1.3, .066], [2, .046]], t)[0]; return [p, r, r * 1.05]; }, 14, 10, { c: 'braco', polo: [1, 0], w: u => { const k = macio(.40, .60, u); return u < .08 ? [['peito', .4], [on, .6]] : [[on, 1 - k], [cn, k]]; } });
  /* duas faixas de chapa no braço, pontudas para a frente */
  for (let i = 0; i < 2; i++) M.placa((u, v, h) => { const th = (v - .5) * 2, t = mist(.50, .66, u) + i * .21 - .10 * th * (i ? 1 : .7), c = mv(S, C, t), a = th * 1.75 * mist(1, .9, u), r = .100 - i * .006 + h; return [c[0] + s * cos(a) * r, c[1] + .02 * cos(a), c[2] + sin(a) * r * 1.02]; }, { nu: 2, nv: 9, h: .014, c: 'lame', w: on, dentro: mv(S, C, .66 + i * .2) });
  /* braçadeira: abre no punho e sobe numa ponta do lado de fora do cotovelo */
  const lado = [s, 0, .35]; M.placa((u, v, h) => { const a = v * 2 * PI, fora = max(0, cos(a)), t = mist(.10 - .44 * fora ** 4 * (D ? 1.35 : 1) - .10 * max(0, -cos(a)) ** 6, 1.0, u), c = so(C, dif(W, C), t), r = tab([[-.5, .150], [-.3, .132], [0, .106], [.25, .092], [.7, .070], [.88, .070], [1, .084]], t)[0] + h, A = nor(so(lado, df, -pt(lado, df))), B = vet(df, A); return so(so(c, A, cos(a) * r * (1 + .08 * fora)), B, sin(a) * r); }, { nu: 7, nv: 20, h: .012, fundo: .012, c: 'avam', w: cn, fecha: 1 });
  { const A = nor(lado), c = so(so(C, dif(W, C), .16), A, .116); losango(M, c, A, .032, .062, .014, cn, 0, 'pano'); losango(M, so(c, A, .008), A, .017, .036, .018, cn, 1); }
  /* punho fechado em volta do cabo (eixo z) */
  M.grade(6, 10, (u, v) => { const a = v * 2 * PI, k = sin(u * PI) ** .45, q = 1 / (abs(cos(a)) ** 3 + abs(sin(a)) ** 3) ** (1 / 3); return { p: [F[0] + s * .018 + cos(a) * .038 * k * q, F[1] + .064 - .124 * u, F[2] + sin(a) * .056 * k * q], uv: [v, u * .5], w: mn }; }, { c: 'luva', fecha: 1, polo: [1, 1] });
  for (let i = 0; i < 4; i++) { const z = F[2] + (i - 1.5) * -.0265, r = .0168 - .0008 * i, q = [[.040, -.022], [.030, -.056], [-.002, -.066], [-.034, -.050], [-.038, -.012], [-.016, .006]].map(([x, y]) => [F[0] + s * x, F[1] + y, z]); M.tubo(u => { const t = u * 5, k = min(4, floor(t)); return [mv(q[k], q[k + 1], t - k), r * (u > .97 ? .5 : 1), r]; }, 7, 6, { c: 'luva', w: mn, ref: [0, 0, 1], polo: [0, 1], g: () => .8, ao: (u, a) => .72 + .28 * cos(a) ** 2 }); }
  { const q = [[-.004, .040, .030], [-.036, .022, .050], [-.050, -.010, .046], [-.040, -.036, .034]].map(p => [F[0] + s * p[0], F[1] + p[1], F[2] + p[2]]); M.tubo(u => { const t = u * 3, k = min(2, floor(t)); return [mv(q[k], q[k + 1], t - k), .0185 * (u > .95 ? .55 : 1), .0175]; }, 6, 6, { c: 'luva', w: mn, ref: [0, 0, 1], polo: [1, 1] }); }
  /* ombreira grande, em sino, com aba alta junto do pescoço */
  const k = (X.redondo ? 1.20 : 1.17) * (D ? 1.10 : 1), O = [S[0] + s * .012, S[1] - .012, S[2]], dom = (R, f0, f1, tt, bico, aba, abre) => (u, v, h) => { const th = (v - .5) * 2, q = 1 - (abs(th) ** 2.2) * bico, f = mist(f0, mist(f0, f1, .62 + .38 * q), u), t = th * tt * mist(.78, 1, macio(0, .5, u)), r = R * k * (1 + abre * u ** 3 + aba * (1 - macio(0, .16, u))) + h; return [O[0] + s * (sin(f) * cos(t) * r * 1.04 - .012), O[1] + cos(f) * cos(t) * r * 1.02, O[2] + sin(t) * r * 1.02]; };
  M.placa(dom(.196, -.55, 1.62, 1.30, .45, .10, .24), { nu: 9, nv: 14, h: .020, c: 'ombro', w: pn, dentro: O });
  M.placa(dom(.212, -.62, .42, 1.12, .5, .30, .05), { nu: 4, nv: 9, h: .016, c: 'lame', w: pn, dentro: O });
  { const c = [S[0] - s * .085, S[1] - .075, S[2] + .190 * k], n = [-s * .30, .05, 1]; losango(M, c, n, .056, .072, .020, 'peito', 0); losango(M, so(c, nor(n), .012), n, .032, .044, .022, 'peito', 1); }
  /* pontas da ombreira: dragões têm, vento e luz são redondos */
  if (!X.redondo || D) for (let i = 0; i < (D ? 4 : 3); i++) { const q = [[-.040, .205, .05], [.075, .200, .03], [.170, .135, 0], [.215, .050, -.02]][i]; M.cone([O[0] + s * q[0] * k, O[1] + q[1] * k - .035, O[2] + q[2] * k], [s * (.02 + i * .32), 1 - i * .18, -.08], (D ? .25 : .175) - i * .018, .062, { base: .9, cur: [s * .25, .10, -.05], chato: .42, lado: [0, 0, 1], id: D && i % 2 ? MT.gema : 0, c: D && i % 2 ? 'gema' : X.redondo ? 'guarda' : 'liso', w: pn, nu: 5, nv: 6 }); }
}
function perna(M, X, s) {
  const L = s > 0 ? 'E' : 'D', m = q => [q[0] * s, q[1], q[2]], H = m(R0.cox), J = m(R0.joe), A = m(R0.pe), cx = 'cox' + L, jo = 'joe' + L, pe = 'pe' + L, dp = 'dpe' + L;
  M.tubo(u => { const t = u * 2, p = t < 1 ? mv(so(H, [0, .03, 0]), J, t) : mv(J, A, t - 1), r = tab([[0, .120], [.3, .124], [.8, .094], [1, .084], [1.3, .078], [2, .052]], t)[0]; return [so(p, [0, 0, 1], -.018 * sino(t, 1.3, .25)), r, r * 1.05]; }, 16, 12, { c: 'perna', polo: [1, 0], w: u => { const k = macio(.41, .59, u); return u < .14 ? [['quadril', .5 - u * 3], [cx, .5 + u * 3]] : [[cx, 1 - k], [jo, k]]; } });
  M.placa((u, v, h) => { const a = (v - .5) * 2 * PI, fr = max(0, cos(a)), t = mist(.13 - .07 * fr ** 4, .93, u), c = so(J, dif(A, J), t), r = tab([[0, .104], [.2, .100], [.45, .096], [.8, .067], [1, .078]], t)[0] + h + .018 * sino(a, 0, .22) * (1 - u * .5) + .014 * macio(.86, 1, u); return [c[0] + sin(a) * r, c[1], c[2] + cos(a) * r * 1.06 - .008 * (cos(a) < 0)]; }, { nu: 7, nv: 18, h: .010, fundo: .012, c: 'greva', w: jo, fecha: 1 });
  /* joelheira alongada de seis lados, com o losango */
  { const c = so(J, [s * .004, .030, .066]), n = nor([s * .10, .06, 1]), w = [[jo, .55], [cx, .45]], B = nor(vet([0, 1, 0], n)), Y = vet(n, B); recorte(M, c, B, Y, [[0, .150], [.078, .085], [.088, 0], [.072, -.070], [0, -.155], [-.072, -.070], [-.088, 0], [-.078, .085]], .050, { frente: 1, w, c: 'joelho' }); losango(M, so(c, n, .050), n, .038, .062, .014, w, 0, 'pano'); losango(M, so(c, n, .058), n, .020, .036, .018, w, 1); }
  M.placa((u, v, h) => { const a = v * 2 * PI, y = mist(.215, .085, u), r = mist(.070, .100, u ** 1.5) + h; return [A[0] + sin(a) * r, y, A[2] + cos(a) * r * 1.15 + .01]; }, { nu: 2, nv: 14, h: .010, fundo: .010, c: 'faixa', w: [[jo, .4], [pe, .6]], fecha: 1 });
  const PF = [[-.115, .030, .075], [-.085, .070, .100], [-.02, .082, .130], [.05, .088, .118], [.12, .088, .090], [.19, .076, .068], [.25, .050, .047], [.305, .018, .024], [.325, .002, .012]];
  M.grade(18, 12, (u, v) => { const z = -.115 + .440 * u, [w, h] = tab(PF, z), a = v * 2 * PI, c = cos(a), e = sin(a), deg = z > -.02 && z < .20 ? .007 * ((z + .02) / .055 % 1) : 0, x = s * (.006 + .05 * macio(.05, .31, z)); return { p: [A[0] + x + c * (w + deg) * (e < 0 ? 1.04 : 1), max(0, e) ** .8 * (h + deg) + .012 * (e >= 0), z], uv: [v, u], ao: e < .05 ? .35 : .75 + .25 * e, w: [[pe, 1 - macio(.09, .17, z)], [dp, macio(.09, .17, z)]] }; }, { c: 'bota', fecha: 1, polo: [1, 1], dentro: p => [A[0], .05, p[2]] });
}

/* ---------- espada larga ---------- cabo no eixo y da mão, lâmina para cima */
export const ARMA = d => ({ base: .15, ponta: d ? 1.80 : 1.60 });
function espada(M, X) {
  const [ox, oy, oz] = [-P0.punho[0], P0.punho[1], P0.punho[2]], q = (x, y, z) => [ox + x, oy + y, oz + z], D = X.desp, { ponta } = ARMA(D), e = D ? 1.30 : 1.20, w = 'arma'; M.rig = true;
  const Y = [.11, .17, .21, .24, .30, .45, .65, .85, 1.02, 1.12, 1.16, 1.19, 1.28, 1.38, 1.47, 1.535, 1.58], RE = [.07, .075, .135, .14, .108, .108, .112, .116, .120, .120, .119, .118, .105, .080, .048, .022, 0], RD = [.07, .075, .085, .095, .125, .112, .112, .116, .122, .130, .188, .124, .108, .082, .048, .022, 0], alt = y => y < .3 ? y : mist(.3, ponta, (y - .3) / 1.28), cur = y => X.curva ? .20 * lim((y - .5) / 1.1) ** 2 : 0;
  for (const f of [1, -1]) M.grade(Y.length - 1, 6, (u, v, i, j) => { const k = [-1, -.72, -.62, 0, .62, .72, 1][j], r = (k < 0 ? RE : RD)[i] * e, y = alt(Y[i]), g = [0, .020, .016, .024, .016, .020, 0][j] * min(1, r / .06) * e; return { p: q(k * r + cur(Y[i]), y, f * g), uv: [(Y[i] - .10) / 1.49, .5 + .5 * k], g: abs(k) > .9 ? 1 : abs(k) > .6 ? .8 : .3, x: y / ponta, w }; }, { id: MT.lamina, c: 'lamina', dir: [0, 0, f] });
  /* guarda de blocos, torta como na arte, e a pedra oval */
  recorte(M, q(0, .105, 0), [1, 0, 0], [0, 1, 0], [[.050, .10], [.078, .155], [.065, .215], [.130, .240], [.160, .185], [.130, .150], [.168, .085], [.112, .025], [.060, -.045], [0, -.062], [-.055, -.045], [-.105, -.055], [-.130, -.125], [-.190, -.155], [-.170, -.080], [-.198, -.015], [-.135, .055], [-.075, .100]].map(p => [p[0] * e * 1.08, p[1] * e]), .042, { w });
  for (const f of [1, -1]) { losango(M, q(0, .120, f * .040), [0, 0, f], .062 * e, .080 * e, .012, w, 0, 'pano'); losango(M, q(0, .120, f * .044), [0, 0, f], .044 * e, .060 * e, .026, w, 1); }
  M.tubo(u => [q(0, mist(.03, -.28, u), 0), .0215 + .003 * sin(u * 34), .0235 + .003 * sin(u * 34)], 18, 7, { c: 'cabo', w });
  recorte(M, q(0, -.335, 0), [1, 0, 0], [0, 1, 0], [[.030, .065], [.060, .030], [.058, -.025], [.028, -.070], [0, -.105], [-.028, -.070], [-.058, -.025], [-.060, .030], [-.030, .065]], .030, { w }); for (const f of [1, -1]) losango(M, q(0, -.335, f * .026), [0, 0, f], .024, .036, .016, w, 1);
  if (D) for (let i = 0; i < 4; i++) for (const s of [1, -1]) M.cristal(q(s * .120 * e + cur(.5 + i * .2), alt(.42 + i * .20), 0), [s * .5, 1, 0], .15 - i * .012, .024, w, { chato: .5 });
  M.rig = false;
}

/* ---------- asas ---------- */
function asa(M, X, s, o = {}) {
  const L = s > 0 ? 'E' : 'D', K = o.k || (X.desp ? 1.16 : 1), R = AR, gira = o.gira || 0, dz = o.dz || 0, pr = o.preso, t = p => { const d = dif(p, R), x = d[0] * cos(gira) + d[1] * sin(gira), y = -d[0] * sin(gira) + d[1] * cos(gira); return [s * (R[0] + x * K), R[1] + y * K, R[2] + d[2] * K + dz]; }, J = pr ? AJ : [R[0] + (AJ[0] - R[0]) / K, R[1] + (AJ[1] - R[1]) / K, R[2] + (AJ[2] - R[2]) / K], w = (a, b = 1, c, d) => pr ? 'asa' + L : [[a + L, b], ...(c ? [[c + L, d]] : [])], N = ['ded1', 'ded2', 'ded3', 'asa'];
  /* braço da asa em S e o nó em garra */
  const b1 = [.33, 2.10, -.34], b2 = [.30, 2.45, -.38], eixoA = u => { const a = bez(R, b1, b2, u), b = bez(b1, b2, J, u); return mv(a, b, u); };
  M.tubo(u => [t(eixoA(u)), (X.penas ? .052 : .036) * mist(1.15, .95, u), (X.penas ? .046 : .034) * mist(1.15, .95, u)], 10, 7, { id: MT.asa, c: 'osso', polo: [1, 1], w: w('asa') });
  if (X.penas) {
    /* três fiadas de penas abrindo em leque */
    const topo = [.50, 3.06, -.40]; M.tubo(u => { const p = mv(J, topo, u); return [t(p), .052 * (1 - u) + .006, .046 * (1 - u) + .006]; }, 4, 7, { id: MT.asa, c: 'osso', polo: [1, 1], w: w('ded1') });
    for (const [n, tam, larg, zf, a0, a1] of [[9, 1, .150, 0, 1.24, -.80], [8, .70, .125, .040, 1.12, -.72], [6, .44, .105, .078, 1.02, -.55]]) for (let i = 0; i < n; i++) { const k = i / (n - 1), a = mist(a0, a1, k), d = [cos(a), sin(a), -.12], l = mist(1.06, .62, k ** .8) * tam, base = eixoA(1 - k * .80), c = so(base, [0, 0, 1], zf + .006 * i), fim = so(c, d, l), meio = so(so(c, d, l * .5), [sin(a) * .07, -cos(a) * .07, .05]), q = k * 2, x = min(1, floor(q)), f = q - x;
      const S = [sin(a), -cos(a), 0]; M.grade(6, 4, (u, v) => { const p = bez(c, meio, fim, u), h = (v - .5) * 2, r = larg * (u > .999 ? 0 : min(1, u * 3 + .25) * (1 - u) ** .48 * (1 + .35 * u)); return { p: t(so(so(p, S, h * r), [0, 0, 1], .030 * (1 - h * h) * (1 - u))), uv: [u, v], ao: mist(.62, 1, macio(0, .45, u)), g: u, w: w(N[x], 1 - f, N[x + 1], f) }; }, { id: MT.asa, c: 'pena', dir: [0, 0, 1] }); }
    return;
  }
  const P = [[1.14, 3.60, -.52], [1.36, 2.80, -.48], [1.06, 1.94, -.42], [.20, 1.66, -.26]], bow = [[-.10, .16, .02], [0, .12, .03], [.10, .06, .03], [.05, 0, 0]], raio = (i, u) => so(so(J, dif(P[i], J), u), bow[i], 4 * u * (1 - u) * .8);
  for (let i = 0; i < 3; i++) M.tubo(u => { const r = (.032 - i * .003) * (1 - u) ** .7 + .003; return [t(so(raio(i, u * 1.02), [0, 0, 1], .012)), r, r]; }, 9, 6, { id: MT.asa, c: 'osso', polo: [1, 1], w: w(N[i]) });
  M.cone(t(so(J, [-.01, -.03, .01])), [s * .12, 1, .10], .26 * K, .070, { base: .5, cur: [s * .35, .1, 0], id: MT.asa, c: 'osso', w: w('asa'), nu: 6, nv: 7 }); M.cone(t(so(J, [0, .05, .01])), [s * .05, -1, .05], .20 * K, .068, { base: .5, cur: [s * .30, 0, 0], id: MT.asa, c: 'osso', w: w('asa'), nu: 5, nv: 7 });
  /* membrana: leque com a borda recortada */
  const nv = 30; M.grade(7, nv, (u, v, i, j) => { const q = j / 10, x = min(2, floor(q)), k = q - x, sag = [.30, .26, .20][x], den = max(0, 1 - abs(k - .5) * 6) * .13 * macio(.80, 1, u), r = u * (1 - sag * sin(PI * k) ** .75 + den), p = mv(raio(x, r), raio(x + 1, r), k); p[2] -= .10 * sin(PI * k) * u; return { p: t(p), uv: [v, u], ao: mist(.6, 1, macio(0, .5, u)), g: u, w: w(N[x], 1 - k, N[x + 1], k) }; }, { id: MT.asa, c: 'asa', dir: [0, 0, 1] });
}

/* ---------- o que muda por elemento ---------- */
const POR = {
  agua: { emblema: 'losango', tabardo: .98, capa: 1.04 }, vento: { emblema: 'losango', redondo: 1, curva: 1, tabardo: 1.06, capa: 1.04 }, fogo: { emblema: 'chifre', tabardo: .98, capa: 1.04 },
  luz: { emblema: 'estrela', redondo: 1, penas: 1, halo: 1, tunica: 1, tabardo: 1.16, capa: 1.02 }, escuridao: { emblema: 'losango', tabardo: .98, capa: 1.06 }
};
const prontas = new Map();
export function malhaCavaleiro(el, desp, leve) {
  const ch = el + (desp ? '+' : '') + (leve ? '-' : ''); QD = leve ? .70 : 1; if (prontas.has(ch)) return prontas.get(ch);
  const O = ossos(), M = new Malha(Object.fromEntries(O.map((o, i) => [o[0], i]))), X = { ...(POR[el] || POR.fogo), desp: !!desp }; if (desp) X.capa *= 1.08;
  corpo(M, X); cabeca(M, X); for (const s of [1, -1]) { braco(M, X, s); perna(M, X, s); asa(M, X, s); if (desp) asa(M, X, s, { k: .62, gira: .95, dz: -.05, preso: 1 }); } espada(M, X);
  const g = M.geo(); g.userData = { tri: M.i.length / 3, pontos: M.p.length / 3 }; const r = { geo: g, ossos: O }; prontas.set(ch, r); return r;
}
