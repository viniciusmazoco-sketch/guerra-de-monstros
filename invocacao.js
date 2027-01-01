/* Farol das Feras: a invocação e os prêmios em 3D (pergaminhos, raios, estrelas, revelação, objetos).
   arena3d.js chama poeInvocacao(Arena, ferramentas) uma vez; daqui saem os métodos tema, rompe, escurece, raios, anuncia, forja,
   presenteia, tiraObjeto, surge, presagia, palanque e zera. Os símbolos vêm de globalThis.SIMBOLO (cenas.js). */
import * as THREE from 'three';

const { sin, cos, PI, random: R, min, max, abs, floor } = Math, TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cor = c => new THREE.Color(c);
const lim = (x, a = 0, b = 1) => max(a, min(b, x)), mist = (a, b, k) => a + (b - a) * k, sai = k => 1 - (1 - k) ** 3, suave = k => k * k * (3 - 2 * k), salto = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
/* som.js e enfeite: sem ele, ou com a cena apressada, segue calado */
const som = (A, n, ...a) => { const s = globalThis.SOM; if (s && typeof s[n] === 'function' && (A.vel < 10 || n === 'surge')) try { s[n](...a); } catch { } };
let Z = null; // ferramentas de arena3d.js: tela, texturas, TINTA, POUCO

/* ---- guardados: desenhados uma vez, soltos da placa de vídeo quando a cena fecha ---- */
const TX = new Map(), GE = new Map();
const tex = (n, f) => { if (!TX.has(n)) TX.set(n, f()); return TX.get(n); };
const geo = (n, f) => { if (!GE.has(n)) { const g = f(); g.userData.fica = 1; GE.set(n, g); } return GE.get(n); };
const CR = new Map(), crua = c => { if (!CR.has(c)) CR.set(c, cor(c).convertLinearToSRGB()); return CR.get(c); }; // cor direta para os shaders
const sorte = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---- pergaminhos: papel, tinta, metal, fita, lacre e pontas de cada um ---- */
const ROLO = {
  mistico:   { papel: '#f8c8d3', tinta: '#8a2f5e', metal: '#d98762', fita: '#8b2459', lacre: '#c23a7c', ponta: 'redonda', jeito: 'folhas' },
  fogo:      { papel: '#e9b67c', tinta: '#8a1d08', metal: '#8d5a48', fita: '#7d1a10', lacre: '#d63a18', ponta: 'chama', jeito: 'queimado' },
  agua:      { papel: '#aadff4', tinta: '#0f4a86', metal: '#c3d4e4', fita: '#14539a', lacre: '#2a86dd', ponta: 'gota', jeito: 'ondas' },
  vento:     { papel: '#d2ec9c', tinta: '#2f6b2a', metal: '#c2b95e', fita: '#2f7540', lacre: '#58ab3f', ponta: 'broto', jeito: 'folhas' },
  luzesc:    { papel: '#f6ecd4', papel2: '#2a2140', tinta: '#a8812e', tinta2: '#c7a6ff', metal: '#efd9a0', metal2: '#57468c', fita: '#4a3a78', lacre: '#efe2bd', ponta: 'cristal', jeito: 'meio' },
  total:     { papel: '#fdeabb', tinta: '#8a6420', metal: '#f0b944', fita: '#a82f3a', lacre: '#f0b944', ponta: 'cristal', jeito: 'cinco' },
  estrelado: { papel: '#26306a', tinta: '#ffd98a', metal: '#f0c25a', fita: '#d9a233', lacre: '#f0b944', ponta: 'estrela', jeito: 'noite' },
  farol:     { papel: '#ffe193', tinta: '#a83a1c', metal: '#ffc545', fita: '#c4342a', lacre: '#d8402c', ponta: 'lanterna', jeito: 'raios' }
};
const CINCO = ['#ff5a26', '#2f9bff', '#59c94a', '#ffe08a', '#8d49e8'], ELS = { luzesc: ['luz', 'escuridao'], total: ['fogo', 'agua', 'vento', 'luz', 'escuridao'], fogo: ['fogo'], agua: ['agua'], vento: ['vento'] };
const simb = k => (globalThis.SIMBOLO && globalThis.SIMBOLO[k]) || { cor: '#ffb27a', cor2: '#ffe9cf', f: 'M24 4L44 24L24 44L4 24Z', l: '', w: 2 };
/* desenha o símbolo no meio de (x, y) com o tamanho t */
function grava(g, k, x, y, t, c) { const s = simb(k); g.save(); g.translate(x - t / 2, y - t / 2); g.scale(t / 48, t / 48); g.fillStyle = g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; if (s.f) g.fill(new Path2D(s.f), 'evenodd'); if (s.l) { g.lineWidth = s.w || 3; g.stroke(new Path2D(s.l)); } g.restore(); }

function papelBase(g, w, h, r, semente) {
  const rnd = sorte(semente), noite = r.jeito === 'noite';
  g.fillStyle = r.papel; g.fillRect(0, 0, w, h); if (r.papel2) { const m = g.createLinearGradient(w * .46, 0, w * .54, 0); m.addColorStop(0, r.papel2 + '00'); m.addColorStop(1, r.papel2); g.fillStyle = m; g.fillRect(0, 0, w, h); }
  for (let i = 0; i < 46; i++) { const x = rnd() * w, y = rnd() * h, q = 24 + rnd() * 90, m = g.createRadialGradient(x, y, 0, x, y, q), c = rnd() > .5 ? '255,255,255' : noite ? '10,8,40' : '96,58,22'; m.addColorStop(0, `rgba(${c},${.05 + rnd() * .09})`); m.addColorStop(1, `rgba(${c},0)`); g.fillStyle = m; g.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h, a = (rnd() - .5) * .5, l = 5 + rnd() * 24; g.strokeStyle = rnd() > .45 ? `rgba(${noite ? '190,205,255' : '92,56,24'},${.04 + rnd() * .1})` : `rgba(255,255,255,${.05 + rnd() * .13})`; g.lineWidth = .6 + rnd(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * l * .5, y + sin(a) * l * .5 + (rnd() - .5) * 5, x + cos(a) * l, y + sin(a) * l); g.stroke(); }
  for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(${noite ? '255,240,200' : '80,44,16'},${noite ? .25 + rnd() * .7 : .08 + rnd() * .2})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, .5 + rnd() * (noite ? 1.7 : 1.3), 0, 7); g.fill(); }
  const b = r.jeito === 'queimado' ? ['rgba(30,8,2,.95)', 'rgba(110,34,6,.55)', 46] : noite ? ['rgba(8,8,34,.8)', 'rgba(8,8,34,.2)', 40] : ['rgba(92,52,18,.5)', 'rgba(92,52,18,.14)', 34];
  for (const lado of [0, 1]) { const q = g.createLinearGradient(lado ? w : 0, 0, lado ? w - b[2] : b[2], 0); q.addColorStop(0, b[0]); q.addColorStop(.35, b[1]); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  if (r.jeito === 'queimado') for (let i = 0; i < 60; i++) { const l = rnd() > .5, x = l ? rnd() * 16 : w - rnd() * 16, y = rnd() * h, q = 6 + rnd() * 16; g.fillStyle = `rgba(26,8,2,${.3 + rnd() * .5})`; g.beginPath(); g.arc(x, y, q * .6, 0, 7); g.fill(); }
}
/* moldura: cada pergaminho tem o seu desenho de beira */
function moldura(g, w, h, r, c) {
  const m = 34; g.save(); g.strokeStyle = g.fillStyle = c; g.lineWidth = 4; g.strokeRect(m, m, w - m * 2, h - m * 2); g.lineWidth = 1.6; g.strokeRect(m + 9, m + 9, w - m * 2 - 18, h - m * 2 - 18);
  for (const [x, y, a] of [[m, m, 0], [w - m, m, 1], [w - m, h - m, 2], [m, h - m, 3]]) { g.save(); g.translate(x, y); g.rotate(a * PI / 2); g.lineWidth = 3; g.beginPath(); g.moveTo(16, 62); g.quadraticCurveTo(18, 18, 62, 16); g.moveTo(16, 44); g.arc(28, 28, 11, PI, PI * 2.4); g.stroke(); g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -9); g.lineTo(9, 0); g.lineTo(0, 9); g.fill(); g.restore(); }
  g.lineWidth = 2.6; const n = 9; for (let i = 0; i < n; i++) for (const y of [m + 27, h - m - 27]) { const x = w * .27 + i * w * .46 / (n - 1); g.beginPath();
    if (r.jeito === 'ondas') { g.moveTo(x - 11, y); g.quadraticCurveTo(x - 5, y - 9, x, y); g.quadraticCurveTo(x + 5, y + 9, x + 11, y); g.stroke(); } else if (r.jeito === 'folhas') { g.moveTo(x - 9, y + 5); g.quadraticCurveTo(x - 4, y - 8, x + 9, y - 5); g.quadraticCurveTo(x + 4, y + 8, x - 9, y + 5); g.fill(); }
    else if (r.jeito === 'queimado') { g.moveTo(x - 6, y + 7); g.quadraticCurveTo(x - 6, y - 2, x + 1, y - 9); g.quadraticCurveTo(x + 8, y, x + 5, y + 7); g.fill(); } else if (r.jeito === 'cinco') { g.fillStyle = CINCO[i % 5]; g.arc(x, y, 5.5, 0, 7); g.fill(); } else { g.moveTo(x, y - 8); g.lineTo(x + 4, y); g.lineTo(x, y + 8); g.lineTo(x - 4, y); g.fill(); } }
  g.restore();
}
/* o papel guarda a propria cor: a cena da a forca da luz, nao o tom */
const papelLuz = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'vec3 lz0=outgoingLight-totalEmissiveRadiance;float fz=clamp(dot(lz0,vec3(.333))/max(.02,dot(diffuseColor.rgb,vec3(.333))),.8,1.12);outgoingLight=mix(lz0,diffuseColor.rgb*fz,.9)+totalEmissiveRadiance;\n#include <opaque_fragment>'); }; return m; };
const FW = 460, FH = 600;
const folhaT = k => tex('folha:' + k, () => Z.tela(FW, FH, g => {
  const r = ROLO[k]; papelBase(g, FW, FH, r, 11); const um = c => { moldura(g, FW, FH, r, c); grava(g, k, FW / 2, FH / 2, 250, c); };
  g.globalAlpha = .82; if (r.tinta2) for (const [x, c] of [[0, r.tinta], [FW / 2, r.tinta2]]) { g.save(); g.beginPath(); g.rect(x, 0, FW / 2, FH); g.clip(); um(c); g.restore(); } else um(r.tinta); }));
