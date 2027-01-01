/* Farol das Feras: fogo, água, vento, luz e sombra vivos, presos ao corpo das feras.
   Cada fera tem duas malhas (atrás e na frente do corpo) com todos os seus emissores: duas chamadas de desenho, qualquer que seja o número deles.
   Os emissores são dados (VIVO em familias.js, ou figura.json de quem tem peças). O ponto preso à peça vem de Ator2D.onde.
   Medidas no plano da figura: 1 = o quadro de 1000, y para cima a partir do chão. */
import * as THREE from 'three';

const R = Math.random, PI = Math.PI, lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, TOTAL = { chama: 0, agua: 1, vento: 2, luz: 3, sombra: 4 };
const POUCO = globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
/* cores de fora para dentro, já na cor da tela */
const CORES = {
  chama: ['#a81f08', '#f4600f', '#ffb52a', '#fff4bd'], agua: ['#1b5fb8', '#3fa9ee', '#a5e8ff', '#ffffff'], vento: ['#2f8a4c', '#8fdc6a', '#dcffa6', '#ffffff'],
  luz: ['#e8a01c', '#ffd45a', '#fff1b0', '#ffffff'], sombra: ['#170a28', '#3a1766', '#7d35c9', '#eeb4ff']
};
export const TIPO_DE = { fogo: 'chama', agua: 'agua', vento: 'vento', luz: 'luz', escuridao: 'sombra' };

/* dois ruídos sem emenda, já esticados de 0 a 1 */
let RU = null;
export function ruido() {
  if (RU) return RU; const n = 128, d = new Uint8Array(n * n * 4); let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < 2; c++) {
    const v = new Float32Array(n * n); for (const [q, a] of [[4, .55], [8, .3], [16, .15]]) { const m = Float32Array.from({ length: q * q }, rnd), le = (x, y) => m[(y % q) * q + x % q]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * q, Y = y / n * q, i = X | 0, j = Y | 0; let f = X - i, g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); v[y * n + x] += a * ((le(i, j) * (1 - f) + le(i + 1, j) * f) * (1 - g) + (le(i, j + 1) * (1 - f) + le(i + 1, j + 1) * f) * g); } }
    let a = 9, b = -9; for (const x of v) { a = Math.min(a, x); b = Math.max(b, x); } for (let i = 0; i < v.length; i++) d[i * 4 + c] = 255 * (v[i] - a) / (b - a);
  }
  for (let i = 0; i < n * n; i++) d[i * 4 + 3] = 255;
  RU = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); RU.wrapS = RU.wrapT = THREE.RepeatWrapping; RU.magFilter = RU.minFilter = THREE.LinearFilter; RU.needsUpdate = true; return RU;
}

/* v: (de um lado ao outro -1..1, da base à ponta 0..1, as mesmas medidas em bocas de chama). k: (sorte, força, forma, opacidade)
   forma: 0 chama num ponto, 1 chama numa linha, 2 fita que corre, 3 raios, 4 brilho solto no ar, 5 miudeza (faísca, gota, folha, cisco, fumaça) */
