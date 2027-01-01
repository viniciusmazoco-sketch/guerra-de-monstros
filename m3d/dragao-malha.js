/* Farol das Feras: malha do dragão, modelada por seções.
   Frente = +z, alto = +y, esquerda do dragão = +x. Medidas próprias: o alto dos chifres fica perto de 3.
   Cada ponto leva: mt (material, ver MAT), tom (x: sombra pintada, y: claro/escuro pintado, z: extra) e até 4 ossos. */
import * as THREE from 'three';

export const MAT = { pele: 0, ventre: 1, chifre: 2, garra: 3, dente: 4, espinho: 5, membrana: 6, osso: 7, olho: 8, boca: 9, metal: 10, gema: 11, pena: 12, chama: 13 };
const { sin, cos, PI, max, min, abs, sqrt, floor } = Math;
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mist = (a, b, k) => a + (b - a) * k, macio = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const so = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dif = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mv = (a, b, k) => [mist(a[0], b[0], k), mist(a[1], b[1], k), mist(a[2], b[2], k)];
/* curva suave por uma tabela de linhas de números */
const curva = (T, t) => { const n = T.length - 1; t = lim(t, 0, n); const i = min(n - 1, floor(t)), f = t - i, a = T[max(0, i - 1)], b = T[i], c = T[i + 1], d = T[min(n, i + 2)], f2 = f * f, f3 = f2 * f; return b.map((v, k) => .5 * (2 * v + (c[k] - a[k]) * f + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * f2 + (3 * v - a[k] - 3 * c[k] + d[k]) * f3)); };
const semente = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- esqueleto: nome, pai, posição ---------- */
const TAM_CAB = 1.44, HC = [0, 2.78, .16];
export function ossos() {
  const O = [['raiz', '', [0, 0, 0]], ['quadril', 'raiz', [0, 1.06, -.36]], ['col', 'quadril', [0, 1.27, -.17]], ['peito', 'col', [0, 1.47, -.02]],
    ['pes1', 'peito', [0, 1.90, .10]], ['pes2', 'pes1', [0, 2.14, .07]], ['pes3', 'pes2', [0, 2.38, .03]], ['pes4', 'pes3', [0, 2.60, .05]], ['cabeca', 'pes4', HC], ['mand', 'cabeca', [0, HC[1] - .085 * TAM_CAB, HC[2] + .02 * TAM_CAB]]];
  const C = [[.90, -.58], [.68, -.82], [.44, -1.18], [.26, -1.62], [.17, -2.14], [.14, -2.70], [.13, -3.26], [.13, -3.52]];
  C.forEach(([y, z], i) => O.push(['cau' + (i + 1), i ? 'cau' + i : 'quadril', [0, y, z]]));
  for (const [L, s] of [['E', 1], ['D', -1]]) {
    const p = (n, pai, x, y, z) => O.push([n + L, /^(peito|quadril|cabeca)$/.test(pai) ? pai : pai + L, [x * s, y, z]]);
    p('palp', 'cabeca', OLHO[0] * TAM_CAB, HC[1] + OLHO[1] * TAM_CAB, HC[2] + OLHO[2] * TAM_CAB);
    p('omb', 'peito', .34, 1.68, .12); p('cot', 'omb', .54, 1.27, .10); p('mao', 'cot', .50, 1.02, .47); p('dedA', 'mao', .485, .955, .60); p('dedB', 'dedA', .48, .865, .70); p('pol', 'mao', .40, .99, .52);
    p('cox', 'quadril', .25, 1.04, -.36); p('joe', 'cox', .37, .64, -.06); p('jar', 'joe', .36, .34, -.42); p('pe', 'jar', .38, .09, -.20); p('dpe', 'pe', .38, .05, -.02);
    p('asa1', 'peito', ...ASA.S); p('asa2', 'asa1', ...ASA.E); p('asa3', 'asa2', ...ASA.W); ASA.dedos.forEach((d, i) => { p('f' + (i + 1) + 'a', 'asa3', ...ASA.W); p('f' + (i + 1) + 'b', 'f' + (i + 1) + 'a', ...pDedo(i, .45)); });
  }
  return O;
}
const OLHO = [.122, .050, .172];
/* asa aberta de referência, no plano do corpo. dedos: ângulo e comprimento */
const ASA = { S: [.17, 1.74, -.18], E: [.64, 2.06, -.38], W: [1.08, 2.84, -.36], dedos: [[1.02, 1.95], [.36, 1.86], [-.32, 1.66], [-.98, 1.42]], F: [.17, 1.16, -.46] };
/* ponto do dedo i em k (0 = pulso, 1 = ponta): arqueado para baixo e para trás */
function pDedo(i, k) { const [a, l] = ASA.dedos[i], q = a + .20 * (1 - k) - .10 - .16 * k * k; return [ASA.W[0] + cos(q) * l * k, ASA.W[1] + sin(q) * l * k, ASA.W[2] - .16 * sin(k * PI * .55) * (.6 + .25 * i)]; }

/* ---------- construtor ---------- */
class Malha {
  constructor(idx) { this.idx = idx; this.p = []; this.n = []; this.u = []; this.t = []; this.m = []; this.bi = []; this.bw = []; this.i = []; }
  /* f(u, v) devolve { p, uv, ao, g, x, w }. o: { id, fecha: v dá a volta, polo: [começo, fim], fora: ponto de dentro ou direção } */
  grade(nu, nv, f, o) {
    const b0 = this.p.length / 3, N = (nu + 1) * (nv + 1), P = new Array(N), nn = new Float32Array(N * 3), at = (i, j) => i * (nv + 1) + j;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv); P[at(i, j)] = q.p; this.p.push(...q.p); const uv = q.uv || [i / nu, j / nv]; this.u.push(uv[0], uv[1]); this.t.push(q.ao ?? 1, q.g ?? .5, q.x ?? 0); this.m.push(q.id ?? o.id); this.peso(q.w || o.w); }
    const T = [], tri = (a, b, c) => { const A = P[a], B = P[b], C = P[c], n = vet(dif(B, A), dif(C, A)); if (pt(n, n) < 1e-16) return; T.push(a, b, c); for (const k of [a, b, c]) { nn[k * 3] += n[0]; nn[k * 3 + 1] += n[1]; nn[k * 3 + 2] += n[2]; } };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); tri(a, b, c); tri(a, c, d); }
    const junta = l => { const s = [0, 0, 0]; for (const k of l) for (let c = 0; c < 3; c++) s[c] += nn[k * 3 + c]; for (const k of l) for (let c = 0; c < 3; c++) nn[k * 3 + c] = s[c]; };
    if (o.fecha) for (let i = 0; i <= nu; i++) junta([at(i, 0), at(i, nv)]);
    if (o.polo) o.polo.forEach((v, e) => { if (v) junta([...Array(nv + 1)].map((_, j) => at(e ? nu : 0, j))); });
    /* para fora: compara com o centro do anel, ou com a direção dada */
    let s = 0; for (let i = 0; i <= nu; i++) { let c = o.fora; if (!c) { c = [0, 0, 0]; for (let j = 0; j < nv; j++) c = so(c, P[at(i, j)], 1 / nv); } for (let j = 0; j <= nv; j++) { const k = at(i, j), n = nor([nn[k * 3], nn[k * 3 + 1], nn[k * 3 + 2]]); s += o.dir ? pt(n, o.dir) : pt(n, nor(dif(P[k], c))); } }
    const e = s < 0 ? -1 : 1; for (let k = 0; k < N; k++) { const n = nor([nn[k * 3] * e, nn[k * 3 + 1] * e, nn[k * 3 + 2] * e]); this.n.push(...n); }
    for (let k = 0; k < T.length; k += 3) e > 0 ? this.i.push(b0 + T[k], b0 + T[k + 1], b0 + T[k + 2]) : this.i.push(b0 + T[k], b0 + T[k + 2], b0 + T[k + 1]);
  }
  peso(w) { const l = [...w].filter(q => q[1] > .001).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, q) => a + q[1], 0) || 1; for (let k = 0; k < 4; k++) { this.bi.push(l[k] ? this.idx[l[k][0]] : 0); this.bw.push(l[k] ? l[k][1] / s : 0); } }
  /* tubo por uma tabela [x, y, z, ra, rb]. ref: direção do raio a. forma(t, ang) devolve o quanto cresce. Devolve sup(t, ang, sai) */
  tubo(T, { nu, nv, ref, w, id, forma, ao, g, x, sz = .1, polo = [1, 1], t0 = 0, t1 = T.length - 1, ini = 0, uv, soSup }) {
    const eixo = t => { const c = curva(T, t), d = nor(dif(curva(T, t + .02), curva(T, t - .02))), r = typeof ref === 'function' ? ref(t) : ref, A = nor(so(r, d, -pt(r, d))), B = vet(d, A); return { c, d, A, B }; };
    const sup = (t, a, sai = 0) => { const { c, d, A, B } = eixo(t), k = forma ? forma(t, a) : 1, ca = cos(a), sa = sin(a), n = nor([0, 1, 2].map(i => A[i] * ca / max(.01, c[3]) + B[i] * sa / max(.01, c[4]))); return { p: [0, 1, 2].map(i => c[i] + A[i] * ca * c[3] * k + B[i] * sa * c[4] * k + n[i] * sai), n, d, A, B, c }; };
    if (soSup) return sup; let s = 0, ant = null; const S = []; for (let i = 0; i <= nu; i++) { const c = curva(T, mist(t0, t1, i / nu)); if (ant) s += Math.hypot(c[0] - ant[0], c[1] - ant[1], c[2] - ant[2]); ant = c; S.push(s); }
    this.grade(nu, nv, (u, v) => { const t = mist(t0, t1, u), a = ini + v * 2 * PI, q = sup(t, a), r = (q.c[3] + q.c[4]) / 2, i = Math.round(u * nu); return { p: polo[0] && !i || polo[1] && i === nu ? q.c.slice(0, 3) : q.p, uv: uv ? uv(t, a) : [(v - .5) * 2 * PI * r / sz, -S[i] / sz], ao: ao ? ao(t, a) : 1, g: g ? g(t, a) : .5, x: x ? x(t, a) : 0, w: w(t) }; }, { id, fecha: 1, polo });
    return sup;
  }
  /* cone curvo: garra, dente, chifre, espinho. chato: achata um dos lados; anel: marcas de chifre */
  cone(b, dir, l, r, { cur = [0, 0, 0], nu = 6, nv = 6, chato = 1, id, w, lado = [1, 0, 0], g0 = .2, g1 = .9, anel = 0, gordo = .85, ao0 = .55, base = 1, x = 0, folha = 0 }) {
    dir = nor(dir); const ce = k => so(so(b, dir, l * k), cur, l * k * k), refe = nor(lado);
    this.grade(nu, nv, (u, v) => { const c = ce(u), d = nor(dif(ce(u + .03), ce(u - .03))), A = nor(so(refe, d, -pt(refe, d))), B = vet(d, A), a = v * 2 * PI, q = r * (folha ? max(0, (.35 + 1.5 * sin(min(1, u * 1.05) * PI * .93)) * .62 * (1 - u * .15)) : (1 - u) ** gordo * mist(base, 1, min(1, u * 3))) * (1 + anel * .10 * sin(u * anel * 6.283)); return { p: u > .999 ? c : [0, 1, 2].map(i => c[i] + A[i] * cos(a) * q * chato + B[i] * sin(a) * q), uv: [a, u], ao: mist(ao0, 1, min(1, u * 2.2)) * (anel ? .82 + .18 * sin(u * anel * 6.283) : 1), g: mist(g0, g1, u), x: x || u, w }; }, { id, fecha: 1, polo: [0, 1] });
  }
  /* escama grande solta: nasce em b, cresce em d, olha para n. Tem volume e a ponta levanta do corpo */
  escama(b, d, n, l, h, { id = 0, w, ergue = .3, nu = 4, nv = 4, g0 = .25, g1 = .8, ponta = 1, grosso = .16, dobra = .25 }) {
    n = nor(n); d = nor(so(d, n, -pt(d, n))); const s = vet(d, n);
    this.grade(nu, nv, (u, v) => { const k = (v - .5) * 2, la = l * (ponta > 1 ? (1 - u) ** .6 * (.8 + .6 * u) : sqrt(max(0, 1 - u ** 2.6)) * (.78 + .22 * sin(u * PI))), al = h * ergue * u + h * grosso * (1 - k * k) * sin(min(1, .25 + u * .75) * PI) ** .7 - l * dobra * k * k; return { p: [0, 1, 2].map(i => b[i] + d[i] * h * u + s[i] * la * k + n[i] * al), uv: [k, u], ao: mist(.45, 1, min(1, u * 1.8)), g: mist(g0, g1, u) + .12 * (1 - abs(k)), w }; }, { id, dir: n });
    /* lado de baixo, para a borda ter espessura */
    this.grade(2, nv, (u, v) => { const k = (v - .5) * 2, U = u > .5 ? 1 - (1 - u) * .5 : .55 + u, la = l * (ponta > 1 ? (1 - U) ** .6 * (.8 + .6 * U) : sqrt(max(0, 1 - U ** 2.6)) * (.78 + .22 * sin(U * PI))); return { p: [0, 1, 2].map(i => b[i] + d[i] * h * U + s[i] * la * k * .97 + n[i] * (h * ergue * U - .02 - l * dobra * k * k)), uv: [k, U], ao: .3, g: .1, w }; }, { id, dir: esc(n, -1) });
  }
  geo() {
    const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.u, 2); F('tom', this.t, 3); F('mt', this.m, 1); F('skinWeight', this.bw, 4);
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.bi), 4)); g.setIndex(new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}

