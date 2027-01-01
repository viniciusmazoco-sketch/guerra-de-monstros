/* Guerra de Monstros: Fadas do Orvalho em 3D. Mesma interface de Ator3D (fera3d.js), para a arena não precisar saber quem é quem.
   A malha fica em m3d/fada-malha.js e a pintura em m3d/fada-tinta.js. Técnica do campeão 3D, com voo e asas.
   Mãos e pés são guiados por alvo, o cajado por direção; saia e cabelo comprido são correntes com peso e vento. */
import * as THREE from 'three';
import { malhaFada, correntes, P0, ARMA, HC } from './m3d/fada-malha.js';
import { materiais, trocaDesperto, folha } from './m3d/fada-tinta.js';

const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mist = (a, b, k) => a + (b - a) * k, macio = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), { sin, cos, PI, abs, max, min, exp } = Math;
const POUCO = globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- canais ----  frente = +z. Giros em radianos: positivo inclina para a frente (p), vira (y), deita (r).
   Os gestos foram escritos com o cajado em -x e espelha() troca os lados, porque na arte ele fica na mão esquerda.
   x: corpo à frente; y: altura do voo; z: para o lado. h?: quadril; c?: peito; d?: cabeça.
   m?: mão do cajado, medida a partir do peito; ez, ee, er: para onde o cajado aponta (lado, altura) e giro no eixo; o?: mão livre.
   D? e E?: pés (x, y, z, a: ponta para baixo), sempre soltos no ar com v = 1. gi: volta inteira do corpo; lu: luz do cajado;
   as: asas (0 abertas, 1,3 fechadas atrás); ba: força da batida; bf: rapidez da batida; f: rosto (0 sorriso, 1 fechado, 2 cantando, 3 dor) */
