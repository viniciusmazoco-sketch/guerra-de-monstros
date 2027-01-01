/* Farol das Feras: pintura do dragão. Texturas feitas por código (escamas com relevo, rachaduras, veias) e um sombreado
   de pincel: cada material tem sombra, meio e luz de cores diferentes, com contorno de luz e sombra colorida. */
import * as THREE from 'three';
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

/* ---------- texturas, feitas uma vez ---------- */
let TX = null;
function dado(n, f) { const d = new Uint8Array(n * n * 4); f(d, n); const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }
export function texturas() {
  if (TX) return TX;
  /* escamas em telhado: 4 x 8 por ladrilho. rg: relevo; b: tom pintado; a: fresta escura */
  const esc = dado(384, (d, n) => {
    const H = new Float32Array(n * n), B = new Float32Array(n * n), A = new Float32Array(n * n), P = 4, ru = (i, j) => { const s = Math.sin(((i % 4 + 4) % 4) * 12.9 + ((j % 8 + 8) % 8) * 78.2) * 43758.5; return s - Math.floor(s); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const X = x / n * P, Y = y / n * P; let k = y * n + x, sombra = 0, feito = 0;
      for (let j = Math.floor(Y / .5) + 1; j > Y / .5 - 3 && !feito; j--) { const dy = Y - j * .5; if (dy < -.12) continue; const o = (j & 1) * .5, i = Math.floor(X - o), dx = X - o - i - .5, w = dy > 0 ? .52 * Math.sqrt(1 - (1 - Math.min(1, dy / .62)) ** 1.9) : -1, e = Math.abs(dx);
        if (dy > 0 && e < w) { const q = 1 - (e / w) ** 2, v = ru(i, j); H[k] = (1 - dy * .62) * .75 + .34 * Math.sqrt(q) + .10 * Math.exp(-((e / .05) ** 2)); B[k] = .34 + .5 * (1 - lim(dy / .85)) ** 1.1 + (v - .5) * .24 + .14 * Math.exp(-(((w - e) / .05) ** 2)) * (dy < .5 ? 1 : 0); feito = 1; }
        else { const f = dy > 0 ? e - w : Math.hypot(dy, Math.max(0, e - .1)); sombra = Math.max(sombra, 1 - lim(f / .11)); } }
      A[k] = 1 - sombra * .85; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, a = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], b = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]; d[k * 4] = lim(.5 - a * 2.2) * 255; d[k * 4 + 1] = lim(.5 - b * 2.2) * 255; d[k * 4 + 2] = lim(B[k]) * 255; d[k * 4 + 3] = lim(A[k]) * 255; }
  });
  /* r: nuvem; g: rachaduras; b: pincelada; a: grão */
  const det = dado(256, (d, n) => {
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, nuvem = ls => { const v = new Float32Array(n * n); for (const [q, r, a] of ls) { const m = Float32Array.from({ length: q * r }, rnd); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * q, Y = y / n * r, i = X | 0, j = Y | 0; let f = X - i, g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const L = (a, b) => m[(b % r) * q + a % q]; v[y * n + x] += a * ((L(i, j) * (1 - f) + L(i + 1, j) * f) * (1 - g) + (L(i, j + 1) * (1 - f) + L(i + 1, j + 1) * f) * g); } } return v; };
    const a = nuvem([[4, 4, .5], [8, 8, .28], [16, 16, .14], [32, 32, .08]]), b = nuvem([[48, 6, .5], [96, 12, .3], [128, 24, .2]]), c = nuvem([[64, 64, .5], [128, 128, .5]]), wx = nuvem([[6, 6, .7], [14, 14, .3]]), wy = nuvem([[6, 6, .7], [14, 14, .3]]);
    const N = 5, pt = [...Array(N * N)].map((_, i) => [i % N + .15 + rnd() * .7, (i / N | 0) + .15 + rnd() * .7]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, X = x / n * N + (wx[k] - .5) * .9, Y = y / n * N + (wy[k] - .5) * .9; let m1 = 9, m2 = 9; const i0 = Math.floor(X), j0 = Math.floor(Y); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const I = i0 + i, J = j0 + j, p = pt[((J % N + N) % N) * N + (I % N + N) % N], D = Math.hypot(I + p[0] % 1 - X, J + p[1] % 1 - Y); if (D < m1) { m2 = m1; m1 = D; } else if (D < m2) m2 = D; }
      d[k * 4] = a[k] * 255; d[k * 4 + 1] = lim(1 - (m2 - m1) / .22) ** 1.5 * 255; d[k * 4 + 2] = b[k] * 255; d[k * 4 + 3] = c[k] * 255; }
  });
  /* asa: r: veias; g: volutas; b: rachaduras. x: de dedo a dedo; y: do pulso à borda */
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; let s = 21; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const galho = (x, y, a, l, w, co, ab, n) => { for (let i = 0; i < 9 && l > 0; i++) { const X = x + Math.sin(a) * l / 9, Y = y - Math.cos(a) * l / 9; g.strokeStyle = co; g.lineWidth = Math.max(.8, w * (1 - i / 11)); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; a += (rnd() - .5) * ab; if (n && rnd() < .42) galho(x, y, a + (rnd() > .5 ? 1 : -1) * (.5 + rnd() * .5), l * .42, w * .55, co, ab, n - 1); } };
  for (let p = 0; p < 4; p++) { for (let i = 0; i < 4; i++) { const e = i % 2 ? 1 : -1; galho(p * 128 + 64 + e * 58, 500 - i * 92, -e * (.55 + rnd() * .4), 170 - i * 8, 5, '#e00', .5, 2); } for (let i = 0; i < 4; i++) galho(p * 128 + 20 + rnd() * 90, 470 - i * 100, (rnd() - .5) * 2.4, 150, 7, '#00e', 1.1, 2); }
  const voluta = (x, y, r, e) => { g.strokeStyle = '#0e0'; g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * 9.5 * e, q = r * (1 - t * .92); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q * .62, y + Math.sin(a) * q); } g.lineWidth = r * .085; g.stroke(); g.beginPath(); g.moveTo(x + r * .62, y); g.quadraticCurveTo(x + r * .7, y + r * 1.0, x + r * .1 * e, y + r * 1.9); g.stroke(); };
  for (let p = 0; p < 4; p++) { voluta(p * 128 + 58, 150, 46, 1); voluta(p * 128 + 78, 275, 32, -1); voluta(p * 128 + 48, 370, 22, 1); }
  const asa = new THREE.CanvasTexture(c); asa.anisotropy = 8; asa.wrapS = THREE.RepeatWrapping;
  return TX = { esc, det, asa };
}