/* ---------- corpo ----------  z, y, meia largura, meia fundura das costas, meia fundura do ventre */
const K = [[-3.76, .13, .010, .010, .010], [-3.26, .13, .046, .050, .042], [-2.70, .14, .078, .084, .072], [-2.14, .17, .112, .118, .104], [-1.62, .26, .150, .156, .140], [-1.18, .44, .192, .194, .175], [-.82, .68, .232, .225, .205], [-.58, .90, .285, .255, .250], [-.36, 1.06, .318, .265, .290], [-.17, 1.27, .290, .245, .290], [-.02, 1.47, .335, .270, .325], [.08, 1.67, .365, .280, .335], [.10, 1.90, .275, .240, .295], [.07, 2.14, .205, .195, .222], [.03, 2.38, .172, .172, .184], [.05, 2.60, .160, .160, .164], [.16, 2.78, .160, .155, .150], [.26, 2.86, .13, .10, .10]];
const FIM = [[.5, 'cau8', 'cau7'], [1, 'cau7', 'cau6'], [2, 'cau6', 'cau5'], [3, 'cau5', 'cau4'], [4, 'cau4', 'cau3'], [5, 'cau3', 'cau2'], [6, 'cau2', 'cau1'], [7, 'cau1', 'quadril'], [9, 'quadril', 'col'], [10, 'col', 'peito'], [12, 'peito', 'pes1'], [13, 'pes1', 'pes2'], [14, 'pes2', 'pes3'], [15, 'pes3', 'pes4'], [16, 'pes4', 'cabeca']];
function pesoCorpo(t) { for (const [j, a, b] of FIM) { const h = j <= .5 ? .25 : .5; if (t < j - h) return [[a, 1]]; if (t < j + h) { const k = macio(j - h, j + h, t); return [[a, 1 - k], [b, k]]; } } return [['cabeca', 1]]; }
/* a = 0 no meio do ventre, PI no meio das costas; positivo para a esquerda do dragão */
function pele(t, a, sai = 0) {
  const [z, y, rx, rd, rv] = curva(K, t), A = curva(K, t + .03), B = curva(K, t - .03), l = Math.hypot(A[0] - B[0], A[1] - B[1]) || 1, tz = (A[0] - B[0]) / l, ty = (A[1] - B[1]) / l, D = [0, tz, -ty], c = cos(a), s = sin(a);
  /* seção: ventre mais chato, costas com quilha, ombro e coxa mais cheios */
  let k = 1 / (abs(c) ** 2.35 + abs(s) ** 2.35) ** (1 / 2.35); const at = abs(a > PI ? a - 2 * PI : a), g = (m, e, v, q) => Math.exp(-(((t - m) / e) ** 2) - ((at - v) / q) ** 2);
  k *= 1 + .10 * g(11.2, .7, 1.05, .5) + .13 * g(11.4, .8, 2.1, .45) + .10 * g(8.2, .9, 1.7, .5) - .07 * g(9.5, .7, 1.5, .5) + .05 * Math.exp(-(((at - PI) / .16) ** 2)) - .03 * Math.exp(-(((at - 2.65) / .2) ** 2));
  const r = c > 0 ? rv : rd, n = nor([s / rx, D[1] * -c / r, D[2] * -c / r]); return { p: [s * rx * k + n[0] * sai, y - D[1] * c * r * k + n[1] * sai, z - D[2] * c * r * k + n[2] * sai], n, d: [0, ty, tz], D, rx, r };
}