const brasaT = k => tex('brasa:' + k, () => Z.tela(FW, FH, g => {
  const s = simb(k), r = ROLO[k]; g.fillStyle = '#000'; g.fillRect(0, 0, FW, FH); g.shadowColor = s.cor; g.shadowBlur = 26; grava(g, k, FW / 2, FH / 2, 250, s.cor); g.shadowBlur = 10; grava(g, k, FW / 2, FH / 2, 250, s.cor); g.shadowBlur = 4; g.globalAlpha = .75; grava(g, k, FW / 2, FH / 2, 250, s.cor2); g.globalAlpha = .45; g.shadowBlur = 12; moldura(g, FW, FH, r, s.cor);
  if (r.jeito === 'cinco') { g.globalAlpha = 1; g.shadowBlur = 0; g.globalCompositeOperation = 'multiply'; const q = g.createConicGradient(-PI / 2 - PI / 5, FW / 2, FH / 2); CINCO.forEach((c, i) => { q.addColorStop(i / 5 + .02, c); q.addColorStop(i / 5 + .18, c); }); g.fillStyle = q; g.beginPath(); g.arc(FW / 2, FH / 2, 150, 0, 7); g.arc(FW / 2, FH / 2, 46, 7, 0, true); g.fill(); } }));
const roloT = k => tex('rolo:' + k, () => { const t = Z.tela(256, 512, g => { papelBase(g, 256, 512, ROLO[k], 23); for (let i = 0; i < 3; i++) { const y = 60 + i * 170, q = g.createLinearGradient(0, y, 0, y + 14); q.addColorStop(0, 'rgba(50,24,6,0)'); q.addColorStop(.8, 'rgba(50,24,6,.45)'); q.addColorStop(1, 'rgba(255,255,255,.25)'); g.fillStyle = q; g.fillRect(0, y, 256, 14); } }); t.center.set(.5, .5); t.rotation = PI / 2; return t; });
const espiralT = k => tex('espiral:' + k, () => Z.tela(128, 128, g => { const r = ROLO[k]; g.fillStyle = r.papel; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = 2.2; g.beginPath(); for (let i = 0; i < 260; i++) { const a = i / 260 * TAU * 6, q = 8 + i / 260 * 56; g[i ? 'lineTo' : 'moveTo'](64 + cos(a) * q, 64 + sin(a) * q); } g.stroke(); const m = g.createRadialGradient(64, 64, 10, 64, 64, 64); m.addColorStop(0, 'rgba(40,18,6,.55)'); m.addColorStop(.5, 'rgba(40,18,6,.1)'); m.addColorStop(1, 'rgba(40,18,6,.35)'); g.fillStyle = m; g.fillRect(0, 0, 128, 128); }));
/* esfera pintada: dá brilho de metal, cera e joia sem luz extra (matcap) */
const mateT = (tipo, c) => tex(`mate:${tipo}:${c}`, () => Z.tela(128, 128, g => {
  const h = (a, b, k) => '#' + cor(a).lerp(cor(b), k).getHexString(), claro = h(c, '#ffffff', .72), meio = c, esc = h(c, '#140a14', .72);
  g.fillStyle = esc; g.fillRect(0, 0, 128, 128); const m = g.createRadialGradient(46, 38, 2, 60, 58, 68);
  if (tipo === 'metal') { m.addColorStop(0, '#fff'); m.addColorStop(.14, claro); m.addColorStop(.4, meio); m.addColorStop(.62, h(c, '#140a14', .5)); m.addColorStop(.74, esc); m.addColorStop(.86, h(c, '#ffffff', .12)); m.addColorStop(1, esc); }
  else if (tipo === 'joia') { m.addColorStop(0, '#fff'); m.addColorStop(.1, h(c, '#ffffff', .5)); m.addColorStop(.32, h(c, '#140a14', .3)); m.addColorStop(.7, meio); m.addColorStop(.92, claro); m.addColorStop(1, meio); }
  else if (tipo === 'pedra') { m.addColorStop(0, h(c, '#ffffff', .32)); m.addColorStop(.5, meio); m.addColorStop(1, esc); }
  else { m.addColorStop(0, claro); m.addColorStop(.18, h(c, '#ffffff', .22)); m.addColorStop(.55, meio); m.addColorStop(1, h(c, '#140a14', .55)); }
  g.fillStyle = m; g.beginPath(); g.arc(64, 64, 66, 0, 7); g.fill(); g.globalAlpha = .55; g.strokeStyle = claro; g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 55, .25, 1.25); g.stroke(); }));
const mate = (tipo, c, q = {}) => new THREE.MeshMatcapMaterial({ matcap: mateT(tipo, c), ...q });
const lacreT = k => tex('lacre:' + k, () => { const t = Z.tela(192, 192, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 192, 192); g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 5; g.beginPath(); g.arc(96, 96, 74, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(96, 96, 70, 0, 7); g.stroke(); grava(g, k, 94, 94, 104, 'rgba(0,0,0,.6)'); grava(g, k, 98, 99, 104, 'rgba(255,255,255,1)'); grava(g, k, 96, 96.5, 104, 'rgba(70,10,10,.42)'); }); t.repeat.set(1.9, 1.9); t.offset.set(.5, .5); return t; });
/* círculo do chão, com o símbolo do pergaminho no meio */
const circuloT = k => tex('circulo:' + k, () => Z.tela(512, 512, g => { g.translate(256, 256); g.strokeStyle = g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 9; for (const [r, l] of [[242, 6], [226, 2], [168, 3], [158, 1.5]]) { g.lineWidth = l; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.lineCap = 'round'; for (let i = 0; i < 36; i++) { g.save(); g.rotate(i * PI / 18); if (i % 3) { g.lineWidth = 2; g.beginPath(); g.moveTo(180, 0); g.lineTo(i % 3 === 1 ? 204 : 196, 0); g.stroke(); } else { g.beginPath(); g.moveTo(176, 0); g.lineTo(196, 7); g.lineTo(216, 0); g.lineTo(196, -7); g.fill(); } g.restore(); } if (k !== '_') grava(g, k, 0, 0, 200, '#fff'); else { g.lineWidth = 3; for (let j = 0; j < 2; j++) { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + j * PI / 4; g[i ? 'lineTo' : 'moveTo'](cos(a) * 158, sin(a) * 158); } g.closePath(); g.stroke(); } } }));