const POSE = { x: 0, y: .28, z: 0, hp: .08, hr: -.05, hy: -.10, cp: -.06, cr: .05, cy: .08, dp: .03, dy: .06, dr: .08, mx: -.36, my: -.10, mz: .24, ez: -1.35, ee: 1.36, er: 0, ox: .38, oy: -.32, oz: .08, dm: 0, Dx: -.09, Dy: .02, Dz: .02, Da: .80, Ex: .07, Ey: .24, Ez: -.20, Ea: 1.05, v: 1, gi: 0, lu: 0, f: 0, as: .38, ba: .28, bf: 13 };
const NUM = Object.keys(POSE).filter(k => k !== 'f');
/* caída de lado no chão, com as asas murchas */
const CAIDA = { y: -1.00, x: .04, hp: 1.46, hr: .10, hy: .10, cp: .04, cr: .06, cy: -.12, dp: -.14, dy: .95, dr: -.2, mx: -.42, my: .24, mz: .04, ez: -.5, ee: 0, er: 0, ox: .44, oy: .16, oz: .05, Dx: -.10, Dy: .04, Dz: .03, Da: 1.0, Ex: .14, Ey: .20, Ez: .10, Ea: .9, f: 1, as: .10, ba: 0, bf: 4 };
/* dormindo: deitada de lado, encolhida, com a mão sob o rosto */
const SONO = { y: -.985, x: 0, hp: .25, hr: 1.44, hy: .20, cp: .20, cr: -.06, cy: 0, dp: .28, dy: 0, dr: .10, mx: -.10, my: -.16, mz: .44, ez: .2, ee: .03, er: 0, ox: .16, oy: .24, oz: .32, Dx: -.03, Dy: .40, Dz: .22, Da: .8, Ex: .03, Ey: .30, Ez: .34, Ea: .8, f: 1, as: 1.15, ba: .03, bf: 1.5 };
/* quadros: [tempo, pose, jeito]. 'a' chega acelerando (golpe), 'd' chega freando. i: instante do golpe; volta: repete; fica: para no fim; t: [começa, acaba] do rastro */
const par = o => [[0, o], [1, o]];
const GESTOS = {
  Run: { d: 500, volta: 1, q: par({ y: .30, hp: .74, cp: .06, dp: -.95, hy: 0, cy: 0, dy: 0, mx: -.34, my: -.22, mz: .02, ez: -2.7, ee: .35, ox: .34, oy: -.34, oz: -.06, Dy: .05, Dz: -.05, Da: 1.1, Ey: .18, Ez: -.18, Ea: 1.2, as: .62, ba: .50, bf: 26 }) },
  Volta: { d: 500, volta: 1, q: par({ y: .36, hp: -.26, cp: .12, dp: .14, mx: -.38, my: .02, mz: .24, ee: 1.1, ox: .46, oy: -.05, oz: .24, Dz: .20, Ez: .06, Ey: .30, as: .20, ba: .55, bf: 26 }) },
  Desce: { d: 700, volta: 1, q: par({ y: .30, hp: .05, cp: -.16, dp: .26, mx: -.42, my: .22, mz: .14, ee: 1.2, ox: .50, oy: .14, oz: .14, Dy: .08, Ey: .30, as: .10, ba: .55, bf: 24 }) },
  /* de perto: gira o corpo e bate com a cabeça do cajado */
  Atk1: { d: 1080, i: .43, t: [.33, .56], q: [[0, { hp: .10 }], [.20, { y: .36, x: -.08, hy: -.34, cy: -.36, dy: .50, hp: 0, mx: -.38, my: .28, mz: .04, ez: -1.7, ee: 1.1, ox: .34, oy: -.02, oz: .34, as: .75, lu: .3 }, 'd'], [.34, { y: .42, x: -.14, hy: -.42, cy: -.44, dy: .64, hp: -.06, mx: -.40, my: .40, mz: 0, ez: -1.9, ee: .95, ox: .30, oy: .02, oz: .38, as: .95, ba: .1, lu: .8, f: 2 }, 'd'], [.43, { y: .24, x: .24, hy: .20, cy: .32, hp: .30, cp: .20, dy: -.15, dp: -.16, mx: -.06, my: -.04, mz: .42, ez: -.15, ee: .15, ox: .44, oy: -.22, oz: -.14, Dz: -.20, Ez: -.34, as: .05, ba: .1, lu: 1.1, f: 2 }, 'a'], [.52, { y: .22, x: .26, hy: .45, cy: .60, hp: .30, cp: .22, dy: -.45, dp: -.16, mx: .20, my: -.22, mz: .34, ez: 1.35, ee: -.30, ox: .46, oy: -.18, oz: -.24, Dz: -.22, Ez: -.36, as: .15, lu: .9, f: 2 }, 'd'], [.70, { y: .26, x: .22, hy: .40, cy: .52, hp: .24, cp: .18, dy: -.40, mx: .18, my: -.24, mz: .34, ez: 1.45, ee: -.30, ox: .46, oy: -.22, oz: -.16, as: .25, lu: .3 }], [1, {}]] },
  /* de longe, leve: aponta o cajado e solta */
  Raio: { d: 1080, i: .45, q: [[0, {}], [.24, { y: .36, x: -.06, hp: -.06, hy: -.20, cy: -.22, dy: .34, cp: -.10, mx: -.34, my: .30, mz: .16, ez: -1.5, ee: 1.28, ox: .30, oy: .04, oz: .40, as: .70, ba: .15, lu: .7 }, 'd'], [.36, { y: .38, x: -.10, hp: -.08, hy: -.26, cy: -.28, dy: .42, cp: -.14, mx: -.34, my: .40, mz: .10, ez: -1.7, ee: 1.20, ox: .28, oy: .06, oz: .42, as: .85, ba: .1, lu: 1.1 }, 'd'], [.45, { y: .28, x: .14, hp: .20, hy: .12, cy: .22, dy: -.10, cp: .06, dp: -.12, mx: -.10, my: .06, mz: .50, ez: -.10, ee: .55, ox: .46, oy: -.14, oz: -.10, Dz: -.14, Ez: -.34, as: .05, ba: .1, lu: 1.5, f: 2 }, 'a'], [.72, { y: .30, x: .10, hp: .14, hy: .10, cy: .18, dy: -.08, mx: -.12, my: .06, mz: .48, ez: -.12, ee: .62, ox: .46, oy: -.16, oz: -.06, as: .25, lu: .8 }], [1, {}]] },
  /* forte de perto: pirueta no ar e pancada de cima */
  Atk2: { d: 1420, i: .50, t: [.40, .58], q: [[0, {}], [.14, { y: .14, hp: .20, cp: .20, mx: -.34, my: -.10, mz: .12, ez: -1.8, ee: .9, as: .9, lu: .4 }, 'd'], [.40, { y: .80, gi: 6.283, x: -.06, hp: -.22, cp: -.30, dp: .25, hy: 0, cy: 0, dy: 0, mx: -.10, my: .46, mz: .02, ez: -3.0, ee: 1.0, ox: .42, oy: .16, oz: .10, as: .1, ba: .3, bf: 24, lu: 1, f: 2 }, 'd'], [.50, { y: .16, gi: 6.283, x: .20, hp: .36, cp: .34, dp: -.30, hy: 0, cy: 0, dy: 0, mx: -.06, my: -.06, mz: .44, ez: 0, ee: -.10, ox: .44, oy: .10, oz: -.24, Dz: -.24, Ez: -.34, as: .9, ba: .05, lu: 1.4, f: 2 }, 'a'], [.70, { y: .14, gi: 6.283, x: .20, hp: .34, cp: .34, dp: -.30, hy: 0, cy: 0, dy: 0, mx: -.06, my: -.10, mz: .44, ez: 0, ee: -.16, ox: .44, oy: .04, oz: -.20, Dz: -.24, Ez: -.34, as: .6, lu: .4 }], [1, { gi: 6.283 }]] },
  /* de longe, forte: desenha um arco com o cajado e empurra a magia */
  Onda: { d: 1440, i: .45, t: [.36, .56], q: [[0, {}], [.18, { y: .20, hp: .12, cp: .12, hy: -.3, cy: -.3, dy: .4, mx: -.34, my: -.16, mz: .10, ez: -1.9, ee: .55, ox: .24, oy: .0, oz: .42, as: .7, lu: .5 }, 'd'], [.36, { y: .48, x: -.12, hp: -.12, cp: -.18, hy: -.25, cy: -.25, dy: .42, mx: -.28, my: .46, mz: .14, ez: -1.6, ee: 1.25, ox: .36, oy: .18, oz: .36, as: 1.0, ba: .05, lu: 1.3, f: 2 }, 'd'], [.45, { y: .28, x: .18, hp: .24, cp: .16, hy: .12, cy: .22, dy: -.12, dp: -.14, mx: -.08, my: .04, mz: .50, ez: -.05, ee: .42, ox: .30, oy: .02, oz: .46, Dz: -.18, Ez: -.36, as: 0, ba: .05, lu: 1.7, f: 2 }, 'a'], [.76, { y: .30, x: .14, hp: .18, cp: .10, hy: .10, cy: .18, dy: -.10, dp: -.08, mx: -.10, my: .06, mz: .48, ez: -.05, ee: .50, ox: .32, oy: .02, oz: .44, Ez: -.30, as: .2, lu: 1 }], [1, {}]] },
  /* máximo: sobe girando, junta a magia no alto e solta sobre todos */
  Atk3m: { d: 2000, i: .492, q: [[0, {}], [.10, { y: .10, hp: .20, cp: .24, dp: .2, mx: -.26, my: -.14, mz: .30, ee: 1.2, ox: .26, oy: -.16, oz: .30, as: 1.0, lu: .4, f: 1 }, 'd'], [.28, { y: .70, gi: 6.283, hp: -.08, cp: -.18, dp: -.14, hy: 0, cy: 0, dy: 0, mx: -.16, my: .48, mz: .10, ez: -1.5, ee: 1.50, ox: .30, oy: .40, oz: .14, Dy: .0, Ey: .16, as: .1, ba: .5, bf: 26, lu: 1.2, f: 2 }, 'd'], [.42, { y: .80, gi: 6.283, hp: -.12, cp: -.26, dp: -.20, hy: 0, cy: 0, dy: 0, mx: -.16, my: .50, mz: .06, ez: -1.5, ee: 1.52, ox: .34, oy: .42, oz: .10, Ey: .16, as: .0, ba: .4, bf: 26, lu: 2, f: 2 }], [.492, { y: .46, gi: 6.283, x: .12, hp: .22, cp: .24, dp: -.14, hy: 0, cy: 0, dy: 0, mx: -.10, my: .04, mz: .48, ez: -.05, ee: .30, ox: .48, oy: -.04, oz: .28, Dz: -.20, Ez: -.34, as: -.10, ba: .05, lu: 2, f: 2 }, 'a'], [.78, { y: .44, gi: 6.283, x: .10, hp: .16, cp: .16, dp: -.10, hy: 0, cy: 0, dy: 0, mx: -.12, my: .06, mz: .46, ez: -.05, ee: .40, ox: .48, oy: -.06, oz: .24, Ez: -.28, as: .1, ba: .3, bf: 20, lu: 1.2 }], [1, { gi: 6.283 }]] },
  /* apoio: recolhe, ergue o cajado e reparte a luz com a mão livre */
  Cast: { d: 1500, i: .448, q: [[0, {}], [.20, { y: .18, hp: .10, cp: .14, dp: .24, hy: 0, cy: 0, dy: 0, mx: -.24, my: -.06, mz: .34, ee: 1.45, ox: .14, oy: -.04, oz: .36, as: .9, ba: .1, lu: .7, f: 1 }, 'd'], [.448, { y: .50, hp: -.06, cp: -.18, dp: -.16, hy: 0, cy: 0, dy: 0, mx: -.28, my: .44, mz: .14, ez: -1.45, ee: 1.42, ox: .50, oy: .18, oz: .24, Dy: .0, Ey: .18, as: .0, ba: .45, bf: 22, lu: 1.7, f: 2 }, 'd'], [.76, { y: .46, hp: -.05, cp: -.14, dp: -.12, hy: 0, cy: 0, dy: 0, mx: -.28, my: .42, mz: .14, ez: -1.45, ee: 1.42, ox: .52, oy: .08, oz: .22, as: .1, ba: .4, bf: 20, lu: 1.1 }], [1, {}]] },
  Hit: { d: 540, q: [[0, {}], [.14, { x: -.14, y: .24, hp: -.20, hy: .25, cp: -.24, cy: .30, cr: .14, dp: -.20, dy: .25, dr: .18, mx: -.42, my: -.02, mz: .26, ee: 1.1, ox: .44, oy: .0, oz: .30, Dz: .20, Ez: .02, as: -.05, ba: .05, f: 3 }, 'a'], [.45, { x: -.10, y: .22, hp: .08, cp: .14, cy: .10, dp: .18, mx: -.36, my: -.14, mz: .24, ox: .30, oy: -.16, oz: .28, as: .8, ba: .3, bf: 20, f: 3 }, 'd'], [1, {}]] },
  HitF: { d: 860, q: [[0, {}], [.10, { x: -.28, y: .30, hp: -.44, hy: .45, cp: -.36, cy: .45, cr: .26, dp: -.34, dy: .40, dr: .30, mx: -.48, my: .14, mz: .16, ee: .8, ox: .52, oy: .22, oz: .24, Dz: .34, Ez: .20, Ey: .30, as: -.2, ba: 0, f: 3 }, 'a'], [.34, { x: -.24, y: .02, hp: .26, hy: .2, cp: .36, cy: .14, dp: .34, mx: -.34, my: -.20, mz: .24, ee: 1.15, ox: .12, oy: -.20, oz: .28, Dz: .10, Ez: -.24, as: 1.0, ba: .35, bf: 26, f: 3 }, 'd'], [.62, { x: -.14, y: .14, hp: .18, cp: .24, dp: .12, ox: .20, oy: -.24, oz: .26, as: .6, ba: .5, bf: 28, f: 3 }], [1, {}]] },
  /* derrota: perde o voo, as asas param, cai de joelhos e tomba */
  Death: { d: 1900, fica: 1, q: [[0, {}], [.09, { x: -.20, y: .36, hp: -.40, cp: -.36, cy: .36, cr: .20, dp: -.40, dr: .22, mx: -.46, my: .14, mz: .14, ee: .9, ox: .50, oy: .20, oz: .24, Dz: .26, Ez: .10, as: -.15, ba: .1, f: 3 }, 'd'], [.28, { y: -.56, hp: .12, cp: .26, dp: .40, dr: .2, mx: -.36, my: -.10, mz: .26, ez: -1.2, ee: 1.05, ox: .26, oy: -.38, oz: .18, Dx: -.10, Dy: .56, Dz: -.34, Da: 1.3, Ex: .10, Ey: .56, Ez: -.32, Ea: 1.3, as: .9, ba: 0, f: 3 }, 'a'], [.34, { y: -.60, hp: .20, cp: .36, dp: .50, dr: .2, mx: -.36, my: -.10, mz: .26, ez: -1.2, ee: .95, ox: .26, oy: -.38, oz: .18, Dx: -.10, Dy: .58, Dz: -.34, Da: 1.3, Ex: .10, Ey: .58, Ez: -.32, Ea: 1.3, as: 1.0, ba: 0, f: 1 }, 'd'], [.42, { ...CAIDA, y: -.72, hp: .95, dp: .2, dy: .5, ee: .4, Dy: .25, Dz: -.25, Ey: .28, Ez: -.20, as: .6, f: 1 }, 'a'], [.48, { ...CAIDA, y: -1.02 }, 'a'], [.53, { ...CAIDA, y: -.965, hp: 1.42, cp: -.06, as: .25 }, 'd'], [.60, { ...CAIDA }, 'a'], [1, { ...CAIDA, as: -.05 }, 'd']] },
  Rugido: { d: 1700, i: .32, q: [[0, {}], [.18, { y: .12, hp: .20, cp: .26, dp: .25, mx: -.24, my: -.12, mz: .30, ox: .22, oy: -.14, oz: .30, as: 1.1, f: 1 }, 'd'], [.32, { y: .54, hp: -.10, cp: -.26, dp: -.18, hy: 0, cy: 0, mx: -.38, my: .34, mz: .10, ee: 1.25, ox: .50, oy: .28, oz: .06, Ey: .16, as: -.1, ba: .4, bf: 26, lu: 1.6, f: 2 }, 'a'], [.72, { y: .50, hp: -.08, cp: -.22, dp: -.16, hy: 0, cy: 0, mx: -.38, my: .32, mz: .10, ee: 1.25, ox: .50, oy: .24, oz: .06, Ey: .16, as: 0, ba: .4, bf: 24, lu: 1.1, f: 0 }], [1, {}]] },
  /* vitória: rodopio, cajado ao alto e aceno */
  Win: { d: 3200, volta: 1, q: [[0, {}], [.08, { y: .12, cp: .14, dp: .10, mx: -.28, my: -.10, as: .9, f: 1 }, 'd'], [.26, { y: .62, gi: 6.283, cp: -.16, dp: -.12, hy: 0, cy: 0, mx: -.26, my: .46, mz: .10, ee: 1.40, ox: .44, oy: .34, oz: .10, as: .05, ba: .5, bf: 24, lu: 1.4, f: 2 }, 'd'], ...[.38, .48, .58, .68].map((t, i) => [t, { y: .50 + .04 * (i % 2), gi: 6.283, cp: -.12, dp: -.06, dr: i % 2 ? .16 : -.02, hy: 0, cy: 0, mx: -.26, my: .42, mz: .12, ee: 1.38, ox: i % 2 ? .32 : .50, oy: .44, oz: .14, as: .1, ba: .4, bf: 20, lu: .9, f: i % 2 ? 1 : 0 }]), [1, { gi: 6.283 }]] },
  Junta: { d: 900, volta: 1, q: par({ y: .10, hp: .14, cp: .26, dp: .36, hy: 0, cy: 0, dy: 0, mx: -.12, my: -.04, mz: .38, ee: 1.5, ox: .12, oy: -.04, oz: .38, Dy: .30, Dz: .10, Ey: .36, as: 1.25, ba: .04, lu: .6, f: 1 }) },
  Abre: { d: 1900, i: .10, q: [[0, { y: .10, hp: .14, cp: .26, dp: .36, hy: 0, cy: 0, dy: 0, mx: -.12, my: -.04, mz: .38, ee: 1.5, ox: .12, oy: -.04, oz: .38, as: 1.25, ba: 0, f: 1 }], [.10, { y: .56, hp: -.10, cp: -.30, dp: -.20, hy: 0, cy: 0, dy: 0, mx: -.40, my: .38, mz: .06, ee: 1.25, ox: .52, oy: .34, oz: .06, as: -.15, ba: .3, bf: 24, lu: 1.8, f: 2 }, 'a'], [.70, { y: .50, hp: -.08, cp: -.24, dp: -.16, hy: 0, cy: 0, dy: 0, mx: -.40, my: .34, mz: .06, ee: 1.25, ox: .52, oy: .26, oz: .06, as: 0, ba: .4, bf: 22, lu: 1.2, f: 0 }], [1, {}]] },
  /* ---- estados ---- */
  Tonto: { d: 2400, volta: 1, q: [0, .25, .5, .75, 1].map((t, i) => [t, { y: .06 + .04 * (i % 2), z: [.07, 0, -.07, 0, .07][i], hr: [.14, 0, -.14, 0, .14][i], hp: .10, cp: [.20, .28, .20, .14, .20][i], cr: [.18, 0, -.18, 0, .18][i], dp: [.34, .42, .34, .26, .34][i], dr: [.28, 0, -.28, 0, .28][i], mx: -.34, my: -.20, mz: .20, ee: 1.15, ox: .30, oy: -.42, oz: .10, as: .85, ba: .22, bf: 9, f: 3 }]) },
  Dorme: { d: 3600, volta: 1, q: [0, .5, 1].map((t, i) => [t, { ...SONO, cp: .20 - (i === 1 ? .05 : 0), as: 1.15 - (i === 1 ? .08 : 0) }]) },
  Queima: { d: 900, volta: 1, q: [0, .25, .5, .75, 1].map((t, i) => [t, { y: .24 + .05 * (i % 2), hy: [.2, 0, -.2, 0, .2][i], cy: [.3, 0, -.3, 0, .3][i], cp: [.10, .24, .10, .24, .10][i], dp: .1, dy: [.35, 0, -.35, 0, .35][i], dr: [.12, 0, -.12, 0, .12][i], mx: -.38, my: [-.02, -.14, -.02, -.14, -.02][i], mz: .20, ee: 1.2, ox: [.18, .36, .18, .36, .18][i], oy: [.02, -.16, .02, -.16, .02][i], oz: .30, as: .3, ba: .5, bf: 30, f: 3 }]) },
  Veneno: { d: 3000, volta: 1, q: [0, .5, 1].map((t, i) => [t, { y: .04 - (i === 1 ? .05 : 0), hp: .16, cp: .32, dp: .30, dr: .12, dy: i === 1 ? .1 : -.06, mx: -.30, my: -.14, mz: .26, ee: 1.2, ox: .10, oy: -.18, oz: .28, as: .9, ba: .25, bf: 8, f: 3 }]) },
  Provoca: { d: 1300, volta: 1, q: [0, .4, 1].map((t, i) => [t, { y: .30 + (i === 1 ? .04 : 0), x: .05, hp: .16, hy: -.25, cy: -.2, cp: .10, dp: -.14, dy: .45, mx: -.24, my: .04, mz: .38, ez: -.3, ee: .9, ox: .20, oy: -.06, oz: .36, as: .7, ba: .4, bf: 22, lu: .6 }]) }
};
GESTOS.Atk3 = GESTOS.Atk2;
GESTOS.Atk3c = { ...GESTOS.Cast, d: 1900, i: .518, q: [[0, {}], [.20, { y: .08, hp: .14, cp: .22, dp: .30, hy: 0, cy: 0, dy: 0, mx: -.22, my: -.06, mz: .36, ee: 1.48, ox: .12, oy: -.02, oz: .38, as: 1.1, ba: .06, lu: .8, f: 1 }, 'd'], [.518, { y: .70, gi: 6.283, hp: -.08, cp: -.24, dp: -.18, hy: 0, cy: 0, dy: 0, mx: -.28, my: .48, mz: .08, ee: 1.42, ox: .46, oy: .40, oz: .12, Ey: .16, as: -.05, ba: .5, bf: 26, lu: 2, f: 2 }, 'd'], [.80, { y: .64, gi: 6.283, hp: -.07, cp: -.18, dp: -.14, hy: 0, cy: 0, dy: 0, mx: -.28, my: .44, mz: .10, ee: 1.42, ox: .52, oy: .16, oz: .18, as: .05, ba: .45, bf: 22, lu: 1.3, f: 0 }], [1, { gi: 6.283 }]] };
GESTOS.Sopro = GESTOS.Onda;
/* troca os lados: o cajado dos gestos (-x) vai para a mão esquerda (+x) */
const espelha = P => { const r = { ...P }; for (const k of ['z', 'hy', 'hr', 'cy', 'cr', 'dy', 'dr', 'mx', 'ox', 'ez', 'er']) r[k] = -P[k]; for (const k of ['x', 'y', 'z', 'a']) { const s = k === 'x' ? -1 : 1; r['D' + k] = s * P['E' + k]; r['E' + k] = s * P['D' + k]; } return r; };