function corpo(M, X) {
  let s = 0; const S = {}; { let a = null; for (let i = 0; i <= 84; i++) { const c = curva(K, i / 84 * 17); if (a) s += Math.hypot(c[0] - a[0], c[1] - a[1]); a = c; S[i] = s; } }
  M.grade(84, 26, (u, v) => { const t = u * 17, a = v * 2 * PI, q = pele(t, a), at = abs(a - PI), i = Math.round(u * 84); return { p: i ? q.p : [0, K[0][1], K[0][0]], uv: [(a - PI) * (q.rx + q.r) * .5 / .088, S[i] / .088], ao: (1 - .45 * macio(1.2, 2.6, at) * macio(6, 9, t) * (1 - macio(13, 14, t))) * (1 - .35 * macio(15.4, 16.6, t)), g: mist(.10, .62, macio(0, 1.8, at)) + .06 * sin(t * 6.3) * (1 - macio(.5, 1.6, at)), x: macio(9, 10.6, t) * (1 - macio(12, 13.4, t)) * (1 - .6 * macio(1.6, .4, at)), w: pesoCorpo(t) }; }, { id: MAT.pele, fecha: 1, polo: [1, 0] });
  /* placas do ventre: peças de verdade, a de cima cobre a de baixo */
  const n = X.placas || 31, ts = []; for (let i = 0; i < n; i++) ts.push(mist(16.05, 3.2, (i / (n - 1)) ** .94));
  ts.forEach((t, i) => {
    const passo = (ts[max(0, i - 1)] - ts[min(n - 1, i + 1)]) / (i && i < n - 1 ? 2 : 1), ab = mist(.98, .80, macio(12, 10, t)) * mist(1, .62, macio(8.5, 5.5, t)), h = .020 + .020 * macio(8, 10, t) * (1 - macio(12, 14, t));
    M.grade(4, 10, (u, v) => { const k = (v - .5) * 2, tt = t + passo * (.45 - 1.22 * min(1, u * 4 / 3)) - passo * .55 * (1 - k * k) * mist(.4, 1, u), q = pele(tt, k * ab, (u > .8 ? -.01 : mist(.004, h, u * 4 / 3) + .006 * (1 - k * k)) * (1 - .55 * k ** 4)); return { p: q.p, uv: [k, u], ao: u > .8 ? .25 : mist(.42, 1, macio(0, .5, u)) * (1 - .35 * abs(k) ** 5), g: u > .8 ? .1 : mist(.25, .85, u) * (1 - .3 * abs(k) ** 3), x: macio(9, 10.6, t) * (1 - macio(12, 13.4, t)), w: pesoCorpo(tt) }; }, { id: MAT.ventre, dir: pele(t, 0).n });
  });
  /* crista das costas */
  const m = 30; for (let i = 0; i < m; i++) { const t = mist(14.4, .9, i / (m - 1)), q = pele(t, PI, -.03), h = (.09 + .13 * macio(3, 7, t) * (1 - .25 * macio(10, 13, t))) * (i % 2 ? .72 : 1.08) * (X.crista || 1); M.cone(q.p, so(q.n, q.d, -.75), h * 1.25, h * .36, { cur: esc(q.d, -.28), chato: .34, id: MAT.espinho, w: pesoCorpo(t), nu: 5, nv: 6 }); }
  /* juba: leque de espinhos em volta da nuca e descendo o pescoço */
  const R = semente(9); for (let f = 0; f < 4; f++) { const t = 16.1 - f * .52, l = 8 - f; for (let i = 0; i < l; i++) { const k = l > 1 ? i / (l - 1) - .5 : 0, a = PI + k * (3.3 - f * .35), q = pele(t, a, -.03), h = (X.juba || 1) * (.40 - f * .06) * (1 - .35 * abs(k)) * (.85 + R() * .3); M.cone(q.p, so(so(q.n, q.d, -1.05), [0, .25, 0]), h, h * .17, { cur: esc(q.n, -.16), chato: .42, lado: vet(q.n, q.d), id: MAT.espinho, w: pesoCorpo(t), nu: 5, nv: 6, folha: X.folha }); } }
  /* escamas grandes soltas: costas da omoplata e quadril */
  for (const s of [1, -1]) for (let f = 0; f < 3; f++) for (let i = 0; i < 4 - f; i++) { const t = 11.9 - f * .42, a = PI - s * (.55 + i * .36 + f * .14), q = pele(t, a, .0); M.escama(q.p, esc(q.d, -1), q.n, .085, .17, { id: 0, w: pesoCorpo(t), ergue: .22, g0: .2, g1: .75 }); }
  X.ponta(M);
}

/* ---------- cabeça ----------  z: [topo, crista, sobrancelha, lado, lábio de fora, lábio de dentro, céu da boca] em x, y */
const CB = [
  [-.18, 0, .10, .07, .085, .12, .03, .125, -.05, .10, -.12, .05, -.145, 0, -.15],
  [-.07, 0, .185, .095, .168, .180, .085, .192, -.02, .170, -.110, .08, -.15, 0, -.155],
  [.04, 0, .212, .095, .198, .198, .118, .208, -.005, .188, -.092, .09, -.12, 0, -.125],
  [.13, 0, .198, .080, .186, .176, .122, .138, .040, .190, -.062, .10, -.088, 0, -.078],
  [.21, 0, .160, .062, .152, .128, .098, .108, .034, .168, -.060, .10, -.078, 0, -.056],
  [.30, 0, .118, .042, .112, .080, .074, .090, .012, .134, -.070, .085, -.082, 0, -.050],
  [.39, 0, .104, .036, .098, .068, .058, .084, .000, .112, -.082, .070, -.090, 0, -.054],
  [.47, 0, .112, .040, .106, .078, .064, .092, .004, .108, -.078, .066, -.090, 0, -.060],
  [.54, 0, .108, .042, .102, .084, .058, .092, -.004, .102, -.088, .060, -.102, 0, -.074],
  [.60, 0, .074, .036, .070, .062, .032, .072, -.026, .080, -.108, .044, -.124, 0, -.104],
  [.64, 0, .018, .022, .012, .034, -.012, .042, -.056, .046, -.126, .022, -.138, 0, -.130],
  [.655, 0, -.050, .008, -.052, .014, -.06, .018, -.085, .018, -.128, .010, -.136, 0, -.136]];
const MD = [ /* mandíbula: gengiva no meio, borda de dentro, borda de fora, lado, embaixo, centro */
  [-.02, 0, -.105, .06, -.105, .105, -.10, .135, -.135, .085, -.195, 0, -.20],
  [.10, 0, -.112, .07, -.110, .118, -.095, .140, -.135, .085, -.205, 0, -.212],
  [.22, 0, -.112, .07, -.110, .112, -.088, .128, -.125, .070, -.185, 0, -.192],
  [.34, 0, -.110, .06, -.108, .094, -.086, .108, -.118, .055, -.165, 0, -.172],
  [.46, 0, -.108, .05, -.106, .078, -.084, .092, -.116, .048, -.158, 0, -.166],
  [.545, 0, -.104, .036, -.100, .056, -.084, .066, -.118, .040, -.168, 0, -.180],
  [.585, 0, -.110, .012, -.108, .020, -.096, .024, -.122, .014, -.158, 0, -.164]];