const PONTA = {
  redonda: [[.05, 0], [.1, .02], [.1, .05], [.055, .075], [.06, .1], [.125, .15], [.15, .21], [.12, .28], [.05, .33], [.0, .35]],
  chama: [[.05, 0], [.12, .02], [.12, .05], [.06, .08], [.11, .13], [.135, .19], [.09, .27], [.045, .35], [.0, .45]],
  gota: [[.05, 0], [.1, .015], [.06, .05], [.08, .09], [.135, .17], [.15, .23], [.12, .29], [.06, .325], [.0, .335]],
  broto: [[.05, 0], [.12, .03], [.05, .08], [.11, .13], [.06, .19], [.09, .24], [.055, .32], [.0, .39]],
  cristal: [[.06, 0], [.12, .03], [.12, .07], [.07, .1], [.15, .2], [.09, .33], [.0, .42]],
  estrela: [[.05, 0], [.11, .02], [.11, .05], [.05, .08], [.07, .11], [.07, .14], [.04, .16], [.0, .17]],
  lanterna: [[.05, 0], [.14, .02], [.14, .055], [.09, .07], [.09, .21], [.15, .225], [.12, .27], [.03, .36], [.0, .39]]
};
const torno = (n, ps, seg = 28) => geo(n, () => new THREE.LatheGeometry(ps.map(p => new THREE.Vector2(...p)), seg));
const estrelaG = () => geo('estrela', () => { const ps = [...Array(10)].map((_, i) => { const r = i % 2 ? .44 : 1, a = i * PI / 5; return [sin(a) * r, cos(a) * r]; }), v = []; ps.forEach((p, i) => { const q = ps[(i + 1) % 10]; v.push(0, 0, .3, ...q, 0, ...p, 0, 0, 0, -.3, ...p, 0, ...q, 0); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; });
const extruda = (n, f, d, b = .02, seg = 2) => geo(n, () => new THREE.ExtrudeGeometry(f(), { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: seg, curveSegments: 18 }));
const voltaP = () => geo('voltaP', () => new THREE.TorusGeometry(.064, .013, 8, 20));
/* luz de queda macia, sem beira */
const luzT = () => tex('luz', () => Z.tela(128, 128, g => { const m = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const k = i / 12, v = floor(Math.exp(-k * k * 7) * (1 - k * k) * 255); m.addColorStop(k, 'rgb(' + [v, v, v] + ')'); } g.fillStyle = m; g.fillRect(0, 0, 128, 128); }));
const formaDe = ps => new THREE.Shape(ps.map(p => new THREE.Vector2(...p)));

/* O rolo: dois rolos de papel com hastes, fita e lacre. abre(0..1) desenrola a folha com o símbolo */
class Rolo {
  constructor(k) {
    k = ROLO[k] ? k : 'mistico'; const r = this.r = ROLO[k], s = simb(k); this.k = k; this.g = new THREE.Group(); this.a = 0; this.brasa = 0; this.alvo = 0; this.t = R() * 9;
    const papel = papelLuz(new THREE.MeshStandardMaterial({ map: roloT(k), roughness: .92, bumpMap: roloT(k), bumpScale: 1.2 })), fim = papelLuz(new THREE.MeshStandardMaterial({ map: espiralT(k), roughness: 1 })), haste = mate('cera', '#4a2622');
    const poe = (pai, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; pai.add(o); return o; };
    this.rolos = [1, -1].map(() => { const g = new THREE.Group(), miolo = new THREE.Group(); g.add(miolo); this.g.add(g); const c = poe(miolo, geo('cil', () => new THREE.CylinderGeometry(1, 1, 1, 40, 1, true)), papel); c.rotation.z = PI / 2; c.scale.set(.19, 1.26, .19); const cp = [1, -1].map(l => { const d = poe(miolo, geo('disco', () => new THREE.CircleGeometry(1, 32)), fim, l * .63); d.rotation.y = l * PI / 2; return d; });
      const h = poe(g, geo('haste', () => new THREE.CylinderGeometry(.05, .05, 1.5, 14)), haste); h.rotation.z = PI / 2;
      for (const l of [1, -1]) { const metal = mate('metal', l < 0 || !r.metal2 ? r.metal : r.metal2, { flatShading: r.ponta === 'cristal' }), p = poe(g, torno('ponta:' + r.ponta, PONTA[r.ponta], r.ponta === 'cristal' ? 6 : 26), metal, l * .7); p.rotation.z = -l * PI / 2; const an = poe(g, geo('anelR', () => new THREE.TorusGeometry(.1, .026, 10, 28)), metal, l * .67); an.rotation.y = PI / 2;
        if (r.ponta === 'estrela') { const e = poe(g, estrelaG(), metal, l * .98); e.scale.setScalar(.15); } else { const j = poe(g, geo('conta', () => new THREE.SphereGeometry(.05, 14, 10)), mate('joia', l < 0 && r.papel2 ? '#ffe08a' : r.papel2 ? '#9a5cff' : s.cor), l * (r.ponta === 'lanterna' ? .84 : .74 + PONTA[r.ponta][PONTA[r.ponta].length - 1][1])); if (r.ponta === 'lanterna') j.scale.setScalar(1.9); } }
      return { g, miolo, c, cp }; });
    this.fm = new THREE.MeshStandardMaterial({ map: folhaT(k), emissiveMap: brasaT(k), emissive: '#ffffff', emissiveIntensity: 0, roughness: .9, side: THREE.DoubleSide, bumpMap: folhaT(k), bumpScale: .8 });
    this.fg = new THREE.PlaneGeometry(1.18, 1, 6, 28); this.folha = poe(this.g, this.fg, this.fm); this.folha.frustumCulled = false;
    /* fita com as duas pontas e o lacre partido em dois */
    this.fita = new THREE.Group(); this.g.add(this.fita); const mf = this.mf = new THREE.MeshStandardMaterial({ color: r.fita, roughness: .55, side: THREE.DoubleSide, transparent: true });
    poe(this.fita, geo('laco', () => { const v = [], ix = [], ps = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; ps.push([.19 + sin(a) * .204, cos(a) * .204]); } for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; ps.push([-.19 - sin(a) * .204, -cos(a) * .204]); } ps.push(ps[0]); ps.forEach(([y, z], i) => { v.push(-.075, y, z, .075, y, z); if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }), mf);
    for (const l of [-1, 1]) { const p = poe(this.fita, geo('tira', () => new THREE.ExtrudeGeometry(formaDe([[-.055, 0], [.055, 0], [.075, -.5], [0, -.43], [-.075, -.5]]), { depth: .012, bevelEnabled: false })), mf, l * .05, -.03, .225); p.rotation.set(-.1, 0, l * .3); }
    const zz = [[0, .25], [.045, .15], [-.04, .06], [.035, -.04], [-.045, -.13], [0, -.25]], borda = i => .252 + .014 * sin(i * 5.3) + .012 * sin(i * 2.1 + 1), arco = (de, ate) => [...Array(17)].map((_, i) => { const a = mist(de, ate, i / 16), q = borda(a); return [cos(a) * q, sin(a) * q]; });
    const cera = mate('cera', r.lacre, { map: lacreT(k) }); this.lacre = [1, -1].map(l => poe(this.g, extruda('lacre' + l, () => formaDe(l > 0 ? [...arco(-PI / 2, PI / 2).slice(1, -1), ...zz] : [...arco(PI / 2, PI * 1.5).slice(1, -1), ...[...zz].reverse()]), .035, .02), cera, 0, 0, .215));
    papelLuz(this.fm); papelLuz(this.mf); this.abre(0); this.g.rotation.z = .08;
  }
  abre(a) {
    this.a = a; const H = max(.001, a * 1.5), r = mist(.19, .1, sai(a)), y = H / 2 + r * (1 - a * .5); this.folha.visible = a > .01;
    this.rolos.forEach((o, i) => { const l = i ? -1 : 1; o.g.position.y = l * y; o.c.scale.set(r, 1.26, r); o.cp.forEach(d => d.scale.setScalar(r)); o.miolo.rotation.x = l * a * 5.5; });
    this.H = H; this.onda();
  }
  onda() { if (this.a <= .01) return; const P = this.fg.attributes.position, U = this.fg.attributes.uv; for (let i = 0; i < P.count; i++) { const k = floor(i / 7) / 28, y = (.5 - k) * this.H; P.setY(i, y); U.setY(i, .5 + y / 1.5 * .995); P.setZ(i, sin(k * PI) * .07 * this.a + sin(k * 7 + this.t * 2.2) * .016 * sin(k * PI) * this.a); } P.needsUpdate = U.needsUpdate = true; this.fg.computeVertexNormals(); }
  passo(dt) { this.t += dt; this.brasa += (this.alvo - this.brasa) * (1 - Math.exp(-dt * 7)); this.fm.emissiveIntensity = this.brasa * (1 + .14 * sin(this.t * 5)); this.onda(); }
}

/* ---- raios de energia: fita com ramos, que nasce fina, engrossa, treme e se apaga afinando ---- */
const NT = 32, NR = 8, RM = 5, VMAX = (NT + 1) * 2 + RM * (NR + 1) * 2;
const matRaio = () => new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, cab: { value: 0 }, op: { value: 1 }, fio: { value: 1 }, negro: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: 'attribute vec4 q;varying vec4 w;void main(){w=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 a,b;uniform float cab,op,fio,negro;varying vec4 w;void main(){float d=abs(w.y),e=max(w.w*smoothstep(-.02,.16,w.z),.06);
  float miolo=exp(-pow(d/(.022+.085*fio*e),2.)),meio=exp(-pow(d/(.05+.24*fio),2.)),halo=pow(max(0.,1.-d),3.)*.5*fio;
  float v=op*(1.-smoothstep(cab-.14,cab,w.x))*smoothstep(0.,.1,w.z)*(1.-smoothstep(.7,1.,w.z));
  vec3 c=a*(halo+meio*.85)*(.35+.65*e)+mix(b,vec3(1.),.55)*miolo*(1.-negro);c+=b*(1.-smoothstep(.0,.16,abs(w.x-cab+.1)))*meio*.8;c*=1.-negro*miolo*.95;
  gl_FragColor=vec4(c*v,max(miolo*negro,meio*.3)*v);}` });
/* luz por trás: fios que viram raios. disco = eclipse */
const matAurora = () => new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 0 }, fino: { value: 0 }, disco: { value: 0 }, a: { value: cor('#fff') }, b: { value: cor('#fff') } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float t,k,fino,disco;uniform vec3 a,b;varying vec2 u;void main(){float r=length(u),n=atan(u.y,u.x),p=mix(70.,7.,fino);
  float f=pow(.5+.5*sin(n*5.+t*.35),p)+.8*pow(.5+.5*sin(n*8.-t*.5+2.),p*1.2)+.6*pow(.5+.5*sin(n*13.+t*.6+4.),p*1.5)+.4*pow(.5+.5*sin(n*21.-t*.3),p*2.);
  float al=mix(.18,1.,sqrt(k)),q=max(0.,1.-r/al);q*=q;float rs=.3+.11*sin(n*3.+t)+.0;vec3 c=mix(a,b,q)*f*q*1.15+a*q*.35+b*exp(-r*r*mix(60.,20.,k))*.8;c*=smoothstep(0.,.12,k);
  float d=smoothstep(.245,.23,r)*disco,cr=exp(-max(0.,r-.235)*13.)*disco*(.8+.2*sin(n*9.+t*2.));c=mix(c,vec3(0.),d)+(a*1.3+b*.5*exp(-max(0.,r-.235)*50.))*cr*(1.-d);
  c*=1.-smoothstep(.9,1.,r);gl_FragColor=vec4(c,max(d,cr*.35*disco));}` });