const ESTADO = { atordoado: 'Tonto', dormindo: 'Dorme', queimando: 'Queima', envenenado: 'Veneno', provocado: 'Provoca' };
const EFEITO = [['gelo', 'congelado'], ['atordoa', 'atordoado'], ['sono', 'dormindo'], ['queima', 'queimando'], ['veneno', 'envenenado'], ['provoca', 'provocado']];
/* molas que a arena empurra direto (a.ve.c -= 2): mesmas de Ator3D */
const DURO = { a: [520, 27], b: [260, 19], c: [420, 24], t: [380, 34], x: [420, 34], y: [420, 32], sx: [560, 26], sy: [560, 26], f: [520, 27], o: [420, 30], l: [420, 32], n: [340, 30], w: [240, 17], p: [360, 26] };
const ALTO = 3.16, EY = V(0, 1, 0), EX = V(1, 0, 0), EZ = V(0, 0, 1), W1 = V(), W2 = V(), W3 = V(), W4 = V(), W5 = V(), W6 = V(), K1 = Q(), K2 = Q(), K3 = Q(), K4 = Q(), M1 = new THREE.Matrix4(), E1 = new THREE.Euler(), IDQ = Q();
const vet = a => V(a[0], a[1], a[2]);
/* base com Y contra d (o osso desce em -Y) e X no eixo da dobra */
const BX = V(), BY = V(), BZ = V(), base = (q, d, h) => { BY.copy(d).negate().normalize(); BX.copy(h).addScaledVector(BY, -h.dot(BY)); if (BX.lengthSq() < 1e-6) BX.set(1, 0, 0).addScaledVector(BY, -BY.x); BX.normalize(); BZ.crossVectors(BX, BY); return q.setFromRotationMatrix(M1.makeBasis(BX, BY, BZ)); };
/* medidas dos ossos em repouso */
const MED = {}; for (const [L, s] of [['E', 1], ['D', -1]]) { const m = q => V(q[0] * s, q[1], q[2]), mk = (a, b, c, h) => { const u = b.clone().sub(a), l = c.clone().sub(b); return { r: a, a: u.length(), b: l.length(), qa: base(Q(), u.clone().normalize(), h).clone().invert(), qb: base(Q(), l.clone().normalize(), h).clone().invert() }; }; MED['br' + L] = mk(m(P0.omb), m(P0.cot), m(P0.punho), V(-1, 0, 0)); MED['pe' + L] = mk(m(P0.cox), m(P0.joe), m(P0.pe), V(1, 0, 0)); }
/* correntes: rigidez, ar, ondulação e raio de colisão */
const FIO = { abF: [.15, .94, .5, .03], abE: [.14, .94, .8, .03], abC: [.14, .94, .8, .03], abD: [.14, .94, .8, .03], caE: [.10, .94, .7, .05], caC: [.10, .94, .7, .05], caD: [.10, .94, .7, .05] };
const VENTO = { agua: .7, vento: 2.2, fogo: 1.3, luz: .9, escuridao: 1 };
let GELO = null;
function fazGelo() { let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [], T = [], I = []; const lasca = (x, z, h, r, dx, dz, a0) => { const b = P.length / 3; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const a = i * 1.0472 + a0, q = r * [1, .92, .52][j], y = h * [0, .62, .90][j]; P.push(x + dx * y + cos(a) * q, y - .02, z + dz * y + sin(a) * q); T.push(a0 / 6.3); } P.push(x + dx * h, h, z + dz * h); T.push(a0 / 6.3); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const a = b + j * 6 + i, c = b + j * 6 + (i + 1) % 6; I.push(a, a + 6, c, c, a + 6, c + 6); } for (let i = 0; i < 6; i++) I.push(b + 12 + i, b + 18, b + 12 + (i + 1) % 6); };
  for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + R() * .3, d = .36 + R() * .16; lasca(sin(a) * d, cos(a) * d, .40 + R() * .65, .11 + R() * .08, sin(a) * .2, cos(a) * .2, R() * 6.2); } for (const [x, z, h, r] of [[.24, .06, .95, .20], [-.24, .06, .85, .20], [0, -.24, 1.20, .24], [.05, .26, .60, .16]]) lasca(x, z, h, r, x * .15, 0, R() * 6.2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('at', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I); g.computeVertexNormals(); return g; }
