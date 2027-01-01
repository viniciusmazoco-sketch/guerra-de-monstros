/* Farol das Feras: palco 3D. Só desenha e anima; não conhece regras de batalha.
   As feras são figuras de figura2d.js; a invocação fica em invocacao.js. */
import * as THREE from 'three';
import { Ator2D, figura, retrato2d } from './figura2d.js';
import { ator3d } from './fera3d.js';
export { retrato2d };
import { ruido as ruidoVivo } from './elementos.js';
import { poeInvocacao } from './invocacao.js';
import { Cenario, GRADE } from './cenario.js';
import { ArenaGuerra, PECAS } from './arena-guerra.js';
const campoDeLuta = () => globalThis.VLUTA ? VLUTA.campo(PECAS) : ArenaGuerra; // campos novos: visual-luta.js
import { poeEfeitos } from './efeitos-dragao.js';

const T1 = new THREE.Vector3(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cor = c => new THREE.Color(c);
export const TINTA = {
  fogo:      { a: '#ff5a26', b: '#ffc04d', c: '#7a1408', olho: '#ffd02e' },
  agua:      { a: '#2f9bff', b: '#a5ecff', c: '#0b3a7a', olho: '#3fe0ff' },
  vento:     { a: '#59c94a', b: '#e2ff8f', c: '#17552c', olho: '#d2ff3c' },
  luz:       { a: '#ffe08a', b: '#ffffff', c: '#a8772a', olho: '#ffc928' },
  escuridao: { a: '#8d49e8', b: '#e39bff', c: '#25103f', olho: '#ff7be0' },
  /* raridades, para as cenas de prêmio */
  r0: { a: '#b9b2ac', b: '#ffffff', c: '#4a4542' }, r1: { a: '#6fcf5a', b: '#dcffb8', c: '#1f4a1c' }, r2: { a: '#4aa8ff', b: '#c4ecff', c: '#12386b' }, r3: { a: '#b565ff', b: '#f0c8ff', c: '#3a1466' }, r4: { a: '#ff9a2e', b: '#ffe79a', c: '#7a3606' }
};
/* luz de cada cenário para as figuras. k: sol, c: céu, s: volta do chão, r: luz de trás, ar: névoa ao longe, b: cor da sombra */
const LUZES = {
  mar: { k: '#fff0d8', c: '#a9e3f2', s: '#1f6f7a', r: '#9ff2ff', ar: '#7fc3d0', b: '#06222c' }, mata: { k: '#fff0b8', c: '#c9dca0', s: '#66702a', r: '#ffe98a', ar: '#b4ac58', b: '#14190a' },
  fogo: { k: '#ffdcb8', c: '#c4909c', s: '#a83a1c', r: '#ff8a3a', ar: '#8a3a34', b: '#1a060a' }, topo: { k: '#f0f2ff', c: '#a8bce8', s: '#3c4660', r: '#b4ccff', ar: '#8494b8', b: '#0a0e1c' },
  jardim: { k: '#ffe9c0', c: '#d2d6f0', s: '#8a8450', r: '#ffd890', ar: '#e0c4a8', b: '#1c1622' }, farol: { k: '#ffe2b8', c: '#b8aed0', s: '#5a4a40', r: '#ffc27a', ar: '#6f6a78', b: '#120e16' }
};
export const CENAS = {
  mar:  { img: 'img/bg_mar.jpg',  chao: '#4c7480', borda: '#173c4c', ceu: '#a9e3f2', solo: '#1c4a58', nev: '#1b4c5e' },
  mata: { img: 'img/bg_mata.jpg', chao: '#827f58', borda: '#3c4024', ceu: '#fff3c0', solo: '#4a5524', nev: '#6f7432' },
  fogo: { img: 'img/bg_fogo.jpg', chao: '#6a4a44', borda: '#2b1218', ceu: '#ffc8a8', solo: '#7a2a1c', nev: '#4a1a24' },
  topo: { img: 'img/bg_topo.jpg', chao: '#5d6880', borda: '#242b3a', ceu: '#cfdcff', solo: '#333c50', nev: '#39445a' },
  jardim:{ img: 'img/bg_farol.jpg', chao: '#b8a07c', borda: '#5f5a48', ceu: '#fff0d8', solo: '#6d7440', nev: '#c8b8a8', claro: 1 },
  farol:{ img: 'img/bg_farol.jpg',chao: '#6f6a5e', borda: '#2c2930', ceu: '#ffeeda', solo: '#4a4046', nev: '#4d4a50' }
};

const texs = new THREE.TextureLoader();
/* ---- texturas desenhadas uma vez ---- */
function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let T = null;
function texturas() {
  if (T) return T;
  const ponto = tela(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffffffcc'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const anel = tela(256, 256, (g, w) => { const r = g.createRadialGradient(128, 128, 60, 128, 128, 127); r.addColorStop(0, '#fff0'); r.addColorStop(.72, '#ffffff55'); r.addColorStop(.88, '#fff'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const corte = tela(256, 256, (g) => { for (let i = 0; i < 26; i++) { const k = i / 26; g.strokeStyle = `rgba(255,255,255,${.05 + k * .22})`; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(128, 128, 78 + i * 1.7, Math.PI * (1.08 + (1 - k) * .3), Math.PI * (1.92 - (1 - k) * .25)); g.stroke(); } });
  const feixe = tela(64, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, w, 0); r.addColorStop(0, '#fff0'); r.addColorStop(.35, '#ffffff99'); r.addColorStop(.5, '#fff'); r.addColorStop(.65, '#ffffff99'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#000'); v.addColorStop(.25, '#0000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); });
  const selo = tela(512, 512, (g) => { g.strokeStyle = '#fff'; g.translate(256, 256); for (const [r, l] of [[244, 7], [222, 2], [150, 4], [136, 2]]) { g.lineWidth = l; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.lineWidth = 4; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + k * Math.PI / 4; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 222, Math.sin(a) * 222); } g.closePath(); g.stroke(); } for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * Math.PI / 12); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(186, 0); g.lineTo(200, i % 3 ? 4 : 9); g.lineTo(214, 0); g.lineTo(200, i % 3 ? -4 : -9); g.fill(); g.restore(); } });
  const bruma = tela(256, 128, (g, w, h) => { let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const x = w * (.5 + (rnd() + rnd() - 1) * .36), y = h * (.52 + (rnd() + rnd() - 1) * .26), q = 14 + rnd() * 26, r = g.createRadialGradient(x, y, 0, x, y, q); r.addColorStop(0, 'rgba(255,255,255,.13)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(x - q, y - q, q * 2, q * 2); } });
  return T = { ponto, anel, corte, feixe, selo, bruma };
}

Object.assign(TINTA, { veneno: { a: '#5fae1e', b: '#c9ff5e', rot: 1 }, raio4: { a: '#ffd83a', b: '#4aa8ff' }, raio5: { a: '#a02cff', b: '#e0a8ff' } });
const POUCO = globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Partículas: um buffer só para tudo */
const PMAX = 900;
class Faiscas {
  constructor(cena) {
    this.p = []; this.g = new THREE.BufferGeometry();
    this.a = { pos: new Float32Array(PMAX * 3), cor: new Float32Array(PMAX * 3), tam: new Float32Array(PMAX), sol: new Float32Array(PMAX) }; // sol: 0 só soma luz, 1 cobre o fundo (cenas claras)
    this.g.setAttribute('position', new THREE.BufferAttribute(this.a.pos, 3)); this.g.setAttribute('cor', new THREE.BufferAttribute(this.a.cor, 3)); this.g.setAttribute('tam', new THREE.BufferAttribute(this.a.tam, 1)); this.g.setAttribute('sol', new THREE.BufferAttribute(this.a.sol, 1));
    this.m = new THREE.ShaderMaterial({ uniforms: { t: { value: texturas().ponto }, k: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec3 cor;attribute float tam,sol;varying vec3 c;varying float so;uniform float k;void main(){c=cor;so=sol;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=tam*k/-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform sampler2D t;varying vec3 c;varying float so;void main(){gl_FragColor=vec4(c,so)*texture2D(t,gl_PointCoord).a;}' });
    this.o = new THREE.Points(this.g, this.m); this.o.frustumCulled = false; cena.add(this.o);
  }
  solta(q) { if (this.p.length < PMAX) this.p.push(q); }
  passo(dt) {
    let i = 0; this.p = this.p.filter(q => (q.t += dt) < q.d);
    for (const q of this.p) {
      if (q.t < 0) continue;
      q.v.y -= (q.g || 0) * dt; q.v.multiplyScalar(1 - (q.f || 0) * dt); q.p.addScaledVector(q.v, dt);
      if (q.para) q.p.lerp(q.para, Math.min(1, dt * q.puxa));
      const k = q.t / q.d, f = k < .15 ? k / .15 : 1 - (k - .15) / .85;
      this.a.pos.set([q.p.x, q.p.y, q.p.z], i * 3); this.a.cor.set([q.c.r * f, q.c.g * f, q.c.b * f], i * 3); this.a.tam[i] = q.s * (.4 + .6 * f); this.a.sol[i] = (q.o || 0) * f; i++;
    }
    this.g.setDrawRange(0, i); for (const n in this.g.attributes) this.g.attributes[n].needsUpdate = true;
  }
}

/* ---- roteiros das habilidades: as folhas de luz ----
   Cada desenho guarda duas medidas: vermelho = corpo, verde = miolo claro. O material pinta com as duas cores do roteiro. */
const R = Math.random, PI = Math.PI, sai = k => 1 - (1 - k) ** 3, apaga = (k, i) => k < i ? 1 : (1 - k) / (1 - i);
const cheio = (g, corpo, miolo, b = 10) => { g.shadowColor = '#f00'; g.shadowBlur = b; g.fillStyle = '#e00'; g.fill(new Path2D(corpo)); if (miolo) { g.shadowColor = '#0f0'; g.shadowBlur = b * .4; g.fillStyle = '#2e0'; g.fill(new Path2D(miolo)); } g.shadowBlur = 0; };
const risco = (g, corpo, l, b = 10, fino = .4) => { const p = new Path2D(corpo); g.shadowColor = '#f00'; g.shadowBlur = b; g.strokeStyle = '#d00'; g.lineWidth = l; g.stroke(p); g.shadowColor = '#0f0'; g.shadowBlur = b * .3; g.strokeStyle = '#2e0'; g.lineWidth = l * fino; g.stroke(p); g.shadowBlur = 0; };
const poli = ps => 'M' + ps.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z', roda = (n, f, x = 128, y = 128) => [...Array(n)].map((_, i) => { const [r, a] = f(i); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), circ = (r, x = 128, y = 128) => `M${x + r},${y}A${r},${r} 0 1 1 ${x - r},${y}A${r},${r} 0 1 1 ${x + r},${y}`;
const torto = (x, y, a, passos, tam, ab) => { const ps = [[x, y]]; for (let i = 0; i < passos; i++) { a += (R() - .5) * ab; x += Math.cos(a) * tam * (.6 + R() * .7); y += Math.sin(a) * tam * (.6 + R() * .7); ps.push([x, y]); } return ps; };
const afina = (g, ps, l, b) => { for (let i = 1; i < ps.length; i++) risco(g, `M${ps[i - 1]}L${ps[i]}`, Math.max(1.2, l * (1 - i / ps.length * .8)), b); };
const DESENHO = {
  lamina: [384, 128, g => cheio(g, 'M14,104Q192,-34 370,104Q192,18 14,104Z', 'M60,82Q192,-8 324,82Q192,14 60,82Z', 12)],
  reta: [384, 64, g => cheio(g, 'M12,32Q192,12 372,32Q192,52 12,32Z', 'M50,32Q192,23 334,32Q192,41 50,32Z', 9)],
  garra: [256, 256, g => { for (const i of [-1, 0, 1]) { const x = 128 + i * 62, q = i ? 0 : 14, a = [], b = [], c = [], e = []; for (let k = 0; k <= 12; k++) { const t = k / 12, y = 30 - q + t * (196 + q * 2), m = x + Math.sin(t * PI) * 20 - 10, w = Math.sin(t ** .7 * PI) * 12; a.push([m - w - R() * 5 * (w > 2), y]); b.unshift([m + w + R() * 3 * (w > 2), y]); c.push([m - w * .35, y]); e.unshift([m + w * .4, y]); } cheio(g, poli([...a, ...b]), poli([...c, ...e]), 9); } }],
  lanca: [384, 96, g => { cheio(g, 'M12,48L290,37L290,59Z', 'M90,48L300,44L300,52Z', 9); cheio(g, 'M272,48L306,18L372,48L306,78Z', 'M296,48L314,34L352,48L314,62Z', 9); }],
  estouro: [256, 256, g => { const rs = [...Array(28)].map((_, i) => i % 2 ? 40 : 72 + R() * 42), f = e => poli(roda(28, i => [rs[i] * e, i * PI / 14])); cheio(g, f(1), f(.55), 12); }],
  anel: [256, 256, g => { risco(g, circ(106), 9, 12, .35); g.setLineDash([34, 22, 12, 30]); risco(g, circ(88), 3, 5); g.setLineDash([]); }],
  arcos: [128, 256, g => { for (let i = 0; i < 3; i++) { const r = 98 - i * 28, e = 1, x = v => (8 + Math.cos(v) * r).toFixed(1), y = v => (128 + Math.sin(v) * r * 1.12).toFixed(1); for (const [q, l] of [[e, 4 - i], [.8, 8 - i * 1.5], [.5, 12 - i * 2]]) risco(g, `M${x(-q)},${y(-q)}A${r},${r * 1.12} 0 0 1 ${x(q)},${y(q)}`, l, 5, .4); } }],
  espiral: [256, 256, g => { for (let b = 0; b < 3; b++) for (let i = 0; i < 40; i++) { const p = j => { const t = j / 40, a = b * 2.094 + t * 5.4, r = 8 + t * 102; return [128 + Math.cos(a) * r, 128 + Math.sin(a) * r]; }; risco(g, `M${p(i)}L${p(i + 1)}`, 1.5 + 11 * Math.sin(i / 40 * PI), 3); } }],
  estrela: [128, 128, g => { const f = e => poli(roda(10, i => [(i % 2 ? 24 : 52) * e, i * PI / 5 - PI / 2], 64, 66)); cheio(g, f(1), f(.55), 8); }],
  petala: [96, 128, g => { cheio(g, 'M48,116C10,84 12,32 38,14Q48,30 58,14C84,32 86,84 48,116Z', 'M46,104C28,80 26,46 38,28Q44,60 46,104Z', 6); risco(g, 'M48,108Q54,70 49,36', 2, 0); }],
  bolha: [128, 128, g => { g.fillStyle = '#400'; g.fill(new Path2D(circ(48, 64, 64))); risco(g, circ(49, 64, 64), 6, 7, .3); risco(g, 'M30,60A36,36 0 0 1 54,31', 7, 2, .9); g.fillStyle = '#ff0'; g.fill(new Path2D(circ(5, 86, 88))); }],
  chama0: [128, 192, g => cheio(g, 'M64,180C20,178 14,130 36,96C48,76 42,52 54,14C66,46 92,66 95,102C100,92 100,84 98,76C116,104 118,176 64,180Z', 'M64,172C40,170 38,140 50,118C58,104 56,92 60,74C68,96 82,108 82,132C84,154 80,172 64,172Z', 11)],
  chama1: [128, 192, g => cheio(g, 'M62,180C14,180 12,124 26,84C32,96 36,102 40,104C40,70 74,52 74,14C90,46 82,66 92,90C112,124 112,180 62,180Z', 'M62,172C40,172 38,144 46,124C50,132 54,134 56,134C56,112 72,102 72,80C82,104 86,126 86,140C86,162 78,172 62,172Z', 11)],
  gelo: [96, 256, g => { cheio(g, 'M50,14L76,74L68,238L30,238L20,70Z', 'M50,22L46,78L44,232L34,232L26,72Z', 8); risco(g, 'M50,16L48,78L20,70M48,78L76,74M48,78L46,236', 2.5, 0, .9); }],
  fenda: [256, 256, g => { for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7 + (R() - .5) * .4, ps = torto(128, 128, a, 7, 14, 1.1); afina(g, ps, 12, 7); const q = ps[3]; afina(g, torto(q[0], q[1], a + (R() > .5 ? .8 : -.8), 4, 11, .9), 6, 4); } }],
  halo: [256, 256, g => { risco(g, circ(88), 6, 9); risco(g, circ(74), 2, 2); for (let i = 0; i < 24; i++) { const a = i * PI / 12, r = i % 2 ? 104 : i % 4 ? 112 : 120, p = (q, d) => [128 + Math.cos(a + d) * q, 128 + Math.sin(a + d) * q]; cheio(g, poli([p(96, -.05), p(r, 0), p(96, .05)]), poli([p(97, -.025), p(r - 5, 0), p(97, .025)]), 3); } }],
  fumaca: [128, 128, g => { for (let i = 0; i < 9; i++) { const a = R() * 7, d = i ? 22 : 0, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, q = 18 + R() * 16, r = g.createRadialGradient(x, y, 0, x, y, q); r.addColorStop(0, '#700'); r.addColorStop(.6, '#400'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } }],
  caco: [64, 64, g => cheio(g, 'M12,50L30,8L54,42Z', 'M20,46L30,18L34,42Z', 4)],
  brilho: [128, 128, g => cheio(g, 'M64,6Q69,59 122,64Q69,69 64,122Q59,69 6,64Q59,59 64,6Z', 'M64,28Q67,61 100,64Q67,67 64,100Q61,67 28,64Q61,61 64,28Z', 5)],
  orbe: [128, 128, g => { for (const [c, q] of [['#f00', 62], ['#0f0', 30], ['#0f0', 20]]) { const r = g.createRadialGradient(64, 64, 0, 64, 64, q); r.addColorStop(0, c); r.addColorStop(.35, c + '9'); r.addColorStop(1, c + '0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } }]
};
for (let i = 0; i < 3; i++) {
  DESENHO['raio' + i] = [128, 384, g => { const ps = [[64, 12]]; while (ps[ps.length - 1][1] < 335) { const [x, y] = ps[ps.length - 1]; ps.push([Math.max(30, Math.min(98, x + (R() - .5) * 62)), y + 18 + R() * 20]); } ps.push([64, 374]); risco(g, 'M' + ps.join('L'), 10, 12); for (let k = 0; k < 3; k++) { const q = ps[2 + k * 3]; if (q) afina(g, torto(q[0], q[1], PI / 2 + (q[0] > 64 ? -.9 : .9), 4, 14, .9), 5, 6); } }];
  DESENHO['selo' + i] = [256, 256, g => { const n = 3 + i; risco(g, circ(116), 5, 8); risco(g, circ(100), 2, 2); risco(g, circ(48), 3, 4); for (let k = 0; k < 2; k++) risco(g, poli(roda(n, j => [98, j * 2 * PI / n + k * PI / n - PI / 2])), 3, 4); for (let j = 0; j < 18; j++) { const [p] = roda(1, () => [108, j * PI / 9]); g.fillStyle = '#ff0'; g.fill(new Path2D(circ(j % 3 ? 1.5 : 3.5, ...p))); } }];
}
const DT = {};
function folha(nome) {
  if (DT[nome]) return DT[nome]; const [w, h, f] = DESENHO[nome];
  const t = tela(w, h, g => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; f(g); }); t.colorSpace = THREE.NoColorSpace; return DT[nome] = t;
}
/* sol: quanto a folha cobre o fundo. bor: beira escura, para ler em cena clara. cai: cabeça e cauda da varredura, e o eixo dela */
const HORA = { value: 0 }; // relógio das folhas de chama
const matFolha = () => new THREE.ShaderMaterial({ uniforms: { hora: HORA, ru: { value: ruidoVivo() }, fogo: { value: 0 }, t: { value: null }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, op: { value: 1 }, sol: { value: .5 }, bor: { value: 0 }, cai: { value: V(2, -1, 0) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D t,ru;uniform vec3 a,b,cai;uniform float op,sol,bor,hora,fogo;varying vec2 u;void main(){vec2 w=u;/* a folha de chama não é um desenho parado: o ruído sobe por ela, entorta as línguas e come as pontas */ if(fogo>0.){vec2 n=texture2D(ru,vec2(u.x*.42+fogo,u.y*.26-hora*.62)).rg,m=texture2D(ru,vec2(u.x*.9-fogo,u.y*.55-hora*1.25)).rg;w+=vec2((n.x-.5)*.42+(m.y-.5)*.22,.06-(n.y*.55+m.x*.45)*.42)*smoothstep(0.,.75,u.y)*vec2(1.,-1.);w=clamp(w,.004,.996);}vec2 q=texture2D(t,w).rg;if(fogo>0.)q=vec2(smoothstep(.2,.42,q.r),smoothstep(.25,.5,q.g));float v=mix(u.x,1.-u.y,cai.z),k=q.r*op*(1.-smoothstep(cai.x-.08,cai.x,v))*smoothstep(cai.y,cai.y+.3,v);vec3 c=mix(a,b,q.g);if(fogo>0.){float d=smoothstep(.2,.42,texture2D(t,clamp((w-vec2(.5,.06))*vec2(1.5,1.28)+vec2(.5,.06),.004,.996)).r);c=mix(mix(a,b,d*.5),mix(b,vec3(1.),.35),q.g*smoothstep(1.1,.2,u.y));}c*=mix(1.,mix(.4,1.,smoothstep(.2,.85,q.r)),bor);gl_FragColor=vec4(c*k,k*sol);}' });

/* Cada forma: antes = quanto começa antes do golpe (ms), usa = desenhos, tiro = [desenho, largura, altura, giro ou ângulo] quando voa.
   f(A, r, o, j, at): A arena, r roteiro, o { p centro, b chão, u tamanho, ang rumo na tela, alt, leve }, j repetição, at atraso */
const FORMAS = {
  corte: { antes: 70, usa: ['lamina', 'reta'], tiro: ['lamina', .9, .4, -PI / 2], f(A, r, o, j, at) {
    const g = [-.55, .7, -.05, 2.5, .3][j % 5], e = Math.cos(o.ang) < 0 ? -1 : 1, p = o.p.clone().add(A.plan((R() - .5) * .25 * o.u, (R() - .5) * .25 * o.u));
    A.gesto('lamina', r, p, 300, (m, k) => { A.varre(m, sai(Math.min(1, k * 2)) * 1.1, k < .35 ? -1 : (k - .35) * 2 - .3); A.poe(m, e * o.u * 1.75, o.u * .8 * (1 + k * .3), g * e); }, { at });
    A.gesto('reta', r, p, 210, (m, k) => A.poe(m, o.u * (1.2 + k * 1.3), o.u * .1 * (1 - k), g * e, apaga(k, .4)), { at: at + 60 }); A.salpica(r, p, 7, 4, at + 60); } },
  cruz: { antes: 90, usa: ['reta', 'brilho'], tiro: ['brilho', .7, .7, 'gira'], f(A, r, o, j, at) {
    const g = j * .52, p = j ? o.p.clone().add(A.plan((R() - .5) * .5 * o.u, (R() - .5) * .5 * o.u)) : o.p, e = j ? .75 : 1;
    [-.78, .78].forEach((q, i) => A.gesto('reta', r, p, 330, (m, k) => { A.varre(m, sai(Math.min(1, k * 2.4)) * 1.1); A.poe(m, o.u * 1.95 * e, o.u * .42 * (1 - k * .5), q + g + (i ? PI : 0), apaga(k, .5)); }, { at: at + i * 70 }));
    A.gesto('brilho', r, p, 260, (m, k) => A.poe(m, o.u * (.5 + sai(k)) * e, o.u * (.5 + sai(k)) * e, g, 1 - k), { at: at + 110 }); A.salpica(r, p, 6, 4, at + 110); } },
  lanca: { antes: 120, usa: ['lanca', 'estouro'], tiro: ['lanca', 1.25, .3, 0], f(A, r, o, j, at) {
    const g = o.ang + (j - (r.n - 1) / 2) * .34, d = A.plan(Math.cos(g), Math.sin(g)), y = A.plan(0, (j % 2 ? -.12 : .1) * o.u * (j ? 1 : 0));
    A.gesto('lanca', r, o.p, 340, (m, k) => { const q = k < .35 ? -1.7 + 1.7 * (k / .35) ** .8 : (k - .35) * .6; m.position.copy(o.p).add(y).addScaledVector(d, (q - .2) * o.u); A.poe(m, o.u * 1.55, o.u * .42 * (k < .35 ? 1 : apaga(k, .5)), g, apaga(k, .55)); }, { at });
    A.gesto('estouro', r, o.p.clone().add(y).addScaledVector(d, .3 * o.u), 200, (m, k) => A.poe(m, o.u * (.3 + .5 * sai(k)), o.u * (.3 + .5 * sai(k)), g, 1 - k), { at: at + 115 }); A.salpica(r, o.p, 6, 5, at + 115, d); } },
  garra: { antes: 60, usa: ['garra'], tiro: ['garra', .8, .8, 'gira'], f(A, r, o, j, at) {
    const e = j % 2 ? -1 : 1, p = o.p.clone().add(A.plan((j ? (R() - .5) * .4 : 0) * o.u, (j ? (R() - .5) * .3 : 0) * o.u));
    A.gesto('garra', r, p, 430, (m, k) => { A.varre(m, sai(Math.min(1, k * 2.6)) * 1.1, k < .5 ? -1 : (k - .5) * 2.6 - .3, 1); A.poe(m, e * o.u * 1.25, o.u * 1.35, e * -.42); }, { at }); A.salpica(r, p, 8, 4, at + 60); } },
  impacto: { antes: 10, usa: ['estouro', 'anel'], tiro: ['estouro', .6, .6, 'gira'], f(A, r, o, j, at) {
    const p = j ? o.p.clone().add(A.plan((R() - .5) * .9 * o.u, (R() - .5) * .8 * o.u)) : o.p, e = j ? .65 : 1, g = R() * 3;
    A.gesto('estouro', r, p, 270, (m, k) => { const q = o.u * e * (.4 + 1.15 * sai(k)); A.poe(m, q, q, g, apaga(k, .3)); }, { at });
    A.gesto('anel', r, p, 330, (m, k) => { const q = o.u * e * (.3 + 1.6 * sai(k)); A.poe(m, q, q, g, 1 - k); }, { at: at + 40 }); A.salpica(r, p, 9, 5.5, at); } },
  onda: { antes: 190, usa: ['arcos', 'anel'], tiro: ['arcos', .6, 1.1, 0], f(A, r, o, j, at) {
    const d = A.plan(Math.cos(o.ang), Math.sin(o.ang));
    A.gesto('arcos', r, o.p, 430, (m, k) => { m.position.copy(o.p).addScaledVector(d, (-1.45 + 1.9 * sai(k)) * o.u); A.poe(m, o.u * (.55 + .25 * k), o.u * (.9 + .8 * k), o.ang, Math.min(1, k * 6) * apaga(k, .6)); }, { at });
    A.gesto('anel', r, o.b, 420, (m, k) => { const q = o.u * (.4 + 2 * sai(k)); A.poe(m, q, q, 0, 1 - k); }, { at: at + 190, chao: 1 }); } },
  chuva: { antes: 230, usa: ['lanca', 'anel'], tiro: ['lanca', .95, .22, 0], f(A, r, o, j, at) {
    for (let i = 0, n = o.leve ? 2 : 4; i < n; i++) { const x = ((i + .5) / n - .5) * 1.5 * o.u + (R() - .5) * .2, fim = o.b.clone().add(V(x, 0, (R() - .5) * .5)), t = at + (i * 7 % 4) * 34, g = -PI / 2 - .2, d = A.plan(Math.cos(g), Math.sin(g)), h = o.u * .9;
      A.gesto('lanca', r, fim, 240, (m, k) => { m.position.copy(fim).addScaledVector(d, -h * .5 - (1 - k) * 2.3 * o.u); A.poe(m, h, o.u * .24, g, Math.min(1, k * 4)); }, { at: t });
      A.gesto('anel', r, fim, 300, (m, k) => { const q = o.u * .75 * sai(k); A.poe(m, q, q, 0, 1 - k); }, { at: t + 230, chao: 1 }); A.salpica(r, fim, 3, 3, t + 230); } } },
  raio: { antes: 50, usa: ['raio0', 'raio1', 'raio2', 'orbe', 'anel'], tiro: ['orbe', .75, .75, 'gira'], f(A, r, o, j, at) {
    const h = o.u * 2.5, x = j ? (j % 2 ? 1 : -1) * (.2 + R() * .35) * o.u : 0, b = o.b.clone().add(V(x, 0, .05)), e = R() > .5 ? 1 : -1, p = b.clone().add(A.plan(0, h * .47));
    A.gesto('raio' + Math.floor(R() * 3), r, p, 270, (m, k) => { A.varre(m, k * 9, -1, 1); A.poe(m, e * h * .36, h, 0, apaga(k, .4) * (POUCO || k < .2 ? 1 : .72 + .28 * Math.sin(k * 40))); }, { at });
    A.gesto('orbe', r, b.clone().add(V(0, .15, 0)), 260, (m, k) => A.poe(m, o.u * 1.1 * sai(k), o.u * .6 * sai(k), 0, 1 - k), { at: at + 30 });
    A.gesto('anel', r, b, 340, (m, k) => { const q = o.u * 1.5 * sai(k); A.poe(m, q, q, 0, 1 - k); }, { at: at + 30, chao: 1 }); A.salpica(r, b, 7, 5, at + 30); } },
  espiral: { antes: 150, usa: ['espiral'], tiro: ['espiral', .8, .8, 'gira'], f(A, r, o, j, at) {
    const e = j % 2 ? -1 : 1, t = 1 - j * .13;
    A.gesto('espiral', r, o.p, 640, (m, k) => { const q = o.u * 1.65 * t * (k < .3 ? sai(k / .3) : 1 - (k - .3) * .55); A.poe(m, e * q, q, -k * 9 * e, .92 * apaga(k, .55)); }, { at });
    if (!j) A.gesto('espiral', r, o.b, 700, (m, k) => { const q = o.u * 2.1 * sai(Math.min(1, k * 2)); A.poe(m, q, q, k * 8, apaga(k, .5)); }, { at, chao: 1 });
    for (let i = 0; i < 10; i++) { const a = R() * 6.283, q = o.u * .6; A.po(r, o.b.clone().add(V(Math.cos(a) * q, R() * .3, Math.sin(a) * q)), V(-Math.sin(a) * 3, 2 + R() * 2, Math.cos(a) * 3), .2, .5, { t: -at / 1000 - R() * .2, para: o.p, puxa: 1.6 }); } } },
  estrelas: { antes: 40, usa: ['estrela', 'brilho'], tiro: ['estrela', .6, .6, 'gira'], f(A, r, o, j, at) {
    for (let i = 0, n = o.leve ? 3 : 5; i < n; i++) { const a = PI / 2 + (i - (n - 1) / 2) * 6.283 / n + j * .5, q = o.u * (.75 + R() * .35), t = o.u * (.24 + R() * .16), g = (R() - .5) * 8;
      A.gesto('estrela', r, o.p, 600, (m, k) => { const s = sai(k); m.position.copy(o.p).add(A.plan(Math.cos(a) * q * s, Math.sin(a) * q * s + .25 * o.u * k - .75 * o.u * k * k)); const z = t * Math.min(1, k * 6); A.poe(m, z, z, g * k, apaga(k, .6)); }, { at }); }
    if (!j) A.gesto('brilho', r, o.p, 240, (m, k) => { const q = o.u * (.4 + 1.1 * sai(k)); A.poe(m, q, q, .4, 1 - k); }, { at }); } },
  petalas: { antes: 170, usa: ['petala'], tiro: ['petala', .5, .62, 'gira'], f(A, r, o, j, at) {
    for (let i = 0, n = o.leve ? 3 : r.n > 3 ? 4 : 6; i < n; i++) { const a0 = i * 6.283 / n + j * .7, h = R(), t = o.u * (.2 + R() * .12), g = R() * 6, v = 5 + R() * 2;
      A.gesto('petala', r, o.p, 780, (m, k) => { const a = a0 + k * v, q = o.u * (.85 - .3 * Math.sin(k * PI)); m.position.copy(o.b).add(V(Math.cos(a) * q, o.alt * (h * .6 + k * .55), Math.sin(a) * q * .7)); m.renderOrder = Math.sin(a) < 0 ? -2.6 : 1; A.poe(m, t * (.35 + .65 * Math.abs(Math.cos(g + k * 7))), t * 1.3, g + k * 5, Math.min(1, k * 8) * apaga(k, .65)); }, { at: at + i * 14 }); } } },
  bolhas: { antes: 130, usa: ['bolha'], tiro: ['bolha', .7, .7, 'gira'], f(A, r, o, j, at) {
    for (let i = 0, n = o.leve ? 2 : 4; i < n; i++) { const x = ((i + .5) / n - .5) * 1.5 * o.u + (R() - .5) * .3, t = o.u * (.2 + R() * .3), g = R() * 6, h = o.alt * (.6 + R() * .6), b = o.b.clone().add(V(x, t / 2, (i % 2 ? .3 : -.2)));
      A.gesto('bolha', r, b, 560 + R() * 160, (m, k) => { m.position.copy(b).add(V(Math.sin(g + k * 8) * .12, h * k, 0)); const z = t * (k < .82 ? Math.min(1, k * 5) : 1 + (k - .82) * 3.4); A.poe(m, z * (1 + Math.sin(k * 20) * .05), z, 0, apaga(k, .84)); }, { at: at + i * 40 });
      A.po(r, b, V(0, 2, 0), .13, .6, { t: -at / 1000 }); } } },
  chamas: { antes: 90, usa: ['chama0', 'chama1'], tiro: ['chama0', .6, .95, PI / 2], f(A, r, o, j, at) {
    for (let i = 0, n = o.leve ? 3 : r.n > 3 ? 4 : 5; i < n; i++) { const a = i * 6.283 / n + j * .6 + .3, tras = Math.sin(a) < 0, b = o.b.clone().add(V(Math.cos(a) * .58 * o.u, 0, Math.sin(a) * .36 * o.u)), h = o.u * (tras ? 1.25 : .7) * (.8 + R() * .4), g = R() * 6;
      A.gesto('chama' + i % 2, r, b, 500 + R() * 140, (m, k) => { const q = h * Math.sin(k ** .6 * PI) + .01; m.position.copy(b).add(A.plan(0, q * .42)); A.poe(m, h * .58 * (.7 + .3 * Math.sin(k * PI)), q, Math.sin(g + k * 14) * .1, .95); }, { at: at + i * 22, atras: tras }); }
    for (let i = 0; i < 7; i++) A.po(r, o.b.clone().add(V((R() - .5) * o.u, .1, (R() - .5) * .5)), V(0, 2.5 + R() * 2, 0), .18, .6, { t: -at / 1000 - R() * .2 }); } },
  gelo: { antes: 110, usa: ['gelo'], tiro: ['gelo', .4, 1.05, -PI / 2], f(A, r, o, j, at) {
    for (let i = 0, n = o.leve ? 3 : r.n > 3 ? 4 : 5; i < n; i++) { const e = n > 1 ? i / (n - 1) - .5 : 0, tras = (i + j) % 2, g = -e * 1.25 + (R() - .5) * .12, h = o.u * (tras ? 1.35 : .75) * (.8 + R() * .35), b = o.b.clone().add(V(e * 1.15 * o.u, 0, tras ? -.35 : .4)), d = A.plan(-Math.sin(g), Math.cos(g));
      A.gesto('gelo', r, b, 720, (m, k) => { const q = h * (k < .16 ? sai(k / .16) : 1 + Math.sin(Math.min(1, (k - .16) * 6) * PI) * .05); m.position.copy(b).addScaledVector(d, q * .45); A.poe(m, h * .36, q, g, (tras ? 1 : .85) * apaga(k, .62)); }, { at: at + i * 16, atras: tras }); }
    A.salpica(r, o.b, 7, 3.5, at + 90); } },
  fenda: { antes: 80, usa: ['fenda', 'reta', 'caco'], tiro: ['caco', .5, .5, 'gira'], f(A, r, o, j, at) {
    const g = R() * 6, e = 1 + j * .22;
    A.gesto('fenda', r, o.b, 860, (m, k) => { const q = o.u * 2.1 * e * sai(Math.min(1, k * 3.2)); A.poe(m, q, q, g, apaga(k, .55)); }, { at, chao: 1 });
    for (let i = 0; i < (o.leve ? 2 : 3); i++) { const b = o.b.clone().add(V((i - 1) * .55 * o.u * e + (R() - .5) * .2, 0, i % 2 ? .3 : -.25)), h = o.u * (.9 + R() * .7);
      A.gesto('reta', r, b, 420, (m, k) => { const q = h * sai(Math.min(1, k * 3)); m.position.copy(b).add(A.plan(0, q * .45)); A.poe(m, q, o.u * .4 * (1 - k), PI / 2, apaga(k, .3)); }, { at: at + 60 + i * 30, atras: i % 2 === 0 });
      A.gesto('caco', r, b, 560, (m, k) => { m.position.copy(b).add(V((i - 1) * k * .8 * o.u, (2.6 * k - 2.7 * k * k) * o.u, 0)); A.poe(m, o.u * .24, o.u * .24, g + k * 9, apaga(k, .7)); }, { at: at + 70 }); }
    A.salpica(r, o.b, 8, 5, at + 60); } },
  halo: { antes: 130, usa: ['halo', 'brilho'], tiro: ['halo', .75, .75, 'gira'], f(A, r, o, j, at) {
    if (!j) A.gesto('halo', r, o.p, 760, (m, k) => { const q = o.u * 1.75 * (.5 + .5 * sai(Math.min(1, k * 3))); A.poe(m, q, q, k * 1.2, .9 * Math.min(1, k * 6) * apaga(k, .55)); }, { at, atras: 1 });
    A.gesto('halo', r, o.b, 640, (m, k) => { m.position.copy(o.b).setY(.06 + o.alt * 1.1 * k); const q = o.u * (1.65 - .5 * k); A.poe(m, q, q, -k * 2, Math.min(1, k * 8) * apaga(k, .6)); }, { at, chao: 1, frente: 1 });
    const c = o.p.clone().add(A.plan((R() - .5) * o.u, (R() - .2) * .7 * o.u)); A.gesto('brilho', r, c, 300, (m, k) => { const q = o.u * .5 * Math.sin(k * PI); A.poe(m, q, q, 0); }, { at: at + 180 }); } }
};
const PREPS = ['nenhum', 'selo', 'aura', 'carga'], FINS = ['nenhum', 'anel', 'estilhaco', 'fumaca', 'brilho'], USA_FIM = { estilhaco: 'caco', nenhum: 'orbe' };
const RGB6 = /^#[0-9a-f]{6}$/i, lidos = new WeakMap(), vz = (n, a, b) => Math.max(a, Math.min(b, Math.round(+n) || a));
/* confere a entrada; sem forma conhecida devolve null e a luta usa o visual do elemento */
function leRoteiro(q) {
  if (!q || !Object.hasOwn(FORMAS, q.forma)) return null; if (lidos.has(q)) return lidos.get(q);
  const [a, b] = q.cores || [], c = [RGB6.test(a) ? a : '#ffffff', RGB6.test(b) ? b : '#ffffff'], el = 'rot' + c.join(''); TINTA[el] = TINTA[el] || { a: c[0], b: c[1], rot: 1 };
  const n = vz(q.n, 1, 5), r = { forma: q.forma, el, n: POUCO ? Math.min(2, n) : n, forca: vz(q.forca, 1, 3), prep: PREPS.includes(q.prep) ? q.prep : 'nenhum', fim: FINS.includes(q.fim) ? q.fim : 'nenhum', a: cor(c[0]), b: cor(c[1]), sa: cor(c[0]).convertLinearToSRGB(), sb: cor(c[1]).convertLinearToSRGB() };
  r.selo = 'selo' + (q.forma.length + n) % 3; lidos.set(q, r); return r;
}

/* ---- cenário vivo ----
   g: contraste (menor que 1 clareia as sombras); l e s: cor do claro e do escuro; h: linha do horizonte na imagem, de baixo para cima; nv: névoa; rs: raios de luz; y: sobe a imagem; cl: o que voa no ar */
const AMB = {
  mar: { g: .92, l: '#ffffff', s: '#0b3a4a', h: .42, nv: .34, rs: .3, y: .1, cl: 'bolha' }, mata: { g: 1.05, l: '#fff6d8', s: '#2a3012', h: .36, nv: .3, rs: .42, y: .06, cl: 'polen' },
  fogo: { g: .95, l: '#ffe9dc', s: '#3a0f1c', h: .5, nv: .22, rs: 0, y: 0, cl: 'brasa' }, topo: { g: .85, l: '#f2f6ff', s: '#1a2438', h: .46, nv: .36, rs: .22, y: .04, cl: 'garoa' },
  jardim: { g: .62, l: '#ffe6b4', s: '#6a5a78', h: .3, nv: .3, rs: .55, y: .24, cl: 'petala' }, farol: { g: .85, l: '#ffeede', s: '#2a2434', h: .3, nv: .24, rs: .2, y: .24, cl: 'polen' }
};
let RUIDO = null;
/* nuvem que se repete sem emenda: serve para névoa, raios e manchas */
function ruido() {
  if (RUIDO) return RUIDO; const n = 128, v = new Float32Array(n * n); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [q, a] of [[4, .5], [8, .27], [16, .15], [32, .08]]) { const m = Float32Array.from({ length: q * q }, rnd), le = (x, y) => m[(y % q) * q + x % q]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * q, Y = y / n * q, i = X | 0, j = Y | 0; let f = X - i, g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); v[y * n + x] += a * ((le(i, j) * (1 - f) + le(i + 1, j) * f) * (1 - g) + (le(i, j + 1) * (1 - f) + le(i + 1, j + 1) * f) * g); } }
  const d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255 * v[i]; d[i * 4 + 3] = 255; }
  RUIDO = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); RUIDO.wrapS = RUIDO.wrapT = THREE.RepeatWrapping; RUIDO.magFilter = RUIDO.minFilter = THREE.LinearFilter; RUIDO.needsUpdate = true; return RUIDO;
}
/* fundo pintado com cor de hora do dia, raios, névoa que anda no horizonte e um pouco de profundidade quando a câmera se move */
function matFundo(a, ar) {
  const m = new THREE.ShaderMaterial({ depthWrite: false, fog: false, toneMapped: false, uniforms: { map: { value: null }, cor: { value: new THREE.Color('#000') }, ru: { value: ruido() }, t: { value: 0 }, g: { value: a.g }, cl: { value: cor(a.l) }, cs: { value: cor(a.s) }, ar: { value: cor(ar) }, h: { value: a.h }, nv: { value: a.nv }, rs: { value: a.rs }, y: { value: a.y }, des: { value: new THREE.Vector2() }, my: { value: 1 }, cheia: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map,ru;uniform vec3 cor,ar;uniform float t,h,nv,rs,y,cheia,my;uniform vec2 des;varying vec2 u;${GRADE}void main(){float perto=smoothstep(h+.12,h-.25,u.y);vec2 v=vec2((u.x-.5)*.95+.5,1.-y-(1.-u.y)*my*.95)+des*(.25+perto);v=clamp(v,.002,.998);vec3 c=grade(texture2D(map,v).rgb);
if(cheia>.5){float n=texture2D(ru,vec2(u.x*1.1-t*.012,u.y*1.7+t*.004)).r*.6+texture2D(ru,vec2(u.x*2.3+t*.02,u.y*3.1)).r*.4;float f=exp(-pow((u.y-h)*5.,2.))*smoothstep(.3,.75,n)*nv*1.7+nv*.35*exp(-pow((u.y-h+.05)*9.,2.));c=mix(c,ar,min(.75,f));
vec2 q=u-vec2(-.05,1.12);float a=atan(q.y,q.x);float r=texture2D(ru,vec2(a*1.6+t*.006,.3+t*.01)).r;r=smoothstep(.45,.75,r)*smoothstep(1.35,.15,length(q));c+=cl*r*rs*.55;}
vec2 b=u-.5;c*=1.-dot(b,b)*.75;gl_FragColor=vec4(c*cor,1.);
#include <colorspace_fragment>
}` });
  m.color = m.uniforms.cor.value; return m;
}
/* pedra gasta: cada laje tem tom, quina clara do lado da luz e quina escura do outro; rachaduras, musgo nas juntas e a rosa dos ventos do farol no meio */
function piso(g, c) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; g.translate(512, 512);
  const r = g.createRadialGradient(0, 0, 60, 0, 0, 510); r.addColorStop(0, c.chao); r.addColorStop(.62, c.chao); r.addColorStop(.82, c.borda); r.addColorStop(1, c.borda); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 511, 0, 7); g.fill();
  const an = [84, 150, 232, 330, 440]; for (let k = 1; k < an.length; k++) { const n = 8 + k * 4; for (let i = 0; i < n; i++) {
    const b = 6.283 / n, a = (i + k * .5 + (rnd() - .5) * .16) * b, z = a + b, e = 3 / an[k]; g.save(); g.beginPath(); g.arc(0, 0, an[k] - 3, a + e, z - e); g.arc(0, 0, an[k - 1] + 3, z - e * 1.4, a + e * 1.4, true); g.closePath(); g.clip();
    const t = rnd(); g.fillStyle = t > .5 ? `rgba(255,246,226,${(t - .5) * .3})` : `rgba(10,6,20,${(.5 - t) * .44})`; g.fill(); const m = (a + z) / 2, q = (an[k] + an[k - 1]) / 2, x = Math.cos(m) * q, y = Math.sin(m) * q;
    for (let j = 0; j < 5; j++) { const px = x + (rnd() - .5) * 110, py = y + (rnd() - .5) * 110, pr = 14 + rnd() * 40, w = g.createRadialGradient(px, py, 0, px, py, pr), f = rnd() > .5; w.addColorStop(0, f ? 'rgba(255,250,235,.12)' : 'rgba(0,0,0,.15)'); w.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = w; g.fillRect(px - pr, py - pr, pr * 2, pr * 2); }
    g.lineWidth = 7; g.translate(2.5, 3); g.strokeStyle = 'rgba(255,248,226,.24)'; g.stroke(); g.translate(-5, -6); g.strokeStyle = 'rgba(0,0,0,.34)'; g.stroke(); g.translate(2.5, 3);
    if (rnd() > .66) { g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 1.6; g.beginPath(); let u = m + (rnd() - .5) * b * .7, v = an[k - 1]; g.moveTo(Math.cos(u) * v, Math.sin(u) * v); while (v < an[k]) { v += 9 + rnd() * 12; u += (rnd() - .5) * 26 / v; g.lineTo(Math.cos(u) * v, Math.sin(u) * v); } g.stroke(); }
    g.restore(); g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, an[k] - 2, a + e, z - e); g.stroke();
  } }
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.283, q = an[1 + (rnd() * 4 | 0)] + (rnd() - .5) * 14, z = 5 + rnd() * 16 * (q / 440), x = Math.cos(a) * q, y = Math.sin(a) * q, w = g.createRadialGradient(x, y, 0, x, y, z); w.addColorStop(0, c.solo + '88'); w.addColorStop(1, c.solo + '00'); g.fillStyle = w; g.fillRect(x - z, y - z, z * 2, z * 2); }
  for (let i = 0; i < 2600; i++) { const a = rnd() * 6.283, q = Math.sqrt(rnd()) * 500; g.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)'; g.fillRect(Math.cos(a) * q, Math.sin(a) * q, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * PI / 2 + (k ? 0 : PI / 4)); const l = k ? 76 : 50; for (const f of [1, -1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(f * l * .2, -l * .24); g.lineTo(0, -l); g.closePath(); g.fillStyle = f > 0 ? 'rgba(0,0,0,.36)' : 'rgba(255,240,200,.34)'; g.fill(); } g.restore(); }
  g.strokeStyle = 'rgba(255,240,205,.26)'; g.lineWidth = 3; for (const q of [80, 334]) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); }
  g.globalCompositeOperation = 'destination-in'; const f = g.createRadialGradient(0, 0, 380, 0, 0, 508); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); g.fillStyle = f; g.fillRect(-512, -512, 1024, 1024);
}

const ALCANCE = [.45, .42]; // até onde a boca (Atk1) e as garras (Atk3) do dragão chegam no golpe, em alturas dele (medido)
export class Arena {
  /* alvo: elemento que recebe o canvas. modo: 'luta' ou 'vitrine' (uma fera só) */
  constructor(alvo, { cena = 'topo', modo = 'luta', transparente = false, baixo = false } = {}) {
    this.baixo = baixo; // deixa espaço para a legenda embaixo
    this.alvo = alvo; this.modo = modo; this.vel = 1; this.tw = []; this.atores = []; this.dono = new Set();
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: transparente, powerPreference: 'high-performance' });
    this.leve = Arena.leve || 0; this.r.setPixelRatio(this.pontos(modo)); /* uma fera só, de perto: mais pontos, para o desenho em HD aparecer */ this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.el = this.r.domElement; this.el.style.cssText = 'display:block;width:100%;height:100%'; alvo.append(this.el);
    this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(38, 1, .1, 120); this.treme = 0; this.foco = null;
    this.hemi = new THREE.HemisphereLight('#fff', '#444', 1.7); this.s.add(this.hemi);
    const sol = this.sol = new THREE.DirectionalLight('#fff4e0', 2.6); sol.position.set(-5, 10, 7); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sol.shadow.bias = -.0015; sol.shadow.normalBias = .03; this.s.add(sol);
    this.lz = new THREE.PointLight('#fff', 0, 14, 1.4); this.s.add(this.lz);
    this.fx = new Faiscas(this.s); this.folhas = []; this.livres = []; this.poeCena(cena, transparente); this.ganhaEfeitos();
    this.ro = new ResizeObserver(() => { this.mede(); /* mudar o tamanho apaga o quadro; na pausa ninguém desenhava outro */ if (this.pausa && this.vivo) this.r.render(this.s, this.cam); }); this.ro.observe(alvo); this.mede();
    this.ult = performance.now(); this.vivo = true; this.quadros = 0;
    const roda = () => { if (!this.vivo) return; this.raf = requestAnimationFrame(roda); this.passo(); }; roda();
    this.reserva = setInterval(() => { if (performance.now() - this.ult > 220) this.passo(); }, 60);
  }
  poeCena(n, transparente) {
    const c = this.c = CENAS[n] || CENAS.topo; this.luzFig = c.claro ? new THREE.Color(1, 1, 1) : new THREE.Color(c.ceu).lerp(new THREE.Color(1, 1, 1), .6).multiplyScalar(.95);
    /* mesmas cores para todas as figuras; quem está de frente para a câmera recebe luz 1, então o desenho não muda de tom */
    const q = LUZES[LUZES[n] ? n : 'topo'], L = this.luz = this.luz || { kc: { value: cor('#fff') }, cc: { value: cor('#fff') }, sc: { value: cor('#fff') }, rc: { value: cor('#fff') }, ar: { value: cor('#fff') }, breu: { value: cor('#000') } };
    L.kc.value.set(q.k); L.cc.value.set(q.c); L.sc.value.set(q.s); L.rc.value.set(q.r); L.ar.value.set(q.ar); L.breu.value.set(q.b); for (const v of [L.kc, L.cc, L.sc]) v.value.lerp(cor('#fff').multiplyScalar(Math.max(v.value.r, v.value.g, v.value.b)), .3); const y = v => v.r * .3 + v.g * .59 + v.b * .11, f = 1.02 / (y(L.kc.value) * .78 + (y(L.cc.value) + y(L.sc.value)) * .25); for (const v of [L.kc, L.cc, L.sc]) v.value.multiplyScalar(f);
    this.hemi.color.set(c.ceu); this.hemi.groundColor.set(c.solo);
    if (this.fundo) { this.s.remove(this.fundo, this.chao); this.fundo.material.map?.dispose(); this.fundo.material.dispose(); this.chao.material.map?.dispose(); if (this.cen) { this.cen.solta(); this.cen = null; } }
    const am = this.amb = AMB[n] || AMB.topo; this.fundo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matFundo(am, q.ar)); this.fundo.renderOrder = -5; this.fundo.visible = !transparente; this.s.add(this.fundo);
    const guerra = this.modo === 'luta' && !transparente; /* toda luta usa a arena de guerra; a pintura fica para as outras telas */ if (!guerra) texs.load(c.img, t => { t.colorSpace = THREE.SRGBColorSpace; if (!this.vivo) return t.dispose(); this.fundo.material.map = this.fundo.material.uniforms.map.value = t; this.fundo.material.color.set('#ffffff'); this.imgR = t.image.width / t.image.height; this.cen && this.cen.imagem(t); this.mede(); });
    this.raioP = transparente ? 4 : this.modo === 'vitrine' ? 7 : 9.5;
    if (!transparente) { this.cen = guerra ? new (campoDeLuta())(this, n, ruido()) : new Cenario(this, n, q, am, ruido(), c.claro); this.chao = this.cen.chao; if (!this.sobraO) { /* só para a sombra de peças 3D, como o presente */ this.sobraO = new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.ShadowMaterial({ opacity: .4 })); this.sobraO.rotation.x = -Math.PI / 2; this.sobraO.position.y = .01; this.sobraO.receiveShadow = true; this.sobraO.renderOrder = -3.99; this.s.add(this.sobraO); } }
    else { const tx = tela(1024, 1024, g => piso(g, c));
    tx.anisotropy = (globalThis.matchMedia && matchMedia('(pointer: coarse)').matches ? 8 : 16);
    this.chao = new THREE.Mesh(new THREE.CircleGeometry(this.raioP, 48), new THREE.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false })); this.chao.rotation.x = -Math.PI / 2; this.chao.receiveShadow = true; this.chao.renderOrder = -4; this.s.add(this.chao); }
    /* névoa baixa: esconde a borda do piso e separa os planos */
    if (this.bruma) this.bruma.forEach(m => this.some(m)); this.bruma = [];
    if (!transparente && !guerra) for (const [x, y, z, l, h, o, v, ord] of [[-3, .7, -8.4, 17, 4.2, .5, .09, -3.6], [4, .5, -7.2, 15, 3, .42, -.07, -3.5], [-6.5, .4, 1, 9, 3, .26, .06, -3.4], [6.8, .4, -1.5, 9, 3, .26, -.05, -3.4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texturas().bruma, color: cor(q.ar), transparent: true, opacity: o * (am.nv + .5), depthWrite: false, depthTest: false })); m.scale.set(l, h, 1); m.position.set(x, y, z); m.renderOrder = ord; m.userData = { x, v, o: m.material.opacity }; this.s.add(m); this.bruma.push(m); }
  }
  mede() {
    const w = this.alvo.clientWidth || 1, h = this.alvo.clientHeight || 1; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.retrato = w / h < 1.05;
    if (this.modo === 'vitrine') { this.base = this.retrato ? { p: V(0, 1.7, 7.6), o: V(0, .15, 0), f: 34 } : { p: V(0, 1.75, 5), o: V(0, this.baixo ? .55 : 1, 0), f: 34 }; if (this.baixo && !this.retrato) this.base.p.z = 6.6; }
    else if (this.modo === 'grupo') { const d = this.retrato ? Math.max(1, .68 / (w / h)) : 1; this.base = { p: V(0, 2.5, 8.6 * d), o: this.retrato ? V(0, .55, 0) : V(0, 1, 0), f: 34 }; }
    else if (this.retrato) { const d = Math.max(1, .56 / (w / h)); this.base = { p: V(-.7 * d, 8.3 * d, 11.8 * d), o: V(.08, .4, .2), f: 40 }; }
    else { const d = Math.max(1, 1.5 / (w / h)); this.base = { p: V(-1.6 * d, 7.2 * d, 11.6 * d), o: V(.1, .55, .3), f: 34 }; }
    if (this.cen && this.cen.camera) this.base = this.cen.camera(w / h) || this.base;
    this.cam.fov = this.base.f; this.cam.updateProjectionMatrix();
    /* o fundo encosta no fim do piso: a névoa do horizonte fica nessa linha */
    if (this.fundo) { const f = this.fundo.material.uniforms, q = this.cam.clone(); q.position.copy(this.base.p); q.lookAt(this.base.o); q.updateMatrixWorld(); this.camB = q; f.my.value = (this.imgR || 1) / this.cam.aspect; f.h.value = Math.min(.9, V(0, 0, -(this.raioP || 9)).project(q).y / 2.24 + .5); /* o chão da pintura começa onde o chão de verdade acaba */ f.y.value = this.cen ? Math.max(0, this.cen.L.g - (1 - f.h.value) * f.my.value * .95) : this.amb.y; if (this.cen) this.cen.mede(q, f.h.value, f.my.value); } this.fx.m.uniforms.k.value = h * this.r.getPixelRatio() / (2 * Math.tan(this.base.f * Math.PI / 360));
    this.atores.forEach(a => { if (a.vaga) this.vaga(a, ...a.vaga); });
    if (!this.camP) { this.camP = this.base.p.clone(); this.camO = this.base.o.clone(); }
  }
  /* lugar no campo: lado 0 = jogador, 1 = inimigo */
  vaga(a, lado, i, n) { if (a.colosso) { a.vaga = [lado, i, n]; return a.posta(); } this.lugar(a, lado, i, n); if (this.modo === 'luta') this.cabe(a, n > 1 ? .9 : 1.4); }
  /* tamanho em relação ao que a ficha pede; pode ser chamado de novo a cada giro da tela */
  tamanho(a, k) { a.alt0 = a.alt0 || a.alt; a.alt = a.alt0 * k; a.corpo.scale.setScalar(a.s * k); a.chao.scale.setScalar(a.s * k); a.sombra.scale.y = a.alt * .34; a.escala = k; }
  /* cabeça sempre abaixo do cabeçalho e da placa de vida: primeiro a fera vem para a frente, depois encolhe o que faltar */
  cabe(a, folga) {
    const h = this.alvo.clientHeight || 1, w = this.alvo.clientWidth || 1, /* luta com chefe: a barra grande dele ocupa o alto da tela */ lim = this.temChefe(0) || this.temChefe(1) ? (w < h ? Math.min(150, h * .2) : this.cen && this.cen.posto ? Math.min(100, h * .15) : Math.min(178, h * .24)) : Math.min(130, h * .175), c = this.camB, cima = V(0, 1, 0).applyQuaternion(c.quaternion), tela = q => { const p = a.pos.clone().addScaledVector(cima, q).project(c); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; };
    const topo = () => tela(a.alt * (1.03 + (a.F.voa || 0)))[1], z0 = a.pos.z; while (topo() < lim && a.pos.z < z0 + folga) a.poe(a.pos.x, a.pos.z + .15, a.rot);
    for (let i = 0; i < 3 && topo() < lim; i++) { const pe = tela(0)[1]; this.tamanho(a, a.escala * Math.max(.5, (pe - lim) / (pe - topo()))); }
  }
  lugar(a, lado, i, n) {
    a.vaga = [lado, i, n]; const k = i - (n - 1) / 2;
    if (this.modo === 'vitrine') return a.poe(0, 0, -.25);
    if (this.modo === 'grupo') { const l = this.retrato ? (n > 3 ? .98 : 1.2) : 1.75; return a.poe(k * l, -Math.abs(k) * .3 - (i % 2) * (this.retrato ? 1.1 : .5), -k * .12); }
    const po = this.cen && this.cen.posto && this.cen.posto(a, lado, i, n, this); if (po) { this.tamanho(a, po[2]); return a.poe(po[0], po[1], 0); }
    if (this.retrato) { this.tamanho(a, n < 2 ? 1 : (a.alt0 || a.alt) > 2.4 ? .72 : .84); if (n === 3 && this.temChefe(lado)) { const g = (a.alt0 || a.alt) > 3.1; return a.poe(g ? -.85 : 1.8, g ? -3.4 : i ? -1 : -4.6, 0); } const m = n < 2 ? 0 : i % 2, z = lado ? -5.2 + i * (n > 2 ? 2 : 2.4) + (n < 2 ? 1.5 : 0) : (n > 3 ? .3 + i * 1.38 : n > 2 ? .45 + i * 1.78 : n > 1 ? .7 + i * 2.1 : 2); return a.poe(lado ? (m ? -.1 : 1.35) : (m ? .45 : -1.3), z, 0); }
    this.tamanho(a, n === 3 && (a.alt0 || a.alt) > 2.4 ? .84 : 1); if (n === 3) { const X = this.temChefe(lado) ? [[1.9, 3.9, 1.2], [-2.7, 1, 2]] : [[1.8, 4.9, 2.5], [-2.9, -1.3, 1.9]]; /* o chefe vem para a frente, com espaço para ser grande */ return a.poe((lado ? 1 : -1) * X[0][i], X[1][i], 0); } // deitado: ninguém tapa ninguém
    /* quatro ou cinco: colunas afastadas e fileiras fundas, para corpo e barra de vida não se cobrirem */
    if (n > 3) { this.tamanho(a, (a.alt0 || a.alt) > 2.4 ? .7 : .84); const q = n > 4 ? [[1.5, -3.3], [4.9, -2.7], [3.2, -.5], [5.1, 1.5], [1.7, 2]][i % 5] : [[2.7, -3.2], [5.1, -1.7], [1.6, 1], [4.4, 2.3]][i]; return a.poe((lado ? 1 : -1) * q[0], q[1], 0); }
    a.poe((lado ? 1 : -1) * (3 + (i % 2) * 1.7), k * 2, 0); }
  /* há um chefe deste lado? */
  temChefe(lado) { return this.atores.some(x => (x.alt0 || x.alt) > 3.1 && x.vaga && x.vaga[0] === lado); }
  async entra(v, lado = 0, i = 0, n = 1) {
    const F = globalThis.FAMILIAS[v.fig]; if (!F) { console.error('fera sem figura', v.fig); return null; } const t3 = v.colosso ? VLUTA.colosso(this, v, F, TINTA[v.el]) : await ator3d(this, v, F, TINTA[v.el], texturas().ponto), g = t3 ? null : await figura(v.fig, F, v.el, this.modo !== 'luta' && this.leve < 2); if (!this.vivo) return null;
    const a = t3 || new Ator2D(this, g, v, F, TINTA[v.el], texturas().ponto); if (t3 && this.modo === 'luta') this.ef.aquece(); this.s.add(a.raiz); this.atores.push(a); this.vaga(a, lado, i, n); if (a.alt0 > 3.1) this.atores.forEach(x => { if (x !== a && x.vaga) this.vaga(x, ...x.vaga); }); return a;
  }
  tira(a) { this.s.remove(a.raiz); a.solta(); this.atores = this.atores.filter(x => x !== a); }
  limpa() { [...this.atores].forEach(a => this.tira(a)); }
  fecha() { this.vivo = false; cancelAnimationFrame(this.raf); clearInterval(this.reserva); this.ro.disconnect(); this.tw.forEach(t => t.ok()); this.tw = []; this.limpa(); this.ef.solta(); this.tiraObjeto(); this.bruma.forEach(m => this.some(m)); this.bruma = []; this.fundo.material.map?.dispose(); this.chao.material.map?.dispose(); if (this.cen) this.cen.solta(); if (this.folhas.length) Object.values(DT).forEach(t => t.dispose()); this.folhas.forEach(m => m.material.dispose()); this.geoF?.dispose(); this.folhas = []; this.livres = []; this.r.dispose(); this.r.forceContextLoss(); this.el.remove(); }

  passo() {
    if (this.pausa) { this.ult = performance.now(); return; }
    const ag = performance.now(); this.folego(ag - this.ult); const real = Math.min(.06, (ag - this.ult) / 1000); this.ult = ag; this.quadros++;
    const dt = real * this.vel * (this.trava > 0 ? .06 : 1); this.trava = Math.max(0, (this.trava || 0) - real);
    for (const t of [...this.tw]) { t.t += dt * 1000; const k = Math.min(1, t.t / t.d); t.f(k); if (k >= 1) { this.tw.splice(this.tw.indexOf(t), 1); t.ok(); } }
    for (const a of this.atores) { a.mix.update(dt); a.flash.value = Math.max(0, a.flash.value - dt * 5); }
    this.gira && this.gira(dt); this.temaF && this.temaF(dt); HORA.value = (HORA.value + dt / Math.max(1, this.vel * .7)) % 400; this.fx.passo(dt); this.ef.passo(dt); this.lz.intensity *= Math.max(0, 1 - dt * 5); this.treme *= Math.max(0, 1 - real * 7);
    const p = this.foco ? this.foco.p : this.base.p, o = this.foco ? this.foco.o : this.base.o;
    /* câmera de mola: parte devagar, chega devagar, não passa do ponto */
    if (!this.camV) { this.camV = V(); this.olhV = V(); } const wn = this.foco ? 6.2 : 4.2; for (const [x, v, z] of [[this.camP, this.camV, p], [this.camO, this.olhV, o]]) { v.addScaledVector(T1.copy(z).sub(x), wn * wn * real).multiplyScalar(1 / (1 + 2 * wn * real)); x.addScaledVector(v, real); }
    /* o tranco é uma onda que morre, não um sorteio a cada quadro */
    const w = ag / 1000, tr = this.treme, bal = POUCO ? 0 : 1; this.cam.position.copy(this.camP).add(T1.set(Math.sin(w * .27) * .1 * bal + Math.sin(w * 61) * tr * .42, Math.sin(w * .41) * .05 * bal + Math.sin(w * 73 + 1) * tr * .5, 0)); this.cam.lookAt(this.camO);
    this.soco = Math.max(0, (this.soco || 0) - real * 9 * (this.soco || 0) - real * .2); const fv = this.base.f - this.soco; if (Math.abs(fv - this.cam.fov) > .01) { this.cam.fov = fv; this.cam.updateProjectionMatrix(); }
    this.ambiente(real, ag / 1000);
    if (this.fundo.visible) { const d = 60, h = 2 * d * Math.tan(this.cam.fov * Math.PI / 360) * 1.12, l = h * this.cam.aspect; const f = V(0, 0, -1).applyQuaternion(this.cam.quaternion); this.fundo.position.copy(this.cam.position).addScaledVector(f, d); this.fundo.quaternion.copy(this.cam.quaternion); this.fundo.scale.set(l, h, 1); }
    this.r.render(this.s, this.cam); this.aoQuadro && this.aoQuadro();
  }
  /* névoa que anda, poeira no ar e o fundo que acompanha a câmera */
  ambiente(dt, w) {
    const q = !!this.obj; this.r.shadowMap.autoUpdate = false; if (q || (this.sq ?? true)) this.r.shadowMap.needsUpdate = true; this.sq = q;
    if (this.sobraO) this.sobraO.visible = q; if (this.cen) this.cen.passo(dt, w); const f = this.fundo.material.uniforms; if (this.fundo.visible) { f.t.value = w % 4000; f.des.value.set((this.cam.position.x - this.base.p.x) * .012, (this.cam.position.y - this.base.p.y) * .010); f.cheia.value = this.leve > 1 ? 0 : 1; }
    for (const m of this.bruma) { m.visible = !(this.leve > 1); m.quaternion.copy(this.cam.quaternion); m.position.x = m.userData.x + Math.sin(w * m.userData.v * 2) * 1.6; m.material.opacity = m.userData.o * (.8 + .2 * Math.sin(w * .5 + m.userData.x)) * (this.breu ?? 1); }
    if (this.modo === 'vitrine' || !this.fundo.visible || POUCO || this.leve > 1) return; this.ch = (this.ch || 0) + dt * (this.leve ? 4 : 9); while (this.ch > 1) { this.ch--; this.sopra(this.amb.cl); }
  }
  sopra(k) {
    const x = (R() - .5) * 10, z = (R() - .5) * 11, P = (p, v, c, s, d, q) => this.fx.solta({ p, v, c, s, t: 0, d, ...q });
    if (k === 'brasa') P(V(x, 0, z), V((R() - .3) * .7, .7 + R() * .9, 0), cor(R() > .4 ? '#ff7a2a' : '#ffc860'), .06 + R() * .08, 3);
    else if (k === 'bolha') P(V(x, .1, z), V((R() - .5) * .2, .35 + R() * .3, 0), cor('#8fe6ee').multiplyScalar(.55), .06 + R() * .09, 4.5);
    else if (k === 'garoa') P(V(x + 2, 3.5 + R() * 2, z), V(-2.6, -2.4 - R(), 0), cor('#b8ccf4').multiplyScalar(.35), .05 + R() * .04, 1.6);
    else if (k === 'petala') P(V(x - 3, 1.5 + R() * 3, z), V(.7 + R() * .6, -.28 - R() * .2, .1), cor(['#d8607c', '#f0b0b8', '#f4d890', '#a878b8'][R() * 4 | 0]), .09 + R() * .07, 4.5, { o: .9 });
    else P(V(x, .4 + R() * 2.6, z), V((R() - .5) * .35, .08 + R() * .12, 0), cor('#ffe9a0').multiplyScalar(.7), .05 + R() * .07, 4);
  }
  /* aparelho lento: primeiro menos pontos e sem sombra entre peças, depois sem névoa. Só mede com a aba à vista */
  folego(ms) { if (ms > 100 || document.hidden) return; this.md = (this.md ?? 16) + (ms - (this.md ?? 16)) * .03; this.nq = (this.nq || 0) + 1; if (this.nq > 110 && this.md > 29 && (this.leve || 0) < 2) this.alivia((this.leve || 0) + 1); }
  alivia(n) { if (this.modo === 'luta') Arena.leve = n; this.leve = n; this.nq = 0; this.r.setPixelRatio(this.pontos(this.modo)); this.mede(); }
  /* fera de perto: nunca abaixo de 1,5 ponto por pixel, para a pintura não borrar; só a luta desce até 1 */
  pontos(modo) { const d = devicePixelRatio || 1; return modo === 'luta' ? Math.min(d, [2, 1.25, 1][this.leve]) : Math.min(Math.max(2, d), [2.5, 2, 1.5][this.leve]); }
  tween(d, f) { return new Promise(ok => { if (!this.vivo) return ok(); this.tw.push({ t: 0, d: Math.max(1, d), f, ok }); }); }
  espera(ms) { return this.tween(ms, () => { }); }
  /* ponto da tela (px dentro do elemento) acima da fera */
  naTela(a, k = 1.12) { const p = a.pos.clone(); if (a.raiz) p.copy(a.raiz.position); const q = a.alt * (k + (k >= 1 && a.F ? a.F.voa || 0 : 0)); if (a.d2) p.addScaledVector(V(0, 1, 0).applyQuaternion(this.cam.quaternion), q); /* a figura fica de frente para a câmera: medir na reta do mundo punha a barra de vida sobre o rosto */ else p.y += q; p.project(this.cam); return { x: (p.x + 1) / 2 * this.alvo.clientWidth, y: (1 - p.y) / 2 * this.alvo.clientHeight }; }
  toque(x, y) { // fera mais próxima do toque
    let m = null, md = 1e9; for (const a of this.atores) { if (!a.vivo) continue; const p = this.naTela(a, .5), t = this.naTela(a, 1), h = Math.max(40, Math.abs(p.y - t.y) * 2.1), d = Math.hypot((p.x - x) * 1.2, p.y - y); if (d < h * .75 && d < md) { md = d; m = a; } } return m; }

  /* ---- efeitos soltos ---- */
  estouro(p, el, n = 26, f = 4, s = .22) { if (this.mudo) return; const c = TINTA[el]; for (let i = 0; i < n; i++) { const v = V(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize().multiplyScalar(f * (.4 + Math.random() * .8)); this.fx.solta({ p: p.clone(), v, c: cor(Math.random() > .45 ? c.a : c.b), s: s * (.6 + Math.random()), t: 0, d: .35 + Math.random() * .45, g: el === 'fogo' ? -2.5 : el === 'agua' ? 9 : el === 'escuridao' ? -1 : 2, f: 2.4, o: c.rot && this.c.claro ? .85 : 0 }); } }
  plano(tex, c, tam, chao, p, op = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, color: cor(c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.scale.setScalar(tam); m.position.copy(p); if (chao) { m.rotation.x = -Math.PI / 2; m.position.y = .04; } this.s.add(m); return m; }
  some(m) { this.s.remove(m); m.geometry.dispose(); m.material.dispose(); }
  async onda(p, el, tam = 4, d = 480) { if (this.mudo) return; const m = this.plano(texturas().anel, TINTA[el].a, .3, true, p); await this.tween(d, k => { m.scale.setScalar(.3 + tam * (1 - (1 - k) ** 3)); m.material.opacity = 1 - k; }); this.some(m); }
  async corte(p, el, giro = 0, tam = 2.6) { const m = this.plano(texturas().corte, TINTA[el].b, tam, false, p); await this.tween(260, k => { m.quaternion.copy(this.cam.quaternion); m.rotateZ(giro + (1 - k) * 1.5 - .7); m.scale.setScalar(tam * (.8 + k * .45)); m.material.opacity = k < .3 ? k / .3 : 1 - (k - .3) / .7; }); this.some(m); }
  async coluna(p, el, d = 620, larg = 1.5) { const m = this.plano(texturas().feixe, TINTA[el].a, 1, false, p.clone().setY(3.2)), n = this.plano(texturas().feixe, TINTA[el].b, 1, false, p.clone().setY(3.2)); this.clarao(p, el, 40); await this.tween(d, k => { const l = larg * (k < .2 ? k / .2 : 1 - (k - .2) / .8); for (const [x, e] of [[m, 1], [n, .45]]) { x.quaternion.copy(this.cam.quaternion); x.rotation.x = 0; x.rotation.z = 0; x.scale.set(l * e + .01, 7, 1); } }); this.some(m); this.some(n); }
  clarao(p, el, f = 30) { this.lz.color.set(TINTA[el].a); this.lz.position.copy(p).add(V(0, 1.2, .6)); this.lz.intensity = f * (this.c.claro ? .45 : .8); }
  async voo(de, ate, el, d = 340, arco = .8, s = .55) { const c = TINTA[el]; await this.tween(d, k => { const p = de.clone().lerp(ate, k); p.y += Math.sin(k * Math.PI) * arco; for (let i = 0; i < 4; i++) this.fx.solta({ p: p.clone().add(V((Math.random() - .5) * .14, (Math.random() - .5) * .14, (Math.random() - .5) * .14)), v: V((Math.random() - .5), (Math.random() - .5), (Math.random() - .5)), c: cor(i % 2 ? c.b : c.a), s: s * (i ? .55 : 1), t: 0, d: .22, f: 1 }); }); }
  aura(a, el, sobe = true) { if (this.mudo) return; const c = TINTA[el]; for (let i = 0; i < 34; i++) { const g = Math.random() * 6.28, r = .5 + Math.random() * .5; this.fx.solta({ p: a.raiz.position.clone().add(V(Math.cos(g) * r, sobe ? .05 : a.alt * 1.2, Math.sin(g) * r)), v: V(0, sobe ? 1.6 + Math.random() * 1.6 : -1.8 - Math.random(), 0), c: cor(i % 3 ? c.b : c.a), s: .2, t: -Math.random() * .35, d: .8 }); } this.onda(a.raiz.position, el, 2.2, 600); }

  /* ---- roteiro: peças ---- */
  tinta(q) { const r = leRoteiro(q); return r && r.el; } // chave de TINTA com as cores do roteiro
  /* desenha e envia à placa de vídeo, antes da luta, o que os roteiros de uma fera usam */
  prepara(rots) {
    for (const q of Object.values(rots || {})) { const r = leRoteiro(q); if (!r) continue; for (const n of new Set([...FORMAS[r.forma].usa, FORMAS[r.forma].tiro[0], USA_FIM[r.fim] || r.fim, 'orbe', ...(r.prep === 'selo' ? [r.selo] : r.prep === 'aura' ? ['chama0', 'chama1'] : ['reta'])])) this.r.initTexture(folha(n)); if (!this.folhas.length) this.gesto('orbe', r, V(0, -5, 0), 60, m => this.poe(m, .01, .01, 0, 0)); }
  }
  plan(x, y) { return V(x, y, 0).applyQuaternion(this.cam.quaternion); } // deslocamento no plano da tela
  rumo(de, ate) { const a = de.clone().project(this.cam), b = ate.clone().project(this.cam), x = (b.x - a.x) * this.cam.aspect, y = b.y - a.y; return Math.hypot(x, y) < .02 ? -PI / 2 : Math.atan2(y, x); }
  poe(m, x, y, g = 0, op = 1) { if (m.chao) m.rotation.set(-PI / 2, 0, g); else { m.quaternion.copy(this.cam.quaternion); m.rotateZ(g); } m.scale.set(x || .001, y || .001, 1); m.material.uniforms.op.value = op; }
  varre(m, cabeca, cauda = -1, eixo = 0) { m.material.uniforms.cai.value.set(cabeca, cauda, eixo); }
  /* uma folha de luz por d ms. As folhas são reaproveitadas. Só enfeite: nunca esperar por ela para contar o golpe */
  async gesto(nome, r, p, d, f, { at = 0, chao = 0, atras = 0, frente = 0 } = {}) {
    if (at > 0) await this.espera(at); if (!this.vivo || this.folhas.length - this.livres.length >= (this.retrato ? 44 : 64)) return;
    let m = this.livres.pop(); if (!m) { this.geoF = this.geoF || new THREE.PlaneGeometry(1, 1); m = new THREE.Mesh(this.geoF, matFolha()); m.frustumCulled = false; this.folhas.push(m); }
    const u = m.material.uniforms, claro = !!this.c.claro && (this.breu ?? 1) > .8; u.t.value = folha(nome); u.a.value.copy(r.sa); u.b.value.copy(r.sb); u.fogo.value = nome === 'chama0' || nome === 'chama1' ? .1 + R() * 5 : 0; u.sol.value = claro ? .95 : .7; u.bor.value = claro ? 1 : 0; u.cai.value.set(2, -1, 0);
    m.chao = chao; m.material.depthTest = !!(chao || atras); m.renderOrder = (chao && !frente) || atras ? -2.6 : 1; m.position.copy(p); if (chao) m.position.y = .05; f(m, 0); this.s.add(m);
    await this.tween(d, k => f(m, k)); this.s.remove(m); if (this.vivo) this.livres.push(m);
  }
  po(r, p, v, s, d, q = {}) { this.fx.solta({ p: p.clone(), v, c: (R() > .45 ? r.a : r.b).clone(), s, t: 0, d, o: this.c.claro ? .85 : 0, ...q }); }
  salpica(r, p, n, f, at = 0, d) { for (let i = 0; i < n; i++) { const v = V(R() - .5, R() - .3, R() - .5).normalize().multiplyScalar(f * (.4 + R() * .8)); if (d) v.multiplyScalar(.45).addScaledVector(d, f * .8); this.po(r, p, v, .14 + R() * .14, .3 + R() * .35, { t: -at / 1000, g: 3, f: 2.2 }); } }
  tam(x, r) { return Math.max(1.3, Math.min(3, x.alt)) * [.82, 1, 1.28][r.forca - 1]; }
  /* a forma no corpo do alvo; o golpe cai FORMAS[r.forma].antes ms depois desta chamada */
  forma(r, x, de, leve) { const F = FORMAS[r.forma], b = x.raiz.position.clone().setY(0), p = x.centro(.5), o = { p, b, u: this.tam(x, r), ang: de ? this.rumo(de, p) : -PI / 2, alt: x.alt, leve }, passo = Math.min(130, 520 / r.n); for (let j = 0; j < r.n; j++) F.f(this, r, o, j, j * passo); }
  prep(a, r, d) {
    const u = a.alt * (.9 + r.forca * .1), P = a.raiz.position, boca = a.centro(.6);
    if (r.prep === 'selo') { const g = R() * 6; this.gesto(r.selo, r, P, d + 260, (m, k) => { const q = u * 1.45 * sai(Math.min(1, k * 3.5)); this.poe(m, q, q, g + k * 2.2, apaga(k, .72)); }, { chao: 1 }); if (r.forca > 1) this.gesto(r.selo, r, P, d + 180, (m, k) => { const q = u * (.8 + .5 * k); m.position.y = .1 + k * a.alt * .8; this.poe(m, q, q, g - k * 4, .75 * Math.min(1, k * 5) * apaga(k, .55)); }, { at: 60, chao: 1, frente: 1 }); for (let i = 0; i < 14; i++) { const q = R() * 6.283; this.po(r, P.clone().add(V(Math.cos(q) * u * .6, .05, Math.sin(q) * u * .6)), V(0, 1.5 + R() * 1.5, 0), .17, .6, { t: -R() * d / 1600 }); } }
    else if (r.prep === 'aura') { for (let i = 0; i < 3; i++) this.gesto('chama' + i % 2, r, P, d + 160, (m, k) => { const h = u * (i === 1 ? 1.45 : 1.05) * Math.min(1, k * 5) * (1 + Math.sin(k * 26 + i * 2) * .06); m.position.copy(a.raiz.position).add(this.plan((i - 1) * u * .34, h * .4)); this.poe(m, u * .72, h, (1 - i) * .16, .85 * apaga(k, .7)); }, { atras: 1, at: i * 25 }); for (let i = 0; i < 12; i++) this.po(r, P.clone().add(V((R() - .5) * u, .1, .2)), V(0, 2 + R() * 1.5, 0), .18, .55, { t: -R() * d / 1400 }); }
    else if (r.prep === 'carga') { this.gesto('orbe', r, boca, d + 60, (m, k) => { boca.copy(a.centro(.6)); m.position.copy(boca); const q = u * (.15 + .75 * k * k) * (k > .9 ? 1 + (k - .9) * 4 : 1); this.poe(m, q, q, 0, k > .9 ? (1 - k) * 9 : .9); }); for (let i = 0; i < 6; i++) { const g = i * 1.047 + R() * .5; this.gesto('reta', r, boca, 260, (m, k) => { m.position.copy(boca).add(this.plan(Math.cos(g) * u * (1.1 - k * .95), Math.sin(g) * u * (1.1 - k * .95))); this.poe(m, u * .55 * (1 - k * .5), u * .09, g, Math.min(1, k * 4) * .9); }, { at: i * Math.max(0, d - 280) / 6 }); } for (let i = 0; i < 14; i++) this.po(r, boca.clone().add(V(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(u)), V(), .18, .45, { t: -R() * d / 1600, para: boca, puxa: 7 }); }
  }
  fecho(r, x, leve) {
    const u = this.tam(x, r), b = x.raiz.position.clone().setY(0), p = x.centro(.5), at = 110;
    if (r.fim === 'anel') for (let i = 0; i < 2; i++) this.gesto('anel', r, b, 520, (m, k) => { const q = u * (.5 + (2.3 - i * .7) * sai(k)); this.poe(m, q, q, i, 1 - k); }, { at: at + i * 120, chao: 1 });
    else if (r.fim === 'estilhaco') for (let i = 0, n = leve ? 5 : 9; i < n; i++) { const g = i * 6.283 / n + R() * .5, v = u * (.8 + R() * .7), t = u * (.13 + R() * .14), w = (R() - .5) * 18; this.gesto('caco', r, p, 560, (m, k) => { m.position.copy(p).add(this.plan(Math.cos(g) * v * sai(k), Math.sin(g) * v * sai(k) + .5 * u * k - 1.3 * u * k * k)); this.poe(m, t, t * 1.5, g + w * k, apaga(k, .65)); }, { at }); }
    else if (r.fim === 'fumaca') for (let i = 0, n = leve ? 3 : 5; i < n; i++) { const x0 = ((i + .5) / n - .5) * 1.1 * u, g = R() * 6; this.gesto('fumaca', r, p, 780, (m, k) => { m.position.copy(b).add(V(x0 * (1 + k * .5), .25 * u + k * .85 * u, i % 2 ? .2 : -.2)); const q = u * (.45 + .55 * sai(k)); this.poe(m, q, q, g + k * .8, .62 * Math.min(1, k * 6) * (1 - k)); }, { at: at + i * 35, atras: i % 2 }); }
    else if (r.fim === 'brilho') for (let i = 0, n = leve ? 4 : 7; i < n; i++) { const q0 = p.clone().add(this.plan((R() - .5) * 1.2 * u, (R() - .4) * 1.1 * u)), t = u * (.2 + R() * .28); this.gesto('brilho', r, q0, 360, (m, k) => { const q = t * Math.sin(k * PI); m.position.y = q0.y + k * .15; this.poe(m, q, q * 1.25, k * .8); }, { at: at + i * 55 }); }
  }
  /* tiro com o desenho da forma, com rastro; quem chama conta o tempo */
  tiro(r, de, ate, d = 340, arco = .8, tam = 1, at = 0) {
    const [nome, w, h, giro] = FORMAS[r.forma].tiro, e = tam * [.9, 1.1, 1.4][r.forca - 1], ang = this.rumo(de, ate), s = Math.cos(ang) < 0 ? -1 : 1, p = V();
    const onde = k => { p.lerpVectors(de, ate, k); p.y += Math.sin(k * PI) * arco; return p; };
    this.gesto('orbe', r, de, d, (m, k) => { m.position.copy(onde(k)); this.poe(m, e * .8, e * .8, 0, .55); }, { at });
    this.gesto(nome, r, de, d, (m, k) => { m.position.copy(onde(k)); this.poe(m, w * e, h * e, giro === 'gira' ? -s * k * 9 : ang + giro + s * Math.cos(k * PI) * arco * .35, Math.min(1, k * 8)); for (let i = 0; i < 2; i++) this.po(r, p.clone().add(V((R() - .5) * .16, (R() - .5) * .16, 0)), V(R() - .5, R() - .5, 0), .24, .28); }, { at });
  }

  /* ---- coreografia ----
     h = { fx, el, anim }. fx: corte, mordida, investida, projetil, raio, chuva, onda, explosao, cura, bencao, maldicao
     impacto(alvo, i, total) é chamado no instante do golpe em cada alvo.
     h.rot, se houver, é o roteiro: troca só o desenho; passos e golpes seguem iguais. */
  async ataca(...q) { this.agindo = (this.agindo || 0) + 1; try { await this.ataca1(...q); } finally { this.agindo--; } }
  async ataca1(a, alvos, h, impacto = () => { }) {
    if (a.colosso) { this.daVez = a; this.critico = h.crit; this.golpeD = null; this.vert = -1; return a.golpeia(alvos, h, impacto); }
    const r = leRoteiro(h.rot), el = r ? r.el : h.el || a.v.el, grande = !!r && r.forca > 2, antes = r ? FORMAS[r.forma].antes : 0, forte = grande ? 2 : h.forte ? 1 : 0, muitos = alvos.length > 2, perto = ['corte', 'mordida', 'investida'].includes(h.fx), apoio = ['cura', 'bencao'].includes(h.fx), casa = a.pos.clone(), alvo = alvos[0]; if (!alvo) return; this.quadro = POUCO ? null : perto ? [alvo] : [a, ...alvos]; const D = this.ef.plano(a, h, perto), c3 = D && perto ? this.ef.contexto(a, [alvo], impacto) : null; this.golpeD = c3 && { D, c: c3 }; /* dragão 3D: cada habilidade tem cena própria em efeitos-dragao.js */
    const meio = alvos.reduce((s, x) => s.add(x.raiz.position), V()).multiplyScalar(1 / alvos.length);
    this.daVez = a; this.critico = h.crit; a.emp = (a.emp || 0) + 1; this.vert = h.fx === 'chuva' || h.fx === 'raio' || r && (r.forma === 'chuva' || r.forma === 'raio') ? -1 : r && ['fenda', 'gelo', 'chamas'].includes(r.forma) ? 1 : 0;
    if (grande && !D && !POUCO && this.fundo.material.map) this.escurece(this.c.claro ? .5 : .42, 240); // golpe maior: o cenário apaga e as feras ficam
    const acende = () => { if (grande && (this.breu ?? 1) < 1) this.espera(160).then(() => this.escurece(1, 280)); };
    if (perto) {
      const dir = alvo.raiz.position.clone().sub(casa).setY(0), dist = dir.length(); dir.normalize(); const fim = casa.clone().addScaledVector(dir, Math.max(.4, dist - (a.d2 ? .76 + alvo.alt * .24 + a.alt * .2 : .32 + a.alt * ALCANCE[h.anim === 'Atk3' ? 1 : 0] + alvo.alt * .13)));
      const F = a.F, jeito = F.voa ? 'voo' : F.passos || F.caldeirao || F.ossos && F.ossos.corte ? 'passo' : 'pulo', pulos = Math.max(2, Math.min(3, Math.round(dist / 2.2))), tempo = jeito === 'pulo' ? pulos * 215 : jeito === 'voo' ? Math.min(680, 260 + dist * 66) : Math.min(740, 190 + dist * 78);
      if (D) D.corre && D.corre(c3, tempo + 110); else if (r) { this.prep(a, r, tempo + (grande ? 260 : 0) + 120); if (grande) await this.espera(260); }
      /* recolhe antes de partir */
      a.agacha(); await this.tween(110, k => a.raiz.position.copy(casa).addScaledVector(dir, -.22 * sai(k))); const larga = a.raiz.position.clone(), bote = fim.clone().addScaledVector(dir, .32), arma = fim.clone().addScaledVector(dir, -.3);
      a.toca('Run', .1, false, 1.15); if (this.cen && this.cen.poeira) this.cen.poeira(casa, { forca: .45 + a.peso * .4, dir: dir.clone().multiplyScalar(-.6) }); a.destaca(true); this.mira(alvo.raiz.position, POUCO ? .3 : this.retrato ? .34 : .44); await this.vai(a, larga, fim, tempo, jeito, pulos);
      /* arma o golpe recuando o corpo; o bote fecha a distância de uma vez */
      const d = a.toca(h.anim || 'Atk1', .06, true, 1.1), falta = a.tres && a.impacto || d * (h.anim === 'Atk2' ? .53 : .43); if (D && D.antes) D.antes(c3, alvo, falta); for (let i = 0; i < 4; i++) this.poeira(a, dir); a.ve.t -= 1.6;
      this.tween(falta - 90, k => a.raiz.position.lerpVectors(fim, arma, sai(Math.min(1, k * 1.5)))).then(() => this.tween(90, k => a.raiz.position.lerpVectors(arma, bote, k * k)));
      if (r && !D) { const m = Math.min(antes, falta); await this.espera(falta - m); this.forma(r, alvo, casa.clone().add(V(0, alvo.alt * .5, 0))); await this.espera(m); } else await this.espera(falta);
      if (D) { D.toca(c3, alvo); c3.hit(alvo, forte ? 1.35 : .95); }
      else if (r) this.fecho(r, alvo);
      else if (h.fx === 'corte') { this.corte(alvo.centro(), el, 0); if (h.forte) setTimeout(() => this.vivo && this.corte(alvo.centro(), el, 2.4, 3.2), 90 / this.vel); }
      else if (h.fx === 'mordida') { this.corte(alvo.centro(.75), el, 0, 2); this.corte(alvo.centro(.35), el, 3.14, 2); }
      else { this.onda(alvo.raiz.position, el, 3.4); }
      if (!D) { this.bate(a, alvo, el, forte); impacto(alvo, 0, 1); acende(); }
      /* fica um instante no golpe, o corpo devolve o tranco e só então salta de volta, sem dar as costas */
      await this.espera(130 + (grande ? 120 : 0) + (D && D.outro ? 260 : 0)); a.ve.c -= 2; await this.tween(170, k => a.raiz.position.lerpVectors(bote, arma, sai(k)));
      this.foco = null; a.agacha(); await this.espera(70); a.toca('Volta', .1); const nv = jeito === 'voo' ? 1 : a.peso > 1.5 || jeito === 'pulo' ? 2 : 1; await this.vai(a, a.raiz.position.clone(), casa, jeito === 'voo' ? tempo * .75 : nv > 1 ? 480 : 400, jeito === 'voo' ? 'voo' : 'pulo', nv, nv > 1 ? .2 : .34); a.raiz.position.copy(casa); if (c3) c3.acende(); if (this.cen && this.cen.pouso) this.cen.pouso(casa, Math.min(1.5, a.peso * .75)); a.destaca(false); a.raiz.rotation.y = a.rot; a.toca('Idle', .2);
      return;
    }
    if (!apoio) { a.olha(meio); this.mira(meio, .07); }
    if (D) return this.ef.longe(a, alvos, D, impacto);
    const c = TINTA[el], boca = a.centro(.7);
    if (!r) { const selo = this.plano(texturas().selo, TINTA[el].a, .2, true, a.raiz.position); selo.position.y = .05;
    this.tween(900, k => { selo.scale.setScalar(2.9 * Math.min(1, k * 4)); selo.rotation.z = k * 2.4; selo.material.opacity = k < .7 ? 1 : (1 - k) / .3; }).then(() => this.some(selo));
    for (let i = 0; i < 26; i++) { const p = boca.clone().add(V(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(1.5)); this.fx.solta({ p, v: V(), c: cor(i % 2 ? c.a : c.b), s: .22, t: -Math.random() * .25, d: .5, para: boca, puxa: 6 }); } }
    const d = a.toca(h.anim || (apoio ? 'Cast' : 'Atk2'), .1, true, 1.2); const arma = Math.max(300, Math.min(560, d * .45)) + (grande ? 260 : 0); if (r) this.prep(a, r, arma); const vez = a.emp, pra = meio.clone().sub(casa).setY(0).normalize(), passo = !apoio && a.vivo; if (passo) { const x0 = casa.clone().addScaledVector(pra, -.25), x1 = casa.clone().addScaledVector(pra, .5); this.tween(arma - 100, k => { if (a.emp === vez) a.raiz.position.lerpVectors(casa, x0, sai(k)); }).then(() => this.tween(100, k => { if (a.emp === vez) a.raiz.position.lerpVectors(x0, x1, k * k); })).then(() => { if (a.emp === vez) a.pousa(.6); }); } await this.espera(arma);
    if (r) await this.lanca(a, alvos, h, r, { el, boca, meio, muitos, antes, forte, apoio, impacto, acende }); else
    if (apoio) { this.clarao(a.raiz.position, el, 26); alvos.forEach((x, i) => { this.aura(x, h.fx === 'cura' ? 'vento' : el); impacto(x, i, alvos.length); }); await this.espera(620); }
    else if (h.fx === 'projetil') { let i = 0; for (const x of alvos) { const n = i++; const v = this.voo(boca, x.centro(), el).then(() => { this.bate(a, x, el, h.forte); this.onda(x.raiz.position, el, 2.2); impacto(x, n, alvos.length); }); if (n === alvos.length - 1) await v; else await this.espera(110); } }
    else if (h.fx === 'raio') { let i = 0; for (const x of alvos) { this.coluna(x.raiz.position, el); await this.espera(90); this.bate(a, x, el, true); this.onda(x.raiz.position, el, 3); impacto(x, i++, alvos.length); await this.espera(130); } }
    else if (h.fx === 'chuva') { const ps = []; for (let i = 0; i < 14; i++) { const x = alvos[i % alvos.length], ate = x.raiz.position.clone().add(V((Math.random() - .5) * 1.4, .1, (Math.random() - .5) * 1.4)); ps.push(this.espera(i * 45).then(() => this.voo(ate.clone().add(V(-1.6, 6.5, 1)), ate, el, 260, 0, .5)).then(() => { this.estouro(ate, el, 9, 3); this.treme = Math.max(this.treme, .09); })); } await this.espera(480); alvos.forEach((x, i) => { this.bate(a, x, el); impacto(x, i, alvos.length); }); await Promise.all(ps); }
    else if (h.fx === 'onda') { const de = a.raiz.position.clone(); await this.tween(420, k => { const p = de.clone().lerp(meio, k); for (let i = 0; i < 7; i++) { const l = (Math.random() - .5) * (1 + k * 4.4), q = p.clone().add(this.retrato ? V(l, 0, 0) : V(0, 0, l)); this.fx.solta({ p: q, v: V(0, 2.2 + Math.random() * 2, 0), c: cor(i % 2 ? c.a : c.b), s: .42, t: 0, d: .45, g: 6 }); } }); this.onda(meio, el, 7); alvos.forEach((x, i) => { this.bate(a, x, el); impacto(x, i, alvos.length); }); await this.espera(200); }
    else if (h.fx === 'explosao') { const m = meio.clone().setY(1.2); await this.voo(boca, m, el, 380, 1.6, .9); this.trava = .07; this.estouro(m, el, 90, 8, .34); this.onda(meio, el, 8, 620); this.clarao(m, el, 90); this.treme = .34; alvos.forEach((x, i) => { this.bate(a, x, el, true); impacto(x, i, alvos.length); }); await this.espera(260); }
    else { alvos.forEach((x, i) => { this.aura(x, 'escuridao', false); x.toca('Hit', .08, true); impacto(x, i, alvos.length); }); await this.espera(420); }
    await this.espera(grande ? 340 : 200); this.foco = null; if (passo && a.emp === vez) { const x1 = a.raiz.position.clone(); this.tween(260, k => { if (a.emp === vez) a.raiz.position.lerpVectors(x1, casa, k * k * (3 - 2 * k)); }); } a.raiz.rotation.y = a.rot; a.toca('Idle', .25); alvos.forEach(x => x.vivo && x.toca('Idle', .25)); await this.espera(180);
  }
  /* leva a fera de um ponto a outro. passo: corre; voo: sobe e mergulha; pulo: n saltos, achatando em cada queda */
  async vai(a, de, ate, tempo, jeito, n = 1, h = .24) {
    const reto = k => k < .12 ? k * k / .2256 : k > .9 ? 1 - (1 - k) * (1 - k) / .188 : .0638 + (k - .12) * 1.1348; let ja = 0;
    await this.tween(tempo, k => {
      let e = Math.min(1, reto(k)); if (jeito === 'voo') { e = k * k * (3 - 2 * k); a.sal = a.alt * .34 * Math.sin(k * PI); a.pend = -.2 * Math.cos(k * PI) * Math.sin(k * PI); }
      else if (jeito === 'pulo') { const q = Math.min(n - .0001, k * n), i = Math.floor(q), f = q - i; if (i !== ja) { ja = i; a.pousa(.8); } e = (i + f * .5 + f * f * (3 - 2 * f) * .5) / n; a.sal = a.alt * h * 4 * f * (1 - f); a.pend = -.15 * Math.cos(f * PI) * (a.at === 'Volta' ? -.6 : 1); }
      a.raiz.position.lerpVectors(de, ate, e); if (jeito === 'passo' && R() < .4) this.poeira(a); if (a.F.rastro && jeito === 'passo' && !POUCO && this.leve < 2 && k > .1 && Math.floor(k * 7) !== ja) { ja = Math.floor(k * 7); a.rastro(); }
    }); a.sal = a.pend = 0; if (jeito === 'pulo') a.pousa(1);
  }
  /* magias com roteiro: mesmo compasso de cada fx, com a forma no lugar do desenho comum */
  async lanca(a, alvos, h, r, { el, boca, meio, muitos, antes, forte, apoio, impacto, acende }) {
    const n = alvos.length, golpe = (x, i, f = forte) => { this.bate(a, x, el, f); impacto(x, i, n); this.fecho(r, x, muitos); if (i === n - 1) acende(); };
    /* espera ms e começa a forma a tempo de o golpe cair no fim da espera */
    const ate = async (ms, xs, de = boca) => { const m = Math.min(antes, ms); await this.espera(ms - m); xs.forEach(x => this.forma(r, x, de, muitos)); await this.espera(m); };
    if (apoio) { this.clarao(a.raiz.position, el, 26); alvos.forEach((x, i) => { this.forma(r, x, null, muitos); impacto(x, i, n); this.fecho(r, x, muitos); }); acende(); await this.espera(620); }
    else if (h.fx === 'projetil') { const tiros = Math.min(muitos ? 1 : 3, r.n); let i = 0; for (const x of alvos) { const k = i++; for (let j = 0; j < tiros; j++) this.tiro(r, boca, x.centro().add(V(0, j ? (j % 2 ? .25 : -.25) : 0, 0)), 340, .8 + (j % 2 ? .5 : j ? -.5 : 0), j ? .75 : 1, j * 70); const v = ate(340, [x]).then(() => golpe(x, k)); if (k === n - 1) await v; else await this.espera(110); } }
    else if (h.fx === 'raio') { let i = 0; for (const x of alvos) { await ate(90, [x]); golpe(x, i++, true); await this.espera(130); } }
    else if (h.fx === 'chuva') { const c = 6 + Math.min(4, r.n) * 2; for (let i = 0; i < c; i++) { const x = alvos[i % n], p = x.raiz.position.clone().add(V((R() - .5) * 1.5, .15, (R() - .5) * 1.2)), at = i * 560 / c; this.tiro(r, p.clone().add(V(-1.6, 6.5, 1)), p, 260, 0, .8, at); this.espera(at + 260).then(() => { if (!this.vivo) return; this.salpica(r, p, 4, 3); if (!POUCO) this.treme = Math.max(this.treme, .07); }); } await ate(480, alvos, null); alvos.forEach((x, i) => golpe(x, i)); await this.espera(340); }
    else if (h.fx === 'onda') { const de = a.raiz.position.clone().setY(.6), fim = meio.clone().setY(.6), g = this.rumo(de, fim); for (let i = 0; i < 3; i++) this.gesto('arcos', r, de, 440, (m, k) => { m.position.lerpVectors(de, fim, k); const q = 1 + k * 2.6; this.poe(m, .8 + k, q * 1.2, g, (1 - i * .25) * Math.min(1, k * 6) * apaga(k, .8)); }, { at: i * 55 }); const corre = this.tween(420, k => { const p = de.clone().lerp(fim, k); for (let i = 0; i < 5; i++) { const l = (R() - .5) * (1 + k * 4.4); this.po(r, p.clone().setY(0).add(this.retrato ? V(l, 0, 0) : V(0, 0, l)), V(0, 2.2 + R() * 2, 0), .36, .42, { g: 6 }); } }); await ate(420, alvos); await corre; alvos.forEach((x, i) => golpe(x, i)); await this.espera(200); }
    else if (h.fx === 'explosao') { const m = meio.clone().setY(1.2); this.tiro(r, boca, m, 380, 1.6, 1.5); await ate(380, alvos, m); this.trava = POUCO ? 0 : .07; this.estouro(m, el, 50, 7, .3); this.gesto('estouro', r, m, 340, (f, k) => { const q = 1.2 + (2.2 + r.forca * .7) * sai(k); this.poe(f, q, q, 1, apaga(k, .25)); }); this.gesto('anel', r, meio, 620, (f, k) => { const q = 1 + 7 * sai(k); this.poe(f, q, q, 0, 1 - k); }, { chao: 1 }); this.clarao(m, el, POUCO ? 20 : 70); alvos.forEach((x, i) => golpe(x, i, true)); if (!POUCO) this.treme = .3; await this.espera(260); }
    else { alvos.forEach((x, i) => { this.forma(r, x, null, muitos); x.toca('Hit', .08, true); impacto(x, i, n); this.fecho(r, x, muitos); }); acende(); await this.espera(420); }
  }
  /* chega perto do golpe. Com this.quadro, só quem participa dele precisa caber na tela; sem ele, todos precisam */
  mira(p, k) {
    const Q = this.quadro; if (Q && Q.length > 1) k = Math.min(.34, k * 1.9);
    const P = this.base.p.clone().lerp(p.clone().add(V(0, Q ? 2.8 : 1, 0)), k), O = this.base.o.clone().lerp(p.clone().setY(.8), k * 1.5), w = this.alvo.clientWidth || 1, h = this.alvo.clientHeight || 1, c = this.camB.clone(), pts = [];
    for (const a of Q || this.atores) if ((a.vivo || Q) && a.vaga) for (const s of [-1, 1]) for (const y of [0, 1.06]) pts.push([a.pos.clone().add(V(0, a.alt * y, 0)), s * Math.max(48, a.alt * .3 * h / 9) / w * 2, y ? 1 - 2 * 116 / h : -1 + 2 * (this.retrato ? 90 : 20) / h, y]);
    const sai1 = (q, cam) => { const n = q[0].clone().project(cam); return Math.max(0, Math.abs(n.x + q[1]) - .99) + Math.max(0, q[3] ? n.y - q[2] : q[2] - n.y); }, b0 = pts.map(q => sai1(q, this.camB) + .012);
    /* quem está na frente do alvo não pode tapar o golpe mais do que já tapava de longe */
    const T = Q && Q[Q.length - 1], tapa = cam => { if (!T || Q.length > 1) return 0; const L = x => { const b = x.pos.clone().project(cam), m = x.pos.clone().add(V(0, x.alt, 0)).project(cam); return { x: b.x, y0: b.y, y1: m.y, r: (m.y - b.y) * .42 / cam.aspect }; }, t = L(T); let s = 0; for (const o of this.atores) if (o.vivo && o.vaga && o !== T && o !== this.daVez && o.pos.distanceToSquared(cam.position) < T.pos.distanceToSquared(cam.position)) { const a = L(o), lx = Math.min(a.x + a.r, t.x + t.r * 1.5) - Math.max(a.x - a.r, t.x - t.r * 1.5), ly = Math.min(a.y1, t.y1) - t.y0; if (lx > 0 && ly > 0) s = Math.max(s, Math.min(1, lx / (t.r * 2)) * Math.min(1, ly / (t.y1 - t.y0))); } return s; }, t0 = tapa(this.camB) + .12;
    for (let q = 1; q > .05; q -= .14) { const f = { p: this.base.p.clone().lerp(P, q), o: this.base.o.clone().lerp(O, q) }; c.position.copy(f.p); c.lookAt(f.o); c.updateMatrixWorld(); if (pts.every((x, i) => sai1(x, c) <= b0[i]) && tapa(c) <= t0) { this.foco = f; return; } } this.foco = null;
  }
  poeira(a, dir) { if (this.cen && this.cen.guerra) { if (R() < .55) this.cen.poeira(a.raiz.position.clone().add(V((R() - .5) * a.alt * .6, 0, (R() - .3) * .5)), { n: 1, forca: .3, dir: V((R() - .5) * 1.6, 0, (R() - .5)).addScaledVector(dir || V(), -.7) }); return; } const l = this.c.claro, v = V((R() - .5) * .5, .4 + R() * .4, 0); if (dir) v.addScaledVector(dir, -.6 - R()); this.fx.solta({ p: a.raiz.position.clone().add(V((R() - .5) * .5, .08, (R() - .5) * .4)), v, c: l ? cor(this.c.borda).multiplyScalar(.8) : cor(this.c.chao).lerp(cor(this.c.ceu), .25).multiplyScalar(.45), s: .5, t: 0, d: .4 + (dir ? .15 : 0), f: 1.5, o: l ? .5 : .3 }); }
  /* golpe no alvo. forte: 0 comum, 1 forte, 2 força máxima; crítico soma */
  bate(a, x, el, forte) {
    const n = +forte || 0, crit = !!(this.critico && this.critico(x)), f = [.8, 1.15, 1.6][n] + (crit ? .45 : 0), m = n || crit;
    this.estouro(x.centro(), el, m ? 46 : 24, m ? 6 : 4); this.clarao(x.raiz.position, el, (m ? 50 : 24) * (POUCO ? .4 : 1)); this.tranco(a, x, el, f, this.vert || 0);
    if (m) this.plateia(x, f); if (crit) this.critica(a, x, el); this.marcaGolpe(a, x, el, n, crit);
  }
  /* toda família deixa marca no campo: luz e poeira sempre; laje partida, fuligem, água ou breu no golpe forte */
  marcaGolpe(a, x, el, n, crit) {
    const C = this.cen, p = x.raiz.position; if (!C || !C.impacto) return; const dir = p.clone().sub(a.raiz.position).setY(0).normalize(), e = a.v.el;
    C.impacto(p, { forca: [.55, .95, 1.45][n] + (crit ? .35 : 0), cor: TINTA[el].a, fogo: e === 'fogo', dir }); if (n && (e === 'agua' || e === 'escuridao')) this.ef.poca(e === 'agua' ? 1 : 2, p, 1.8 + n * .5, 3200);
  }
  /* o corpo responde: clarão no ponto do toque, pausa curta, recuo, inclinação e volta ao lugar. vert: -1 de cima, 0 de frente, 1 de baixo */
  tranco(a, x, el, f, vert = 0) {
    const dir = x.pos.clone().sub(a.raiz.position).setY(0); if (dir.lengthSq() < .01) dir.set(x.vaga && x.vaga[0] ? 1 : -1, 0, 0); dir.normalize();
    x.flash.value = POUCO ? .3 : Math.min(.42, .2 + f * .14); this.trava = Math.max(this.trava || 0, POUCO ? 0 : Math.min(.18, .06 + f * .065) / Math.max(1, this.vel * .6)); if (!POUCO) { this.treme = Math.max(this.treme, .02 + f * .09); this.soco = Math.max(this.soco || 0, f > 1 ? f * 1.7 : f * .8); /* a câmera é empurrada no rumo do golpe e volta na mola */ if (this.camV) { const e = Math.min(1.6, f) * (this.retrato ? 2 : 3); this.camV.addScaledVector(dir, e); this.olhV.addScaledVector(dir, e * .6); if (vert) this.olhV.y += vert * e * .5; } }
    const c = this.corDe(el), p = x.centro(vert < 0 ? .85 : vert > 0 ? .25 : .5).addScaledVector(dir, vert ? 0 : -x.alt * .22), g = vert < 0 ? -PI / 2 : vert > 0 ? PI / 2 : this.rumo(p, p.clone().add(dir)), t = .55 + f * .4;
    this.gesto('estouro', c, p, 170, (m, k) => { const q = t * (.5 + .9 * sai(k)); this.poe(m, q, q, g, 1 - k * k); });
    for (const s of [-.5, .1, .55]) { const w = g + s, d = this.plan(Math.cos(w), Math.sin(w)); this.gesto('reta', c, p, 190, (m, k) => { m.position.copy(p).addScaledVector(d, t * (.3 + 1.1 * sai(k))); this.poe(m, t * (1 - k * .7), t * .13, w, 1 - k); }); }
    if (!x.vivo) return; x.tr = Math.max(.7, Math.min(1.5, f)); x.toca('Hit', .04, true, f > 1.4 ? .9 : 1.15); x.leva && x.leva(f, vert);
    const n = vert ? 2 : 3 + Math.round(f * 3); for (let i = 0; i < n; i++) this.poeira(x, dir);
    const vez = x.emp = (x.emp || 0) + 1, de = x.raiz.position.clone(), ate = x.pos.clone().addScaledVector(dir, (vert ? .12 : .6) * f / (x.peso || 1) * (this.retrato ? .75 : 1));
    this.tween(380, k => { if (x.emp !== vez || !x.vivo) return; if (k < .22) x.raiz.position.lerpVectors(de, ate, sai(k / .22)); else { const q = (k - .22) / .78; x.raiz.position.lerpVectors(ate, x.pos, q * q * (3 - 2 * q)); } }).then(() => { if (x.emp === vez && x.vivo && x.at === (x.ac.Hit || 0)) x.toca('Idle', .2); });
  }
  /* golpes seguintes de uma habilidade de vários golpes: cada um vem de um lado, e quem ataca acompanha */
  revida(x, rot, j = 1, crit = 0) {
    const a = this.daVez; if (!a) return; const r = leRoteiro(rot), el = r ? r.el : a.v.el, perto = a.raiz.position.distanceTo(x.raiz.position) < 3.2;
    if (a.ve && perto) { a.ve.a += j % 2 ? 11 : -11; a.ve.x += 1.3; a.ve.c += j % 2 ? 2.5 : 4; a.gi = -a.gi; }
    const G = this.golpeD; if (G && G.c.a === a && G.D.outro) G.D.outro(G.c, x, j); else { this.estouro(x.centro(), el, 14, 4); this.cen && this.cen.impacto && this.cen.impacto(x.raiz.position, { forca: crit ? 1.1 : .5, cor: TINTA[el].a }); } if (crit) this.critica(a, x, el);
    this.tranco(a, x, el, (crit ? 1.25 : .7) + Math.min(.3, j * .08), [0, 1, -1][j % 3]);
  }
  /* os companheiros do alvo sentem o golpe forte */
  plateia(x, f) { for (const o of this.atores) if (o !== x && o.vivo && o.leva && o.vaga && x.vaga && o.vaga[0] === x.vaga[0]) this.espera(50 + o.pos.distanceTo(x.pos) * 28).then(() => o.vivo && o.at === 'Idle' && o.leva(f * .3, 0)); }
  corDe(el) { const c = TINTA[el]; return c.par = c.par || { a: cor(c.a), b: cor(c.b), sa: cor(c.a).convertLinearToSRGB(), sb: cor(c.b).lerp(cor('#fff'), .5).convertLinearToSRGB() }; }
  async cai(x) { x.vivo = false; if (x.tres) { x.emp = (x.emp || 0) + 1; x.sal = 0; x.giro = 0; this.espera(893).then(() => { if (!this.vivo || x.vivo) return; const k = x.alt / 1.9; if (this.cen && this.cen.pouso) this.cen.pouso(x.raiz.position, Math.min(2.6, 1.7 * k)); globalThis.SOM && SOM.baque && SOM.baque(1.6); this.atores.forEach(o => { if (o !== x && o.vivo && o.leva && o.pos.distanceTo(x.pos) < 4) o.leva(.3, 1); }); }); return x.cai(); } if (x.d2) return this.cai2(x); const d = x.toca('Death', .08, true, 1.2); await this.espera(Math.min(900, d)); this.estouro(x.centro(.3), x.v.el, 40, 2.6, .3); const s = x.raiz.scale.x; await this.tween(320, k => { x.raiz.scale.setScalar(s * (1 - k)); x.raiz.position.y = -k * .2; }); x.raiz.visible = false; }
  /* golpe final: a fera fica em pé e se desfaz no lugar, cada corpo do seu jeito (quedas em figura2d.js); a luta segue enquanto o resto some */
  async cai2(x) {
    const vez = x.vez = (x.vez || 0) + 1, peso = x.queda === 'Assenta'; x.toca('Death', .08, true); x.flash.value = .4; for (let i = 0; i < 3; i++) this.poeira(x);
    if (peso) this.espera(560).then(() => { if (x.vez === vez && this.vivo) { for (let i = 0; i < 7; i++) this.poeira(x); this.treme = Math.max(this.treme, POUCO ? 0 : .05); } });
    await this.espera(330); if (x.vez !== vez) return; if (x.F.caldeirao) this.salpica(this.corDe(x.v.el), x.centro(.45), 14, 2.6); else if (!peso) this.onda(x.raiz.position.clone().setY(.06), x.v.el, 1.3, 420);
    this.espera(peso ? 260 : 120).then(() => this.tween(1150, k => { if (x.vez === vez) x.som = k; })).then(() => { if (x.vez === vez) x.raiz.visible = false; }); await this.espera(300);
  }
  async volta(x) { x.vivo = true; if (x.tres) x.vezM = (x.vezM || 0) + 1; /* cancela o sumiço que ainda estava por vir */ if (x.d2) { const vez = x.vez = (x.vez || 0) + 1, s0 = x.som; x.pend = x.sal = 0; x.un.op.value = 1; x.contato.visible = true; x.sombra.scale.y = x.alt * .34; if (x.quedaV) x.queda = x.quedaV; this.tween(500, k => { if (x.vez === vez) x.som = s0 * (1 - k); }); } x.raiz.visible = true; x.raiz.scale.setScalar(1); x.raiz.position.copy(x.pos); this.coluna(x.raiz.position, 'luz'); x.toca('Win', .05, true); await this.espera(600); x.toca('Idle', .2); }
  festeja(l) { l.forEach(a => a.vivo && a.toca('Win', .2, false)); }
  /* tema, rompe, escurece, raios, anuncia e forja ficam em invocacao.js, que também tem presenteia, tiraObjeto e surge */
  /* ---- duas cenas prontas para a interface ---- */
  /* entrada do chefe: await ar.chegaChefe(a). Chame logo depois de entra(); cerca de 2 s. Cai do alto (ou mergulha), bate no chão e ruge */
  async chegaChefe(a) {
    if (a && a.colosso) return a.surge();
    if (!a || !a.vivo) return; const el = a.v.el, c = this.corDe(el), P = a.pos.clone(), voa = !!a.F.voa || a.F.tipo === 'quadru', outros = f => this.atores.forEach(x => { if (x !== a && x.vivo && x.vaga && a.vaga && x.vaga[0] !== a.vaga[0]) x.leva(f, 0); });
    a.raiz.visible = false; this.escurece(.45, 280); this.gesto('anel', c, P, 460, (m, k) => { const q = a.alt * (2.4 - 1.5 * k); this.poe(m, q, q, k, .8 * k); }, { chao: 1 }); await this.espera(430); if (!this.vivo) return;
    a.raiz.visible = true; a.toca('Desce', 0); this.mira(P, .3);
    if (POUCO) { a.som = 1; await this.tween(420, k => { a.som = 1 - k; }); }
    else { const h = 5.5; a.sal = h; await this.tween(voa ? 620 : 330, k => { const q = voa ? k * k * (3 - 2 * k) : k * k; a.sal = h * (1 - q); a.pend = voa ? .3 * Math.sin(k * PI) : 0; if (R() < .6) this.po(c, a.raiz.position.clone().add(V((R() - .5) * a.alt * .6, a.sal + R() * a.alt, 0)), V(0, 1.5, 0), .24, .45); }); }
    a.sal = a.pend = 0; if (!this.vivo) return; a.pousa(2.2); this.trava = POUCO ? 0 : .08 / Math.max(1, this.vel * .6); this.treme = POUCO ? 0 : .26; this.onda(P, el, 5.5, 620); this.espera(110).then(() => this.onda(P, el, 7.5, 760)); this.clarao(P, el, POUCO ? 20 : 60); this.salpica(c, P.clone().setY(.2), 26, 5); for (let i = 0; i < 14; i++) this.poeira(a, V(R() - .5, 0, R() - .5).normalize().multiplyScalar(2)); outros(.9);
    await this.espera(230); if (!a.vivo) return; const d = a.toca('Rugido', .05, true); await this.espera(d * .32);
    for (let i = 0; i < 3; i++) this.gesto('anel', c, a.centro(.72), 520, (m, k) => { m.position.copy(a.centro(.72)); const q = a.alt * (.3 + 2.2 * sai(k)); this.poe(m, q, q, 0, .75 * (1 - k)); }, { at: i * 120 }); if (!POUCO) this.treme = Math.max(this.treme, .13); outros(.6); a.un.desp.value = 1.2; this.tween(900, k => { a.un.desp.value = 1.2 - (1.2 - (a.v.desp ? .8 : .25)) * k; });
    await this.espera(d * .5); this.escurece(1, 320); this.foco = null; await this.espera(d * .18);
  }
  /* despertar: await ar.despertaFera(a). Cerca de 3 s. A fera se fecha em volta da luz, sobe, abre tudo e fica com o contorno aceso para sempre */
  async despertaFera(a) {
    if (!a) return; const el = a.v.el, t = TINTA[el], c = this.corDe(el), de = a.un.desp.value, alto = a.alt * .16, luz0 = this.breu ?? 1, foco0 = this.foco; this.escurece(.35, 500); if (this.modo === 'vitrine') this.foco = this.enquadra({ alt: a.alt * 1.3, F: a.F, s: a.s, v: a.v }) || foco0; a.toca('Junta', .1);
    this.gesto('anel', c, a.pos, 1150, (m, k) => { const q = a.alt * (1.9 - .7 * k); this.poe(m, q, q, k * 3, .8 * Math.min(1, k * 5)); }, { chao: 1 });
    await this.tween(1050, k => { if (!POUCO) a.sal = alto * k * k; a.un.desp.value = de + (1.5 - de) * k * k; a.pend = POUCO ? 0 : Math.sin(k * 60) * .012 * k; for (let i = 0; i < 2; i++) { const g = R() * 6.283, p = a.centro(.55), q = p.clone().add(this.plan(Math.cos(g), Math.sin(g)).multiplyScalar(a.alt * (.7 + R() * .5))); this.fx.solta({ p: q, v: V(), c: cor(R() > .5 ? t.a : t.b), s: .2, t: 0, d: .5, para: p, puxa: 7 }); } }); if (!this.vivo) return;
    a.pend = 0; a.v.desp = 1; a.flash.value = POUCO ? .4 : 1; this.trava = POUCO ? 0 : .09; this.treme = POUCO ? 0 : .12; a.toca('Abre', 0, true); this.onda(a.pos, el, 6, 800); this.coluna(a.pos, el, 460, .8); this.clarao(a.pos, el, POUCO ? 20 : 60); this.salpica(c, a.centro(.5), 44, 5.5);
    for (let i = 0; i < 8; i++) { const g = i * .785 + .3; this.gesto('reta', c, a.centro(.55), 620, (m, k) => { m.position.copy(a.centro(.55)).add(this.plan(Math.cos(g), Math.sin(g)).multiplyScalar(a.alt * (.5 + .7 * sai(k)))); this.poe(m, a.alt * .7 * (1 - k * .6), a.alt * .07, g, 1 - k); }, { atras: 1 }); }
    for (let i = 0; i < 6; i++) { const q = a.centro(.55).add(this.plan((R() - .5) * a.alt, (R() - .5) * a.alt)); this.gesto('brilho', c, q, 480, (m, k) => { const s = a.alt * .28 * Math.sin(k * PI); this.poe(m, s, s * 1.3, k); }, { at: 220 + i * 110 }); }
    await this.tween(1250, k => { a.un.desp.value = 1.5 - .7 * k; if (!POUCO) a.sal = alto * (k < .75 ? 1 + .1 * Math.sin(k * 9) : (1 - (k - .75) * 4) ** .7); }); a.sal = 0; if (!this.vivo) return; if (!POUCO) a.pousa(.7); this.escurece(luz0, 500); this.foco = this.modo === 'vitrine' ? this.enquadra(a) || foco0 : foco0; await this.espera(420); if (a.at === 'Abre') a.toca('Idle', .2);
  }
}
poeEfeitos(Arena);
poeInvocacao(Arena, { tela, texturas, TINTA, POUCO });