function cabeca(M, X) {
  const H = HC, hs = TAM_CAB, L = (x, y, z) => [H[0] + x * hs, H[1] + y * hs, H[2] + z * hs], W = [['cabeca', 1]], J = [['mand', 1]];
  const meia = (T, tz, k) => { const c = curva(T, tz), n = (c.length - 1) / 2, pts = []; for (let i = 0; i < n; i++) pts.push([c[1 + i * 2], c[2 + i * 2]]); const q = curva(pts, k * (n - 1)); return [max(0, q[0]), q[1], c[0], pts]; }, arco = (pts, k) => { let s = 0, a = pts[0]; for (let i = 1; i <= 10; i++) { const b = curva(pts, k * (pts.length - 1) * i / 10); s += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } return s; };
  /* volta completa: metade de um lado, metade do outro */
  const loft = (T, nu, nv, w, f) => M.grade(nu, nv, (u, v) => { const tz = u * (T.length - 1), k = v < .5 ? v * 2 : 2 - v * 2, q = meia(T, tz, k), e = v < .5 ? 1 : -1, z = q[2]; const po = u < .001 || u > .999; return { p: po ? L(0, (T[u < .5 ? 0 : T.length - 1][2] + T[u < .5 ? 0 : T.length - 1][T[0].length - 1]) / 2, z) : L(q[0] * e, q[1], z), uv: [arco(q[3], k) * e / .050, -z / .050], w, ...f(z, k, q) }; }, { fecha: 1, polo: [1, 1] });
  loft(CB, 36, 32, W, (z, k, q) => { const olho = Math.exp(-(((z - .16) / .085) ** 2) - (((q[1] - .045) / .06) ** 2) - (q[0] < .06 ? 9 : 0)), dentro = k > .80 && z > .06 && z < .57, nar = Math.exp(-(((z - .545) / .026) ** 2) - (((q[1] - .046) / .020) ** 2) - (((q[0] - .080) / .03) ** 2)); return { id: dentro ? MAT.boca : MAT.pele, ao: dentro ? .7 * (.8 + .2 * sin(z * 90)) : (1 - .75 * olho) * (1 - .9 * nar) * (z < 0 ? .7 : 1), g: dentro ? lim(z * 1.7, 0, .9) : mist(.30, .72, macio(-.05, .6, z)) * (k < .25 ? 1.05 : .88) }; });
  loft(MD, 24, 24, J, (z, k) => ({ id: k < .36 ? MAT.boca : MAT.pele, ao: k < .36 ? .6 : 1 - .3 * macio(.8, 1, k), g: k < .36 ? lim(z * 1.6, 0, .8) : k > .8 ? .85 : .42 }));
  /* fundo da garganta e língua */
  M.grade(6, 10, (u, v) => { const a = v * 2 * PI, r = 1 - u; return { p: L(cos(a) * .1 * (r * .9 + .1), -.105 + sin(a) * .05 * r, .04 - .05 * u), ao: .2, g: .1, w: W }; }, { id: MAT.boca, fecha: 1, dir: [0, 0, 1] });
  M.grade(12, 8, (u, v) => { const a = v * 2 * PI, r = sqrt(max(0, 1 - (u * 2 - 1) ** 4)) * mist(1, .55, u); return { p: L(cos(a) * .052 * r, -.092 + sin(a) * .016 * r + .02 * sin(u * PI) - .02 * u * u, .08 + u * .40), ao: .9, g: .85, x: 1, w: J }; }, { id: MAT.boca, fecha: 1, polo: [1, 1] });
  for (const s of [1, -1]) {
    const E = s > 0 ? 'E' : 'D';
    /* pele do canto da boca: estica quando a boca abre */
    M.grade(5, 6, (u, v) => { const z = mist(-.05, .17, u), x = mist(.128, .118, u) - .030 * sin(v * PI), y = mist(-.075, -.135, v); return { p: L(x * s, y, z), uv: [u, v], ao: .75, g: .5 + .3 * sin(v * 18), x: 1, w: [['cabeca', 1 - v], ['mand', v]] }; }, { id: MAT.boca, dir: [s, 0, 0] });
    /* olho: uv é o ponto na bola visto de frente do olhar */
    const C = L(OLHO[0] * s, OLHO[1], OLHO[2]), r = .064 * hs, ol = nor([.78 * s, .06, .62]), a1 = nor(vet([0, 1, 0], ol)), a2 = vet(ol, a1);
    M.grade(10, 16, (u, v) => { const f = u * 1.75, a = v * 2 * PI, x = sin(f) * cos(a), y = sin(f) * sin(a), z = cos(f); return { p: [0, 1, 2].map(i => C[i] + (a1[i] * x * 1.12 + a2[i] * y * .90 + ol[i] * z * .92) * r), uv: [x * s, y], ao: 1, g: .5, w: W }; }, { id: MAT.olho, fecha: 1, polo: [1, 0], fora: C });
    /* pálpebra: meia casca que gira para fechar */
    M.grade(6, 14, (u, v) => { const f = mist(-.15, 1.5, u), a = (v - .5) * PI * 1.06, x = sin(a) * cos(f), z = cos(a) * cos(f), y = sin(f); return { p: [0, 1, 2].map(i => C[i] + (a1[i] * x * 1.17 + a2[i] * y + ol[i] * z) * r * 1.09), ao: mist(.6, 1, u), g: .5, uv: [a * 1.6, f * 1.6], w: [['palp' + E, 1]] }; }, { id: MAT.pele, fora: C });
    /* sobrancelha: placa pesada, desce para o focinho e dá o olhar bravo */
    M.tubo([[.045, .088, .340, .003, .003], [.088, .082, .285, .026, .022], [.136, .092, .230, .040, .030], [.172, .116, .160, .047, .034], [.200, .150, .07, .042, .031], [.232, .198, -.05, .024, .018], [.268, .246, -.17, .002, .002]].map(q => [...L(q[0] * s, q[1], q[2]), q[3] * hs, q[4] * hs]), { nu: 16, nv: 9, ref: [s, .4, 0], id: MAT.espinho, w: () => W, g: (t, a) => mist(.3, .75, t / 6) + .15 * sin(a), ao: () => .95 });
    /* olheira e osso da bochecha */
    M.tubo([[.085, .010, .32, .003, .003], [.118, .000, .26, .018, .014], [.160, -.012, .185, .026, .020], [.190, -.006, .09, .034, .028], [.206, .012, -.02, .03, .028], [.205, .03, -.12, .002, .002]].map(q => [...L(q[0] * s, q[1], q[2]), q[3] * hs, q[4] * hs]), { nu: 12, nv: 8, ref: [s, 0, 0], id: MAT.pele, w: () => W, sz: .06, g: () => .55 });
    /* narina: aro saliente */
    M.grade(14, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, R = .026, q = .0115 * (1.25 + .5 * sin(a)); const cx = .076 + sin(a) * R * .10 - cos(a) * .008, y = .046 + sin(a) * R * .72, z = .545 + cos(a) * R * 1.15; return { p: L((cx + cos(b) * q * .9) * s, y + sin(b) * q * .55 * sin(a), z + sin(b) * q * .6 * cos(a)), g: .7, ao: 1, w: W }; }, { id: MAT.pele, fora: undefined });
    /* dentes de cima e de baixo */
    const D = [[.10, .035], [.17, .045], [.24, .062], [.31, .044], [.38, .052], [.45, .072], [.52, .050], [.575, .064], [.622, .046]]; for (const [z, l] of D) { const T = lim((CB.findIndex(q => q[0] > z)), 1, 10), a = CB[T - 1], b = CB[T], k = (z - a[0]) / (b[0] - a[0]), x = mist(a[9], b[9], k) * .90, y = mist(a[10], b[10], k); M.cone(L(x * s, y + .016, z), [.12 * s, -1, .10], (l + .016) * hs, .0155 * hs * (l > .055 ? 1.25 : 1), { cur: [-.06 * s, 0, -.12], id: MAT.dente, w: W, nu: 4, nv: 5, g0: .35, g1: .95 }); }
    for (const [z, l] of [[.15, .032], [.22, .036], [.29, .042], [.36, .036], [.43, .045], [.50, .062], [.548, .040]]) { const T = lim(MD.findIndex(q => q[0] > z), 1, 6), a = MD[T - 1], b = MD[T], k = (z - a[0]) / (b[0] - a[0]), x = mist(a[5], b[5], k), y = mist(a[6], b[6], k); M.cone(L(x * s * .97, y - .014, z), [.10 * s, 1, .06], (l + .014) * hs, .0135 * hs, { id: MAT.dente, w: J, nu: 4, nv: 5, g0: .35, g1: .95 }); }
    /* espinhos da bochecha e da mandíbula, para trás */
    for (const [x, y, z, dx, dy, l, r] of [[.165, .02, -.04, .55, .12, .36, .044], [.170, -.055, -.02, .62, -.16, .30, .040], [.150, -.115, .0, .55, -.46, .22, .034], [.150, .10, -.08, .42, .42, .34, .042]]) M.cone(L(x * s, y, z), [dx * s, dy, -1], l * hs * (X.bochecha || 1), r * hs, { cur: [.05 * s, .10, 0], chato: .45, lado: [0, 1, .2], id: MAT.espinho, w: W, nu: 6, nv: 6 });
    for (const [z, l] of [[.02, .16], [.13, .11], [.24, .08]]) M.cone(L(.115 * s, -.16, z), [.35 * s, -.55, -1], l * hs, .026 * hs, { cur: [0, .1, 0], chato: .5, id: MAT.espinho, w: J, nu: 4, nv: 5 });
    /* orelha de barbatana, entre os espinhos */
    if (X.leque) for (const [n, l0, la, z, ab, id] of X.leque) for (let i = 0; i < n; i++) { const k = i / (n - 1), a = mist(1.12, -.72, k), l = l0 * hs * (1 - .42 * abs(k - .42) ** 1.2 * 1.6) * (i % 2 ? .86 : 1.06), y = .115 - k * .25, d = nor([s * ab * (1 - .25 * abs(k - .5)), sin(a) * .95, -cos(a) * .9]), n1 = nor([s * .85, .12, .55]); folha3(M, L((.150 + .035 * sin(k * PI)) * s, y, z), d, n1, l, la * hs, W, id ?? MAT.espinho, X.gancho || .10); }    X.chifre(M, L, s, W, hs);
  }
  /* espinhos do focinho, da testa e do queixo */
  for (const [y, z, l, r] of X.nariz || [[.108, .505, .135, .030], [.106, .41, .085, .023]]) M.cone(L(0, y - .012, z), [0, 1, .12], l * hs, r * hs, { cur: [0, 0, -.30], id: MAT.chifre, w: W, nu: 6, nv: 7 });
  for (const [y, z, l] of [[.200, .10, .14], [.206, .01, .20], [.18, -.07, .26]]) M.cone(L(0, y - .012, z), [0, .8, -.75], l * hs, .034 * hs, { cur: [0, .1, -.1], chato: .45, id: MAT.espinho, w: W, nu: 5, nv: 6 });
  M.cone(L(0, -.165, .52), [0, -1, -.12], .125 * hs, .030 * hs, { cur: [0, 0, -.35], id: MAT.espinho, w: J, nu: 5, nv: 6 }); for (const s of [1, -1]) M.cone(L(.032 * s, -.160, .47), [.3 * s, -1, -.3], .08 * hs, .020 * hs, { id: MAT.espinho, w: J, nu: 4, nv: 5 });
  X.testa && X.testa(M, L, W, hs);
}