const USO = new WeakMap(), conta = (A, k, n) => { const u = USO.get(A) || new Map(); USO.set(A, u); const v = max(0, (u.get(k) || 0) + n); u.set(k, v); return v; };
const NR = 34; /* pontos do rastro da lâmina */

export class Fada3D {
  constructor(arena, v, F, tinta, ponto) {
    const alt = v.alt || 2.15; F = { ...F, voa: .10, passos: 0, rastro: 0, caldeirao: 0, ossos: null };
    Object.assign(this, { arena, v, F, tinta, tres: true, d2: false, vivo: true, pos: V(), rot: 0, lado: 1, giro: 0, at: 'Idle', nome: 'Idle', ge: null, tq: 0, vel: 1, sal: 0, pend: 0, som: 0, voo: 0, peso: .8, alt, s: alt / ALTO, queda: 'Death', T: { peso: .8, mola: 1 }, canais: { ...POSE }, de: null, fk: 1, fd: .2, prox: 1.5 + Math.random() * 3, olA: 0, olB: 0, ol: 0, olp: 0, pisca: 2 + Math.random() * 3, pis: 0, est: null, estM: undefined, impacto: 0, aoImpacto: null, aoSopro: null, soprando: false, gesto: 4 + Math.random() * 6, ge1: 0, rosto: 0, bate: Math.random() * 6 });
    this.e = Object.fromEntries(Object.keys(DURO).map(k => [k, k[0] === 's' ? 1 : 0])); this.ve = Object.fromEntries(Object.keys(DURO).map(k => [k, 0])); this.ac = Object.fromEntries(['Idle', ...Object.keys(GESTOS)].map(k => [k, k]));
    this.raiz = new THREE.Group(); this.corpo = new THREE.Group(); this.chao = new THREE.Group(); this.raiz.add(this.corpo, this.chao); this.corpo.scale.setScalar(this.s); this.chao.scale.setScalar(this.s);
    this.tam = arena.modo === 'luta' || arena.leve || Math.min(innerWidth, innerHeight) < 560 ? 1024 : 2048; const D = this.D = malhaFada(v.el, !!v.desp, arena.modo === 'luta'), M = this.M = materiais(v.el, !!v.desp, arena.luz || {}, tinta.a, this.tam); this.un = M.un; this.sil = this.un.silh; this.flash = this.un.fl; this.despM = !!v.desp;
    this.B = {}; const L = D.ossos.map(([n, pai, p]) => { const b = new THREE.Bone(); b.name = n; b.userData.p = p; const q = pai && this.B[pai].userData.p; b.position.set(p[0] - (q ? q[0] : 0), p[1] - (q ? q[1] : 0), p[2] - (q ? q[2] : 0)); if (pai) this.B[pai].add(b); this.B[n] = b; return b; });
    this.corpo.add(L[0]); this.corpo.updateMatrixWorld(true); this.esq = new THREE.Skeleton(L); const pele = m => { const k = new THREE.SkinnedMesh(D.geo, m); k.frustumCulled = false; this.corpo.add(k); k.bind(this.esq, new THREE.Matrix4()); return k; };
    L.forEach((b, i) => this.esq.boneInverses[i].makeTranslation(-b.userData.p[0], -b.userData.p[1], -b.userData.p[2]));
    this.linha = pele(M.c); this.malha = pele(M.m); this.malha.castShadow = true; this.somb = pele(M.s); this.somb.renderOrder = -2.9; M.s.stencilRef = Fada3D.conta = (Fada3D.conta || 0) % 50 + 201;
    const breu = arena.luz ? arena.luz.breu.value : new THREE.Color('#000'), mancha = (o, y, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ponto || null, color: breu, transparent: true, opacity: o, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = y; m.renderOrder = r; this.raiz.add(m); return m; };
    this.sombra = mancha(.42, .025, -3); this.sombra.scale.set(alt * .7, alt * .34, 1); this.contato = mancha(.7, .027, -2.98); this.contato2 = mancha(.7, .027, -2.98);
    this.cau = []; this.cs = []; this.ss = []; this.ele = null; this.mix = { update: dt => this.passo(dt) }; this.yaw = null; this.olhar = null; this.iner = V();
    /* correntes: pontos no mundo, comprimento e direção em repouso */
    this.fios = Object.entries(correntes(v.el)).map(([n, [anc, ps]]) => ({ n, anc, k: FIO[n], ps: ps.map(vet), off: vet(ps[0]).sub(vet(P0[anc])), r: ps.slice(1).map((q, i) => vet(q).sub(vet(ps[i]))), p: ps.map(() => V()), a: ps.map(() => V()), ok: 0 }));
    this.fazRastro(); conta(arena, D.geo, 1); conta(arena, M.un.cor.value, 1); this.passo(.001);
  }
    get abraco() { return 'E'; } /* a mão do cajado */
  cena(n) { return GESTOS[n]; }
  acha(n) { return GESTOS[n + '_' + this.v.el] ? n + '_' + this.v.el : n; }
  /* devolve quanto dura, em ms. this.impacto: quantos ms até o golpe; aoImpacto(ator) é chamado nesse instante */
  toca(nome, fade = .12, umaVez = false, vel = 1) {
    let g = nome; const luta = this.arena.modo === 'luta'; if (luta && this.at !== 'Run') { if (nome === 'Atk1') g = 'Raio'; else if (nome === 'Atk2') g = 'Onda'; else if (nome === 'Atk3') g = 'Atk3m'; } /* de longe ela aponta o cajado */ if (nome === 'Hit' && this.tr > 1.1) g = 'HitF'; g = this.acha(g);
    const c = GESTOS[g]; if (!c && nome !== 'Idle') { nome = g = 'Idle'; } if (this.at === nome && !umaVez) return c ? c.d / this.vel : 600;
    if (nome !== 'Death' && this.vivo && this.som > 0 && this.at === 'Death') { this.vezM = (this.vezM || 0) + 1; const s0 = this.som, z = this.vezM; this.arena.tween(450, k => { if (z === this.vezM) this.som = s0 * (1 - k); }); } if (nome !== 'Death') this.caido = 0;
    this.at = nome; this.ge = c ? g : null; this.tq = 0; this.vel = vel; this.umaVez = umaVez; this.de = { ...this.canais }; for (const k of ['gi', 'ee', 'ez']) this.de[k] -= 2 * PI * Math.round((this.de[k] - (k === 'gi' ? 0 : (c ? c.q[0][1][k] ?? POSE[k] : POSE[k]))) / (2 * PI)); this.fk = 0; this.fd = max(nome === 'Idle' ? .30 : .07, fade || 0); this.fala(false);
    if (nome === 'Idle') { if (this.at0 === 'Hit' && this.u) this.leEstado = .35; this.olhar = this.olharF || null; } this.at0 = nome;
    this.impacto = c && c.i ? c.i * c.d / vel : 0; this.sopro = c && c.i ? [c.i, .8].map(k => k * c.d / vel) : null; return c ? c.d / vel : 600;
  }
  fala(v) { if (this.soprando !== v) { this.soprando = v; this.aoSopro && this.aoSopro(v, this); } }
  poe(x, z, rot) { this.pos.set(x, 0, z); this.rot = rot; this.raiz.position.copy(this.pos); this.lado = this.vaga && this.vaga[0] ? -1 : 1; this.yaw = null; }
  leva(f, v = 0) { const q = this.ve, k = f / this.peso; if (v < 0) { q.sy -= 5 * k; q.c += 3 * k; } else if (v > 0) { q.y += 3.0 * k; q.t -= 1.6 * k; } else { q.c -= 5 * k; q.t -= 2.2 * k; } q.b += 5 * k; }
  rastro() { }
  pousa(f = 1) { const q = this.ve; q.sy -= 4.5 * f; q.c += 1.4 * f; q.b += 2 * f; if (this.arena.poeira && this.raiz.visible) for (let i = 0; i < 2 + f * 3; i++) this.arena.poeira(this); this.arena.treme = max(this.arena.treme || 0, POUCO ? 0 : .025 * f); }
  agacha() { const q = this.ve; q.sy -= 5; q.c += 2.4; }
  destaca() { }
  olha(p) { this.olhar = p ? p.clone() : null; }
  olhaPara(p) { this.olharF = p ? p.clone() : null; this.olhar = this.olharF; }
  centro(k = .55) { return this.raiz.position.clone().add(V(0, this.alt * k * (this.at === 'Death' && this.caido ? .3 : 1) + this.sal, 0)); }
  ponto(osso, x = 0, y = 0, z = 0) { const b = this.B[osso] || this.B.peito; if (osso === 'cabeca' && y > .5) y = .92; b.updateWorldMatrix(true, false); return V(x, y, z).applyMatrix4(b.matrixWorld); }
  /* os efeitos saem da cabeça do cajado */
  boca() { return this.ponto('arma', 0, ARMA().orbe, 0); }
  ponta() { return this.ponto('arma', 0, ARMA(this.despM).ponta, 0); }
  mao(lado) { return this.ponto(lado === 'D' || lado === -1 ? 'maoD' : 'maoE', 0, -.07, .02); }
  peito() { return this.ponto('peito', 0, .15, .17); }
  rumoBoca() { const y = this.yaw + this.giro; return V(sin(y), 0, cos(y)); }
  onde() { const p = this.centro(.5); return [p.x - this.raiz.position.x, p.y]; }
  estado(n) { this.estM = n; this.poeEstado(n || null); return this; }
  poeEstado(n) { if (n === this.est) return; this.est = n; if (this.at === 'Idle') { this.de = { ...this.canais }; this.fk = 0; this.fd = n === 'dormindo' ? .9 : .4; this.tq = 0; } }
  segueLuta(dt) {
    if (this.estM !== undefined || !this.u || !this.u.st) return; const tem = k => this.u.st.some(e => e.k === k), q = (EFEITO.find(([k]) => tem(k)) || [])[1] || null, calmo = () => this.arena.atores.every(a => a.at === 'Idle');
    if (this.leEstado > 0) { this.leEstado -= dt; if (this.leEstado <= 0) this.poeEstado(q); } else if (this.est && !q && calmo()) this.poeEstado(null); else if (this.est && q !== this.est && this.at === 'Idle' && calmo()) this.poeEstado(q);
  }
  /* derrota: joelhos, corpo no chão e só então se apaga */
  async cai() {
    const A = this.arena, z = this.vezM = (this.vezM || 0) + 1, viva = () => A.vivo && z === this.vezM; this.vivo = false; this.poeEstado(null); this.flash.value = .35; const d = this.toca('Death', .06, true); await A.espera(d * .23); if (!viva()) return;
    if (A.poeira) for (let i = 0; i < 4; i++) A.poeira(this); A.treme = max(A.treme || 0, POUCO ? 0 : .05); await A.espera(d * .24); if (!viva()) return;
    this.caido = 1; if (A.poeira) for (let i = 0; i < 12; i++) A.poeira(this, V(Math.random() - .5, 0, Math.random() - .5).normalize().multiplyScalar(1.4)); A.treme = max(A.treme || 0, POUCO ? 0 : .11 * this.alt / 2.15); A.onda && A.onda(this.raiz.position.clone(), this.v.el, 1.8, 480);
    A.espera(d * .53 + 900).then(() => viva() && A.tween(1100, k => { if (viva()) this.som = k; })).then(() => { if (viva() && !this.vivo) this.raiz.visible = false; }); await A.espera(d * .35);
  }