const CORES = { 3: [['#6fb4ff', '#ffffff']], 4: [['#ffc92e', '#fff3b8'], ['#2f8dff', '#cfe9ff']], 5: [['#9a2cff', '#e6b0ff'], ['#c24dff', '#f3d0ff']] };
class Magia {
  constructor(A) {
    this.A = A; this.t = 0; this.g = new THREE.Group(); A.s.add(this.g); this.geo = new THREE.PlaneGeometry(1, 1); this.raios = []; this.livres = []; this.pls = []; this.vagos = []; this.tremor = 0; this.est = []; this.meta = { k: 0, fino: 0, disco: 0 };
    const m = this.au = new THREE.Mesh(this.geo, matAurora()); m.renderOrder = -2.4; m.position.set(0, 1.15, -.95); m.scale.setScalar(5.6); m.visible = false; m.frustumCulled = false; this.g.add(m);
    this.fl = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); this.fl.renderOrder = 60; this.fl.visible = false; this.fl.frustumCulled = false; this.g.add(this.fl);
  }
  fim() { this.geo.dispose(); this.raios.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); this.pls.forEach(m => m.material.dispose()); this.au.material.dispose(); this.fl.material.dispose(); this.est.forEach(e => e.m.material.dispose()); this.circ && this.circ.material.dispose(); this.A.s.remove(this.g); }
  passo(dt) {
    const A = this.A, u = this.au.material.uniforms, s = 1 - Math.exp(-dt * (this.meta.v || 6)); this.t += dt; u.t.value += dt; for (const n of ['k', 'fino', 'disco']) u[n].value += (this.meta[n] - u[n].value) * s;
    if (this.meta.a) { u.a.value.lerp(crua(this.meta.a), s); u.b.value.lerp(crua(this.meta.b), s); } this.au.visible = u.k.value > .01 || u.disco.value > .01; this.au.quaternion.copy(A.cam.quaternion);
    if (this.circ) { this.circ.rotation.z += dt * (.25 + this.tremor * 14); this.circ.material.opacity += ((this.circF || 0) - this.circ.material.opacity) * min(1, dt * 4); }
    if (this.tremor > 0 && !Z.POUCO) A.treme = max(A.treme, this.tremor); if (this.vivo) this.vivo(dt);
    if (A.rolo) { A.rolo.passo(dt); if (this.tremor > 0 && !Z.POUCO) A.rolo.g.position.set((R() - .5) * this.tremor * .9, (R() - .5) * this.tremor * .9, 0); }
    for (const e of this.est) if (e.on) { e.m.rotation.y = sin(this.t * 1.7 + e.i) * .35; e.m.position.y = e.y + sin(this.t * 2 + e.i * .8) * .018; }
    if (this.sinal && R() < dt * 2.2) { const a = R() * TAU, o = V(cos(a) * .3, 1.1 + sin(a) * .25, .4); this.raio(o, o.clone().add(V((R() - .5) * 1.1, (R() - .3) * .8, 0)), { c: CORES[5][0], larg: .16, ramos: 1, d: 520, fio: [.1, .35], op: .8 }); }
  }
  /* monta na placa, enquanto o pergaminho desce, tudo o que a revelação vai usar */
  aquece() { if (this.quente) return; this.quente = 1; const A = this.A, X = Z.texturas(), g = new THREE.Group(), pl = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ map: X.ponto, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); this.pls.push(pl); this.vagos.push(pl); const ra = [this.novoRaio(), this.novoRaio()]; this.livres.push(...ra); for (let i = 0; i < 5; i++) this.est[i] = this.est[i] || { i, m: new THREE.Mesh(estrelaG(), mate('metal', '#ffc53d', { flatShading: true })) }; g.add(pl, ...ra, this.est[0].m); this.au.visible = this.fl.visible = true; A.r.compile(this.g, A.cam, A.s); A.r.compile(g, A.cam, A.s); this.fl.visible = false; g.clear(); [luzT(), X.ponto, X.anel, X.feixe, circuloT('_'), mateT('metal', '#ffc53d')].forEach(t => A.r.initTexture(t)); }
  brilha(q) { Object.assign(this.meta, { v: 6, disco: 0 }, q); }
  /* um clarão que cobre a tela e baixa macio */
  async clarao(c, f, d) { const m = this.fl, cam = this.A.cam, vez = this.fv = (this.fv || 0) + 1; if (Z.POUCO) f *= .35; m.material.color.set(c); m.visible = true; await this.A.tween(d, k => { if (vez !== this.fv) return; m.quaternion.copy(cam.quaternion); m.position.copy(cam.position).add(V(0, 0, -1).applyQuaternion(cam.quaternion)); m.scale.set(cam.aspect * 1.6, 1.6, 1); m.material.opacity = f * (k < .12 ? k / .12 : (1 - (k - .12) / .88) ** 2); }); if (vez === this.fv) m.visible = false; }
  /* figura solta de luz por d ms, reaproveitada */
  async pinta(t, c, p, d, f, { chao = 0, ordem = 2, fundo = 0 } = {}) {
    const A = this.A; if (!A.vivo || this.pls.length - this.vagos.length > 40) return; let m = this.vagos.pop(); if (!m) { m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); m.frustumCulled = false; this.pls.push(m); }
    if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } m.material.color.set(c); m.material.depthTest = !!(chao || fundo); m.renderOrder = chao || fundo ? -2.3 : ordem; m.position.copy(p); if (chao) { m.rotation.set(-PI / 2, 0, R() * 6); m.position.y = .05; } else m.quaternion.copy(A.cam.quaternion); f(m, 0); this.g.add(m); await A.tween(d, k => f(m, k)); this.g.remove(m); this.vagos.push(m);
  }
  po(p, v, c, s, d, q = {}) { this.A.fx.solta({ p, v, c: cor(c), s, t: 0, d, ...q }); }
  anel(p, c, tam, d = 520, chao = 1) { this.pinta(Z.texturas().anel, c, p, d, (m, k) => { m.scale.setScalar(.2 + tam * sai(k)); m.material.opacity = (1 - k) ** 1.4; }, { chao }); }
  brilho(p, c, tam, d = 300, ordem = 3) { this.pinta(luzT(), c, p, d, (m, k) => { m.scale.setScalar(tam * (.35 + .65 * sai(min(1, k * 3)))); m.material.opacity = (1 - k) ** 1.6; }, { ordem }); }
  faisca(p, cs, n, f, s = .2, q = {}) { for (let i = 0; i < n; i++) this.po(p.clone(), V(R() - .5, R() - .32, R() - .5).normalize().multiplyScalar(f * (.35 + R() * .9)), cs[i % cs.length], s * (.5 + R()), .35 + R() * .55, { g: 3, f: 2.3, ...q }); }
  suga(p, cs, n, raio = 2.2, d = .55) { for (let i = 0; i < n; i++) { const a = R() * TAU, q = raio * (.6 + R() * .6); this.po(p.clone().add(V(cos(a) * q, (R() - .4) * raio, sin(a) * q * .6)), V(-sin(a) * 1.4, .3, cos(a) * 1.4), cs[i % cs.length], .15 + R() * .12, d + R() * .2, { t: -R() * d * .7, para: p, puxa: 6 }); } }
  novoRaio() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(VMAX * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('q', new THREE.BufferAttribute(new Float32Array(VMAX * 4), 4).setUsage(THREE.DynamicDrawUsage));
    const ix = []; let b = 0; for (const n of [NT, ...Array(RM).fill(NR)]) { for (let i = 0; i < n; i++) { const q = b + i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } b += (n + 1) * 2; } g.setIndex(ix);
    const m = new THREE.Mesh(g, matRaio()); m.frustumCulled = false; this.raios.push(m); return m;
  }
  /* caminho quebrado entre dois pontos, no plano da tela */
  linha(o, e, n, amp, ol) { const d = e.clone().sub(o), s = d.clone().cross(ol).normalize(), L = d.length(), f = new Float32Array(n + 1); let a = amp * L; for (let q = n; q > 1; q >>= 1, a *= .52) for (let i = 0; i < n; i += q) f[i + q / 2] = (f[i] + f[i + q]) / 2 + (R() - .5) * a; return Array.from(f, (x, i) => o.clone().addScaledVector(d, i / n).addScaledVector(s, x)); }
  refaz(m, o, e, larg, ramos, amp) {
    const P = m.geometry.attributes.position, Q = m.geometry.attributes.q, ol = V(0, 0, 1).applyQuaternion(this.A.cam.quaternion), t = this.linha(o, e, NT, amp, ol), L = o.distanceTo(e), tg = V(), sd = V(); let b = 0;
    const fita = (ps, s0, s1, w0, w1) => { const n = ps.length - 1, jan = n > 20 ? 5 : 3; for (let i = 0; i <= n; i++) { tg.copy(ps[min(n, i + jan)]).sub(ps[max(0, i - jan)]); sd.crossVectors(tg, ol).normalize(); const k = i / n, w = mist(w0, w1, k), h = larg * (.35 + .65 * w); for (const l of [-1, 1]) { P.setXYZ(b, ps[i].x + sd.x * h * l, ps[i].y + sd.y * h * l, ps[i].z + sd.z * h * l); Q.setXYZW(b, mist(s0, s1, k), l, k, w); b++; } } };
    fita(t, 0, 1, 1, .35); ramos = min(RM, ramos); for (let i = 0; i < ramos; i++) { const n = 3 + floor((i + R()) / ramos * (NT * .72)), d = t[min(NT, n + 2)].clone().sub(t[n]).normalize().applyAxisAngle(ol, (i % 2 ? 1 : -1) * (.45 + R() * .6)), l = L * (.16 + R() * .24) * (1 - n / NT * .4), k = n / NT; fita(this.linha(t[n], t[n].clone().addScaledVector(d, l), NR, amp * 1.1, ol), k, min(1, k + .35), .55 * (1 - k * .5), .02); }
    P.needsUpdate = Q.needsUpdate = true; m.geometry.setDrawRange(0, (NT + ramos * NR) * 6);
  }
  async raio(o, e, { c = CORES[3][0], negro = 0, larg = .3, ramos = 3, d = 420, fio = [.25, 1], amp = .26, op = 1, chao = 0, ordem = 2, fundo = 0 } = {}) {
    const A = this.A; if (!A.vivo || this.raios.length - this.livres.length >= (A.retrato ? 11 : 15)) return; const m = this.livres.pop() || this.novoRaio(), u = m.material.uniforms; u.a.value = crua(c[0]); u.b.value = crua(c[1]); u.negro.value = negro; m.material.depthTest = !!fundo; m.renderOrder = fundo ? -2.2 : ordem;
    this.refaz(m, o, e, larg, ramos, amp); const fase = R() * 9; let prox = .26 + R() * .1, bateu = 0; const f = k => { u.cab.value = k * 6.5; const fim = lim((k - .55) / .45); u.fio.value = mist(fio[0], fio[1], min(1, k * 3)) * (1 - fim * .85); u.op.value = op * (1 - fim * fim) * (Z.POUCO ? 1 : .8 + .2 * sin(k * 46 + fase) * sin(k * 29)); if (!Z.POUCO && k > prox && k < .7) { prox += .17 + R() * .12; this.refaz(m, o, e, larg, ramos, amp); } if (chao && !bateu && u.cab.value > 1) { bateu = 1; this.toca(e, c, larg); } };
    f(0); this.g.add(m); await A.tween(d, f); this.g.remove(m); this.livres.push(m);
  }
  /* o raio encosta no chão: mancha de luz, faíscas e a luz da cena na cor dele */
  toca(p, c, f = .3) { this.pinta(luzT(), c[0], p, 460, (m, k) => { m.scale.setScalar((1.2 + f * 4) * (.6 + .4 * sai(min(1, k * 4)))); m.material.opacity = .9 * (1 - k) ** 1.5; }, { chao: 1 }); this.faisca(p.clone().setY(.08), c, 4, 2.4, .15); this.luz(p, c[0], 8 + f * 26); }
  luz(p, c, f) { const l = this.A.lz; if (Z.POUCO) f *= .4; l.color.set(c); l.position.copy(p).add(V(0, .6, 1.5)); l.intensity = max(l.intensity, f); }
  /* estrela i de n: vem da câmera, pesa, bate e fica */
  estrela(i, n, e, d = 280) {
    const A = this.A, cs = CORES[e], x = (i - (n - 1) / 2) * (A.retrato ? .345 : .5), y = (A.retrato ? 1.93 : 1.99) - x * x * .16, t = A.retrato ? .185 : .215; let q = this.est[i]; if (!q) { q = this.est[i] = { i, m: new THREE.Mesh(estrelaG(), mate('metal', '#ffc53d', { flatShading: true })) }; q.m.renderOrder = 4; }
    q.y = y; q.on = 0; q.m.material.depthTest = true; this.g.add(q.m); const de = V(x * 1.25, y + .35, 2.3), ate = V(x, y, .55), g0 = 2.4 + R(), vez = q.vez = (q.vez || 0) + 1;
    return A.tween(d, k => { if (q.vez !== vez) return; const s = k * k; q.m.position.lerpVectors(de, ate, s); q.m.scale.setScalar(t * mist(1.7, 1, s)); q.m.rotation.set((1 - k) * 1.2, (1 - k) * g0, (1 - k) * 1.6); }).then(() => {
      if (!A.vivo || q.vez !== vez) return; q.on = 1; som(A, 'estrela', i); A.treme = max(A.treme, Z.POUCO ? 0 : .035 + e * .008 + i * .012); this.brilho(ate, cs[i % cs.length][0], t * 7, 420); this.brilho(ate, '#fff6d8', t * 3.4, 240); this.pinta(Z.texturas().anel, cs[i % cs.length][0], ate, 380, (m, k) => { m.scale.setScalar(t * (1.5 + 5 * sai(k))); m.material.opacity = (1 - k) * .9; }); this.faisca(ate, ['#ffe9a6', cs[i % cs.length][0]], 9, 2.6, .12); this.luz(ate, cs[i % cs.length][0], 8);
      return A.tween(190, k => { if (q.vez === vez) q.m.scale.setScalar(t * (1 + .32 * sin(k * PI) * (1 - k * .4))); }); });
  }
  somem(estoura) { for (const e of this.est) { if (!e.m.parent) continue; e.vez = (e.vez || 0) + 1; e.on = 0; if (estoura) this.faisca(e.m.position.clone(), ['#ffe9a6', '#ffc53d'], 7, 3.4, .14); this.g.remove(e.m); } }
  circulo(k, c, f) { let m = this.circ; if (!k) { this.circF = 0; return; } if (!m) { m = this.circ = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.x = -PI / 2; m.position.y = .045; m.renderOrder = -2.8; this.g.add(m); } const t = circuloT(k); if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } m.material.color.set(c); m.scale.setScalar(this.A.retrato ? 3 : 3.7); this.circF = f; }
}
function mg(A) { if (!A.mg) { A.mg = new Magia(A); A.temaF = dt => A.mg.passo(dt); } return A.mg; }