/* ---------- braços e pernas ---------- */
const cadeia = (l, h = .32) => t => { for (const [j, a, b] of l) { if (t < j - h) return [[a, 1]]; if (t < j + h) { const k = macio(j - h, j + h, t); return [[a, 1 - k], [b, k]]; } } return [[l[l.length - 1][2], 1]]; };
function membros(M, X) {
  for (const s of [1, -1]) {
    const E = s > 0 ? 'E' : 'D', P = (x, y, z, a, b) => [x * s, y, z, a, b];
    /* braço: ombro redondo, cotovelo marcado, antebraço cheio */
    const wb = cadeia([[2.6, 'omb' + E, 'cot' + E], [5.2, 'cot' + E, 'mao' + E]], .55), B = [P(.24, 1.74, .10, .13, .14), P(.345, 1.69, .12, .180, .185), P(.44, 1.50, .11, .150, .160), P(.535, 1.29, .09, .105, .112), P(.555, 1.20, .19, .118, .122), P(.53, 1.10, .33, .100, .098), P(.50, 1.02, .47, .070, .064), P(.495, 1.00, .53, .06, .05)];
    const sb = M.tubo(B, { nu: 30, nv: 14, ref: [s, 0, 0], ini: PI, id: 0, w: wb, sz: .078, forma: (t, a) => 1 + .10 * Math.exp(-((t - 1.6) ** 2) * 2) * max(0, sin(a)) + .08 * Math.exp(-((t - 4.2) ** 2) * 2) * cos(a), ao: (t, a) => 1 - .4 * macio(1.6, 0, t) - .3 * max(0, -cos(a)), g: (t, a) => .48 + .2 * cos(a) });
    /* mão: palma, três dedos em dois segmentos e polegar */
    const wm = [['mao' + E, 1]]; M.grade(8, 12, (u, v) => { const f = u * PI, a = v * 2 * PI, x = sin(f) * cos(a), y = sin(f) * sin(a), z = -cos(f); return { p: [(.49 + x * .086) * s, .985 - z * .055 + y * .052, .535 + z * .092 + y * .03], uv: [a * 1.2, u * 3], ao: .85 + .15 * y, g: .55 + .2 * y, w: wm }; }, { id: 0, fecha: 1, polo: [1, 1] });
    for (const d of [-1, 0, 1]) { const x = .487 + d * .062, a = d * .10, l = d ? .94 : 1.08, pts = [P(x, .985, .555, .034, .034), P(x + a * .1, .955, .61, .040, .040), P(x + a * .16, .91, .66, .032, .033), P(x + a * .24, .865, .705, .036, .037), P(x + a * .32, .82 - (l - 1) * .1, .735 * 1 + (l - 1) * .1, .028, .029), P(x + a * .36, .795 - (l - 1) * .15, .748 + (l - 1) * .1, .02, .02)];
      M.tubo(pts, { nu: 10, nv: 8, ref: [s, 0, 0], id: 0, sz: .05, w: cadeia([[1, 'mao' + E, 'dedA' + E], [3, 'dedA' + E, 'dedB' + E]], .5), g: () => .5, ao: t => mist(.7, 1, t / 3) }); const q = pts[4]; M.cone([q[0], q[1] + .012, q[2] + .004], [.15 * d * s, -.62, .5], .165, .027, { cur: [0, -.42, -.30], id: MAT.garra, w: [['dedB' + E, 1]], nu: 6, nv: 7, gordo: .75 }); }
    { const pts = [P(.43, .99, .50, .032, .032), P(.385, .965, .535, .038, .038), P(.355, .93, .58, .030, .030), P(.348, .90, .605, .02, .02)]; M.tubo(pts, { nu: 7, nv: 8, ref: [s, 0, 0], id: 0, sz: .05, w: () => [['pol' + E, 1]] }); M.cone([.350 * s, .915, .593], [-.05 * s, -.7, .7], .13, .024, { cur: [.15 * s, -.3, 0], id: MAT.garra, w: [['pol' + E, 1]], nu: 5, nv: 7, gordo: .75 }); }
    /* escamas do ombro em telhado, espinhos do ombro e do antebraço */
    if (!X.penas) for (let f = 0; f < 4; f++) for (let i = 0; i < 4 - (f % 2); i++) { const t = .95 + f * .36, a = (i - (3 - f % 2) / 2) * .56, q = sb(t, a, -.004); M.escama(q.p, so(q.d, q.n, .1), q.n, .082, .150, { w: wb(t), ergue: .24, g0: .25, g1: .82 }); }
    for (const [t, a, h] of X.ombro || [[1.0, -.55, .26], [1.15, 0, .30], [1.35, .55, .22]]) { const q = sb(t, a, -.03); M.cone(q.p, so(so(q.n, [0, .75, 0]), [0, 0, -.35]), h, h * .22, { cur: [-.12 * s, .16, 0], chato: .5, lado: q.d, id: MAT.espinho, w: wb(t), nu: 6, nv: 6 }); }
    for (const [t, h] of [[3.0, .22], [3.7, .17], [4.4, .13]]) { const q = sb(t, -1.75, -.03); M.cone(q.p, so(so(q.n, q.d, -.8), [.35 * s, 0, 0]), h, h * .24, { cur: [0, .1, -.05], chato: .45, id: MAT.espinho, w: wb(t), nu: 5, nv: 6 }); }
    if (!X.penas) for (let i = 0; i < 4; i++) { const t = 3.7 + i * .5, q = sb(t, .75, -.004); M.escama(q.p, so(q.d, q.n, .05), q.n, .062 - i * .005, .125, { w: wb(t), ergue: .16 }); }
    /* perna: coxa grande, jarrete alto, pé de garra */
    const wp = cadeia([[3, 'cox' + E, 'joe' + E], [5.6, 'joe' + E, 'jar' + E], [7.6, 'jar' + E, 'pe' + E]], .6), C = [P(.13, 1.16, -.38, .14, .17), P(.235, 1.06, -.35, .205, .250), P(.315, .86, -.22, .195, .225), P(.365, .66, -.085, .135, .150), P(.375, .54, -.17, .118, .135), P(.365, .40, -.35, .094, .104), P(.36, .32, -.405, .086, .090), P(.37, .20, -.31, .080, .080), P(.38, .10, -.205, .098, .078), P(.38, .080, -.12, .105, .062), P(.38, .065, -.05, .07, .04)];
    const sp = M.tubo(C, { nu: 28, nv: 14, ref: [s, 0, 0], ini: PI, id: 0, w: wp, sz: .082, forma: (t, a) => 1 + .10 * Math.exp(-((t - 4.3) ** 2) * 1.5) * max(0, -sin(a)), ao: (t, a) => (1 - .45 * macio(1.7, 0, t)) * (1 - .3 * max(0, -cos(a))) * mist(1, .8, macio(6, 9, t)), g: (t, a) => .46 + .22 * cos(a) - .1 * macio(5, 8, t) });
    for (const d of [-1, 0, 1]) { const a = d * .42, l = d ? .9 : 1.06, D = [sin(a) * s, 0, cos(a)], q = (k, y, r, r2 = r) => [(.38 + d * .046) * s + D[0] * k * l, y, -.115 + D[2] * k * l, r, r2], pts = [q(-.03, .080, .052), q(.06, .106, .062, .062), q(.15, .074, .051, .052), q(.225, .084, .056, .056), q(.285, .054, .041, .041), q(.31, .045, .02, .02)];
      M.tubo(pts, { nu: 12, nv: 9, ref: [cos(a) * s, 0, -sin(a)], id: 0, sz: .055, w: cadeia([[1.6, 'pe' + E, 'dpe' + E]], .6), g: () => .5, ao: () => .92 }); const p = pts[4]; M.cone([p[0] - D[0] * .012, .066, p[2] - D[2] * .012], [D[0], .22, D[2]], .20, .041, { cur: [0, -.42, 0], id: MAT.garra, w: [['dpe' + E, 1]], nu: 6, nv: 7, gordo: .75 }); }
    M.cone([.372 * s, .15, -.30], [0, -.25, -1], .17, .036, { cur: [0, -.35, .1], id: MAT.garra, w: [['pe' + E, 1]], nu: 6, nv: 7 });
    for (let f = 0; f < 4; f++) for (let i = 0; i < 4 - (f % 2); i++) { const t = 1.05 + f * .42, a = (i - (3 - f % 2) / 2) * .52 + .1, q = sp(t, a, -.004); M.escama(q.p, so(q.d, q.n, .1), q.n, .098, .165, { w: wp(t), ergue: .2, g0: .25, g1: .8 }); }
    for (const [t, h] of [[3.15, .20], [5.7, .19], [5.1, .13]]) { const q = t < 4 ? sp(t, PI / 2 + .1, -.03) : sp(t, -PI / 2, -.03), Q = sp(t, t < 4 ? PI / 2 : -PI / 2, -.03), n = t < 4 ? [.25 * s, .35, 1] : [.1 * s, .55, -1], b = Q.p; M.cone(b[2] === q.p[2] ? b : b, n, h, h * .26, { cur: [0, .2, 0], chato: .6, id: MAT.espinho, w: wp(t), nu: 5, nv: 6 }); }
    X.membro && X.membro(M, s, E, sb, sp, wb, wp);
  }
}