/* ---------- cores: sombra, meio, luz; [brilho, relevo da escama, luz que atravessa, luz própria] ---------- */
const OLHOS = { agua: ['#0a2a6a', '#29c8ff', '#e8fdff'], vento: ['#7a4a00', '#ffc21e', '#fff6b0'], fogo: ['#a02000', '#ffb400', '#fff3a0'], luz: ['#a85a00', '#ffb81e', '#fff2b8'], escuridao: ['#7a0050', '#ff3fae', '#ffd0ee'] };
const TINTAS = {
  agua: { pele: [['#050e3c', '#174a9c', '#5ab4ee'], [.26, 1.25, 0, 0]], ventre: [['#24528e', '#7cb8dc', '#e2f6ff'], [.28, 0, .10, 0]], chifre: [['#2c66b4', '#8fd6f8', '#f4ffff'], [.9, 0, .3, .08]], garra: [['#1c3f86', '#7ab8ea', '#f0fcff'], [.9, 0, .2, 0]], espinho: [['#0c2c78', '#3f9be0', '#e6fbff'], [.6, 0, .30, .02]], membrana: [['#2a2a8e', '#7a6ad8', '#c4d8ff'], [.3, 0, .8, 0]], osso: [['#06123f', '#1b4f9e', '#58a8e4'], [.5, .7, 0, 0]], gema: [['#2a7ad8', '#8be4ff', '#ffffff'], [1, 0, .6, .30]], chama: [['#2a7ad8', '#8be4ff', '#ffffff'], [1, 0, .6, .4]], brilha: '#7fe8ff' },
  vento: { pele: [['#08332c', '#19743e', '#86cf52'], [.4, 1, 0, 0]], ventre: [['#8a8a48', '#dfdc9c', '#fffce0'], [.4, 0, .1, 0]], chifre: [['#4a2e18', '#a47a48', '#f0dcae'], [.5, 0, 0, 0]], garra: [['#3a2616', '#8a6a48', '#f0e2c4'], [.7, 0, 0, 0]], espinho: [['#1c6a34', '#5cb83e', '#dcf486'], [.35, 0, .5, 0]], membrana: [['#1e7440', '#58b450', '#d0f08c'], [.3, 0, .85, 0]], osso: [['#0c3c2c', '#1f7440', '#66b84a'], [.4, .7, 0, 0]], gema: [['#1c9a50', '#8cff9a', '#ffffff'], [1, 0, .5, .3]], chama: [['#1c9a50', '#8cff9a', '#ffffff'], [1, 0, .5, .3]], brilha: '#a8ff7a' },
  fogo: { pele: [['#0a060d', '#241e2a', '#665c68'], [.5, 1, 0, 0]], ventre: [['#201016', '#563a40', '#b88c80'], [.45, 0, 0, 0]], chifre: [['#6a1a08', '#e8701c', '#ffdc7a'], [.6, 0, .1, .12]], garra: [['#3a1208', '#b4562c', '#ffd8a0'], [.7, 0, 0, 0]], espinho: [['#8a1c0a', '#f0601e', '#ffc45a'], [.4, 0, .4, .10]], membrana: [['#7a1008', '#e2440e', '#ffa62c'], [.3, 0, 1, .12]], osso: [['#0a060d', '#241e2a', '#5e5460'], [.5, .7, 0, 0]], gema: [['#ff4a00', '#ffb02a', '#fff6c0'], [1, 0, .5, .8]], chama: [['#e02800', '#ff8a12', '#fff2a0'], [0, 0, 1, 1]], brilha: '#ff7a1c' },
  luz: { pele: [['#75698e', '#c4bccb', '#fbf7ff'], [.6, .85, 0, 0]], ventre: [['#9a7238', '#e2cb94', '#fffae6'], [.5, 0, .1, 0]], chifre: [['#7a420c', '#dc9a26', '#fff0a4'], [.9, 0, 0, 0]], garra: [['#8a6428', '#dcc07c', '#fffbe0'], [.8, 0, 0, 0]], espinho: [['#b87c1e', '#f2c85a', '#fffadc'], [.6, 0, .3, 0]], membrana: [['#d8b468', '#fff0c0', '#ffffff'], [.3, 0, .6, 0]], osso: [['#75698e', '#c4bccb', '#fbf7ff'], [.5, .7, 0, 0]], metal: [['#7a3a08', '#e09a1e', '#fff3a8'], [1.3, 0, 0, 0]], pena: [['#9c6c34', '#e6cc94', '#fff8e4'], [.25, 0, .6, 0]], gema: [['#0a7ad0', '#4fd8ff', '#ffffff'], [1.2, 0, .5, .5]], chama: [['#e09a1e', '#ffe68a', '#ffffff'], [0, 0, 1, .8]], brilha: '#ffe28a' },
  escuridao: { pele: [['#0a0420', '#2f1462', '#8450c4'], [.28, 1.25, 0, 0]], ventre: [['#24123f', '#6a4c9c', '#c4a4ea'], [.28, 0, .05, 0]], chifre: [['#1e1438', '#5e4a88', '#d6c0f4'], [.9, 0, 0, 0]], garra: [['#140a26', '#4c3672', '#dcc4ff'], [1, 0, 0, 0]], espinho: [['#160630', '#5a24a8', '#e08aff'], [.45, 0, .35, .03]], membrana: [['#12062e', '#4c1c92', '#c04ee0'], [.25, 0, .9, .03]], osso: [['#0a0420', '#301664', '#7a4cbc'], [.6, .7, 0, 0]], gema: [['#8a10b0', '#ff5ae0', '#ffe8ff'], [1.1, 0, .5, .7]], chama: [['#5a10b0', '#d050ff', '#ffe0ff'], [0, 0, 1, .8]], brilha: '#e85aff' }
};
const COMUM = { dente: [['#8a6a58', '#f0e2c8', '#ffffff'], [.8, 0, 0, 0]], boca: [['#3a0410', '#b02a38', '#f07a78'], [.6, 0, 0, 0]], metal: [['#7a3a08', '#e09a1e', '#fff3a8'], [1.3, 0, 0, 0]], pena: [['#8a8a8a', '#dddddd', '#ffffff'], [.2, 0, .5, 0]] };
const ORDEM = ['pele', 'ventre', 'chifre', 'garra', 'dente', 'espinho', 'membrana', 'osso', 'olho', 'boca', 'metal', 'gema', 'pena', 'chama'];
/* desperto: cores mais vivas e fundas, metal dourado nos chifres e luz que corre na pele */
const vivo = (h, k) => { const c = new THREE.Color(h), q = {}; c.getHSL(q); return c.setHSL(q.h, lim(q.s * (1 + .25 * k)), lim(q.l * (1 + .06 * k))); };
function paleta(el, desp) {
  const T = TINTAS[el] || TINTAS.fogo, pal = [], prm = []; for (const n of ORDEM) { const q = n === 'olho' ? [OLHOS[el] || OLHOS.fogo, [1, 0, 0, .5]] : T[n] || COMUM[n]; let [c, p] = q; if (desp && n === 'chifre' && el !== 'luz') { c = [T.gema[0][0], c[1], T.gema[0][2]]; p = [1.1, 0, .3, .22]; } for (const h of c) pal.push(vivo(h, desp ? 1 : .35)); prm.push(new THREE.Vector4(...p)); }
  return { pal, prm, brilha: new THREE.Color(T.brilha) };
}