/* ---- objetos de prêmio ----
   o = { t: runa|arma|reliquia|perg|farol|peca|grind|gema|cent|cristal|essencia|lumestre, cor, k (qual pergaminho), glifo (24x24), img (retrato da peça) } */
function objeto(o) {
  const g = new THREE.Group(), c = o.cor || '#ff9a2e', T = Z.texturas(), roda = []; g.userData.roda = roda;
  const poe = (geom, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, pai = g) => { const k = new THREE.Mesh(geom, m); k.position.set(x, y, z); k.rotation.set(rx, ry, rz); k.castShadow = true; pai.add(k); return k; };
  const halo = (x, y, z, s, k = c, op = .8) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.ponto, color: k, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, y, z); m.scale.setScalar(s); g.add(m); return m; };
  const metal = mate('metal', '#cdd9e8'), ouro = mate('metal', '#f0b944'), joia = mate('joia', c, { flatShading: true }), hex = r => [...Array(6)].map((_, i) => [sin(i * PI / 3) * r, cos(i * PI / 3) * r]);
  if (o.t === 'runa') {
    poe(extruda('hexA', () => formaDe(hex(.66)), .2, .05), mate('pedra', '#4b4156'), 0, 0, -.1); poe(extruda('hexB', () => { const s = formaDe(hex(.8)); s.holes.push(new THREE.Path(hex(.67).map(p => new THREE.Vector2(...p)))); return s; }, .22, .035), mate('metal', c), 0, 0, -.11);
    hex(.79).forEach(([x, y]) => poe(geo('conta', () => new THREE.SphereGeometry(.05, 14, 10)), ouro, x, y, .12).scale.setScalar(1.25));
    if (o.glifo) { const tx = tex('glifo:' + o.glifo, () => Z.tela(256, 256, q => { q.translate(38, 38); q.scale(7.5, 7.5); const p = new Path2D(o.glifo); q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 26; q.globalAlpha = .7; q.fill(p, 'evenodd'); q.shadowBlur = 0; q.globalAlpha = 1; q.fill(p, 'evenodd'); })); for (const s of [1, -1]) poe(geo('q1', () => new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: tx, color: cor(c).lerp(cor('#fff'), .35), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 0, 0, s * .17, 0, s > 0 ? 0 : PI).castShadow = false; }
  } else if (o.t === 'arma') {
    const b = new THREE.Group(); g.add(b); b.rotation.z = -.42; b.position.set(-.06, -.12, 0); const lam = mate('metal', '#dbe6f2', { flatShading: true });
    poe(torno('lamina', [[.0, -.3], [.12, -.26], [.13, .2], [.17, .7], [.0, 1.16]], 4), lam, 0, 0, 0, 0, 0, 0, b).scale.z = .34; const fio = poe(geo('q1', () => new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: T.feixe, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), 0, .42, .07, 0, 0, 0, b); fio.scale.set(.34, 1.4, 1); fio.castShadow = false;
    poe(extruda('guarda', () => { const s = new THREE.Shape(); s.moveTo(-.56, .05); s.quadraticCurveTo(-.3, -.12, 0, -.1); s.quadraticCurveTo(.3, -.12, .56, .05); s.quadraticCurveTo(.4, -.28, 0, -.3); s.quadraticCurveTo(-.4, -.28, -.56, .05); return s; }, .1, .035), ouro, 0, -.08, -.05, 0, 0, 0, b); poe(geo('gemaP', () => new THREE.OctahedronGeometry(.13)), joia, 0, -.28, .1, 0, 0, 0, b); poe(geo('punho', () => new THREE.CylinderGeometry(.055, .065, .46, 14)), mate('cera', '#5a2430'), 0, -.6, 0, 0, 0, 0, b);
    for (let i = 0; i < 5; i++) poe(voltaP(), ouro, 0, -.44 - i * .085, 0, PI / 2 + .25, 0, 0, b); poe(geo('gemaP', () => 0), joia, 0, -.92, 0, 0, 0, 0, b);
  } else if (o.t === 'reliquia') {
    const a1 = poe(geo('aroG', () => new THREE.TorusGeometry(.66, .055, 14, 52)), ouro), a2 = poe(geo('aroM', () => new THREE.TorusGeometry(.52, .032, 12, 44)), metal, 0, 0, 0, 1.1); roda.push([a2, 'y', 1.4], [a2, 'x', .6]); const j = poe(torno('joiaR', [[0, -.4], [.24, -.08], [.24, .08], [0, .4]], 7), joia); roda.push([j, 'y', .9]); halo(0, 0, 0, 1.4, c, .55);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; poe(torno('espinho', [[.05, 0], [.075, .04], [.03, .1], [0, i % 2 ? .24 : .24]], 10), i % 2 ? metal : ouro, cos(a) * .7, sin(a) * .7, 0, 0, 0, a - PI / 2).scale.y = i % 2 ? .8 : 1.35; }
  } else if (o.t === 'perg') { const r = new Rolo(o.k); g.userData.rolo = r; g.add(r.g); }
  else if (o.t === 'farol') {
    const rasga = () => { const rnd = sorte(5), ps = []; for (const [x0, y0, x1, y1] of [[-.52, -.62, .5, -.5], [.5, -.5, .56, .6], [.56, .6, -.5, .66], [-.5, .66, -.52, -.62]]) for (let i = 0; i < 9; i++) { const k = i / 9; ps.push([mist(x0, x1, k) + (rnd() - .5) * .09, mist(y0, y1, k) + (rnd() - .5) * .09]); } return formaDe(ps); };
    const t = tex('pedaco', () => { const q = Z.tela(384, 384, h => { papelBase(h, 384, 384, ROLO.farol, 41); grava(h, 'farol', 192, 192, 230, '#a83a1c'); }); q.repeat.set(.82, .7); q.offset.set(.49, .49); return q; }), e = tex('pedacoB', () => { const q = Z.tela(384, 384, h => { h.fillStyle = '#000'; h.fillRect(0, 0, 384, 384); h.shadowColor = '#ffb52e'; h.shadowBlur = 24; grava(h, 'farol', 192, 192, 230, '#ffb52e'); }); q.repeat.set(.82, .7); q.offset.set(.49, .49); return q; });
    poe(extruda('pedacoG', rasga, .02, .012, 1), new THREE.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: '#fff', emissiveIntensity: .8, roughness: .9 }), 0, 0, 0, 0, 0, .1); halo(0, 0, -.2, 2.2, '#ffcf6a', .5);
  } else if (o.t === 'peca') {
    const borda = r => { const ps = []; for (let i = 0; i <= 30; i++) { const a = mist(-.35, PI * 1.32, i / 30); ps.push([cos(a) * r, sin(a) * r]); } for (const [x, y] of [[-.12, -.36], [.02, -.12], [.2, -.34], [.34, -.06]]) ps.push([x * r / .62, y * r / .62]); return formaDe(ps); };
    poe(extruda('medA', () => borda(.68), .1, .035), mate('metal', c), 0, 0, -.06);
    let tx = null; if (o.img) { tx = tex('img:' + o.img, () => { const t = new THREE.TextureLoader().load(o.img); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(.8, .8); t.offset.set(.5, .5); return t; }); }
    poe(geo('medB', () => new THREE.ShapeGeometry(borda(.6), 20)), new THREE.MeshBasicMaterial(tx ? { map: tx, toneMapped: false } : { color: c }), 0, 0, .085); for (const [x, y, s] of [[.44, -.42, .13], [.16, -.62, .09], [.6, -.26, .06]]) { const f = poe(geo('caco', () => new THREE.TetrahedronGeometry(1)), mate('metal', c, { flatShading: true }), x, y, .05, x * 4, y * 5); f.scale.setScalar(s); roda.push([f, 'x', 1], [f, 'z', .7]); }
  } else if (o.t === 'grind') { const p = poe(geo('pedraG', () => new THREE.IcosahedronGeometry(.52, 0)), mate('pedra', c, { flatShading: true })); p.scale.set(1.15, .9, .8); roda.push([p, 'y', .4]); const a = poe(geo('aroG', () => new THREE.TorusGeometry(.66, .055, 14, 52)), ouro, 0, 0, 0, 1.25, .2); a.scale.setScalar(1.1); roda.push([a, 'z', 1]); halo(0, 0, -.2, 2, c, .4); }
  else if (o.t === 'gema') { const j = poe(torno('gemaG', [[0, -.66], [.62, .08], [.62, .16], [.36, .38], [0, .38]], 9), joia); roda.push([j, 'y', .7]); halo(0, .05, .1, 2, c, .4); }
  else if (o.t === 'cristal') { [[0, .06, 1, 0, 0], [-.34, -.16, .68, .34, .12], [.36, -.2, .62, -.38, .1], [-.14, -.3, .5, .16, .3], [.2, -.34, .44, -.2, .3]].forEach(([x, y, s, r, z]) => poe(torno('cristalG', [[0, -.6], [.2, -.4], [.24, .28], [0, .72]], 6), joia, x, y, z, 0, s * 3, r).scale.setScalar(s)); halo(0, 0, 0, 2.2, c, .45); }
  else if (o.t === 'essencia') { poe(torno('liquido', [[0, -.5], [.3, -.42], [.42, -.14], [.4, .06], [0, .06]], 26), joia); halo(0, -.14, .1, 1.5, c, .7); const v = poe(torno('frasco', [[0, -.58], [.34, -.5], [.49, -.16], [.4, .18], [.15, .36], [.14, .56], [.2, .6]], 30), new THREE.MeshMatcapMaterial({ matcap: mateT('metal', '#e8f4ff'), transparent: true, opacity: .3, depthWrite: false })); v.renderOrder = 1; poe(geo('rolha', () => new THREE.CylinderGeometry(.13, .11, .2, 16)), mate('cera', '#8a5a34'), 0, .64); poe(voltaP(), ouro, 0, .42, 0, PI / 2).scale.setScalar(2.4); }
  else if (o.t === 'lumestre') {
    /* emblema de luz: a lanterna que ensina */
    poe(torno('lumA', [[0, .74], [.05, .7], [.08, .62], [.34, .5], [.38, .43], [.3, .42]], 8), ouro); poe(torno('lumB', [[.3, -.44], [.4, -.46], [.42, -.55], [.24, -.62], [0, -.64]], 8), ouro); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; poe(geo('coluna', () => new THREE.CylinderGeometry(.022, .022, .9, 8)), ouro, cos(a) * .32, 0, sin(a) * .32); } const al = poe(voltaP(), ouro, 0, .82, 0); al.scale.setScalar(1.9);
    const ch = poe(torno('chamaL', [[0, -.3], [.13, -.22], [.17, -.08], [.11, .1], [.04, .25], [0, .36]], 20), new THREE.MeshBasicMaterial({ color: '#ffe39a', toneMapped: false })); roda.push([ch, 'chama', 1]); halo(0, -.02, 0, .95, '#ffc24a', .8); halo(0, 0, -.3, 2.4, '#ff9d2e', .28);
    const aro = poe(geo('q1', () => new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: circuloT('lumestre'), color: '#ffcf6a', transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), 0, 0, -.45); aro.scale.setScalar(2.3); aro.castShadow = false; roda.push([aro, 'z', .25]);
  } else { poe(torno('moeda', [[0, .05], [.5, .05], [.54, .09], [.6, .08], [.62, 0], [.6, -.08], [.54, -.09], [.5, -.05], [0, -.05]], 40), mate('metal', c), 0, 0, 0, PI / 2); poe(torno('fagulha', [[0, -.4], [.12, 0], [0, .4]], 4), mate('joia', '#ffe3a0', { flatShading: true }), 0, 0, .06).scale.z = .5; poe(torno('fagulha', [[0, 0]], 4), mate('joia', '#ffe3a0', { flatShading: true }), 0, 0, .06, 0, 0, PI / 2).scale.set(.8, .8, .4); }
  return g;
}