/* ---------- asas ---------- */
function asas(M, X) {
  const { S, E, W, F, dedos } = ASA, n = dedos.length;
  for (const s of [1, -1]) {
    const L = s > 0 ? 'E' : 'D', X3 = p => [p[0] * s, p[1], p[2]], b1 = 'asa1' + L, b2 = 'asa2' + L, b3 = 'asa3' + L, wa = cadeia([[2, b1, b2], [4, b2, b3]], .5);
    const q = (p, a, b = a) => [...X3(p), a, b], me = (a, b, k, y = 0) => { const m = mv(a, b, k); m[1] += y; return m; };
    const br = [q([S[0] - .09, S[1] - .06, S[2] + .07], .09, .10), q(me(S, E, .35, -.02), .098, .115), q(E, .074, .082), q(me(E, W, .45, -.0), .074, .078), q(W, .070, .076), q(so(W, nor(dif(W, E)), .06), .03, .03)], sup = M.tubo(br, { nu: 26, nv: 11, ref: [0, 0, 1], id: MAT.osso, w: wa, sz: .075, g: t => .45, ao: t => 1 - .4 * macio(1.2, 0, t) });
    /* garras do pulso */
    M.cone(X3(so(W, [-.01, .02, .03])), [-.25 * s, 1, .45], .30, .062, { cur: [.28 * s, .1, -.1], id: MAT.garra, w: [[b3, 1]], nu: 8, nv: 8 }); M.cone(X3(so(W, [-.05, -.03, .03])), [-.9 * s, .25, .4], .15, .04, { cur: [0, .3, 0], id: MAT.garra, w: [[b3, 1]], nu: 5, nv: 7 }); M.cone(X3(so(E, [.02, -.05, -.02])), [.35 * s, -.9, -.5], .16, .045, { id: MAT.espinho, chato: .6, w: [[b2, 1]], nu: 5, nv: 6 });
    if (X.penas) { penas(M, s, L, X); continue; }
    /* dedos */
    for (let i = 0; i < n; i++) { const T = []; for (let k = 0; k <= 6; k++) { const p = pDedo(i, k / 6); T.push([...X3(p), mist(.044, .007, (k / 6) ** .8), mist(.050, .008, (k / 6) ** .8)]); } M.tubo(T, { nu: 11, nv: 6, ref: [0, 0, 1], id: MAT.osso, w: cadeia([[6 * .45, 'f' + (i + 1) + 'a' + L, 'f' + (i + 1) + 'b' + L]], .8), sz: .06, g: t => mist(.45, .25, t / 6), ao: () => .95 });
      const p = pDedo(i, .5), d = dedos[i][0]; M.cone(X3(so(p, [0, 0, .02])), [-sin(d) * s * .8, cos(d) * .8, .5], .085, .022, { id: MAT.garra, w: [['f' + (i + 1) + 'b' + L, 1]], nu: 4, nv: 5 }); }
    /* membrana: leque entre os dedos e o último painel até a cintura. Barriga de vela e borda rasgada */
    const R = semente(31), dente = [...Array(40)].map(() => R()), wd = (i, k) => { const f = macio(.25, .65, k); return [['f' + (i + 1) + 'a' + L, 1 - f], ['f' + (i + 1) + 'b' + L, f]]; };
    for (let i = 0; i < n - 1; i++) M.grade(13, 14, (u, v) => { const a = dedos[i], b = dedos[i + 1], ang = mist(a[0], b[0], v), l = mist(a[1], b[1], v), prof = 1 - (.30 + .05 * i) * sin(v * PI) ** .75 - (X.rasgo || .05) * sin(v * PI) * (dente[(i * 11 + Math.round(v * 14)) % 40] - .3), k = u * prof, A = pDedo(i, k), B = pDedo(i + 1, k), c = mv(A, B, v), d = [W[0] + cos(ang) * l * k, W[1] + sin(ang) * l * k, 0], p = [mist(c[0], d[0], sin(v * PI) * .8), mist(c[1], d[1], sin(v * PI) * .8), c[2] - .15 * sin(v * PI) * sin(min(1, u) * PI * .8) - .002], wA = wd(i, k), wB = wd(i + 1, k); return { p: X3(p), uv: [(i + v) / n, k], ao: mist(.55, 1, macio(0, .4, k)), g: u, x: min(v, 1 - v) * 2, w: [...wA.map(q => [q[0], q[1] * (1 - v)]), ...wB.map(q => [q[0], q[1] * v])] }; }, { id: MAT.membrana, dir: [0, 0, 1] });
    { /* painel do corpo: v anda do último dedo até o flanco; u vai do braço à borda */
      const arm = k => k < .5 ? mv(W, E, k * 2) : mv(E, S, k * 2 - 1), warm = k => k < .5 ? [[b3, max(0, 1 - k * 5)], [b2, min(1, k * 5)]] : [[b2, max(0, 1 - (k - .5) * 5)], [b1, min(1, (k - .5) * 5)]], ponta = pDedo(3, 1);
      M.grade(12, 18, (u, v) => { const T = arm(v), c = mv(ponta, F, v), o = [c[0], c[1] + .38 * sin(v * PI) ** .8 + .12 * sin(v * PI * 2) ** 2 * (X.rasgo ? .5 + X.rasgo * 3 : .7), c[2]], q = mv(T, o, u), f = pDedo(3, u), k = 1 - macio(0, .22, v), p = mv(q, f, k); p[2] -= .07 * sin(v * PI) * sin(u * PI); const wT = warm(v), wO = [[b1, macio(.5, 1, v) * .75], ['peito', macio(.75, 1, v) * .5], [b2, sin(v * PI)], ['f4a' + L, (1 - v) ** 2 * .6], ['f4b' + L, (1 - v) ** 2 * 1.4]], W4 = wd(3, u), l = {}; const soma = (ws, e) => { const t = ws.reduce((a, q) => a + q[1], 0) || 1; ws.forEach(q => l[q[0]] = (l[q[0]] || 0) + q[1] / t * e); }; soma(W4, k); soma(wT, (1 - k) * (1 - u)); soma(wO, (1 - k) * u); return { p: X3(p), uv: [(3 + v) / n, u * .85], ao: mist(.5, 1, macio(0, .4, u)), g: u, x: min(v, 1 - v) * 2, w: Object.entries(l) }; }, { id: MAT.membrana, dir: [0, 0, 1] });
      /* pele da frente, entre o ombro e o pulso */
      M.grade(8, 6, (u, v) => { const a = u < .45 ? mv(S, E, u / .45) : mv(E, W, (u - .45) / .55), b = mv(S, W, u), k = v * .62 * sin(u * PI), p = mv(a, b, k); return { p: X3(so(p, [0, 0, -.01])), uv: [.1 + u * .15, .2 + v * .4], ao: .8, g: .35, x: .5, w: u < .45 ? [[b1, 1 - u * .8], [b2, u * .8]] : [[b2, 1 - (u - .45) * .5], [b3, (u - .45) * .5]] }; }, { id: MAT.membrana, dir: [0, 0, 1] });
    }
    X.asa && X.asa(M, s, L, X3, pDedo);
  }
}
/* asa de penas: três camadas, cada pena é uma folha com nervura e curva própria */
function penas(M, s, L, X) {
  const { S, E, W, F } = ASA, X3 = p => [p[0] * s, p[1], p[2]], R = semente(77);
  const pena = (b, ang, l, la, w, prof, tom, id = MAT.pena, cu = .10) => { const d = [cos(ang), sin(ang), 0], p = [-sin(ang), cos(ang), 0]; M.grade(5, 4, (u, v) => { const k = (v - .5) * 2, q = la * (sin(min(1, u * .94 + .06) * PI) ** .55 * .6 + .4 * (1 - u ** 3)) * (1 - u ** 5), c = so(so(b, d, l * u), p, -cu * l * u * u); return { p: X3([c[0] + p[0] * k * q, c[1] + p[1] * k * q, c[2] - prof - .10 * l * u * u + .035 * (1 - k * k) * sin(u * PI) - .02 * k]), uv: [k, u], ao: mist(.5, 1, macio(0, .5, u)), g: mist(.35, .95, u) * tom, x: R(), w }; }, { id, dir: [0, 0, 1] }); };
  const arm = k => k < .5 ? mv(W, E, k * 2) : mv(E, S, k * 2 - 1), warm = k => k < .5 ? [['asa3' + L, max(0, 1 - k * 6)], ['asa2' + L, min(1, k * 6)]] : [['asa2' + L, max(0, 1 - (k - .5) * 6)], ['asa1' + L, min(1, (k - .5) * 6)]];
  /* o leque segue os quatro dedos para a asa dobrar */
  const leque = k => { const t = k * 3, i = min(2, floor(t)), f = t - i, a = 'f' + (i + 1) + 'a' + L, b = 'f' + (i + 2) + 'a' + L; return [[a, 1 - f], [b, f]]; }, an = k => { const t = k * 3, i = min(2, floor(t)); return mist(ASA.dedos[i][0], ASA.dedos[i + 1][0], t - i); };
  for (let i = 0; i < 11; i++) { const k = i / 10; pena(so(W, [cos(an(k)) * .05, sin(an(k)) * .05, 0]), an(k), mist(1.62, 1.22, k) * (1 - .04 * (i % 2)), .118, leque(k), .02 + .006 * i, 1); }
  for (let i = 0; i < 11; i++) { const k = i / 10; pena(arm(k * .96), mist(-1.02, -1.42, k), mist(1.16, .62, k), .112, warm(k), .05 + .004 * i, .92); }
  for (let i = 0; i < 10; i++) { const k = i / 9; pena(so(W, [cos(an(k)) * .03, sin(an(k)) * .03, .035]), an(k) - .04, mist(.92, .72, k), .088, leque(k), .0, .82); }
  for (let i = 0; i < 12; i++) { const k = i / 11; pena(so(arm(k * .97), [0, 0, .035]), mist(-.94, -1.36, k), mist(.72, .42, k), .088, warm(k), .02, .8); }
  for (let i = 0; i < 8; i++) { const k = i / 7; pena(so(W, [0, 0, .065]), an(k) - .02, .46, .066, leque(k), -.01, .7); }
  for (let i = 0; i < 11; i++) { const k = i / 10; pena(so(arm(k * .97), [0, .02, .062]), mist(-.90, -1.3, k), mist(.40, .28, k), .066, warm(k), -.005, .68); }
  /* capa dourada do osso */
  const c = [0, .25, .5, .75, 1].map(k => mv(E, W, k)); M.tubo(c.map((p, i) => [...X3(so(p, [0, 0, .015])), [.02, .092, .098, .092, .012][i], [.02, .098, .104, .104, .012][i]]), { nu: 16, nv: 10, ref: [0, 0, 1], id: MAT.metal, w: () => [['asa2' + L, 1]], g: (t, a) => .4 + .3 * cos(a) }); M.cone(X3(so(W, [0, .02, .02])), [.15 * s, 1, .15], .34, .075, { cur: [.2 * s, 0, -.1], chato: .5, id: MAT.metal, w: [['asa3' + L, 1]], nu: 7, nv: 8 });
}