  alvo(nome, k) {
    const c = GESTOS[nome], P = {}; let i = 0; if (c.i && c.t && k > c.i && k < c.i + .065) { /* a lâmina morde o alvo por um instante e depois termina o corte */ const x = (k - c.i) / .065; k = c.i + .065 * (x < .4 ? x * .2 : .08 + (x - .4) * 1.5333); } while (i < c.q.length - 2 && k > c.q[i + 1][0]) i++; const [t0, a] = c.q[i], [t1, b, m] = c.q[i + 1]; let f = lim((k - t0) / (t1 - t0)); const cru = f; f = m === 'a' ? f * f * (.45 + .55 * f) : m === 'd' ? 1 - (1 - f) ** 2.4 : f * f * (3 - 2 * f);
    for (const n of NUM) { const x = a[n] ?? POSE[n]; P[n] = x + ((b[n] ?? POSE[n]) - x) * f; } P.f = (cru > .5 ? b.f : a.f) ?? 0;
    if (c.corre) { const w = k * 2 * PI, s = sin(w), o = cos(w); P.Dz = .40 * o - .02; P.Dy = max(0, -s) * .30; P.Da = .35 + .75 * max(0, -s) - .55 * max(0, o); P.Ez = -.40 * o - .02; P.Ey = max(0, s) * .30; P.Ea = .35 + .75 * max(0, s) - .55 * max(0, -o); P.Dx = -.13; P.Ex = .13; P.y += .055 * cos(2 * w + .9); P.hy = .22 * o; P.cy = -.42 * o; P.dy = .2 * o; P.oz = .12 + .30 * o; P.oy = -.36 + .12 * abs(o); P.my += .03 * cos(2 * w); }
    return P;
  }
  passo(dt) {
    const A = this.arena, u = this.un, v = this.v; if (!!v.desp !== this.despM) this.desperta();
    const gelado = this.est === 'congelado' && this.vivo; u.gelo.value += ((gelado ? 1 : 0) - u.gelo.value) * (1 - exp(-dt * 7)); u.t.value += gelado ? 0 : dt; this.segueLuta(dt); const dp = gelado ? 0 : dt;
    let nome = this.ge, c = GESTOS[nome], k = 0; if (c) { const antes = this.tq; this.tq += dp * 1000 * this.vel / c.d; if (c.volta && !this.umaVez) k = this.tq % 1; else { k = this.tq; if (c.i && antes < c.i && k >= c.i) this.aoImpacto && this.aoImpacto(this); if (c.i) this.fala(k >= c.i && k < .8); if (k >= 1) { if (c.volta) k %= 1; else if (c.fica) k = 1; else { this.toca('Idle', .22); c = null; nome = null; } } } }
    let P; if (c) P = this.alvo(nome, k); else { const w = ESTADO[this.est]; if (w && this.vivo) { this.tq += dp * 1000 / GESTOS[w].d; P = this.alvo(w, this.tq % 1); } else P = { ...POSE }; }
    if (this.at === 'Hit' && c && this.tr) { const z = lim(this.tr, .6, 1.3); for (const n of ['x', 'hp', 'hy', 'cp', 'cy', 'cr', 'dp', 'dy', 'dr']) P[n] = POSE[n] + (P[n] - POSE[n]) * z; }
    if (!c && A.modo === 'luta' && !A.retrato && this.vivo && this.est !== 'dormindo') { P.dp -= .36; P.cp -= .06; P.dy += .20 * this.lado; } else if (!c && A.modo === 'luta' && A.retrato && this.lado < 0 && this.vivo && this.est !== 'dormindo') P.dp -= .30; /* a câmera da luta olha de cima: rosto para ela */ if (!c && !gelado && this.vivo) this.vida(P, dp); else this.ol *= exp(-dp * 6);
    if (this.fk < 1) { this.fk = min(1, this.fk + dp * (c && c.volta ? 1 : this.vel) / this.fd); const f = this.fk * this.fk * (3 - 2 * this.fk); for (const n of NUM) P[n] = this.de[n] + (P[n] - this.de[n]) * f; } Object.assign(this.canais, P);
    const e = this.e, ve = this.ve, np = max(1, Math.ceil(min(dp, .12) / .012)), h = min(dp, .12) / np; for (let i = 0; i < np; i++) for (const n in DURO) { const z = n[0] === 's' ? 1 : 0; ve[n] += ((z - e[n]) * DURO[n][0] - ve[n] * DURO[n][1]) * h; e[n] += ve[n] * h; }
    this.passoYaw(dp, c, nome);
    P = { ...P }; const se = lim(e.sy, .4, 1.4) - 1; P = espelha(P); this.dtA = dp; P.y += e.y * .5 + se * 1.0; P.x += e.x + e.a * .08; P.hp += e.t * .6 - se * .15; P.cp += e.c * .6 - se * .35; P.dp += e.c * .45; P.my += se * .15; P.oy += e.b * .25; P.ox += e.b * .15;
    for (const n of NUM) if (!Number.isFinite(P[n])) { console.warn('pose sem valor', n, nome); P[n] = POSE[n]; this.canais = { ...POSE }; }
    if (POUCO) P.gi = 0; this.poeCorpo(P); this.poeFios(gelado ? 0 : dt, P); this.poeRosto(P, dp); this.poeRastro(dp, c, k); this.efeitos(P, dt);
  }
  /* parada no ar, mas viva: sobe e desce, respira, balança as pernas, olha em volta e gira o cajado no punho */
  vida(P, dt) {
    const T = this.un.t.value, t = (u, a = 0) => sin(T * u + a), k = this.est ? .5 : 1; P.y += .050 * t(1.9) * k; P.cp -= .030 * t(1.75, .4) * k; P.oy += .030 * t(1.9, -.7); P.my += .020 * t(1.9, -.5); P.hp += .030 * t(1.9, 1.2); P.Dz += .035 * t(1.5, 1); P.Ez += .045 * t(1.5, 2.4); P.Ey += .025 * t(1.9, -1); if (this.est) return;
    const m = t(.72); P.z += .035 * m; P.hr += .045 * m; P.cr -= .035 * m; P.dr += .05 * t(.72, -.6); P.hy += .07 * t(.43); P.cy -= .05 * t(.43, .4); P.ez += .10 * t(.8, 1); P.ee += .03 * t(1.1); P.ox += .03 * t(1.1, 2); P.oz += .03 * t(.9, 2);
    if ((this.prox -= dt) < 0) { this.prox = 1.8 + Math.random() * 3.4; this.olA = this.olA ? 0 : (Math.random() - .5) * 1.0; this.olB = this.olA ? (Math.random() - .5) * .2 : 0; } this.ol += (this.olA - this.ol) * (1 - exp(-dt * 5)); this.olp += (this.olB - this.olp) * (1 - exp(-dt * 5)); P.dy += this.ol * .7; P.cy += this.ol * .14; P.dp += this.olp;
    if ((this.gesto -= dt) < 0) { this.gesto = 5 + Math.random() * 6; this.ge1 = 1; } if (this.ge1 > 0) { this.ge1 -= dt / 1.6; const q = 1 - this.ge1, f = sin(min(1, q) * PI) ** 2; P.my += .14 * f; P.er += q * 2 * PI * (q < 1 ? 1 : 0); P.y += .07 * f; P.oy += .16 * f; P.oz += .14 * f; P.bf += 8 * f; P.ba += .12 * f; P.lu += .7 * f; }
  }
  base() { const A = this.arena; if (A.modo !== 'luta') return .12 + (this.rot || 0) * .4; if (A.retrato) return this.lado > 0 ? 2.25 : -.35; return this.lado > 0 ? .86 : -.86; }
  passoYaw(dt, c, nome) {
    if (this.est === 'provocado' && !nome && !this.olhar && this.u && this.u.st) { const e = this.u.st.find(x => x.k === 'provoca'), q = e && e.por && this.arena.atores.find(a => a.u === e.por); this.encara = q ? q.raiz.position : null; } else this.encara = null;
    const R = this.raiz.position, at = this.at; if (!this.ant) this.ant = R.clone(); let alvo = this.base(); if (this.olhar) { const x = this.olhar.x - R.x, z = this.olhar.z - R.z; if (Math.hypot(x, z) > .3) alvo = Math.atan2(x, z); }
    else if (this.encara) alvo = Math.atan2(this.encara.x - R.x, this.encara.z - R.z); else if (at === 'Run') { const x = R.x - this.ant.x, z = R.z - this.ant.z; if (Math.hypot(x, z) > .004) this.rumoA = Math.atan2(x, z); alvo = this.rumoA ?? alvo; } else if (nome && at !== 'Win' && at !== 'Death' && this.rumoA !== undefined) alvo = this.rumoA; else if (!nome) this.rumoA = undefined;
    if (this.yaw === null) this.yaw = alvo; let d = alvo - this.yaw; d = Math.atan2(sin(d), cos(d)); if (this.vivo) this.yaw += d * (1 - exp(-dt * 12)); this.ant.copy(R); this.corpo.position.y = this.sal;
  }
  poeCorpo(P) {
    const B = this.B, eul = (b, p, y, r) => b.quaternion.setFromEuler(E1.set(p, y, r, 'YXZ')); this.corpo.rotation.set(0, this.yaw + this.giro + P.gi, 0);
    const ar = max(P.v, macio(.05, .45, this.sal)); this.ar = ar; this.P = P;
    B.cabeca.scale.setScalar(HC); B.cabeca.position.y = P0.cabeca[1] - P0.pesc[1] - .045; const qd = B.quadril; qd.position.set(P.z, 1.12 + P.y, P.x); eul(qd, P.hp + this.pend * .9, P.hy, -P.hr); eul(B.col, P.cp * .5, P.cy * .45, -P.cr * .5); eul(B.peito, P.cp * .5, P.cy * .55, -P.cr * .5); eul(B.pesc, P.dp * .35, P.dy * .35, -P.dr * .4); eul(B.cabeca, P.dp * .65, P.dy * .65, -P.dr * .6);
    /* peito no espaço do corpo */
    const qQ = K1.copy(qd.quaternion), qC = K2.copy(qQ).multiply(B.col.quaternion), pC = W1.copy(B.col.position).applyQuaternion(qQ).add(qd.position), pP = W2.copy(B.peito.position).applyQuaternion(qC).add(pC), qP = qC.multiply(B.peito.quaternion);
    /* direção da lâmina e as mãos */
    { /* asas: batida contínua, a de baixo atrasada */ this.bate += (this.dtA || 0) * P.bf; const w = sin(this.bate), w2 = sin(this.bate - .8), w3 = sin(this.bate - .5), ro = c => .10 * c; for (const [L, s] of [['E', 1], ['D', -1]]) { B['asa' + L].quaternion.setFromEuler(E1.set(.05, s * (P.as + P.ba * w), s * ro(P.ba * 2 * w3), 'YXZ')); B['asp' + L].rotation.set(0, s * P.ba * .55 * w2, 0); B['asb' + L].quaternion.setFromEuler(E1.set(-.05, s * (P.as * .85 + .08 + P.ba * .8 * w2), -s * ro(P.ba * 2 * w), 'YXZ')); } }
    const ce = cos(P.ee), se = sin(P.ee), dir = W3.set(sin(P.ez) * ce, se, cos(P.ez) * ce), mD = W4.set(P.mx, P.my, P.mz).applyQuaternion(qP).add(pP), mE = W5.set(P.ox, P.oy, P.oz).applyQuaternion(qP).add(pP); if (this.som <= 0 && this.at !== 'Death') { /* o cajado não fura o piso */ const q = ARMA(this.despM), y = mD.y + min(dir.y * q.ponta, dir.y * q.base); if (y < .03 && abs(dir.y) < .9) mD.y += .03 - y; }
    if (P.dm > 0) mE.lerp(W6.copy(mD).addScaledVector(dir, -.150), macio(0, 1, P.dm));
    this.membro('E', 1, mD, qP, pP, dir, 1, P); this.membro('D', -1, mE, qP, pP, dir, 0, P);
    this.perna('D', -1, P, ar, qQ); this.perna('E', 1, P, ar, qQ);
    /* o ornamento das costas flutua */
    const t = this.un.t.value; { const m = this.at === 'Death' ? 1 - macio(.12, .42, this.tq) : 1; B.orn.scale.setScalar(max(.001, m)); } /* na derrota o ornamento se apaga */ B.orn.position.set(0, .29 + .025 * sin(t * 1.6), -.30); B.orn.quaternion.setFromEuler(E1.set(-.10 + .03 * sin(t * 1.3), 0, this.v.el === 'luz' ? t * .25 : .03 * sin(t * .9)));
  }
  /* braço: ombro no peito, mão no alvo, cotovelo para fora e para trás. seg: quanto a mão segura o cabo */
  membro(L, s, alvo, qP, pP, dir, seg, P) {
    const B = this.B, m = MED['br' + L], S = V().copy(m.r).sub(vet(P0.peito)).applyQuaternion(qP).add(pP), d = V().copy(alvo).sub(S), lm = (m.a + m.b) * .995; let l = d.length(); if (l > lm) { alvo.copy(S).addScaledVector(d, lm / l); l = lm; } l = max(l, .16); d.normalize();
    const polo = V(s * .75, -.55, -.55).applyQuaternion(qP); polo.addScaledVector(d, -polo.dot(d)); if (polo.lengthSq() < .01) polo.set(s, 0, -.3).applyQuaternion(qP).addScaledVector(d, -polo.dot(d)); polo.normalize();
    const ca = lim((m.a * m.a + l * l - m.b * m.b) / (2 * m.a * l), -1, 1), J = V().copy(S).addScaledVector(d, m.a * ca).addScaledVector(polo, m.a * Math.sqrt(1 - ca * ca)), h = V().crossVectors(polo, d).normalize(), qa = Q(), qb = Q(), f = V().copy(alvo).sub(J).normalize();
    base(qa, V().copy(J).sub(S).normalize(), h).multiply(m.qa); base(qb, f, h).multiply(m.qb); const iP = Q().copy(qP).invert(); B['omb' + L].quaternion.copy(iP).multiply(qa); B['cot' + L].quaternion.copy(K3.copy(qa).invert()).multiply(qb); B['pad' + L].quaternion.copy(IDQ).slerp(B['omb' + L].quaternion, .42);
    /* mão: o cabo passa pelo punho no rumo da lâmina */
    const qh = Q(); if (seg > 0) { const z = V().copy(dir), y = V().copy(f).negate(); y.addScaledVector(z, -y.dot(z)); if (y.lengthSq() < .05) y.addScaledVector(V().copy(polo).addScaledVector(z, -polo.dot(z)), -.5); y.normalize(); const x = V().crossVectors(y, z); qh.setFromRotationMatrix(M1.makeBasis(x, y, z)); if (seg < 1) qh.slerpQuaternions(qb, qh, macio(0, 1, seg)); } else qh.copy(qb);
    B['mao' + L].quaternion.copy(K3.copy(qb).invert()).multiply(qh);
    if (L === 'E') { const e0 = V(-sin(P.ez) * sin(P.ee), cos(P.ee), -cos(P.ez) * sin(P.ee)).applyAxisAngle(dir, P.er), n = V().crossVectors(e0, dir), qa2 = Q().setFromRotationMatrix(M1.makeBasis(e0, dir, n)); B.arma.quaternion.copy(K3.copy(qh).invert()).multiply(qa2); }
  }
  perna(L, s, P, ar, qQ) {
    const B = this.B, m = MED['pe' + L], q = B.quadril, H = V().copy(m.r).sub(vet(P0.quadril)).applyQuaternion(qQ).add(q.position), n = L, y0 = P0.pe[1], a = P[n + 'a'], erg = max(0, a) * .10, T = V(P[n + 'x'], y0 + P[n + 'y'] + erg, P[n + 'z']), solto = V(P[n + 'x'], y0 + P[n + 'y'] + erg - 1.12, P[n + 'z'] - .06).applyQuaternion(qQ).add(q.position); T.lerp(solto, ar);
    const d = V().copy(T).sub(H), lm = (m.a + m.b) * .996; let l = d.length(); if (l > lm) { T.copy(H).addScaledVector(d, lm / l); l = lm; } l = max(.25, l); d.normalize(); const pol = V(s * .32, .05, 1).applyQuaternion(qQ); pol.addScaledVector(d, -pol.dot(d)).normalize();
    const ca = lim((m.a * m.a + l * l - m.b * m.b) / (2 * m.a * l), -1, 1), J = V().copy(H).addScaledVector(d, m.a * ca).addScaledVector(pol, m.a * Math.sqrt(1 - ca * ca)), h = V().crossVectors(pol, d).normalize(), qa = Q(), qb = Q(); h.negate(); if (h.dot(V(1, 0, 0).applyQuaternion(qQ)) < 0) h.negate();
    base(qa, V().copy(J).sub(H).normalize(), h).multiply(m.qa); base(qb, V().copy(T).sub(J).normalize(), h).multiply(m.qb); B['cox' + L].quaternion.copy(K3.copy(qQ).invert()).multiply(qa); B['joe' + L].quaternion.copy(K3.copy(qa).invert()).multiply(qb);
    const pe = Q().setFromEuler(E1.set(a, s * .34 + P.hy * .35, 0, 'YXZ')); if (ar > 0) pe.slerp(Q().copy(qQ).multiply(K4.setFromEuler(E1.set(a, s * .15, 0, 'YXZ'))), ar); B['pe' + L].quaternion.copy(K3.copy(qb).invert()).multiply(pe); B['dpe' + L].rotation.set(-lim(a, 0, .8) * (1 - ar), 0, 0);
  }
  /* pano e cabelo: cada ponto tem peso, atraso e vento; bate nas pernas, no tronco e no chão */
  poeFios(dt, P) {
    const B = this.B; this.corpo.updateMatrixWorld(true); this.raiz.updateWorldMatrix(true, false); B.raiz.updateWorldMatrix(true, true); const S = this.corpo.getWorldScale(W1).x, T = this.un.t.value, chao = this.raiz.position.y + .035, anda = lim(this.dvX || 0, 0, 1); if (!(S > 0)) return;
    const pos = n => V().setFromMatrixPosition(B[n].matrixWorld), qd = pos('quadril'), cap = [[pos('coxE'), pos('joeE'), .075], [pos('coxD'), pos('joeD'), .075], [pos('joeE'), pos('peE'), .05], [pos('joeD'), pos('peD'), .05]], pt = pos('peito'), alto = pos('pesc'), tr = [[qd, pt, .13], [pt, alto, .17]], ve = VENTO[this.v.el] || 1;
    for (const f of this.fios) {
      const anc = B[f.anc], qA = anc.getWorldQuaternion(Q()), cab = f.anc === 'cabeca', SE = cab ? S * HC : S, p0 = V().copy(f.off).multiplyScalar(SE).applyQuaternion(qA).add(W2.setFromMatrixPosition(anc.matrixWorld)), rs = f.r.map(r => V().copy(r).applyQuaternion(qA).multiplyScalar(SE)), N = f.p.length, [rig, seg, on, raio] = f.k;
      if (!f.ok || p0.distanceTo(f.p[0]) > 1.4 || dt > .5) { f.p[0].copy(p0); for (let i = 1; i < N; i++) f.p[i].copy(f.p[i - 1]).add(rs[i - 1]); f.p.forEach((q, i) => f.a[i].copy(q)); f.ok = 1; }
      const n = dt > 0 ? min(6, max(1, Math.round(dt / .011))) : 0, h = n ? min(dt, .07) / n : 0, de = V().copy(f.p[0]);
      for (let it = 0; it < n; it++) {
        f.p[0].lerpVectors(de, p0, (it + 1) / n);
        for (let i = 1; i < N; i++) {
          const q = f.p[i], a = f.a[i], vx = (q.x - a.x) * seg, vy = (q.y - a.y) * seg, vz = (q.z - a.z) * seg; a.copy(q); const so = (sin(T * 2.3 + i * .9 + (cab ? 1 : 0) + f.n.charCodeAt(2)) + .6 * sin(T * 4.1 + i * 1.7)) * on * ve * i * .32; W3.set(0, 0, -1).applyQuaternion(this.corpo.quaternion);
          q.x += vx + W3.x * so * h * h * 1.6; q.z += vz + W3.z * so * h * h * 1.6; q.y += vy - 8.5 * S / .7 * h * h; /* puxa para a forma de repouso */ W4.copy(f.p[i - 1]).add(rs[i - 1]); q.lerp(W4, rig * (cab ? 1 : 1) * (i === 1 ? 1.9 : 1));
          for (const [c1, c2, r] of cab ? tr : cap) { const L = W5.copy(c2).sub(c1), k = lim(W6.copy(q).sub(c1).dot(L) / L.lengthSq()), o = W6.copy(q).sub(L.multiplyScalar(k).add(c1)), l = o.length(), R = (r + raio) * S; if (l < R && l > 1e-5) q.addScaledVector(o, (R - l) / l); }
          if (q.y < chao) { q.y = chao; q.x += (a.x - q.x) * .5; q.z += (a.z - q.z) * .5; }
          W5.copy(q).sub(f.p[i - 1]); const l = W5.length() || 1, L0 = rs[i - 1].length(); q.copy(f.p[i - 1]).addScaledVector(W5, L0 / l);
        }
      }
      if (!n) f.p[0].copy(p0);
      let pai = qA; for (let i = 0; i < N - 1; i++) { W5.copy(f.p[i + 1]).sub(f.p[i]).normalize(); W6.copy(rs[i]).normalize(); const q = Q().setFromUnitVectors(W6, W5).multiply(qA); B[f.n + (i + 1)].quaternion.copy(K3.copy(pai).invert()).multiply(q); pai = q; }
    }
  }
  poeRosto(P, dt) { if ((this.pisca -= dt) < 0) { this.pisca = 1.8 + Math.random() * 4; this.pis = .13; } this.pis -= dt; const f = Math.round(P.f || 0); this.un.face.value = f === 0 && this.pis > 0 && this.vivo ? 1 : f; const l = this.un.lamina; l.value += ((P.lu || 0) - l.value) * (1 - exp(-dt * 18)); }
  /* rastro da lâmina: fita que segue o fio da espada durante o corte */
  fazRastro() {
    const g = new THREE.BufferGeometry(), n = NR * 2, I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); for (let i = 0; i < NR - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I); for (let i = 0; i < n; i++) g.attributes.k.setXY(i, 1 - (i >> 1) / (NR - 1), i % 2);
    const c = new THREE.Color(this.tinta.a), m = new THREE.ShaderMaterial({ uniforms: { c: { value: c }, b: { value: this.un.brilha.value }, op: { value: 0 } }, vertexShader: 'attribute vec2 k;varying vec2 u;void main(){u=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c,b;uniform float op;varying vec2 u;void main(){float a=u.x*u.x*smoothstep(0.,.75,u.y)*op;float f=smoothstep(.72,1.,u.y)*u.x;float s=.86+.14*sin(u.y*19.+u.x*4.);vec3 x=mix(c,b,u.x)*a*s*.85+mix(b,vec3(1.),.45)*f*op*.6;gl_FragColor=vec4(x,1.);\n#include <colorspace_fragment>\n}', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    this.fita = new THREE.Mesh(g, m); this.fita.frustumCulled = false; this.fita.visible = false; this.fita.renderOrder = .5; this.fita.matrixAutoUpdate = false; this.hist = []; this.arena.s && this.arena.s.add(this.fita);
  }
  poeRastro(dt, c, k) {
    const on = c && c.t && k > c.t[0] && k < c.t[1] && this.raiz.visible, u = this.fita.material.uniforms; u.op.value = on ? 1 : u.op.value * exp(-dt * 12); if (!on && u.op.value < .02) { this.hist.length = 0; this.fita.visible = false; return; } if (dt <= 0) return;
    const b = this.B.arma; b.updateWorldMatrix(true, false); const A = V(0, .30, 0).applyMatrix4(b.matrixWorld), Z = V(0, ARMA(this.despM).ponta, 0).applyMatrix4(b.matrixWorld), h = this.hist, u0 = h[0]; /* entre dois quadros o corte é um arco, não uma reta: preenche girando em volta do punho */
    if (u0) { const O = V().setFromMatrixPosition(b.matrixWorld), n = 8, da = u0[2]; for (let i = 1; i < n; i++) { const q = i / n, o = V().lerpVectors(da, O, q), a = V().copy(u0[0]).sub(da), z = V().copy(u0[1]).sub(da), a2 = V().copy(A).sub(O), z2 = V().copy(Z).sub(O), la = a.length(), lz = z.length(); h.unshift([a.lerp(a2, q).normalize().multiplyScalar(la).add(o), z.lerp(z2, q).normalize().multiplyScalar(lz).add(o), o]); } h.unshift([A, Z, O]); } else h.unshift([A, Z, V().setFromMatrixPosition(b.matrixWorld)]);
    h.length = min(h.length, NR); const p = this.fita.geometry.attributes.position; for (let i = 0; i < NR; i++) { const q = h[min(i, h.length - 1)]; p.setXYZ(i * 2, q[0].x, q[0].y, q[0].z); p.setXYZ(i * 2 + 1, q[1].x, q[1].y, q[1].z); } p.needsUpdate = true; this.fita.visible = h.length > 2;
  }
  efeitos(P, dt) {
    const A = this.arena, u = this.un, cam = A.cam, di = cam ? cam.position.distanceTo(this.raiz.position) : 10; u.som.value = this.som; u.dist.value = lim((di - 9) / 14); u.facho.value = A.cen && A.cen.noFacho ? A.cen.noFacho(this.raiz.position) : 0; if (A.sol) u.L.value.copy(A.sol.position).normalize(); if (A.lz) { u.lzc.value.copy(A.lz.color); u.lzp.value.copy(A.lz.position); u.lzi.value = min(1.6, A.lz.intensity / 40); }
    this.malha.renderOrder = -1.2 - di / 25; this.linha.renderOrder = this.malha.renderOrder - .001; this.linha.visible = !(A.leve > 1); const real = A.sombraReal ?? !!(A.cen && A.cen.guerra); this.somb.visible = !real && !(A.leve > 1); u.chaoY.value = this.raiz.position.y + .03;
    const E = this.vivo ? this.est : null, z = u.tingeK.value, tz = E === 'envenenado' ? [.62, .16] : E === 'atordoado' ? [.12, 0] : [0, 0]; if (E) u.tinge.value.set(E === 'envenenado' ? '#9ad84a' : E === 'queimando' ? '#ff6a1a' : '#c8c0d8'); const f = 1 - exp(-dt * 4); u.queima.value += ((E === 'queimando' ? 1 : 0) - u.queima.value) * f; if (u.queima.value < .004) u.queima.value = 0; this.poeGelo(u.gelo.value); z.x += (tz[0] - z.x) * f; z.y += (tz[1] - z.y) * f;
    const al = (this.sal + max(0, P.y) * this.s) / this.alt, k = this.escala || 1, S = this.s * k, y = this.yaw + this.giro + P.gi, no = max(0, 1 - this.ar * 1.1) * (1 - this.som), deit = this.caido ? 1 : 0; this.sombra.scale.x = this.alt * (.62 + .5 * deit) * max(.5, 1 - al); this.sombra.material.opacity = (real ? .20 : .42) * (1 - this.som) * max(.3, 1 - al * 1.6); this.sombra.position.set(sin(y) * .5 * deit * S, .025, cos(y) * .5 * deit * S);
    [this.contato, this.contato2].forEach((m, i) => { const n = i ? 'D' : 'E', x = P[n + 'x'] * S, zz = (P[n + 'z'] + .06) * S; m.position.x = x * cos(y) + zz * sin(y); m.position.z = -x * sin(y) + zz * cos(y); m.scale.set(.52 * S, .46 * S, 1); m.material.opacity = .78 * no * max(0, 1 - P[n + 'y'] * 5); });
    if (this.v.desp) { if (!this.auraC) this.fazAura(); this.auraC.scale.set(this.alt * .9, this.alt * .9, 1); this.auraC.material.uniforms.op.value = (1 - this.som) * .06 * (.9 + .1 * sin(u.t.value * 2.3)); }
    if (A.fx && this.vivo && this.raiz.visible && this.est !== 'congelado' && Math.random() < dt * (this.v.desp ? 16 : 7) * (A.leve ? .5 : 1)) { const c = this.tinta, p = Math.random() < .5 ? this.ponto('arma', 0, .7 + Math.random() * .3, 0) : this.centro(.2 + Math.random() * .7).add(V((Math.random() - .5) * this.alt * .5, 0, (Math.random() - .5) * .6)); A.fx.solta({ p, v: V((Math.random() - .5) * .25, this.v.el === 'agua' ? -.2 : .5, 0), c: new THREE.Color(Math.random() > .5 ? c.a : c.b), s: .09, t: 0, d: 1.1 }); }
  }
  poeGelo(k) {
    if (k < .03) { if (this.gelo) this.gelo.visible = false; return; } if (!this.gelo) {
      GELO = GELO || fazGelo(); const m = new THREE.ShaderMaterial({ uniforms: { L: this.un.L, k: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'uniform float k;attribute float at;varying vec3 w,n;varying float h;void main(){float q=clamp(k*1.5-at*.5,0.,1.);vec3 p=position;p.y*=q;h=position.y;vec4 a=modelMatrix*vec4(p,1.);w=a.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*a;}', fragmentShader: 'uniform vec3 L;uniform float k;varying vec3 w,n;varying float h;void main(){vec3 V=normalize(cameraPosition-w),N=normalize(cross(dFdx(w),dFdy(w)));if(dot(N,V)<0.)N=-N;float d=dot(N,L)*.5+.5,f=pow(1.-max(0.,dot(N,V)),2.),s=pow(max(0.,dot(N,normalize(L+V))),30.);vec3 c=mix(vec3(.10,.38,.72),vec3(.80,.95,1.),d*.75+.2*h)+f*.35+s;gl_FragColor=vec4(c,(.42+.40*f+s*.5)*min(1.,k*1.4));\n#include <colorspace_fragment>\n}' }); this.gelo = new THREE.Mesh(GELO, m); this.gelo.frustumCulled = false; this.gelo.scale.set(1.25, 2.05, 1.25); this.corpo.add(this.gelo); }
    this.gelo.visible = true; this.gelo.material.uniforms.k.value = k; this.gelo.renderOrder = this.malha.renderOrder + .01;
  }
  fazAura() { const m = new THREE.ShaderMaterial({ uniforms: { t: this.un.t, aura: this.un.brilha, op: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,op;uniform vec3 aura;varying vec2 u;void main(){vec2 p=u*2.-1.;float r=length(p),a=atan(p.y,p.x),f=.76+.04*sin(a*5.+t*1.8)+.03*sin(a*9.-t*2.6);float k=exp(-pow((r-f)*(r<f?5.:13.),2.))*.8+.14*(1.-smoothstep(.1,.95,r));k+=.5*exp(-pow((r-.52)*40.,2.))*step(.3,fract(a*1.9099+t*.12));gl_FragColor=vec4(mix(aura,vec3(1.),.3*k*k)*k*op,1.);\n#include <colorspace_fragment>\n}', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), c = this.auraC = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); c.rotation.x = -PI / 2; c.position.y = .034; c.renderOrder = -2.95; this.raiz.add(c); }
  /* troca para a forma desperta com a fera já em cena */
  desperta() { this.despM = !!this.v.desp; const A = this.arena, D = malhaFada(this.v.el, this.despM, A.modo === 'luta'), velha = this.un.cor.value; conta(A, this.D.geo, -1); conta(A, velha, -1); this.D = D; this.linha.geometry = this.malha.geometry = this.somb.geometry = D.geo; trocaDesperto(this.v.el, this.un, this.tam, this.despM); conta(A, D.geo, 1); conta(A, this.un.cor.value, 1); this.fita.material.uniforms.b.value = this.un.brilha.value; }
  solta() { this.vezM = -1; const A = this.arena; if (!conta(A, this.D.geo, -1)) this.D.geo.dispose(); if (!conta(A, this.un.cor.value, -1)) { this.un.cor.value.dispose(); this.un.aux.value.dispose(); } this.M.m.dispose(); this.M.c.dispose(); this.M.s.dispose(); this.esq.dispose(); if (this.fita.parent) this.fita.parent.remove(this.fita); this.fita.geometry.dispose(); this.fita.material.dispose(); if (this.gelo) this.gelo.material.dispose(); for (const m of [this.sombra, this.contato, this.contato2, this.auraC]) if (m) { m.geometry.dispose(); m.material.dispose(); } }
}
export { folha, GESTOS };