const VERT = 'attribute vec4 v,k;varying vec4 V,K;void main(){V=v;K=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FRAG = `uniform sampler2D ru;uniform float t,op,sil;uniform vec3 c0,c1,c2,c3;varying vec4 V,K;
vec2 le(vec2 p){return textureLod(ru,p,0.).rg;}
/* cores em degraus de borda firme, como no desenho */
vec4 degraus(float f,float q,float d){vec3 c=mix(c0,c1,smoothstep(.09-d,.12+d,f));c=mix(c,c2,smoothstep(.30-d,.36+d,q));c=mix(c,c3,smoothstep(.62-d,.72+d,q));return vec4(c,1.)*smoothstep(-d,d,f);}
void main(){vec4 o=vec4(0.);float f=0.,q=0.,s=V.y,G=K.z;
if(G<1.5){
 /* o ar quente sobe e entorta as línguas; a altura de cada língua muda sozinha, com ponta fina; perto da ponta pedaços se soltam */
 float lento=EL==4?.45:1.;vec2 a=le(vec2(V.z*.24+K.x,V.w*.21-t*.55*lento)),b=le(vec2(V.z*.55-K.x,V.w*.42-t*1.02*lento));
 float X=V.z+((a.x-.5)*.62*s+(b.x-.5)*.34*pow(s,.7))*(EL==4?1.7:1.),r1=1.-abs(le(vec2(X*.47+K.x*3.,t*.15*lento+K.x)).x*2.-1.),r2=1.-abs(le(vec2(X*1.05+K.x,K.x-t*.24*lento)).y*2.-1.),li=.55*r1+.45*r2;
 float c=le(vec2(V.z*.85+K.x*2.+(a.y-.5)*.3,V.w*.5-t*1.3*lento)).y,solto=smoothstep(.22,.95,s)*c*(EL==4?.62:.42),F=.84+.16*K.y,H;
 if(G<.5){float e=X*2.,l=max(0.,1.-e*e);H=pow(l,.8)*(.6+.62*li)*F;f=(H-s)*1.15-solto;float ci=(sqrt(max(0.,1.-pow(1.-min(1.,s/.3),2.)))*(.93+.14*a.y)-abs(e))*.62;f=min(f,ci);q=min((H*.8-s)*1.6,ci*2.6-.05)+(c-.5)*.36;}
 else{float p=min(1.,(1.-abs(V.x))*3.5);H=(.16+.86*li)*(.35+.65*p)*F;f=(H-s)*1.2-solto*.9;f=min(f,s*3.4-.2+(b.y-.5)*.6);q=min((H*.72-s)*1.45,s*4.+.12)+(c-.5)*.34;}
}
#if EL==1||EL==2
if(G>1.5&&G<2.5){/* fita: a ponta corre na frente, a cauda afina e se desfaz */
 vec2 a=le(vec2(V.w*.2-t*.5+K.x,V.x*.12+K.x)),b=le(vec2(V.w*.55-t*1.1+K.x,V.x*.3));float l=sin(min(1.,s*1.06)*3.1416);l=pow(max(l,0.),.55);
 f=l-abs(V.x+(a.x-.5)*.5)-(b.x*.55)*smoothstep(.45,1.,s);
 #if EL==1
 q=smoothstep(.52,.6,b.x+.12*V.x)*.5+smoothstep(.2,.1,abs(V.x-.36*l-(b.y-.5)*.22))*.9*smoothstep(.98,.6,s);
 #else
 float r=abs(fract((V.x*.5+.5)*3.+(a.x-.5)*.8)-.5);f=min(f,(.34-r)*2.2+.35*l-.2);q=.3+.5*b.x;
 #endif
}
#endif
#if EL==3
if(G>2.5&&G<3.5){/* raios que giram devagar, cada um com seu tamanho */
 float r=length(V.xy),g=atan(V.y,V.x),n=le(vec2(g*.4775+K.x+t*.012,t*.05)).x,m=le(vec2(g*.955-t*.02,K.x+t*.07)).y;float ra=smoothstep(.44,.6,n*.55+m*.6);
 float b=ra*smoothstep(1.,.1,r/(.5+.5*n))*smoothstep(.04,.2,r)+.34*exp(-r*r*7.);o=vec4(mix(c1,c3,b*.8)*b*K.w,b*K.w*.3);}
#endif
float d=clamp(fwidth(f)*.75,.012,.3);
if(G<2.5){
 #if EL==0
 o=degraus(f,q*1.05,d);
 #elif EL==4
 /* fumaça escura com a beira acesa */
 vec2 z=le(vec2(V.z*.5+K.x+.09*sin(V.w*4.-t*1.4),V.w*.3-t*.26)),y=le(vec2(V.z*.95-K.x+(z.x-.5)*.5,V.w*.6-t*.5));float be=smoothstep(.15+d,.04,f),rolo=smoothstep(.09,.01,abs(z.x-.52))+.75*smoothstep(.07,.0,abs(y.y-.45));vec3 c=mix(c0,c1,smoothstep(.3,.75,z.y));c=mix(c,c2,min(1.,rolo)*.6);c=mix(c,mix(c2,c3,smoothstep(.55,.9,y.x)),be*.9);o=vec4(c,1.)*smoothstep(-d,d,f)*mix(.94,.6,smoothstep(.25,.95,s));
 #elif EL==1
 vec3 c=mix(c0,c1,smoothstep(.08,.2,f)*(.55+.45*smoothstep(-.7,.5,V.x)));c=mix(c,c2,smoothstep(.36,.46,q)*.85);c=mix(c,c3,smoothstep(.74,.84,q));o=vec4(c,1.)*smoothstep(-d,d,f)*(q>.36?.95:.86);
 #else
 vec3 c=mix(c0,c1,smoothstep(.02,.16,f));c=mix(c,c2,smoothstep(.45,.65,q));o=vec4(c,.85)*smoothstep(-d,d,f)*.9;
 #endif
 o*=K.w;
}
if(G>3.5&&G<4.5){float r=length(V.xy),n=le(vec2(V.x*.25+K.x,V.y*.2-t*.3)).x,b=pow(max(0.,1.-r),2.2)*(.7+.5*n);o=vec4(mix(c1,c2,b)*b,EL==4?b*.6:b*.12)*K.w;}
if(G>4.5){vec2 p=V.xy;float vi=V.w;
 #if EL==0
 float w=1.-abs(p.y);f=w*.55-abs(p.x+(le(vec2(p.y*.2+K.x,t)).x-.5)*.5)*.9;q=f*2.2-vi*.8+.35;o=degraus(f,q,fwidth(f)+.02);
 #elif EL==1
 float y=p.y*.5+.5,l=.62*sqrt(max(0.,1.-pow(1.-min(y*1.9,1.),2.)))*(1.-smoothstep(.45,1.,y));f=l-abs(p.x);vec3 c=mix(c0,c1,smoothstep(.05,.2,f));c=mix(c,c3,smoothstep(.2,.1,length(p-vec2(-.15,-.42))));o=vec4(c,1.)*smoothstep(0.,fwidth(f)+.02,f);
 #elif EL==2
 float y=p.y*.5+.5;f=sin(y*3.1416)*.5*(1.-.35*y)-abs(p.x);vec3 c=mix(c0,c1,smoothstep(.03,.14,f)*(p.x>0.?1.:.72));c=mix(c,c2,smoothstep(.07,.02,abs(p.x))*.8);o=vec4(c,1.)*smoothstep(0.,fwidth(f)+.02,f);
 #elif EL==3
 vec2 a=abs(p);f=max(0.,1.-length(a))*.35+smoothstep(.16,0.,min(a.x,a.y)*(1.+3.*max(a.x,a.y)))*max(0.,1.-max(a.x,a.y));o=vec4(mix(c1,c3,f)*f,f*.45);
 #else
 float n=le(p*.16+vec2(K.x,K.x*1.3+t*.05)).x,m=le(p*.4+vec2(K.x,-t*.1)).y;if(K.y>.5){float r=length(p),an=atan(p.y,p.x+1e-4);f=min(1.-r-n*.5-vi*.55+m*.2,.8-r+.12*sin(an*3.+K.x*9.+t*1.3)-vi*.35);float dd=fwidth(f)+.03;vec3 cc=mix(c2,c1,smoothstep(.0,.14,f));cc=mix(cc,c0,smoothstep(.14,.4,f)*.75);o=vec4(cc,1.)*smoothstep(0.,dd,f)*.62*(1.-vi*.6);}else{f=.8-abs(p.x)*1.3-abs(p.y);o=vec4(mix(c2,c3,smoothstep(.2,.55,f)),1.)*smoothstep(0.,fwidth(f)+.05,f);}
 #endif
 o*=K.w;}
o*=op;o.rgb*=1.-.96*sil;if(o.a+o.r+o.g+o.b<.004)discard;gl_FragColor=o;}`;

const FILAS = 8, FIO = 14, VMAX = 620;
/* uma malha com espaço fixo, refeita a cada quadro */
class Malha {
  constructor(mat, n) { this.g = new THREE.BufferGeometry(); this.n = n; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 4); this.k = new Float32Array(n * 4); this.i = new Uint16Array(n * 6); const B = (a, q) => { const b = new THREE.BufferAttribute(a, q); b.setUsage(THREE.DynamicDrawUsage); return b; }; this.g.setAttribute('position', B(this.p, 3)); this.g.setAttribute('v', B(this.v, 4)); this.g.setAttribute('k', B(this.k, 4)); this.g.setIndex(B(this.i, 1)); this.o = new THREE.Mesh(this.g, mat); this.o.frustumCulled = false; this.zera(); }
  zera() { this.c = this.q = 0; }
  ponto(x, y, a, b, c, d, s, f, g, o) { const i = this.c++, p = i * 3, q = i * 4; this.p[p] = x; this.p[p + 1] = y; this.v[q] = a; this.v[q + 1] = b; this.v[q + 2] = c; this.v[q + 3] = d; this.k[q] = s; this.k[q + 1] = f; this.k[q + 2] = g; this.k[q + 3] = o; return i; }
  cabe(n) { return this.c + n <= this.n; }
  face(a, b, c, d) { const q = this.q; this.i[q] = a; this.i[q + 1] = b; this.i[q + 2] = c; this.i[q + 3] = c; this.i[q + 4] = b; this.i[q + 5] = d; this.q += 6; }
  /* quadrado girado: brilho, raios, miudezas */
  quadro(x, y, l, h, g, z, w, s, f, forma, o) { if (!this.cabe(4)) return; const c = Math.cos(g), e = Math.sin(g), P = (a, b) => this.ponto(x + a * l * c - b * h * e, y + a * l * e + b * h * c, a, b, z, w, s, f, forma, o), a = P(-1, -1), b = P(1, -1), d = P(-1, 1), i = P(1, 1); this.face(a, b, d, i); }
  envia() { this.o.visible = this.q > 0; this.g.setDrawRange(0, this.q); if (!this.q) return; for (const [n, t] of [['position', 3], ['v', 4], ['k', 4]]) { const a = this.g.attributes[n]; a.clearUpdateRanges ? (a.clearUpdateRanges(), a.addUpdateRange(0, this.c * t)) : (a.updateRange.offset = 0, a.updateRange.count = this.c * t); a.needsUpdate = true; } const i = this.g.index; i.clearUpdateRanges ? (i.clearUpdateRanges(), i.addUpdateRange(0, this.q)) : (i.updateRange.offset = 0, i.updateRange.count = this.q); i.needsUpdate = true; }
  solta() { this.g.dispose(); }
}

/* quanto o elemento cresce em cada gesto. k: ponto do gesto, de 0 a 1 */
function animo(a) {
  if (!a.vivo) return 0; const k = a.tq, n = a.at;
  if (/^Atk/.test(n)) { const g = n === 'Atk2' ? .5 : .4; return k < g ? 1.1 + .7 * k / g : k < g + .16 ? 2.3 : Math.max(1, 2.3 - (k - g - .16) * 3.4); }
  if (n === 'Cast') return k < .5 ? 1.2 + 1.1 * k * 2 : Math.max(1.1, 2.3 - (k - .5) * 2.4); if (n === 'Win' || n === 'Abre' || n === 'Rugido') return 1.7; if (n === 'Junta') return .55; if (n === 'Hit') return k < .3 ? .5 : .85; if (n === 'Death') return 0; return n === 'Run' ? 1.15 : 1;
}

export class Vivo {
  /* a: Ator2D. lista: emissores. el: elemento da fera */
  constructor(a, lista, el) {
    this.a = a; this.f = 1; this.fv = 0; this.t = R() * 50; this.rx = this.ry = null; this.luzes = []; this.peq = []; this.acum = 0;
    const C = (a.F.vivoCores && a.F.vivoCores[el]) || CORES[TIPO_DE[el]] || CORES.chama, U = this.un = { ru: { value: ruido() }, t: { value: 0 }, op: { value: 1 }, sil: { value: 0 } }; C.forEach((c, i) => { const q = new THREE.Color(c).convertLinearToSRGB(); U['c' + i] = { value: q }; });
    this.tipo = TOTAL[TIPO_DE[el]] ?? 0;
    this.mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG.replace(/\bEL\b/g, String(this.tipo)), transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.tras = new Malha(this.mat, VMAX); this.frente = new Malha(this.mat, VMAX); a.corpo.add(this.tras.o, this.frente.o);
    const cs = a.cs, i0 = this.i0 = Math.max(0, cs.findIndex(q => q.n === 'corpo' || q.n === 'saia' || q.n === 'tronco'));
    this.es = lista.map(e => this.monta(e)).filter(Boolean);
  }
  monta(e) {
    const a = this.a, px = (e.l ? e.l[0] : e.p || [500])[0] / 1000, q = a.cs.filter(x => x.n === e.em).sort((b, c) => Math.abs(b.m.uniforms.piv.value.x - px) - Math.abs(c.m.uniforms.piv.value.x - px))[0] || a.cs.find(x => x.n === 'corpo') || a.cs[this.i0], ch = a.F.chao, K = v => v / 1000, pts = (e.l || [e.p]).map(([x, y]) => [K(x), (ch - y) / 1000]); if (!pts[0]) return null;
    const [w, h] = (e.tam || [120, 200]).map(K), t = e.t || ['chama', 'agua', 'vento', 'luz', 'sombra'][this.tipo], o = { e, q, w, h, t, f: e.f ?? 1, s: R() * 7, luz: e.luz ?? 1, onde: e.onde || 'tras', dir: (e.dir || 0) * PI / 180, linha: !!e.l, pts: [], nos: [] };
    if (e.l) { /* linha: pontos a distâncias iguais, um pouco além das pontas */
      let c = 0; const D = [0]; for (let i = 1; i < pts.length; i++) D.push(c += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); o.c = c; const n = o.n = Math.max(3, Math.min(9, Math.round(c / Math.max(.05, h * .34)) + 1));
      for (let i = 0; i < n; i++) { const d = c * i / (n - 1); let j = 1; while (j < pts.length - 1 && D[j] < d) j++; const f = lim((d - D[j - 1]) / (D[j] - D[j - 1] || 1)); o.pts.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f]); }
    } else { o.pts = pts; o.n = 1; }
    for (let i = 0; i < o.n; i++) o.nos.push(new Float32Array((FILAS + 1) * 2).fill(NaN)); o.at = o.pts.map(() => [0, 0]); o.v = [0, 0]; return o;
  }
  /* uma leva a mais de faíscas, gotas ou folhas */
  jorra(n = 8) { if (!POUCO) this.acum += n; }
  passo(dt) {
    const a = this.a, lv = a.arena.leve || 0, U = this.un, morto = !a.vivo, sil = a.sil ? a.sil.value : 0; dt = Math.min(dt, .1);
    const alvo = animo(a) * (a.v.desp ? 1.22 : 1), rr = alvo > this.f ? 11 : morto ? 4.2 : 4.5; this.f += (alvo - this.f) * (1 - Math.exp(-dt * rr)); if (POUCO) this.f = Math.min(this.f, 1.25);
    if (/^(Atk|Cast)/.test(a.at)) { const g = a.at === 'Atk1' ? .4 : .5; if (a.tq > g && !this.bateu) { this.bateu = 1; this.jorra(lv ? 5 : 12); } if (a.tq < g) this.bateu = 0; } else this.bateu = 0;
    this.t += dt * (POUCO ? .3 : .85 + .2 * this.f); U.t.value = this.t % 400; U.sil.value = sil; U.op.value = (1 - a.som) * lim(this.f * 4) * (sil > .02 ? 1 - sil : 1);
    /* o corpo andou: o que já saiu dele fica para trás */
    const c = a.corpo.quaternion, P = a.raiz.position, S = Math.max(.01, a.corpo.scale.x * a.raiz.scale.x), X = new THREE.Vector3(1, 0, 0).applyQuaternion(c).dot(P) / S, Y = new THREE.Vector3(0, 1, 0).applyQuaternion(c).dot(P) / S; let dx = this.rx === null ? 0 : X - this.rx, dy = this.rx === null ? 0 : Y - this.ry; this.rx = X; this.ry = Y; const novo = Math.abs(dx) + Math.abs(dy) > 2.5; if (novo) dx = dy = 0;
    this.tras.zera(); this.frente.zera(); this.luzes.length = 0; const vivo = U.op.value > .01 && a.raiz.visible;
    if (vivo) for (const o of lv ? this.es.slice(0, lv > 1 ? 2 : 4) : this.es) this.emite(o, dt, dx, dy, novo, lv);
    this.miudas(dt, dx, dy, lv, vivo); this.tras.envia(); this.frente.envia(); this.lv = lv;
  }
  emite(o, dt, dx, dy, novo, lv) {
    const a = this.a, f = this.f * o.f, L = a.lado; let mx = 0, my = 0; const ax = o.at[0][0], ay = o.at[0][1];
    o.pts.forEach((p, i) => { a.onde(o.q, p[0], p[1], o.at[i]); mx += o.at[i][0] / o.n; my += o.at[i][1] / o.n; });
    if (dt > .0005) { const z = 1 - Math.exp(-dt * 20), q = novo || o.ini === undefined ? 0 : 1; o.v[0] += ((o.at[0][0] - ax + dx) / dt * q - o.v[0]) * z; o.v[1] += ((o.at[0][1] - ay + dy) / dt * q - o.v[1]) * z; } if (o.e.preso && o.ini) { dx = ax - o.at[0][0]; dy = ay - o.at[0][1]; } /* preso: dentro de um vidro, não deixa rastro */ o.ini = 1; o.mx = mx; o.my = my; o.vel = Math.hypot(o.v[0], o.v[1]);
    if (o.t === 'chama' || o.t === 'sombra') this.chama(o, f, dt, dx, dy, novo, L, lv); else if (o.t === 'luz') this.brilha(o, f, lv); else this.fita(o, f, dt, dx, dy, novo, L, lv);
    if (o.e.preso && o.t !== 'luz') this.frente.quadro(mx, my + (o.t === 'chama' || o.t === 'sombra' ? o.h * .35 : 0), .062, .062, 0, 0, 0, o.s, 1, 4, 1.1);
    if (o.luz) this.luzes.push([mx, my + (o.linha ? 0 : o.h * .12), o.luz * lim(f, 0, 2.4) * (.86 + .14 * Math.sin(this.t * 13 + o.s) * Math.sin(this.t * 7.3 + o.s * 2)) * (o.t === 'sombra' ? .5 : o.t === 'luz' ? .8 : o.t === 'chama' ? 1 : .45), Math.max(o.w, o.h * .6, o.linha ? o.c * .5 : 0)]);
  }
  chama(o, f, dt, dx, dy, novo, L, lv) {
    const cresce = .62 + .38 * Math.min(o.linha ? 1.7 : 2.2, f), h = o.h * cresce * (o.linha ? 1 : Math.min(1.25, .8 + .2 * f)), dh = h / FILAS, ang = o.dir * L, bx = Math.sin(ang), by = Math.cos(ang), t = this.t, lento = this.tipo === 4 ? .7 : 1;
    for (let i = 0; i < o.n; i++) {
      const N = o.nos[i], b = o.at[i]; let ux = bx, uy = by;
      if (o.linha) { /* linha em pé: a chama sai para o lado de trás e sobe */
        const p = o.at[Math.max(0, i - 1)], q = o.at[Math.min(o.n - 1, i + 1)]; let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const s = nx * bx + ny * by + .35 * nx * (o.e.lado || -1) * L; if (s < 0) { nx = -nx; ny = -ny; } ux = nx * .7 + bx * .8; uy = ny * .7 + by * .8; const m = Math.hypot(ux, uy) || 1; ux /= m; uy /= m; }
      const re = o.linha ? o.w * .5 : o.w * (o.e.abraca ? .54 : .24); let px = b[0] - ux * re, py = b[1] - uy * re; const zera = novo || !(N[0] === N[0]); N[0] = px; N[1] = py;
      for (let r = 1; r <= FILAS; r++) {
        const s = r / FILAS, ba = Math.sin(t * 2.3 * lento + o.s + s * 3.2 + i * .9) * .22 * s, tx = px + (ux * Math.cos(ba) + uy * Math.sin(ba)) * dh, ty = py + (uy * Math.cos(ba) - ux * Math.sin(ba)) * dh; let x = N[r * 2] - dx, y = N[r * 2 + 1] - dy;
        if (zera) { x = tx; y = ty; } else { const q = 1 - Math.exp(-dt * (46 - 20 * s) * lento); x += (tx - x) * q; y += (ty - y) * q; const ex = x - px, ey = y - py, l = Math.hypot(ex, ey), M = dh * 1.75; if (l > M) { x = px + ex / l * M; y = py + ey / l * M; } }
        N[r * 2] = x; N[r * 2 + 1] = y; px = x; py = y;
      }
    }
    const poe = (m, forca, op, w, alt, desce) => {
      const F = Math.round(FILAS * alt), W = w * (.8 + .2 * Math.min(2.2, f)); if (!m.cabe(Math.max(2, o.n) * (F + 1))) return; const boca = o.linha ? Math.max(.03, o.h * .62) : W, i0 = m.c;
      for (let r = 0; r <= F; r++) {
        const s = r / F;
        if (!o.linha) { const N = o.nos[0], j = r * 2, k = Math.min(r + 1, FILAS) * 2, l = Math.max(r - 1, 0) * 2; let tx = N[k] - N[l], ty = N[k + 1] - N[l + 1]; const q = Math.hypot(tx, ty) || 1; tx /= q; ty /= q; const e = W * .5 * (1.16 + .2 * s), y = s * h * alt / boca; m.ponto(N[j] - ty * e, N[j + 1] + tx * e - desce, -1.16, s, -.58, y, o.s, forca, 0, op); m.ponto(N[j] + ty * e, N[j + 1] - tx * e - desce, 1.16, s, .58, y, o.s, forca, 0, op); }
        else for (let i = 0; i < o.n; i++) { const N = o.nos[i]; m.ponto(N[r * 2], N[r * 2 + 1], i / (o.n - 1) * 2 - 1, s, i / (o.n - 1) * o.c / boca, s * h * alt / boca, o.s, forca, 1, op); }
      }
      const c = o.linha ? o.n : 2; for (let r = 0; r < F; r++) for (let i = 0; i < c - 1; i++) { const p = i0 + r * c + i; m.face(p, p + 1, p + c, p + c + 1); }
    };
    if (!lv && o.luz) this.tras.quadro(o.mx, o.my + o.h * (o.linha ? .1 : .16), (o.linha ? o.c * .5 : o.w * .5) + o.h * .55, o.h * .95, 0, 0, 0, o.s, 1, 4, .42 * Math.min(1.5, f) * o.luz);
    if (o.onde !== 'frente') poe(this.tras, f, 1, o.w, 1, 0); if (o.onde !== 'tras') poe(this.frente, f, 1, o.w, 1, 0);
    if (o.e.abraca && lv < 2) poe(this.frente, Math.min(1.2, f) * .6, 1, o.w * .74 / (.8 + .2 * Math.min(2.2, f)), .5 / Math.max(1, cresce * 1.05), o.w * .02);
  }
  /* água e vento: fitas que dão a volta no ponto (metade atrás, metade na frente), ou que correm pela linha */
  fita(o, f, dt, dx, dy, novo, L, lv) {
    const ag = o.t === 'agua', n = o.e.fios || (o.linha ? 1 : ag ? 2 : 3), t = this.t, qt = lv > 1 ? 1 : n; o.ras = o.ras || []; const cx = o.mx, cy = o.my;
    /* rastro do ponto: a cauda da fita passa por onde ele passou */
    const H = o.ras; for (const p of H) { p[0] -= dx; p[1] -= dy; } if (novo) H.length = 0; o.rt = (o.rt || 0) + dt; if (o.rt > .016 || !H.length) { o.rt = 0; H.unshift([cx, cy]); if (H.length > 16) H.pop(); }
    for (let j = 0; j < qt; j++) {
      const s0 = o.s + j * 2.1, T = this.tras, F = this.frente, tam = 1 + .22 * (Math.min(2.4, f) - 1), i0 = T.c, i1 = F.c; if (!T.cabe(FIO * 2 + 2) || !F.cabe(FIO * 2 + 2)) return;
      /* cada sopro nasce apertado, abre e se desfaz; o próximo vem em outra inclinação */
      const an = t * (ag ? .3 : .42) + j / n + o.s, vida = an - Math.floor(an), gir = Math.sin(Math.floor(an) * 2.4 + j * 1.9), dura = o.linha || ag && !j ? 1 : Math.sin(vida * PI) ** .7, abre = o.linha || ag && !j ? 1 : .55 + .65 * vida;
      const P = [], volta = ag ? 4.3 : 3.4, vel = (ag ? 3 : 2.5) + (j % 2 ? .5 : 0), rx = o.w * .5 * tam * abre * (1 + .1 * j), ry = rx * (ag ? .42 : .34), inc = ag && !j ? .3 : gir * .55;
      for (let i = 0; i <= FIO; i++) {
        const s = i / FIO; let x, y, z = 1;
        if (o.linha) { const u = s * (o.n - 1), k = Math.min(o.n - 2, u | 0), q = u - k, a = o.at[k], b = o.at[k + 1], A = o.w * .85 * tam * (.3 + s) * Math.sin(s * 7.5 - t * 5 + s0), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; x = a[0] + (b[0] - a[0]) * q - (b[1] - a[1]) / l * A; y = a[1] + (b[1] - a[1]) * q + (b[0] - a[0]) / l * A; z = o.onde === 'tras' ? -1 : 1; }
        else { const g = -(t * vel + s0) + s * volta, e = ag ? 1 : .7 + .5 * s, X = Math.cos(g) * rx * e, Y = Math.sin(g) * ry * e, q = H[Math.min(H.length - 1, s * 11 | 0)]; x = q[0] + (X * Math.cos(inc) - Y * Math.sin(inc)) * L; y = q[1] + X * Math.sin(inc) + Y * Math.cos(inc) + (s - .4) * o.h * (ag ? .25 : .55) * (j % 2 ? -1 : 1) + o.w * .04 * Math.sin(t * 4 + s * 6); z = -Math.sin(g); }
        P.push([x, y, z]);
      }
      const larg = o.e.grossa ? o.e.grossa / 1000 : Math.min(ag ? .042 : .034, (ag ? .17 : .15) * o.w * (o.linha ? 2.2 : 1)), c = o.linha ? o.c : rx * volta;
      for (let i = 0; i <= FIO; i++) {
        const s = i / FIO, a = P[Math.max(0, i - 1)], b = P[Math.min(FIO, i + 1)], p = P[i]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1, e = larg * tam * (1.15 - .5 * s) * (o.linha ? 1 : .8 + .3 * p[2]); tx = tx / l * e; ty = ty / l * e; const y = s * c / larg * .13, oz = lim(p[2] * 5 + .5);
        for (const [m, q] of [[T, 1 - oz], [F, oz]]) { m.ponto(p[0] - ty, p[1] + tx, -1.1, s, 0, y, s0, f, 2, q * dura * (ag ? 1 : .9)); m.ponto(p[0] + ty, p[1] - tx, 1.1, s, 0, y, s0, f, 2, q * dura * (ag ? 1 : .9)); }
      }
      for (let i = 0; i < FIO; i++) { T.face(i0 + i * 2, i0 + i * 2 + 1, i0 + i * 2 + 2, i0 + i * 2 + 3); F.face(i1 + i * 2, i1 + i * 2 + 1, i1 + i * 2 + 2, i1 + i * 2 + 3); }
    }
  }
  brilha(o, f, lv) {
    const n = o.linha ? 3 : 1, r = (o.linha ? o.h * .55 : o.w * .85) * (.8 + .2 * Math.min(2.4, f)); for (let i = 0; i < n; i++) { const p = o.linha ? o.at[Math.round(i * (o.n - 1) / 2)] : [o.mx, o.my], m = o.onde === 'frente' ? this.frente : this.tras; if (!lv || !o.linha) m.quadro(p[0], p[1], r, r, 0, 0, 0, o.s + i, f, 3, Math.min(1.4, .6 + .4 * f) * (o.linha ? .7 : 1)); }
    if (!o.linha && o.onde !== 'frente' && lv < 2) this.frente.quadro(o.mx, o.my, r * .75, r * .75, 0, 0, 0, o.s + 3, f, 3, .2 * Math.min(1.8, f));
    /* um lampejo corre pela lâmina */
    if (o.linha && lv < 2) { const k = (this.t * .42 + o.s) % 1.6; if (k < 1) { const u = k * (o.n - 1), i = Math.min(o.n - 2, u | 0), q = u - i, z = Math.sin(k * PI) * o.h * .42 * Math.min(1.8, f); this.frente.quadro(o.at[i][0] + (o.at[i + 1][0] - o.at[i][0]) * q, o.at[i][1] + (o.at[i + 1][1] - o.at[i][1]) * q, z, z, this.t * .6, 0, 0, 0, 1, 5, 1); } }
  }
  /* faísca, gota, folha, cisco de luz, brasa roxa e bola de fumaça */
  miudas(dt, dx, dy, lv, vivo) {
    const E = this.tipo, L = this.peq, max = [26, 12, 0][lv] ?? 0; if (vivo && max && !POUCO && this.es.length && this.a.vivo) {
      let taxa = 0; for (const o of this.es) taxa += o.f * (o.e.solta ?? 1); this.acum = Math.min(20, this.acum + dt * taxa * [3.4, 2.4, 1.1, 1.5, 2.6][E] * this.f * this.f * (lv ? .5 : 1));
      while (this.acum > 1) { this.acum--; if (L.length >= max) continue; let r = R() * taxa, o = this.es[0]; for (const x of this.es) { r -= x.f * (x.e.solta ?? 1); if (r <= 0) { o = x; break; } }
        const b = o.at[R() * o.n | 0], z = o.linha ? o.h * .5 : o.w * .5, g = R() * 2 * PI, i = Math.min(2, o.vel * .3), q = { x: b[0] + Math.cos(g) * z * .7 * R(), y: b[1] + Math.sin(g) * z * .5 * R(), vx: o.v[0] * .35, vy: o.v[1] * .35, t: 0, s: R() * 9, g, w: (R() - .5) * 7, k: 0 }, T = Math.min(.13, Math.max(.045, z * .34));
        if (E === 0) { q.y += o.h * .3 * R(); q.vx += (R() - .5) * .22; q.vy += .42 + R() * .5; q.d = .45 + R() * .55; q.r = T * (.2 + R() * .32); if (R() < .3) { q.r *= 2; q.d *= .6; } }
        else if (E === 1) { q.vx += Math.cos(g) * (.25 + i * .2) * this.f * .7; q.vy += .25 + R() * .4 * this.f; q.d = .7; q.r = T * (.28 + R() * .3); }
        else if (E === 2) { q.vx += (R() - .5) * .5; q.vy += .05 + R() * .2; q.d = 1.5 + R(); q.r = T * (.4 + R() * .3); }
        else if (E === 3) { q.vx *= .3; q.vy = .05 + R() * .12; q.d = 1 + R() * .9; q.r = T * (.3 + R() * .6); }
        else { q.k = R() < .45 ? 1 : 0; q.vx += (R() - .5) * .16; q.vy += .12 + R() * .28; q.d = .8 + R() * .8; q.r = q.k ? T * (.7 + R() * .7) : T * (.16 + R() * .2); }
        L.push(q); }
    }
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i]; q.t += dt; if (q.t > q.d) { L.splice(i, 1); continue; } const k = q.t / q.d;
      if (E === 1) q.vy -= 2.2 * dt; else if (E === 2) { q.vx += (Math.sin(this.t * 2.2 + q.s) * .55 + .12 * this.a.lado) * dt; q.vy += (Math.cos(this.t * 3 + q.s) * .3 - .12) * dt; } else if (E !== 3) q.vx += Math.sin(this.t * 6 + q.s * 5) * .9 * dt;
      const fr = Math.exp(-dt * (E === 1 ? .4 : 1.6)); q.vx *= fr; if (E !== 1) q.vy *= E === 0 ? Math.exp(-dt * .5) : fr; q.x += q.vx * dt - dx; q.y += q.vy * dt - dy;
      const o = Math.min(1, k * 8) * (E === 0 ? 1 : lim((1 - k) * 3)), v = Math.hypot(q.vx, q.vy); if (!vivo) continue;
      if (E === 0) { const z = q.r * (1 - k * .75); this.frente.quadro(q.x, q.y, z * .62, z * (1 + Math.min(1.4, v)), Math.atan2(-q.vx, q.vy), 0, k, q.s, 1, 5, o); }
      else if (E === 1) this.frente.quadro(q.x, q.y, q.r * .8, q.r * (1 + v * .5), Math.atan2(-q.vx, q.vy) , 0, k, q.s, 1, 5, o);
      else if (E === 2) { const z = Math.cos(this.t * 4 + q.s * 3); this.frente.quadro(q.x, q.y, q.r * .8 * (Math.abs(z) * .8 + .2), q.r * 1.3, q.g + q.w * q.t * .5, 0, k, q.s, 1, 5, o); }
      else if (E === 3) { const z = q.r * (.7 + .3 * Math.sin(this.t * 5 + q.s * 4)); this.frente.quadro(q.x, q.y, z, z, q.k, 0, k, q.s, 1, 5, o * .9); }
      else { const z = q.k ? q.r * (.6 + k) : q.r * (1.2 - k * .7); (q.k ? this.tras : this.frente).quadro(q.x, q.y, z, z * (q.k ? 1 : 1.5), q.k ? q.g : 0, 0, k, q.s, q.k, 5, o); }
    }
  }
  ordena(o, n) { this.tras.o.renderOrder = o + this.i0 * .001 - .0007; this.frente.o.renderOrder = o + n * .001; }
  solta() { this.tras.solta(); this.frente.solta(); this.mat.dispose(); }
}

/* ---- desenhos antigos, com a chama pintada ---- */
const faz = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
function area(pols, n) { const c = faz(n), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; for (const p of pols) { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * n / 1000, y * n / 1000)); g.closePath(); g.fill(); } return g.getImageData(0, 0, n, n).data; }
/* some com a chama pintada: vem de fora comendo tinta quente e clara até achar o contorno escuro da peça. min: quão claro ainda é chama */
export function apagaPintura(c, pols, el, min = 92, vaza = 0) {
  const n = c.width, g = c.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, n, n), p = d.data, A = area(pols, n), v = new Uint8Array(n * n), f = new Int32Array(n * n); let a = 0, b = 0;
  const quente = i => { const r = p[i * 4], G = p[i * 4 + 1], B = p[i * 4 + 2], l = r * .3 + G * .59 + B * .11; if (p[i * 4 + 3] < 90) return true; if (el === 'fogo') return l > min && r > B + 18; return l > min + 20; };
  for (let i = 0; i < n * n; i++) if (A[i * 4 + 3] > 100 && (vaza ? quente(i) : p[i * 4 + 3] < 40)) { v[i] = 1; f[b++] = i; }
  while (a < b) { const q = f[a++], x = q % n; for (const m of [x ? q - 1 : -1, x < n - 1 ? q + 1 : -1, q - n, q + n]) if (m >= 0 && m < n * n && !v[m] && A[m * 4 + 3] > 100 && quente(m)) { v[m] = 1; f[b++] = m; } }
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; if (A[i * 4 + 3] < 100) continue; let s = 0; for (const o of [-n - 1, -n, -n + 1, -1, 0, 1, n - 1, n, n + 1]) s += v[i + o]; if (s) p[i * 4 + 3] = Math.min(p[i * 4 + 3], v[i] ? 0 : 255 * (1 - s / 7)); }
  g.putImageData(d, 0, 0);
}
/* onde a tinta queima: dentro da área e na cor do elemento, com a borda macia e um pouco para fora do contorno */
export function mascara(c, pols, el) {
  const n = 256, s = faz(n), g = s.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, n, n); const p = g.getImageData(0, 0, n, n).data, A = area(pols, n), m = new Float32Array(n * n), o = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) { if (A[i * 4 + 3] < 100) continue; const r = p[i * 4], G = p[i * 4 + 1], B = p[i * 4 + 2], M = Math.max(r, G, B), N = Math.min(r, G, B); if (p[i * 4 + 3] < 60) { m[i] = .75; continue; } const q = el === 'fogo' ? (r > G && G > B * .8 ? lim((M - 130) / 70) * lim(((M - N) / M - .45) / .2) : 0) : lim((M - 120) / 80); m[i] = q; }
  let a = m, b = o; for (let v = 0; v < 2; v++) { for (let y = 2; y < n - 2; y++) for (let x = 2; x < n - 2; x++) { let t = 0; for (let k = -2; k <= 2; k++) t += a[y * n + x + k]; b[y * n + x] = t / 5; } const z = new Float32Array(n * n); for (let y = 2; y < n - 2; y++) for (let x = 2; x < n - 2; x++) { let t = 0; for (let k = -2; k <= 2; k++) t += b[(y + k) * n + x]; z[y * n + x] = t / 5; } a = z; }
  const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = ((n - 1 - y) * n + x) * 4; d[q] = 255 * a[y * n + x]; d[q + 3] = 255; } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export const coresDe = el => (CORES[TIPO_DE[el]] || CORES.chama).map(c => new THREE.Color(c));