/* ---------- o que muda em cada elemento ---------- */
let FORCA = 1;
const chifreCurvo = (M, L, s, W, hs, { b = [.10, .165, -.03], pts: pts0, r = .058, id = MAT.chifre, anel = 9, nu = 22, g0 = .15, g1 = 1 }) => { const pts = pts0.map(p => p.map((v, k) => pts0[0][k] + (v - pts0[0][k]) * FORCA)), T = pts.map((p, i) => [...L(p[0] * s, p[1], p[2]), r * hs * (1 - (i / (pts.length - 1)) ** 1.35) + .002, r * hs * (1 - (i / (pts.length - 1)) ** 1.35) + .002]), n = pts.length - 1; M.tubo(T, { nu, nv: 10, ref: [1, 0, 0], id, w: () => W, polo: [0, 1], forma: t => 1 + .05 * sin(t / n * anel * 6.283) * (1 - t / n), ao: t => mist(.55, 1, min(1, t * 1.4)) * (anel ? .70 + .30 * lim(.6 + sin(t / n * anel * 6.283) * 1.4) : 1), g: t => mist(g0, g1, t / n), x: t => t / n }); };
const lamina = (M, b, d, n, l, la, w, id, o = {}) => M.grade(6, 4, (u, v) => { const k = (v - .5) * 2, q = la * sin(min(1, .12 + u * .88) * PI) ** (o.bico || .8), c = so(so(b, d, l * u), n, (o.cur || 0) * l * u * u), sd = nor(vet(d, n)); return { p: so(so(c, sd, k * q), n, (1 - abs(k)) * la * (o.gordo || .16) * (o.verso ? -1 : 1)), uv: [k, u], ao: mist(.6, 1, u), g: mist(.2, .95, u), x: o.x || u, w }; }, { id, dir: esc(n, o.verso ? -1 : 1) });
const dupla = (M, b, d, n, l, la, w, id, o = {}) => { lamina(M, b, d, n, l, la, w, id, o); lamina(M, b, d, n, l, la, w, id, { ...o, verso: 1 }); };
const estrela4 = (M, c, n, up, r, w, id, sai = .02) => { n = nor(n); const a = nor(so(up, n, -pt(up, n))), b = vet(n, a); M.grade(2, 16, (u, v) => { const g = v * 2 * PI, q = r * u * mist(.30, 1, abs(cos(g * 2)) ** 5) * (abs(sin(g)) > .8 ? .72 : 1); return { p: so(so(so(c, a, cos(g) * q), b, sin(g) * q), n, sai * (1 - u) + .002), ao: 1, g: 1 - u * .4, w }; }, { id, fecha: 1, polo: [1, 0], dir: n }); };
/* lâmina grossa e curva, com nervura no meio e fio dentado; poucas faces */
const folha3 = (M, b, d, n, l, la, w, id, cu) => { const sd = nor(vet(d, n)), n2 = nor(vet(sd, d)); for (const e of [1, -1]) M.grade(5, 4, (u, v) => { const k = (v - .5) * 2, q = la * (u > .99 ? .02 : (.34 + .66 * sin(min(1, .16 + u * .9) * PI)) * (1 - .45 * u) * (1 + (abs(k) > .9 ? .16 * sin(u * 15.7) : 0))), c = so(so(b, d, l * u), n2, cu * l * u * u); return { p: so(so(c, sd, k * q), n2, e * (1 - abs(k)) * la * .20 * (1 - u * .7)), uv: [k, u], ao: mist(.38, 1, macio(0, .55, u)) * (1 - .22 * (1 - abs(k)) * (e > 0 ? 0 : 1)), g: mist(.05, .98, u) + .10 * (1 - abs(k)), x: u, w }; }, { id, dir: esc(n2, e) }); };
const PT = [0, .13, -3.62], CT = [['cau8', 1]];
const POR = {
  agua: desp => ({
    juba: 1.12, leque: [[7, .46, .068, -.09, .95], [6, .33, .054, -.02, 1.15], [4, .20, .042, .03, 1.3, MAT.gema]], crista: 1.15, rasgo: .16, bochecha: .8,
    chifre(M, L, s, W, hs) { chifreCurvo(M, L, s, W, hs, { r: .054, anel: 0, pts: [[.095, .150, .0], [.125, .235, -.045], [.165, .335, -.13], [.205, .455, -.21], [.215, .60, -.24]] }); if (desp) chifreCurvo(M, L, s, W, hs, { r: .036, anel: 0, pts: [[.150, .12, -.06], [.22, .18, -.15], [.30, .26, -.25], [.36, .38, -.31]] }); },
    /* cauda: leque de lascas de gelo */
    ponta(M) { for (const [a, e, l, la] of [[0, 0, .52, .10], [.55, .1, .42, .08], [-.55, .1, .42, .08], [1.05, .15, .28, .06], [-1.05, .15, .28, .06], [.25, .5, .36, .06], [-.3, .5, .34, .06]]) M.cone(PT, [sin(a), e, -cos(a)], l, la, { chato: .5, lado: [cos(a), 0, sin(a)], id: MAT.gema, w: CT, nu: 3, nv: 6, gordo: .7, base: .3 }); },
    membro(M, s, E, sb, sp, wb, wp) { for (const [t, a, h] of [[1.55, .2, .24], [1.75, -.5, .18]]) { const q = sb(t, a, -.03); M.cone(q.p, so(q.n, [0, .9, -.2]), h, h * .25, { id: MAT.gema, w: wb(t), nu: 3, nv: 5, gordo: .7 }); } },
    asa(M, s, L, X3, pD) { for (let i = 0; i < 4; i++) { const p = pD(i, .96); M.cone(X3(p), [cos(ASA.dedos[i][0]) * s, sin(ASA.dedos[i][0]) - .3, 0], .20, .034, { chato: .6, id: MAT.gema, w: [['f' + (i + 1) + 'b' + L, 1]], nu: 3, nv: 5 }); } }
  }),
  vento: desp => ({
    juba: 1.12, folha: 1, crista: .95, rasgo: .06, bochecha: 1.05,
    chifre(M, L, s, W, hs) { chifreCurvo(M, L, s, W, hs, { r: .062, anel: 11, pts: [[.095, .150, .02], [.130, .245, -.02], [.185, .330, -.13], [.225, .365, -.27], [.235, .340, -.40], [.215, .385, -.50]] }); if (desp) chifreCurvo(M, L, s, W, hs, { r: .036, anel: 6, pts: [[.155, .10, -.05], [.24, .13, -.14], [.32, .12, -.27], [.36, .17, -.39]] }); },
    /* cauda: folhas que se enrolam */
    ponta(M) { for (const [a, e, l, la, c] of [[0, .10, .62, .13, .25], [.6, .15, .46, .10, .30], [-.6, .15, .46, .10, .30], [1.15, .2, .30, .075, .3], [-1.15, .2, .30, .075, .3], [.2, .6, .40, .085, .2]]) dupla(M, PT, nor([sin(a), e, -cos(a)]), [0, 1, 0], l, la, CT, MAT.espinho, { cur: c, gordo: .12 }); },
    membro(M, s, E, sb, sp, wb, wp) { for (const [t, a, l] of [[3.2, -1.3, .26], [3.6, -1.9, .22], [4.0, -1.4, .18]]) { const q = sb(t, a, -.02); dupla(M, q.p, nor(so(q.n, q.d, -.9)), nor(vet(q.d, q.n)), l, .055, wb(t), MAT.espinho, {}); } for (const [t, l] of [[5.4, .24], [5.0, .20]]) { const q = sp(t, -PI / 2, -.02); dupla(M, q.p, nor([.1 * s, .5, -1]), [s, 0, 0], l, .06, wp(t), MAT.espinho, {}); } }
  }),
  fogo: desp => ({
    juba: 1, crista: 1.15, rasgo: .20, bochecha: 1.1, nariz: [[.108, .51, .180, .036], [.106, .41, .115, .028]],
    chifre(M, L, s, W, hs) { chifreCurvo(M, L, s, W, hs, { r: .072, anel: 7, pts: [[.095, .140, .02], [.150, .225, -.01], [.215, .310, -.07], [.245, .420, -.14], [.225, .545, -.16], [.190, .655, -.12]] }); if (desp) chifreCurvo(M, L, s, W, hs, { r: .044, anel: 5, pts: [[.160, .08, -.04], [.26, .10, -.10], [.34, .17, -.16], [.36, .29, -.18]] }); },
    /* cauda em chama */
    ponta(M) { for (const [a, e, l, la] of [[0, .25, .72, .15], [.45, .5, .52, .11], [-.45, .5, .52, .11], [.9, .3, .40, .09], [-.9, .3, .40, .09], [0, .9, .50, .11]]) M.cone([0, .13, -3.42], [sin(a), e, -cos(a)], l * 1.1, la * 1.1, { cur: [0, .28, 0], id: MAT.chama, w: CT, nu: 9, nv: 8, gordo: .8, base: .45, x: .3 + abs(a) }); }
  }),
  luz: desp => ({
    juba: .95, crista: .9, penas: 1, bochecha: .95, nariz: [[.108, .505, .075, .024]],
    ombro: [[.95, .1, .16]],
    chifre(M, L, s, W, hs) { chifreCurvo(M, L, s, W, hs, { r: .058, anel: 9, pts: [[.095, .150, .0], [.150, .230, -.06], [.215, .300, -.15], [.250, .400, -.24], [.235, .530, -.27], [.200, .65, -.24]] }); if (desp) chifreCurvo(M, L, s, W, hs, { r: .034, anel: 5, id: MAT.metal, pts: [[.150, .12, -.05], [.24, .18, -.13], [.31, .27, -.20], [.32, .40, -.22]] }); },
    testa(M, L, W, hs) { /* tiara com a pedra azul */ for (const s of [1, -1]) M.tubo([[.0, .165, .30, .006, .004], [.030, .185, .235, .030, .014], [.075, .200, .15, .034, .015], [.120, .205, .06, .030, .013], [.165, .20, -.04, .004, .003]].map(q => [...L(q[0] * s, q[1], q[2]), q[3] * hs, q[4] * hs]), { nu: 14, nv: 8, ref: [s, 0, .3], id: MAT.metal, w: () => W, g: (t, a) => .5 + .3 * sin(a) }); M.cone(L(0, .165, .175), [0, 1, -.35], .20 * hs, .060 * hs, { cur: [0, 0, -.2], chato: .7, id: MAT.metal, w: W, nu: 6, nv: 8 }); M.grade(2, 4, (u, v) => { const a = v * 2 * PI, q = [cos(a) * .030, sin(a) * .055], k = 1 - u; return { p: L(q[0] * (1 - k), .196 + q[1] * (1 - k) + .012 * k, .222 + .024 * k - q[1] * (1 - k) * .4), ao: 1, g: k, w: W }; }, { id: MAT.gema, fecha: 1, polo: [1, 0], dir: [0, .4, 1] }); },
    ponta(M) { for (const [a, e, l, la, c] of [[0, .08, .60, .10, .18], [.38, .10, .52, .09, .2], [-.38, .10, .52, .09, .2], [.8, .14, .38, .075, .2], [-.8, .14, .38, .075, .2]]) dupla(M, PT, nor([sin(a), e, -cos(a)]), [0, 1, 0], l, la, CT, MAT.pena, { cur: c, gordo: .1, x: .5 }); },
    membro(M, s, E, sb, sp, wb, wp) { /* ombreira, braçadeira, joelheira e emblema da coxa */
      const chapa = (sup, t0, t1, a0, a1, sai, w, bico = 0, nu = 8) => { const f = (u, v, e) => { const k = (v - .5) * 2, t = mist(t0, t1, u) + bico * (1 - abs(k)) * u, q = sup(t, mist(a0, a1, v), sai * e * (1 - .35 * k ** 4) + .012 * sin(u * PI) * e); return { p: q.p, uv: [k, u], ao: 1 - .4 * macio(.8, 1, abs(k)), g: .35 + .5 * (1 - abs(k)) * (.6 + .4 * u), w: w((t0 + t1) / 2) }; }, q = sup((t0 + t1) / 2, (a0 + a1) / 2); M.grade(nu, 12, (u, v) => f(u, v, 1), { id: MAT.metal, dir: q.n }); /* aros */ for (const u of [0, 1]) M.grade(12, 4, (g, v) => { const o = f(u, g, 1), a = v * 2 * PI, qn = sup(mist(t0, t1, u), mist(a0, a1, g)); return { ...o, p: so(so(o.p, qn.n, cos(a) * .014), qn.d, sin(a) * .016), g: .75, ao: 1 }; }, { id: MAT.metal }); };
      chapa(sb, .75, 2.15, -1.25, 1.25, .036, wb, .35, 9); chapa(sb, .55, 1.25, -1.0, 1.0, .060, wb, .2, 6); { const q = sb(1.45, 0, .052); estrela4(M, q.p, q.n, esc(q.d, -1), .11, wb(1.45), MAT.ventre, .03); }
      chapa(sb, 3.7, 5.5, -1.5, 1.5, .026, wb, 0); { const q = sb(4.5, .3, .034); M.cone(q.p, q.n, .035, .034, { id: MAT.gema, w: wb(4.5), nu: 2, nv: 4, gordo: 1, ao0: 1 }); }
      chapa(sp, 2.75, 3.6, .3, 2.5, .028, wp, 0); { const q = sp(1.75, .05, .03); estrela4(M, q.p, q.n, esc(q.d, -1), .15, wp(1.75), MAT.metal, .03); }
    },
    peitoral: 1
  }),
  escuridao: desp => ({
    juba: 1.2, leque: [[7, .50, .062, -.09, .85], [6, .36, .050, -.02, 1.05]], gancho: .24, crista: 1.35, rasgo: .34, bochecha: .85,
    chifre(M, L, s, W, hs) { chifreCurvo(M, L, s, W, hs, { r: .058, anel: 6, pts: [[.095, .150, .0], [.150, .245, -.08], [.185, .350, -.20], [.175, .485, -.29], [.145, .64, -.30], [.135, .78, -.25]] }); if (desp) chifreCurvo(M, L, s, W, hs, { r: .040, anel: 4, pts: [[.155, .10, -.05], [.27, .12, -.12], [.37, .20, -.18], [.41, .34, -.17], [.39, .45, -.13]] }); },
    /* cauda em lâmina */
    ponta(M) { dupla(M, [0, .13, -3.48], [0, .12, -1], [0, 1, 0], .84, .20, CT, MAT.garra, { cur: .1, gordo: .22, bico: .6 }); for (const s of [1, -1]) M.cone([.03 * s, .14, -3.58], [s, .1, .15], .30, .045, { cur: [0, 0, -.55], chato: .5, lado: [0, 1, 0], id: MAT.garra, w: CT, nu: 6, nv: 6 }); }
  })
};
/* peitoral dourado, sobre as placas */
function peitoral(M) {
  const w = t => pesoCorpo(t); for (const e of [0, 1, 2]) M.grade(10, 20, (u, v) => { const k = (v - .5) * 2, t0 = 12.35 - .75 * (1 - abs(k)) ** 1.2 + .35 * abs(k) ** 3, t1 = 10.35 - .75 * (1 - abs(k)) ** 1.5 + .75 * abs(k), t = mist(t0, t1, e ? e - 1 : u), a = k * 1.32, bo = e ? 0 : 1, q = pele(t, a, .058 + .02 * sin(u * PI) * bo); if (e) { const g = u * 2 * PI; return { p: so(so(q.p, q.n, cos(g) * .020), q.d, sin(g) * .022), g: .8, ao: 1, w: w(t) }; } return { p: q.p, uv: [k, u], ao: 1 - .35 * abs(k) ** 4, g: .3 + .45 * (1 - abs(k)) + .15 * sin(u * PI), w: w(t) }; }, { id: MAT.metal, dir: e ? undefined : pele(11.3, 0).n });
  const q = pele(11.0, 0, .085); estrela4(M, q.p, q.n, [0, 1, 0], .19, w(11), MAT.ventre, .04); M.cone(so(q.p, q.n, .02), q.n, .04, .045, { id: MAT.gema, w: w(11), nu: 2, nv: 4, gordo: 1, ao0: 1 });
}
/* desperto: chifres maiores (FORCA), ombreiras em lâminas, gola, lâminas no braço da asa e coroa nas costas */
function desperta(M, el) {
  const id = el === 'luz' ? MAT.metal : MAT.gema, q = pele(11.15, 0, .03); if (el !== 'luz') { M.cone(q.p, q.n, .10, .085, { id: MAT.gema, w: pesoCorpo(11.15), nu: 3, nv: 6, gordo: .7, ao0: 1 }); M.grade(24, 8, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, e = nor(vet(q.n, [1, 0, 0])), c = [cos(a), 0, 0], R = .098 + cos(b) * .022, p = so(so(q.p, [1, 0, 0], cos(a) * R), e, sin(a) * R * 1.1); return { p: so(p, q.n, .012 + sin(b) * .026), g: .7, ao: 1, w: pesoCorpo(11.15) }; }, { id: MAT.chifre }); for (const s of [1, -1]) for (const [t, a, l] of [[11.6, .42, .24], [11.0, .50, .28], [10.4, .40, .2]]) { const o = pele(t, a * s, .02); M.cone(o.p, so(o.n, [.6 * s, .45, 0]), l, .04, { chato: .5, id: MAT.espinho, w: pesoCorpo(t), nu: 4, nv: 5 }); } }
  for (const s of [1, -1]) { const E = s > 0 ? 'E' : 'D', wo = [['omb' + E, .7], ['peito', .3]], a2 = [['asa2' + E, 1]], id2 = el === 'luz' ? MAT.metal : MAT.espinho;
    /* ombreira: três lâminas grandes, uma sobre a outra, abrindo para fora e para cima */
    [[0, .62, .17, .95, .55], [.05, .50, .15, .45, .75], [.10, .38, .13, .0, .9]].forEach(([z, l, la, up, ou], i) => folha3(M, [(.33 + i * .035) * s, 1.86 - i * .075, .04 + z], nor([s * ou, up, -.42 + i * .12]), nor([s * .5, .5, .7]), l, la, wo, id2, -.16));
    for (let i = 0; i < 3; i++) { const o = pele(12.5 - i * .1, s * (.75 + i * .55), .0); folha3(M, o.p, nor(so(so(o.n, [0, .8, 0]), o.d, .2)), nor(so(o.d, o.n, .3)), .34 - i * .03, .075, pesoCorpo(12.4), id2, -.12); }
    /* o braço da asa ganha uma fileira de lâminas e uma ponta alta no pulso */
    for (let i = 0; i < 4; i++) { const p = mv(ASA.E, ASA.W, .15 + i * .24); folha3(M, [p[0] * s, p[1], p[2] + .04], nor([-s * .75, .55, .35]), [s * .3, .2, 1], .26 + i * .05, .060, a2, id2, .14); }
    M.cone([ASA.W[0] * s, ASA.W[1], ASA.W[2]], [.25 * s, 1, .1], .62, .085, { cur: [.45 * s, .1, -.1], chato: .55, id: id2, w: [['asa3' + E, 1]], nu: 6, nv: 6 });
  }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const t = 11.9 - i * .5, o = pele(t, PI - s * (.42 + i * .05), -.02), l = .62 - i * .08; M.cone(o.p, so(so(o.n, o.d, -.35), [.35 * s, .55, 0]), l, l * .15, { cur: [.1 * s, .1, -.1], chato: .55, id, w: pesoCorpo(t), nu: 5, nv: 6 }); }
}

const prontas = new Map();
/* malha pronta e guardada: uma por elemento e por forma */
export function malhaDragao(el, desp) {
  const ch = el + (desp ? '+' : ''); if (prontas.has(ch)) return prontas.get(ch);
  const O = ossos(), idx = Object.fromEntries(O.map((o, i) => [o[0], i])), M = new Malha(idx), X = (POR[el] || POR.fogo)(desp); FORCA = desp ? 1.34 : 1; if (desp) { X.crista = (X.crista || 1) * 1.3; X.juba = (X.juba || 1) * 1.15; } corpo(M, X); cabeca(M, X); membros(M, X); asas(M, X); if (X.peitoral) peitoral(M); if (desp) desperta(M, el);
  const g = M.geo(); g.userData = { tri: M.i.length / 3, pontos: M.p.length / 3 }; const r = { geo: g, ossos: O }; prontas.set(ch, r); return r;
}