/* ---------- sombreado ---------- */
const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute float mt;attribute vec3 tom;uniform vec3 pal[42];uniform vec4 prm[14];uniform float t,infla,mexe;varying vec3 vW,vN,vP,vQ,cS,cM,cL,vT;varying vec2 vU;varying vec4 vR;varying float vK;
void main(){int k=int(mt+.5);cS=pal[k*3];cM=pal[k*3+1];cL=pal[k*3+2];vR=prm[k];vK=mt;vU=uv;vT=tom;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
if(k<2)transformed+=normal*infla*tom.z;
if(k==13){float a=tom.y;transformed+=vec3(sin(t*7.+position.y*9.+tom.z*20.),.4*sin(t*11.+position.x*8.),cos(t*6.+position.y*7.+tom.z*9.))*.075*a*a;}
if(k==6){transformed.z+=mexe*.035*sin(t*5.+uv.x*30.+uv.y*4.)*uv.y*tom.z;}
vQ=transformed;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vP=transformed;vN=normalize(mat3(modelMatrix)*objectNormal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `
precision highp float;
uniform sampler2D esc,det,asa;uniform vec3 L,kc,cc,sc,rc,ar,aura,brilha,lzc,lzp,tinge;uniform vec2 tingeK;uniform float t,desp,fl,som,silh,dist,facho,el,lzi,bocaF,gelo,olhoF,queima;
varying vec3 vW,vN,vP,vQ,cS,cM,cL,vT;varying vec2 vU;varying vec4 vR;varying float vK;
void main(){int k=int(vK+.5);vec3 N=normalize(vN),V=normalize(cameraPosition-vW);bool folha=k==6||k==12;if(!gl_FrontFacing)N=-N;
/* desfazer: o corpo se apaga em brasas do elemento, de baixo para cima */
float fim=1.;if(som>0.){fim=texture2D(det,vQ.xy*.55+vQ.z*.3).r*.75+.25*texture2D(det,vQ.zy*1.7).a-som*1.25+.12;if(fim<0.)discard;}
vec3 dx=dFdx(vW),dy=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);float dt=ux.x*uy.y-ux.y*uy.x;vec3 T=(dx*uy.y-dy*ux.y)*sign(dt),B=(dy*ux.x-dx*uy.x)*sign(dt);float tl=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));T*=tl;B*=tl;
vec4 nu=texture2D(det,vQ.xy*.35+vQ.zz*.21);float grao=texture2D(det,vQ.zy*.9+vQ.x*.4).b,tom=.5,ao=vT.x,ext=0.,gl=vR.x;vec3 em=vec3(0.);
if(vR.y>0.){vec4 e=texture2D(esc,vU*.25);vec2 r=(e.xy*2.-1.)*vR.y;N=normalize(N+T*r.x*1.15+B*r.y*1.15);tom=mix(.5,e.z,vR.y);ao*=mix(1.,e.w,vR.y*.85);}
else if(k==12){/* pena: haste e barbas */float b=abs(vU.x),h=smoothstep(.10,.02,b);float f=sin((vU.y*26.-b*7.)*3.14);N=normalize(N+T*sign(vU.x)*.25+B*f*.10);tom=.5+.10*f*(1.-h)+.25*h;ao*=1.-.35*smoothstep(.75,1.,b);}
else if(k==1){tom=.5+(grao-.5)*.35;}
else if(k==11){vec3 q=normalize(cross(dx,dy));N=normalize(mix(N,dot(q,V)<0.?-q:q,.85));}
else tom=.5+(grao-.5)*.4;
float nl=dot(N,L),lz=smoothstep(-.42,.88,nl);
if(folha||vR.z>0.)lz=mix(lz,max(lz,.35+.5*smoothstep(-.2,.9,-nl)),vR.z);
float v=lz*.74+(tom-.5)*.62+(vT.y-.5)*.50+(nu.r-.5)*.30+.05;v*=mix(.42,1.,ao);if(el<.5||el>3.5)v=v*1.16-.17+(tom-.5)*.18;v=clamp(v,0.,1.);
vec3 b=v<.5?mix(cS,cM,smoothstep(0.,1.,v*2.)):mix(cM,cL,smoothstep(0.,1.,v*2.-1.));
/* asa: veias, volutas e a borda acesa */
if(k==6){vec3 a=texture2D(asa,vec2(vU.x,1.-(1.-vU.y))).rgb;float bo=smoothstep(.55,1.,vT.y);
 if(el<.5){/* lilás no meio, azul nas pontas, veios de gelo */float lil=smoothstep(.25,.75,nu.r+.25*sin(vU.x*25.));b=mix(b,b*vec3(.55,.95,1.25),1.-lil);b=mix(b,vec3(.80,.93,1.),a.b*.70+a.r*.55);b=mix(b,vec3(.92,.98,1.),bo*bo*.40);if(vT.y>.90+.14*texture2D(det,vU*vec2(3.,.5)).r&&vT.z>.12)discard;}
 else if(el<1.5){/* espirais do vento, claras e largas */b=mix(b,vec3(.90,1.,.62),smoothstep(.15,.7,a.g)*.85);em+=brilha*a.g*(.10+.08*sin(t*1.6+vU.y*7.));b=mix(b,cS,a.r*.30);}
 else if(el<2.5){float p=.75+.25*sin(t*2.2+vU.y*9.+nu.r*8.);b=mix(b,cS*.5,a.r*.3);em+=vec3(1.,.42,.06)*(a.b*.95+a.r*.18)*p;b=mix(b,b*b*.7,smoothstep(.35,0.,vT.y)*.5);}
 else{if(vT.z>.10&&vT.y>.74+.42*texture2D(det,vU*vec2(4.6,.9)+.3).r)discard;if(vT.z>.25&&vT.y>.45&&texture2D(det,vU*vec2(2.1,1.3)+.71).r>.735)discard;b=mix(b,cS*.6,a.r*.45);float s=step(.985,texture2D(det,vU*vec2(3.1,2.3)).a);em+=brilha*(bo*bo*.22+a.b*.42*(.6+.4*sin(t*1.7+vU.y*11.))+s*.0);}
 ao*=mix(.72,1.,smoothstep(0.,.30,vT.z));}
/* fogo: rachadura de lava que respira */
if(el>1.5&&el<2.5&&(k==0||k==7||k==1)){vec2 q=k==1?vec2(vU.x*.5+vQ.y*.5,vQ.y*1.2):vU*.058;float c=texture2D(det,q).g,m=smoothstep(.40,.56,texture2D(det,q*.6+.37).r);float p=.70+.30*sin(t*1.8+nu.r*9.+vQ.y*2.5);float f=(k==1?smoothstep(.94,.99,vU.y*step(vU.y,.76)/.75)*1.2:smoothstep(.45,.95,c)*m);em+=mix(vec3(.95,.13,.01),vec3(1.,.66,.16),smoothstep(.5,1.1,f*p))*f*p*1.35;b=mix(b,cS*.5,smoothstep(.12,.45,c)*m*.6*float(k!=1));}
if(el>1.5&&el<2.5&&k==1){em+=vec3(1.,.36,.05)*smoothstep(.30,.0,vU.y)*.8*(.75+.25*sin(t*1.8+vQ.y*3.));}
/* agua: gelo nas costas e luz de fundo d'água */
if(el<.5&&k==0){float c=texture2D(det,vQ.xz*.9+vec2(t*.02,0.)).g;b+=cL*.10*smoothstep(.6,1.,c);}
if(el>3.5&&(k==0||k==7)){float s=texture2D(det,vU*.05+.2).g*smoothstep(.55,.7,nu.r);em+=brilha*smoothstep(.7,1.,s)*(.22+.18*sin(t*1.4+vQ.y*3.));}
/* olho */
if(k==8){float r=length(vU*vec2(1.,1.06)),f=smoothstep(.10,.055,abs(vU.x)*(1.+.9*abs(vU.y)))*smoothstep(.56,.42,abs(vU.y));vec3 ir=mix(cM*1.05,cL,smoothstep(.55,.05,r)*.6+.4*smoothstep(.1,-.5,vU.y));ir=mix(ir,cS,smoothstep(.44,.62,r));vec3 es=mix(vec3(1.,.96,.88),cM,.18)*mix(1.,.55,smoothstep(.0,.8,vU.y));b=mix(ir,es,smoothstep(.62,.68,r));b=mix(b,vec3(.02,.0,.03),f);b=mix(b,vec3(.03,.01,.03),smoothstep(.92,1.04,r));float h=smoothstep(.17,.11,length(vU-vec2(-.20,.26)))+.5*smoothstep(.09,.05,length(vU-vec2(.22,-.22)));b=mix(b,vec3(1.),min(1.,h));em+=ir*smoothstep(.66,.3,r)*(1.-f)*(.35+.5*desp+olhoF);lz=max(lz,.75);}
if(k==9){float g=1.-smoothstep(.0,.85,vT.y);em+=mix(brilha,vec3(1.,.95,.8),smoothstep(.6,1.,g)*.6)*bocaF*(g*g*1.1+.04);if(vT.z<.5)b*=mix(.75,.35,g);}
/* luz: sol, céu, volta do chão. A sombra nunca é cinza: puxa para o céu */
vec3 Kc=mix(kc,vec3(max(kc.r,max(kc.g,kc.b))),.25);float ceu=.5+.5*N.y;vec3 luz=Kc*lz*1.12+mix(sc,cc,ceu)*mix(.52,.30,lz)*mix(.55,1.,ao);luz*=mix(el<.5||el>3.5?.60:.76,1.,smoothstep(0.,1.3,vP.y));
vec3 x=b*luz;
/* clarão de golpe perto */
{vec3 d=lzp-vW;float q=dot(d,d);x+=b*lzc*lzi*max(0.,dot(N,normalize(d))*.7+.3)/(1.+q*.9);}
vec3 Hh=normalize(L+V);float nh=max(0.,dot(N,Hh)),e=pow(nh,mix(10.,70.,min(1.,gl)));x+=mix(cL,vec3(1.),.4)*Kc*e*gl*.55*ao*step(.0,nl+.2);
if(k==10){float s=max(smoothstep(.05,.0,abs(abs(vU.x)-.84)),smoothstep(.05,.0,abs(abs(vU.y-.5)-.40)));ao*=1.-.55*s;vec3 R=reflect(-V,N);float m=smoothstep(-.1,.75,R.y+.25*sin(R.x*5.+R.z*3.));x=mix(cS*.75,cL*1.05,m)*mix(.55,1.1,lz)*mix(.6,1.,ao)+cM*.18;x+=vec3(1.,.95,.8)*pow(nh,46.)*.9;}
/* contorno de luz: frio do lado de trás, quente do lado do sol */
float fr=1.-max(0.,dot(N,V));float rim=fr*fr*fr;x+=rc*rim*smoothstep(-.1,.8,dot(N,normalize(vec3(.62,.35,-.70))))*mix(.55,1.05,ao)*(.35+.65*b+.15);x+=Kc*rim*smoothstep(.2,1.,nl)*.35*(b+.1);
if(k==11){float f=.5+.5*dot(N,normalize(vec3(-.3,.9,.4)));x=mix(cS,mix(cM,cL,smoothstep(.55,1.,f)),smoothstep(.1,.6,f))*(.55+.6*lz)+cL*fr*fr*.45+cL*e*.8;}
x+=b*vR.w*(k==13?1.5:k==11?.6:1.1)+em;
if(k==13){float q=clamp(1.-vT.y+.22*sin(t*9.+vQ.y*8.+vU.x*2.),0.,1.);x=q>.62?mix(cM,cL,(q-.62)*2.4):mix(cS,cM,q/.62);x*=1.15;if(vT.y>.35&&texture2D(det,vec2(vU.x*.16,vU.y*.5-t*.9)).r<(vT.y-.35)*.62)discard;}
/* desperto: onda de luz que sobe pelo corpo e contorno aceso */
{float h=vP.y;float on=smoothstep(.16,0.,abs(fract(t*.22)*3.6-.3-h));x+=brilha*desp*(rim*.75+on*.20*(.4+tom)+.05*smoothstep(.6,1.,tom));}
x+=facho*vec3(1.,.8,.46)*(b*(.3+.7*max(0.,N.y)));
/* estados */
if(queima>0.){/* carvão com fendas em brasa, em qualquer elemento */vec4 q1=texture2D(det,vQ.xy*.42+vQ.z*.31),q2=texture2D(det,vQ.zy*.42+vQ.x*.27+.4);vec3 an=abs(N);float r=mix(q1.g,q2.g,step(an.z,an.x)),m=smoothstep(.30,.48,mix(q1.r,q2.r,step(an.z,an.x))+.10*sin(t*1.7+vQ.y*2.)),p=.72+.28*sin(t*6.+vQ.y*7.+nu.r*9.);x=mix(x,x*vec3(.30,.20,.17),m*queima*.82);float f=smoothstep(.25,.85,r)*m;x+=queima*(mix(vec3(1.,.12,.01),vec3(1.,.72,.20),smoothstep(.45,1.,f*p))*f*p*2.1+vec3(1.,.30,.04)*m*.13*p+vec3(1.,.35,.06)*rim*.8);}
x=mix(x,dot(x,vec3(.3,.59,.11))*tinge*1.6+tinge*.05,tingeK.x);x+=tinge*tingeK.y*(rim*1.4+.25*smoothstep(.45,.75,texture2D(det,vQ.xy*.8-vec2(0.,t*.8)).r));
if(gelo>0.){/* preso no gelo: casca lisa e facetada por cima da cor da fera, com trincas brancas e brilho duro */vec3 fc=normalize(floor(N*2.6+.5)+.001);float gz=dot(fc,L)*.5+.5,tr=smoothstep(.45,.9,texture2D(det,vQ.xy*.55+vQ.z*.4).g),ge=pow(max(0.,dot(fc,Hh)),18.);vec3 z=mix(vec3(.05,.22,.50),vec3(.62,.88,1.),gz*gz);x=mix(x*vec3(.55,.80,1.10),z,(.38+.24*N.y)*gelo);x+=gelo*(vec3(.8,.95,1.)*(tr*.55+ge*.9+rim*.9)+vec3(.85,.95,1.)*smoothstep(.55,.95,N.y)*.45);}
x=mix(x,ar*(.35+.65*dot(b,vec3(.3,.59,.11))),dist*.14);
x=mix(x,1.-exp(-x*1.45),smoothstep(.7,1.25,max(x.r,max(x.g,x.b)))*.8);
x=mix(x,vec3(1.),fl*.75);x+=aura*.45*fl;if(som>0.)x=mix(x*.8,mix(brilha*1.5,vec3(1.),smoothstep(.05,0.,fim)),smoothstep(.14,0.,fim));
x*=1.-.96*silh;gl_FragColor=vec4(x,1.);
#include <colorspace_fragment>
}`;
/* sombra de verdade: a própria malha deitada no chão, na direção do sol */
const VERTS = `
#include <common>
#include <skinning_pars_vertex>
uniform vec3 L;uniform float chaoY;varying float vH;varying vec3 vQ;
void main(){
#include <skinbase_vertex>
#include <begin_vertex>
vQ=transformed;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);float h=max(0.,w.y-chaoY);vH=h;w.xz-=L.xz/L.y*h*.85;w.y=chaoY;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAGS = `uniform vec3 breu;uniform float op,som;varying float vH;varying vec3 vQ;void main(){gl_FragColor=vec4(breu,op*(1.-som)*mix(.62,.40,clamp(vH*.4,0.,1.)));
#include <colorspace_fragment>
}`;
export const NUM_EL = { agua: 0, vento: 1, fogo: 2, luz: 3, escuridao: 4 };
const uv = v => ({ value: v });
export function materiais(el, desp, luz, aura) {
  const T = texturas(), P = paleta(el, desp), un = { pal: uv(P.pal), prm: uv(P.prm), brilha: uv(P.brilha), esc: uv(T.esc), det: uv(T.det), asa: uv(T.asa), t: uv(Math.random() * 9), L: uv(new THREE.Vector3(-.42, .76, .50).normalize()), aura: uv(new THREE.Color(aura)), el: uv(NUM_EL[el] ?? 2), desp: uv(desp ? .8 : 0), fl: uv(0), som: uv(0), silh: uv(0), dist: uv(0), facho: uv(0), infla: uv(0), mexe: uv(1), lzc: uv(new THREE.Color()), lzp: uv(new THREE.Vector3()), lzi: uv(0), bocaF: uv(0), gelo: uv(0), olhoF: uv(0), queima: uv(0), tinge: uv(new THREE.Color('#000')), tingeK: uv(new THREE.Vector2()), op: uv(1), chaoY: uv(.03), ...luz };
  const m = new THREE.ShaderMaterial({ uniforms: un, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true });
  const s = new THREE.ShaderMaterial({ uniforms: un, vertexShader: VERTS, fragmentShader: FRAGS, transparent: true, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  return { un, m, s };
}
export const trocaDesperto = (el, un) => { const P = paleta(el, true); un.pal.value = P.pal; un.prm.value = P.prm; };