/* ---- os métodos da Arena ---- */
export function poeInvocacao(Arena, ferramentas) {
  Z = ferramentas; const P = Arena.prototype, { TINTA } = Z, MEIO = () => V(0, 1.15, 0), breuDe = A => A.breu ?? 1;
  P.comSom = 1; const fecha0 = P.fecha; // comSom: os sons saem daqui, no instante certo; som.js nao precisa estimar
  /* textura guardada segura a placa de vídeo da cena antiga: solta tudo ao fechar (o desenho fica e volta a subir quando precisar) */
  P.fecha = function () { if (!this.vivo) return; const figs = this.atores.flatMap(a => a.cs ? a.cs.flatMap(q => Object.values(q.m.uniforms).map(u => u.value).filter(v => v && v.isTexture)) : []); if (this.mg) this.mg.fim(); this.temaF = null; fecha0.call(this); this.mg = null; this.rolo = null; for (const t of [...TX.values(), ...Object.values(Z.texturas()), ...figs]) t && t.dispose && t.dispose(); GE.forEach(g => g.dispose()); };

  P.escurece = function (k, d = 400) { const l = [this.fundo.material, this.chao.material]; l.forEach(m => { if (!m.cheia && (m !== this.fundo.material || m.map)) m.cheia = m.color.clone(); }); const de = breuDe(this), vez = this.breuV = (this.breuV || 0) + 1; this.breu = k; return this.tween(d, q => { if (vez !== this.breuV) return; const v = de + (k - de) * suave(q); l.forEach(m => m.cheia && m.color.copy(m.cheia).multiplyScalar(v)); }); };

  /* cada pergaminho tem o seu ar enquanto flutua, e o seu círculo no chão */
  P.tema = function (k) {
    const M = mg(this); M.vivo = null; M.circulo(k, k && simb(k).cor, .62); if (!k) return; const s = simb(k); let t = 0, sobra = 0;
    const solta = (p, v, c, tm, d, q) => M.po(p, v, c, tm, d, q), vezes = (dt, n) => { sobra += dt * n * (Z.POUCO ? .4 : 1); const q = floor(sobra); sobra -= q; return q; };
    const astros = (els, dt) => { for (let n = vezes(dt, 24 * els.length); n > 0; n--) { const i = n % els.length, a = t * 1.7 + i * TAU / els.length, c = TINTA[els[i]]; solta(V(cos(a) * 1.3, 1.1 + sin(a * 2 + i) * .3, sin(a) * 1.0), V((R() - .5) * .3, .15, (R() - .5) * .3), R() > .4 ? c.a : c.b, .32, .7); } };
    const F = {
      fogo: dt => { for (let n = vezes(dt, 60); n > 0; n--) { const a = R() * TAU, r = 1 + R() * .5; solta(V(cos(a) * r, .05, sin(a) * r), V(-cos(a) * .3, 1.1 + R() * 1.7, -sin(a) * .3), R() > .5 ? '#ff5a1e' : '#ffc04d', .1 + R() * .16, .9); } },
      agua: dt => { for (let n = vezes(dt, 46); n > 0; n--) { const a = R() * TAU, r = .6 + R() * .9; solta(V(cos(a) * r, .1, sin(a) * r), V((R() - .5) * .2, .5 + R() * .7, 0), R() > .5 ? '#46b4ff' : '#dff4ff', .08 + R() * .13, 1.3); } if (R() < dt * 1.5) M.anel(V((R() - .5) * 1.8, 0, (R() - .5) * 1.4), '#46b4ff', 1.3, 1100); },
      vento: dt => { for (let n = vezes(dt, 95); n > 0; n--) { const h = R(), a = t * 4 + h * 9 + (n % 2) * PI, r = .6 + h * 1; solta(V(cos(a) * r, .1 + h * 2.3, sin(a) * r), V(-sin(a) * 2.2, .5, cos(a) * 2.2), R() > .5 ? '#7ddc5a' : '#eaffd0', .2, .55); } },
      luzesc: dt => astros(ELS.luzesc, dt), total: dt => astros(ELS.total, dt),
      estrelado: dt => { for (let n = vezes(dt, 5); n > 0; n--) { const p = V((R() - .2) * 4, 2.1 + R(), -.8 + R() * .8); for (let i = 0; i < 8; i++) solta(p.clone().add(V(i * .05, i * .08, 0)), V(-1.5, -2.4, 0), i ? '#ffd86b' : '#fff', .28 - i * .028, .9); } if (R() < dt * 12) solta(V((R() - .5) * 3.4, .4 + R() * 2.2, (R() - .5) * 1.6), V(), '#fff0c0', .12, .8); },
      farol: dt => { for (let n = vezes(dt, 60); n > 0; n--) { const l = n % 2 ? 1 : -1, a = t * .9, d = .5 + R() * 1.6; solta(V(cos(a) * d * l, 1.5 + (R() - .5) * d * .22, sin(a) * d * l), V(cos(a) * l * .6, 0, sin(a) * l * .6), R() > .5 ? '#ffcf4a' : '#fff3cf', .2, .6); } }
    }; const f = F[k] || (dt => { for (let n = vezes(dt, 30); n > 0; n--) { const a = t * .8 + R() * TAU, h = R(); solta(V(cos(a) * (1.5 - h * .7), .05 + h, sin(a) * (1.5 - h * .7)), V(-sin(a) * .5, .7, cos(a) * .5), R() > .5 ? s.cor : s.cor2, .13, 1.2); } });
    M.vivo = dt => { t += dt; f(dt); };
  };
  P.presagia = function (v) { mg(this).sinal = v ? 1 : 0; };

  /* prêmio: cai, pesa no chão, quica e flutua. Pergaminho: desce devagar e pousa no ar */
  P.presenteia = async function (o, raro = 0) {
    this.tiraObjeto(); const M = mg(this), g = objeto(o), dono = new THREE.Group(), el = TINTA['r' + raro], rolo = g.userData.rolo, c = rolo ? simb(o.k).cor : o.cor || el.a; dono.add(g); this.s.add(dono); this.obj = dono; const tam = dono.tam = (this.retrato ? .66 : .8) * (rolo ? 1.04 : 1), y0 = rolo ? (this.retrato ? 1 : .97) : 1.12; dono.scale.setScalar(tam); dono.position.y = 4.2;
    const vive = () => this.obj === dono && this.vivo;
    if (rolo) {
      this.rolo = rolo; som(this, 'chega'); M.aquece(); [rolo.fm.map, rolo.fm.emissiveMap].forEach(t => this.r.initTexture(t)); await this.tween(820, k => { const e = salto(k); dono.position.y = mist(3.7, y0, e); dono.rotation.set(.05, (1 - sai(k)) * -2.4, 0); if (R() < .7) M.po(dono.position.clone().add(V((R() - .5) * 1.1, .3, (R() - .5) * .4)), V(0, .5, 0), R() > .5 ? c : simb(o.k).cor2, .16, .6); }); if (!vive()) return;
      M.anel(V(), c, 3.4, 720); M.luz(V(), c, 16); M.faisca(V(0, .1, 0), [c, simb(o.k).cor2], 14, 2, .13);
    } else {
      if (raro > 2) { this.coluna(V(), 'r' + raro, 760, 1.5); await this.espera(240); if (!vive()) return; }
      await this.tween(400, k => { dono.position.y = mist(4.4, .78, k * k); dono.rotation.y = -2.6 * (1 - k); }); if (!vive()) return;
      som(this, 'premio'); if (!Z.POUCO) this.treme = .05 + raro * .035; this.trava = raro > 2 && !Z.POUCO ? .07 : 0; M.anel(V(), c, 2.6 + raro * .7, 620); M.brilho(V(0, .8, .3), c, 1.6 + raro * .5, 380); M.faisca(V(0, .5, 0), [el.a, el.b, c], 18 + raro * 14, 3 + raro * .7, .18); M.luz(V(), c, 22 + raro * 12);
      if (raro > 1) M.brilha({ k: .12 + raro * .1, fino: .2 + raro * .07, a: el.a, b: el.b }); if (raro > 3) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3; M.raio(MEIO(), V(cos(a) * 1.7, .06, sin(a) * 1.1), { c: ['#ff9a2e', '#ffe79a'], larg: .18, d: 480, chao: 1, ramos: 2 }); }
      await this.tween(300, k => { dono.position.y = mist(.78, y0, suave(k)) + sin(k * PI) * .22; const q = 1 + .12 * sin(k * PI * 2) * (1 - k); dono.scale.set(tam / q, tam * q, tam / q); }); if (!vive()) return; dono.scale.setScalar(tam);
    }
    if (raro > 1 && o.t === 'lumestre') M.circulo('lumestre', '#ffcf6a', .6); let t = 0, fx = 0; const roda = g.userData.roda;
    this.gira = dt => { t += dt; const e = min(1, t * 1.5); dono.rotation.y = sin(t * 1.05) * (rolo ? .34 : .62) * e; if (!this.quieto) dono.position.y = y0 + sin(t * 1.6) * .05 * e; for (const [m, eixo, v] of roda) if (eixo === 'chama') m.scale.set(1 + sin(t * 9) * .06, 1 + sin(t * 7 + 1) * .09, 1 + sin(t * 9) * .06); else m.rotation[eixo] += dt * v; fx += dt * (rolo ? 0 : 3 + raro * 4); while (fx > 1) { fx--; const a = R() * TAU; M.po(V(cos(a) * .9, .2 + R(), sin(a) * .9), V(0, .7, 0), R() > .5 ? el.b : c, .12, .9); } };
  };
  P.tiraObjeto = function () { const g = this.obj; this.rolo = null; this.quieto = 0; if (!g) return; this.s.remove(g); const vs = new Set(); g.traverse(o => { if (o.geometry && !o.geometry.userData.fica && !o.isSprite) o.geometry.dispose(); if (o.material) vs.add(o.material); }); vs.forEach(m => m.dispose()); this.obj = null; this.gira = null; };

  /* o lacre trinca, parte em dois, a fita cai e a folha se desenrola com o símbolo aceso */
  P.rompe = async function (k) {
    const M = mg(this), r = this.rolo, s = simb(k), g = this.obj; if (!r || !g) return; M.sinal = 0; this.quieto = 1; const p = V(0, g.position.y, .35), lado = this.cam.position.clone().sub(p).normalize().multiplyScalar(.3).add(p);
    M.tremor = .018; for (let i = 0; i < 3; i++) M.raio(lado.clone().add(V((R() - .5) * .1, .2, 0)), lado.clone().add(V((R() - .5) * .16, -.2, 0)), { c: [s.cor, '#fff'], larg: .1, ramos: 2, d: 260, fio: [.5, 1.2], amp: .5, ordem: 5 }); await this.espera(200); if (this.rolo !== r) return;
    som(this, 'lacre'); M.tremor = 0; if (!Z.POUCO) this.treme = .07; M.brilho(lado, s.cor, 1.5, 320, 5); M.faisca(p, [ROLO[r.k].lacre, s.cor2], 22, 3.2, .13, { g: 7 }); const els = ELS[k]; if (els) els.forEach(e => M.faisca(p, [TINTA[e].a, TINTA[e].b], floor(26 / els.length), 3.6, .2)); M.anel(V(), s.cor, 4.4, 700); M.luz(p, s.cor, 26); r.alvo = 1.15; M.circF = 1;
    this.tween(620, q => { r.lacre.forEach((m, i) => { const l = i ? -1 : 1; m.position.set(l * q * .95, .5 * q - 2.1 * q * q, .215 + q * .5); m.rotation.set(q * 3 * l, q * 2, l * -q * 4); m.scale.setScalar(max(.01, 1 - q * q)); }); r.fita.position.y = -1.6 * q * q; r.fita.rotation.z = q * .5; r.mf.opacity = 1 - q; if (q >= 1) { r.lacre.forEach(m => m.visible = false); r.fita.visible = false; } });
    await this.espera(90); await this.tween(640, q => r.abre(max(0, 1 - (1 - q) ** 2.4 + sin(q * PI) * .04))); if (this.rolo !== r) return; M.pinta(luzT(), s.cor, V(0, g.position.y, -.5), 700, (m, q) => { m.scale.setScalar(1.6 + 2.4 * sai(q)); m.material.opacity = .8 * (1 - q); }, { fundo: 1 });
  };

  /* raios em volta do centro, de fio a tempestade em ms */
  P.raios = async function (e, ms, atras) {
    const M = mg(this), cs = CORES[e] || CORES[4], neg = e > 4 ? 1 : 0;
    for (let t = 0; t < ms && this.vivo; ) {
      const f = atras ? .8 * (1 - t / ms) + .2 : suave(lim(t / ms * 1.25)), c = cs[floor(R() * cs.length)], a = (R() - .5) * TAU * .86, l = mist(.7, this.retrato ? 1.9 : 2.7, f) * (.7 + R() * .5), q = R(), o = MEIO().add(V((R() - .5) * .5, (R() - .5) * .5, atras ? -.75 : .3)), larg = mist(.1, e > 4 ? .46 : .34, f), base = { c, negro: neg, larg, ramos: 1 + floor(f * 4), d: 300 + R() * 220, fio: [mist(.1, .35, f), mist(.25, 1, f)], fundo: atras };
      if (q < .3 * f + .06) M.raio(o, V(sin(a) * (this.retrato ? 1.1 : 2), .06, .2 + R() * .7), { ...base, chao: 1 }); else if (e > 4 && q > 1 - .3 * f) { const x = (R() - .5) * 1.8; M.raio(V(x * 1.5, 3.6, -.3), o, { ...base, larg: larg * 1.1, ramos: 5, amp: .2 }); } else M.raio(o, o.clone().add(V(sin(a) * l, cos(a) * l * .8, 0)), base);
      const p = mist(150, e > 4 ? 66 : 82, f) * (Z.POUCO ? 4 : 1); t += p; await this.espera(p);
    }
  };

  /* carga igual para todos; quem conta são os raios. 3: clarão curto. 4: amarelo e azul. 5: o céu apaga, silêncio, roxo e preto */
  P.anuncia = async function (e, { rapido = 0, k = 'mistico' } = {}) {
    const M = mg(this), r = this.rolo, s = simb(k), cs = CORES[e], c3 = MEIO(), est = async (n, passo, extra) => { for (let i = 0; i < n; i++) { const v = M.estrela(i, n, e, rapido ? 170 : 280); if (extra) extra(i, v); await this.espera(passo[i] ?? passo[passo.length - 1]); } };
    M.sinal = 0; this.quieto = 1; M.brilha({ k: rapido ? .3 : .36, fino: 0, a: s.cor, b: s.cor2 }); if (r) r.alvo = 1.9; M.suga(c3, [s.cor, s.cor2], rapido ? 14 : 46);
    this.foco = Z.POUCO ? null : { p: this.base.p.clone().lerp(V(0, 1.2, 0), .1), o: this.base.o.clone().lerp(V(0, 1.1, 0), .22) };
    await this.tween(rapido ? 200 : 780, q => { M.tremor = .035 * q * q; }); if (!this.vivo) return;
    if (e < 4) { M.brilha({ k: .72, fino: .32, a: cs[0][0], b: '#ffffff', v: 9 }); M.tremor = .02; if (rapido) { await est(3, [55]); await this.espera(150); } else { await est(3, [190]); await this.espera(190); } }
    else if (e < 5) {
      som(this, 'trovao', false); this.escurece(.42, rapido ? 160 : 320); M.brilha({ k: .6, fino: .2, a: cs[1][0], b: cs[0][1], v: 5 }); const d = rapido ? 620 : 1700; this.raios(4, d); this.tween(d, q => { M.tremor = mist(.02, .06, q); }); await this.espera(rapido ? 90 : 360); M.brilha({ k: .9, fino: .35, a: cs[0][0], b: '#eaf5ff', v: 3 });
      await est(4, rapido ? [90] : [250, 250, 300, 260]); await this.espera(rapido ? 170 : 240); }
    else {
      M.vivo = null; M.tremor = 0; M.brilha({ k: 0, fino: 0, a: '#5a1a9a', b: '#c07bff', v: 9 }); M.circF = .06; if (r) r.alvo = .05; await this.escurece(.07, rapido ? 260 : 680);
      if (!rapido) { await this.espera(380); M.raio(V(.12, 1.32, .5), V(-.2, .85, .5), { c: cs[0], larg: .12, ramos: 1, d: 420, fio: [.1, .35] }); await this.espera(430); }
      som(this, 'trovao', true); if (r) r.alvo = 1.5; if (M.circ) M.circ.material.color.set(cs[0][0]); M.circF = 1; for (const x of rapido ? [-.5, .6] : [-1.3, .2, 1.2]) M.raio(V(x, 3.8, -.2), V(x * .15, 1.2, .3), { c: cs[0], negro: 1, larg: .55, ramos: 5, d: 520, fio: [.6, 1.2], amp: .2 }); M.luz(c3, cs[0][0], 24); M.anel(V(), cs[0][0], 6, 760); if (!Z.POUCO) { this.trava = .06; this.treme = .16; }
      M.brilha({ k: .8, fino: .12, a: cs[0][0], b: cs[0][1], v: 3 }); const d = rapido ? 1500 : 3100; this.raios(5, d); this.tween(d, q => { M.tremor = mist(.03, .1, q); }); await this.espera(rapido ? 60 : 320);
      await est(5, rapido ? [150, 150, 150, 220, 200] : [300, 300, 480, 720, 420], (i, v) => { if (i > 2) v.then(() => { if (!this.vivo || !M.est[i].on) return; som(this, 'trovao', i > 3); const p = M.est[i].m.position.clone(); M.raio(V(p.x * 1.6, 3.8, 0), p, { c: cs[1], negro: 1, larg: .5, ramos: 4, d: 440, fio: [.7, 1.2], amp: .18 }); if (!Z.POUCO) this.treme = .1 + (i - 3) * .06; }); });
      M.brilha({ k: .22, fino: .1, a: cs[0][0], b: '#fff', v: 12 }); M.suga(c3, [cs[0][0], cs[0][1], '#fff'], 60, 2.6, .34); if (r) r.alvo = 3; await this.espera(rapido ? 200 : 330);
    }
    M.tremor = 0;
  };

  /* explosão, silhueta e depois a cor. rara = veio da invocação */
  P.surge = async function (a, est = 3, rara = false, { rapido = 0 } = {}) {
    const M = mg(this), el = a.v.el, c = TINTA[el], cs = CORES[est] || CORES[3], pt = MEIO(), sil = this.silhueta(a); a.raiz.visible = false; M.circulo('_', c.a, 1);
    if (!rara) { M.brilha({ k: .5, fino: .2, a: c.a, b: c.b }); M.suga(pt, [c.a, c.b], 70, 2.4, .7); await this.tween(760, k => { M.tremor = .04 * k * k; }); M.tremor = 0; }
    if (!this.vivo || !this.atores.includes(a)) return;
    /* explosão */
    const forca = est - 2; som(this, 'explode', est); som(this, 'surge', est); M.clarao(rara && est > 4 ? '#ecd6ff' : '#fff6e6', [.42, .62, .9][forca - 1] || .4, [340, 460, 820][forca - 1] || 340); if (!Z.POUCO) { this.treme = .06 + forca * .06; this.trava = [0, .04, .09][forca - 1] || 0; } const fin = this.enquadra(a) || { p: this.base.p.clone(), o: this.base.o.clone() }; this.foco = fin; this.camP.copy(fin.o).lerp(fin.p, est > 4 && !Z.POUCO ? 1.12 : 1.03); this.camO.copy(fin.o); M.somem(true); if (this.obj) { M.faisca(pt, [simb(this.rolo ? this.rolo.k : '').cor2, '#fff'], 26, 4.6, .16); this.tiraObjeto(); }
    M.faisca(pt, rara && est > 3 ? cs.flat() : [c.a, c.b, '#fff'], 34 + forca * 26, 4 + forca * 1.4, .26); M.anel(V(), rara && est > 3 ? cs[0][0] : c.a, 4 + forca * 1.6, 760); M.luz(pt, rara ? cs[0][0] : c.a, 24 + forca * 22);
    if (rara && est > 3) { const n = est > 4 ? 10 : 7; for (let i = 0; i < n; i++) { const g = i * TAU / n + R() * .3, l = est > 4 ? 2.6 : 2, y = 1.15 + cos(g) * l * .85; M.raio(pt.clone().setZ(-.3), V(sin(g) * l, max(.06, y), -.3), { c: cs[i % cs.length], negro: est > 4 ? 1 : 0, larg: est > 4 ? .46 : .34, ramos: 3, d: est > 4 ? 640 : 460, fio: [1.1, 1], chao: y < .06, fundo: 1 }); } this.raios(est, rapido ? 420 : est > 4 ? 1500 : 760, true); }
    /* silhueta */
    a.raiz.visible = true; a.flash.value = 0; sil.value = 1; const longa = rapido ? [130, 260, 620][forca - 1] : rara ? [260, 520, 1250][forca - 1] : 340, astro = rara && est > 4 ? el : '';
    M.brilha({ k: est > 4 ? 1 : .8, fino: est > 4 ? .5 : .6, a: rara && est > 3 ? cs[0][0] : c.a, b: rara && est > 3 ? cs[0][1] : c.b, v: 14, disco: astro === 'escuridao' ? 1 : 0 }); if (astro === 'escuridao') M.brilha({ k: .5, fino: .1, a: '#8d2cff', b: '#ffd0ff', v: 10, disco: 1 });
    if (astro === 'luz') M.alvorada(longa); await this.tween(longa || 260, k => { a.raiz.scale.setScalar(mist(.8, 1, sai(k))); }); if (!this.vivo || !a.raiz.parent) return;
    /* cor */
    som(this, 'revela', est); a.raiz.scale.setScalar(1); a.flash.value = 1; M.brilho(a.centro(.5), c.a, 3.2, 460, -1); M.anel(V(), c.a, 5, 700); M.faisca(a.centro(.4), [c.a, c.b], 26 + forca * 8, 3.6, .2); M.luz(pt, c.a, 40); M.circulo('_', c.a, .8);
    this.tween(rapido ? 160 : 480, k => { sil.value = 1 - suave(k); }); a.toca('Win', .05, true); M.brilha({ k: est > 4 ? .75 : est > 3 ? .5 : .3, fino: .55, a: c.a, b: c.b, v: 3, disco: astro === 'escuridao' ? 1 : 0 });
    if (rapido) { await this.espera(90); return; } await this.espera(est > 4 ? 900 : 520); this.foco = this.enquadra(a); this.espera(est > 4 ? 900 : 600).then(() => a.vivo && this.vivo && a.at === 'Win' && a.toca('Idle', .3)); if (rara && breuDe(this) < 1) this.escurece(est > 4 ? .45 : .8, 900);
  };
  /* luz de 5 estrelas: lâminas de claridade se abrem atrás da fera, como o nascer do dia */
  Magia.prototype.alvorada = function (d) { const f = Z.texturas().feixe, o = V(0, 1.05, -.85); for (let i = 0; i < 11; i++) { const g = (i - 5) * .27; this.A.espera(abs(i - 5) * 45).then(() => this.pinta(f, i % 2 ? '#ffd97a' : '#fff6da', o, d + 1700, (m, k) => { const q = sai(lim(k * 3)), l = (abs(i - 5) % 2 ? 2.2 : 2.9) * q; m.quaternion.copy(this.A.cam.quaternion); m.rotateZ(g * q + sin(k * 5 + i) * .02); m.position.copy(o).add(V(0, l * .5, 0).applyQuaternion(m.quaternion)); m.scale.set(.3 + .12 * q, l + .01, 1); m.material.opacity = .62 * (k < .6 ? 1 : 1 - (k - .6) / .4); }, { fundo: 1 })); } for (let i = 0; i < 40; i++) this.po(V((R() - .5) * 3, 2.6 + R(), (R() - .5)), V((R() - .5) * .3, -.7 - R() * .5, 0), i % 2 ? '#ffe08a' : '#fff', .14, 1.6, { t: -R() * 1.4 }); };

  /* escurece só a figura. Entra no fim do desenho dela, sem depender de como a luz é feita; já deixa tudo pronto na placa para a revelação não engasgar */
  P.silhueta = function (a) { if (a.sil) return a.sil; const u = a.sil = { value: 0 }; if (a.cs) { for (const { m } of a.cs) { const f = m.fragmentShader, i = f.lastIndexOf('}'); m.uniforms.silh = u; m.fragmentShader = 'uniform float silh;' + f.slice(0, i) + ';gl_FragColor.rgb*=1.-.96*silh;' + f.slice(i); m.needsUpdate = true; } try { a.cs.forEach(q => Object.values(q.m.uniforms).forEach(x => x.value && x.value.isTexture && this.r.initTexture(x.value))); this.r.compile(a.raiz, this.cam, this.s); } catch (e) { console.warn(e); } } return u; };
  /* fera alta ou de asas abertas: a câmera recua o bastante para caber inteira */
  const PULO = { dragao: .72, lampiao: .71, fada: .36, bruxinha: .27, ninja: .72, dancarina: .54, arcanjo: .92, ancestral: .67, valquiria: .18 }; // quanto cada familia passa da propria altura no pulo da vitoria (medido)
  P.enquadra = function (a) { const topo = a.alt + (PULO[a.v.fig] ?? .1) + .1, b = this.base, o = b.o, l = Math.atan2(b.p.y - o.y, b.p.z) - b.f * PI / 360, vista = b.p.y - b.p.z * Math.tan(l), f = min(1.7, (topo - o.y) / (vista - o.y)); return f <= 1 ? null : { p: o.clone().add(b.p.clone().sub(o).multiplyScalar(f)), o: o.clone() }; };
  /* quadro final: a melhor fera viva no alto, com a luz dela */
  P.palanque = async function (v, est) { this.zera(); const vez = this.pv = (this.pv || 0) + 1, a = await this.entra(v); if (!a) return null; if (vez !== this.pv) { this.tira(a); return null; } this.atores.filter(x => x !== a).forEach(x => this.tira(x)); const M = mg(this), c = TINTA[v.el]; this.foco = this.enquadra(a); this.escurece(est > 4 ? .4 : .62, 500); M.circulo('_', c.a, .8); M.brilha({ k: [.34, .5, .8][est - 3] || .4, fino: .5, a: c.a, b: c.b, v: 5, disco: est > 4 && v.el === 'escuridao' ? 1 : 0 }); a.flash.value = 1; M.anel(V(), c.a, 4.4, 620); M.faisca(a.centro(.4), [c.a, c.b], 24, 3, .18); a.toca('Win', .05, true); this.tween(320, k => a.raiz.scale.setScalar(mist(.86, 1, salto(k)))); return a; };
  P.zera = function () { const M = mg(this); M.somem(); M.vivo = null; M.sinal = 0; M.tremor = 0; M.brilha({ k: 0, fino: 0 }); M.circulo(null); this.foco = null; this.tiraObjeto(); };

  /* melhoria: a energia entra na peça, ela aquece, bate e solta faíscas */
  P.forja = async function (raro = 0, grande = false) {
    const g = this.obj; if (!g) return; const M = mg(this), c = TINTA['r' + raro], p = V(0, 1.12, 0); M.suga(p, [c.a, c.b], grande ? 60 : 34, 1.9, .42); M.brilha({ k: .4 + (grande ? .4 : 0), fino: .15, a: c.a, b: c.b, v: 8 }); await this.tween(400, k => { M.tremor = .025 * k; g.scale.setScalar(g.tam * (1 - .06 * k)); }); M.tremor = 0; if (this.obj !== g) return;
    som(this, 'forja'); M.brilho(p.clone().setZ(.4), c.b, grande ? 3 : 2, 360); M.faisca(p, [c.a, c.b, '#fff'], grande ? 60 : 24, grande ? 5 : 3.2, .17, { g: 6 }); M.anel(V(), c.a, grande ? 4.6 : 2.8, 560); M.luz(p, c.a, grande ? 60 : 30); if (!Z.POUCO) this.treme = grande ? .13 : .05; if (grande) for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + R(); M.raio(p, V(cos(a) * 1.5, .06, sin(a)), { c: [c.a, c.b], larg: .2, d: 420, chao: 1, ramos: 2 }); }
    M.brilha({ k: .16 + raro * .13, fino: .3, a: c.a, b: c.b, v: 3 }); await this.tween(240, k => g.scale.setScalar(g.tam * (.94 + .06 * k + sin(k * PI) * (grande ? .32 : .16)))); g.scale.setScalar(g.tam);
  };
}
