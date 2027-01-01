/* Farol das Feras: cenário em planos. Só desenha.
   A pintura de cada lugar (img/bg_*.jpg) vira mundo: o alto dela fica no horizonte, a parte de chão é projetada no chão de verdade,
   e pedaços dela, recortados por código, ficam em pé em distâncias diferentes. No meio, um terreno próprio do lugar recebe as feras.
   O chão é assado uma vez na placa de vídeo; por quadro sobram poucas leituras de textura. */
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cor = c => new THREE.Color(c), POUCO = globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
/* g: altura, na imagem, em que o chão da pintura começa (de cima para baixo). a, b: pedra escura e clara. co: o que cobre a pedra. cob: quanto cobre. s: tamanho das lajes.
   duro: borda de rocha com espessura (1) ou terra que se mistura (0). frio: rachadura escura. br: brasa nas rachaduras. poca: água parada. mexe: a pintura em volta se move. cau: luz d'água. fol: sol entre folhas. tom: força da pintura em volta */
export const LUGAR = {
  mar:    { g: .68, a: '#1d4a56', b: '#8fc0b4', co: '#93a88c', cob: .44, s: 1.05, duro: 1, br: 0, poca: 0, mexe: .10, cau: 1, fol: 0, tom: .8, mol: 0 },
  mata:   { g: .64, a: '#3a3a1c', b: '#a29a62', co: '#5e6a22', cob: .6, s: 1.1, duro: 0, br: 0, poca: .3, mexe: 0, cau: 0, fol: 1, tom: .9, mol: 0 },
  fogo:   { g: .66, a: '#1c1216', b: '#7c5a54', co: '#2a1a1e', cob: .3, s: .95, duro: 1, br: 1, poca: 0, mexe: .34, cau: 0, fol: 0, tom: 1, mol: 0 },
  topo:   { g: .60, a: '#1c2636', b: '#7f92ae', co: '#3c4a44', cob: .24, s: 1.15, duro: 1, br: 0, poca: 1, mexe: .5, cau: 0, fol: 0, tom: .85, mol: 1 },
  jardim: { g: .80, a: '#77694e', b: '#d8c8a0', co: '#76803a', cob: .55, s: 1.5, duro: 0, br: 0, poca: 0, mexe: 0, cau: 0, fol: .6, tom: 1.1, mol: 0 },
  farol:  { g: .80, a: '#2f2c30', b: '#968c7c', co: '#3e4424', cob: .5, s: 1.5, duro: 0, br: 0, poca: .4, mexe: 0, cau: 0, fol: .25, tom: 1, mol: 0 }
};
/* recortes da pintura. im: imagem, r: [x0, y0, x1, y1] de 0 a 1; pol: contorno dentro do recorte; x: lugar na largura visível (-1 a 1); z: distância; h: altura em unidades; n: quanto a névoa cobre; e: espelha; f: plano da frente; v: balança */
const FAROL_LONGE = { im: 'img/bg_farol.jpg', r: [.64, .315, .9, .8], pol: [[.42, .0], [.5, 0], [.68, .1], [.72, .2], [.7, .3], [.92, .98], [.04, .98], [.24, .3], [.2, .2], [.3, .1]], bl: 5, luz: [.46, .1] };
const PLANOS = {
  mar: [
    { r: [.54, .1, 1, .53], pol: [[.0, .5], [.12, .28], [.84, .0], [1, .02], [1, 1], [.62, 1], [.6, .8], [.02, .8]], bl: 9, x: 1.02, z: -8.6, h: 5.2, n: .42 },
    { r: [.54, .1, 1, .53], pol: [[.0, .5], [.12, .28], [.84, .0], [1, .02], [1, 1], [.62, 1], [.6, .8], [.02, .8]], bl: 9, x: -1.15, z: -9.2, h: 3.8, n: .62, e: 1 },
    { r: [.18, .58, .33, .83], pol: [[.2, .16], [.78, .16], [.8, .9], [.98, 1], [.02, 1], [.18, .9]], bl: 7, x: -.72, z: -7.6, h: 2.5, n: .3 },
    { ...FAROL_LONGE, x: .12, z: -9.45, h: 3, n: .74 },
    { r: [0, .78, .34, 1], pol: [[0, .1], [.3, .16], [.62, .4], [1, .72], [1, 1], [0, 1]], bl: 14, x: -1.02, z: 4.6, h: 1.5, n: 0, f: 1 } ],
  mata: [
    { r: [0, 0, .33, .72], pol: [[0, 0], [.7, 0], [.72, .5], [.94, .58], [.92, .66], [.76, .7], [.78, .86], [1, .98], [0, 1]], bl: 8, x: -1.02, z: -7.4, h: 9, n: .06, alto: 1.25 },
    { r: [0, 0, .33, .72], pol: [[0, 0], [.7, 0], [.72, .5], [.94, .58], [.92, .66], [.76, .7], [.78, .86], [1, .98], [0, 1]], bl: 8, x: 1.06, z: -8.8, h: 7.4, n: .42, e: 1, alto: 1.05 },
    { r: [0, 0, .33, .72], pol: [[0, 0], [.7, 0], [.72, .5], [.76, .7], [.78, .86], [.9, .98], [0, 1]], bl: 8, x: -.3, z: -9.3, h: 5.4, n: .72, alto: .9 },
    { ...FAROL_LONGE, x: .42, z: -9.45, h: 2.7, n: .74 },
    { r: [.2, .58, .85, .72], pol: [[0, .5], [.2, .2], [.6, .1], [1, .4], [1, 1], [0, 1]], bl: 16, x: 1.0, z: 5, h: 1.2, n: 0, f: 1, v: .02 } ],
  fogo: [
    { r: [.2, .53, 1, .86], pol: [[.0, .52], [.3, .24], [.5, .04], [.76, .2], [1, .1], [1, 1], [.5, .8], [.12, .66]], bl: 10, x: 1.05, z: -8.4, h: 3.6, n: .2 },
    { r: [.2, .53, 1, .86], pol: [[.0, .52], [.3, .24], [.5, .04], [.76, .2], [1, .1], [1, 1], [.5, .8], [.12, .66]], bl: 10, x: -1.1, z: -9, h: 3, n: .42, e: 1 },
    { ...FAROL_LONGE, x: -.28, z: -9.45, h: 2.7, n: .62 },
    { r: [.2, .82, .56, 1], pol: [[0, .9], [.12, .5], [.2, .62], [.34, .2], [.46, .5], [.58, .1], [.7, .5], [.84, .4], [1, .9], [1, 1], [0, 1]], bl: 8, x: -1.0, z: 4.8, h: 1.5, n: 0, f: 1 } ],
  topo: [
    { r: [.38, .05, .68, .6], pol: [[.36, .02], [.44, .0], [.54, .1], [.5, .3], [.56, .5], [.82, .74], [.98, 1], [.02, 1], [.2, .66], [.3, .5], [.36, .3], [.3, .1]], bl: 10, x: .5, z: -9.45, h: 3.5, n: .16, luz: [.42, .11], so: 1 },
    { r: [.38, .33, .68, .6], pol: [[.3, .04], [.5, .1], [.8, .5], [.98, 1], [.02, 1], [.16, .4]], bl: 10, x: -1.02, z: -8.4, h: 3, n: .26 },
    { r: [.3, .56, .98, .72], pol: [[0, .6], [.2, .2], [.5, .36], [.74, .12], [1, .4], [1, 1], [0, 1]], bl: 20, x: 1, z: -7.7, h: 1.5, n: .1, v: .05 },
    { r: [.3, .66, .98, .84], pol: [[0, .5], [.24, .16], [.5, .32], [.8, .1], [1, .4], [1, 1], [0, 1]], bl: 22, x: -1, z: 4.9, h: 1.3, n: 0, f: 1, v: .06 } ],
  farol: [
    { r: [0, .69, .46, 1], pol: [[0, .1], [.2, .06], [.4, .16], [.66, .1], [.9, .3], [1, .7], [1, 1], [0, 1]], bl: 12, x: -1.1, z: -7.6, h: 2.5, n: .1, v: .02 },
    { r: [0, .69, .46, 1], pol: [[0, .1], [.2, .06], [.4, .16], [.66, .1], [.9, .3], [1, .7], [1, 1], [0, 1]], bl: 12, x: 1.2, z: -7.2, h: 2, n: .06, e: 1, v: .025 },
    { r: [0, .72, .5, 1], pol: [[0, .1], [.3, .14], [.62, .2], [.9, .5], [1, 1], [0, 1]], bl: 14, x: -1.0, z: 4.7, h: 1.6, n: 0, f: 1, v: .03 },
    { r: [0, .72, .5, 1], pol: [[0, .1], [.3, .14], [.62, .2], [.9, .5], [1, 1], [0, 1]], bl: 14, x: 1.04, z: 5.2, h: 1.3, n: 0, f: 1, e: 1, v: .03 } ]
};
PLANOS.jardim = PLANOS.farol;

/* a mesma correção de cor no fundo e no chão: os dois são a mesma pintura */
export const GRADE = `uniform float g;uniform vec3 cl,cs;vec3 grade(vec3 c){float l=dot(c,vec3(.3,.59,.11));c*=pow(max(l,.003),g)/max(l,.003);l=dot(c,vec3(.3,.59,.11));return mix(c,mix(cs*(.25+l*1.6),cl*l*1.1,smoothstep(0.,.55,l)),.38);}`;

/* terreno assado: lajes de forma livre, gastas, com luz do mesmo lado das feras (esquerda, de cima) e pinceladas. alfa: brasa ou água, conforme o lugar */
const ASSA = `precision highp float;varying vec2 u;uniform vec3 a,b,co;uniform float rosa,cob,s,br,poca,lado,sem;
float ru(vec2 p){p=fract(p*vec2(123.34,456.21)+sem);p+=dot(p,p+45.32);return fract(p.x*p.y);}vec2 r2(vec2 p){return vec2(ru(p),ru(p+17.3));}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ru(i),ru(i+vec2(1.,0.)),f.x),mix(ru(i+vec2(0.,1.)),ru(i+1.),f.x),f.y);}
float fb(vec2 p){return no(p)*.5+no(p*2.03+7.)*.26+no(p*4.1+3.)*.15+no(p*8.3)*.09;}
/* x: distância até a rachadura, y: sorteio da laje, zw: rumo da pincelada */
vec4 laje(vec2 p){vec2 n=floor(p),f=fract(p),mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=vec2(float(i),float(j)),o=.12+.76*r2(n+q),r=q+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=q;}}md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 q=mg+vec2(float(i),float(j)),o=.12+.76*r2(n+q),r=q+o-f;if(dot(mr-r,mr-r)>.0001)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}float t=ru(n+mg+3.);return vec4(md,t,cos(t*6.3),sin(t*6.3));}
vec2 torce(vec2 p){return p/s+vec2(fb(p*.9)-.5,fb(p*.9+20.)-.5)*.9;}
float cobre(vec2 p,float e){return smoothstep(1.02-cob,1.2-cob,fb(p*.62+31.)+.25*(1.-smoothstep(0.,.16,e))+.12*(no(p*6.)-.5));}
float alt(vec2 p){vec4 l=laje(torce(p));float h=smoothstep(0.,.1,l.x)*.5+smoothstep(0.,.3,l.x)*.2+fb(p*3.1+l.y*9.)*.34+l.y*.16;return mix(h,.52+fb(p*4.7)*.42,cobre(p,l.x));}
void main(){vec2 p=(u-.5)*lado;vec4 l=laje(torce(p));float h=alt(p),e=.022,hx=alt(p+vec2(e,0.)),hy=alt(p+vec2(0.,e));vec3 n=normalize(vec3((h-hx)/e*.17,(h-hy)/e*.17,1.));
float luz=max(0.,dot(n,normalize(vec3(-.6,.62,.72))))*1.32;vec2 d=vec2(l.z,l.w);float pin=no(vec2(dot(p,d)*2.2,dot(p,vec2(-d.y,d.x))*11.)+l.y*40.);
float t=clamp(.2+l.y*.42+(fb(p*1.5+5.)-.5)*.9+(pin-.5)*.34,0.,1.);vec3 c=mix(a,b,t);c*=mix(.34,1.,smoothstep(.0,.07,l.x));
float k=cobre(p,l.x);vec3 cc=co*(.5+.95*fb(p*3.3+11.))*(.8+.4*no(vec2(p.x*13.,p.y*5.)));c=mix(c,cc,k*.92);c*=mix(.42,1.16,luz);/* onde duas rachaduras se encontram nascia uma mancha preta solta */c=max(c,mix(a,b,.3)*.62);
/* rosa dos ventos do farol, gasta */
{float r=length(p);vec2 q=p;float v=0.,m=0.;for(int i=0;i<2;i++){vec2 z=abs(q);float f=pow(z.x,.62)+pow(z.y,.62),R=i==0?1.32:.92;float w=1.-smoothstep(pow(R,.62)-.05,pow(R,.62),f);float cla=(q.x*q.y*(abs(q.x)-abs(q.y))>0.)?1.:-1.;if(w>v){v=w;m=cla;}q=vec2(q.x-q.y,q.x+q.y)*.7071;}
float an=(1.-smoothstep(.02,.05,abs(r-1.5)))+.7*(1.-smoothstep(.01,.03,abs(r-1.62)));float gasto=rosa*smoothstep(.2,.55,fb(p*2.4+2.))*(1.-k*.8);c*=1.+(v*m*.13+v*.05)*gasto;c+=b*an*.2*gasto;}
float al=0.;if(br>.5)al=(1.-smoothstep(.0,.075,l.x))*(1.-k)*smoothstep(.44,.68,fb(p*.8+50.));else if(poca>0.){al=smoothstep(.56-poca*.1,.62-poca*.1,fb(p*.55+70.)+.1*(1.-smoothstep(0.,.1,l.x)))*poca;c*=mix(1.,.55,al);}
gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),al);}`;

const CHAO = `varying vec3 w;uniform sampler2D map,ru,tt;uniform mat4 bvp;uniform vec3 cor,ar,quente;uniform vec4 el;uniform vec3 fac;uniform float prado,t,gy,hz,my,raio,duro,br,poca,mexe,cau,fol,tom,cheia,ladoT,claro;` + GRADE + `
float bor(vec2 p){vec2 q=abs(p-el.xy)/el.zw;float a=pow(pow(q.x,2.6)+pow(q.y,2.6),.3846);return a;}
void main(){vec2 p=w.xz;vec4 b=bvp*vec4(w,1.);vec2 u=b.xy/max(b.w,.2)/2.24+.5;
float n1=texture2D(ru,p*.085).r,n2=texture2D(ru,p*.31+.4).r,n3=texture2D(ru,p*.9+.1).r;
/* pintura projetada: do começo do chão dela, no horizonte, até a beira de baixo da imagem */
float k=clamp((hz-u.y)/max(hz,.1),0.,1.);vec2 v=vec2((u.x-.5)*mix(.95,.78,k)+.5,1.-mix(gy,.985,pow(k,.82)));
vec2 on=cheia>.5?(texture2D(ru,vec2(p.x*.07+t*.012,p.y*.09-t*.02)).rg+texture2D(ru,vec2(p.x*.15-t*.016,p.y*.19-t*.03)).rg-.98):vec2(0.);float agua=mexe;
v+=on.x*vec2(.05,.075)*agua;/* prado: a pintura do jardim deitada no chão, sem esticar */ if(prado>.5){vec2 z=abs(fract(p*vec2(.12,.17)+vec2(n2*.03+.2,n3*.02))*2.-1.);v=vec2(.03+z.x*.55,.03+z.y*.19);}vec3 fo=grade(texture2D(map,clamp(v,.004,.996)).rgb)*tom;if(prado>.5)fo*=.45+.8*n2;
if(br>.5){float q=smoothstep(.12,.45,fo.r-fo.b*1.2);fo*=.8+q*.2*sin(t*1.3+n1*12.);}
if(poca>.9){float cr=smoothstep(.56,.74,texture2D(ru,vec2(p.x*.11+t*.01,p.y*.3-t*.045)).r*.55+texture2D(ru,vec2(p.x*.3-t*.02,p.y*.7-t*.06)).r*.45);fo+=cl*cr*.11;}
/* terreno do meio */
float d=bor(p)+(n1-.5)*mix(.34,.16,duro)+(n2-.5)*mix(.24,.09,duro)+(n3-.5)*.05,m=1.-smoothstep(mix(.72,.975,duro),mix(1.1,1.,duro),d);
vec4 te=texture2D(tt,p/ladoT*vec2(1.,-1.)+.5);te.rgb*=te.rgb;vec3 c=fo;float al=te.a*m;
if(duro>.5){/* parede da rocha, virada para quem olha, e a sombra dela na água */
float d2=bor(p-vec2(0.,.52))+(n1-.5)*.16+(n2-.5)*.09+(n3-.5)*.05,pa=(1.-smoothstep(.975,1.,d2));c*=1.-.6*(1.-smoothstep(.98,1.16,d2));vec3 ro=te.rgb*.34*(.55+.9*n3)*(.5+.5*smoothstep(1.12,1.,d));if(br>.5)ro+=quente*.35*smoothstep(1.02,1.14,d)*n2;c=mix(c,ro,pa);
if(poca>.9&&cheia>.5){float es=smoothstep(1.14,1.0,d2)*(1.-pa)*smoothstep(.42,.62,texture2D(ru,vec2(p.x*.4+t*.03,p.y*.4-t*.05)).r+.12*sin(t*1.1+n1*9.));c+=cl*es*.42;}}
c=mix(c,te.rgb,m);if(duro>.5)c+=cl*.16*m*smoothstep(.9,.985,d)*n2;
/* luz do lugar */
vec2 lp=(p-el.xy)/(el.zw*1.25);float cen=exp(-dot(lp,lp)*1.1);c*=mix(.55,1.14,cen);
if(cheia>.5){
if(cau>.5){float x=texture2D(ru,p*.19+vec2(t*.018,t*.013)).r-texture2D(ru,p*.21-vec2(t*.015,-t*.02)+.5).r;x=pow(1.-min(1.,abs(x)*3.4),6.);c+=cl*x*.09*(.4+.6*cen);}
if(fol>0.){float x=smoothstep(.5,.66,texture2D(ru,p*.1+vec2(t*.006,sin(t*.4)*.012)).r*.6+texture2D(ru,p*.24-vec2(t*.004,0.)).r*.4);c*=1.+(x*.95-.22)*fol*.75;c+=quente*x*fol*.045;}
if(br>.5){c+=quente*al*(.42+.16*sin(t*1.7+n1*14.));}
else if(al>.01){/* água parada: céu deitado nela, com um risco de luz */float r=smoothstep(.52,.72,texture2D(ru,vec2(p.x*.16+t*.004,p.y*.5+t*.012)).r);c=mix(c,mix(ar*.42,cl*.6,r*.6),al*(.34+.3*r));}
}
/* facho do farol, que varre o chão de tempos em tempos */
{vec2 q=p-vec2(fac.x,-raio-5.);float an=atan(q.x,q.y)-fac.y;c+=(c*1.7+.02)*vec3(1.,.82,.5)*exp(-an*an*150.)*fac.z;c+=(c*.8)*vec3(1.,.82,.5)*exp(-an*an*22.)*fac.z*.5;}
/* ar entre os planos e o encontro com o horizonte */
float lo=smoothstep(-raio*.42,-raio,p.y);c=mix(c,ar*(claro>.5?.95:.62),lo*.5);float bo=1.-smoothstep(-raio*.86-n2*1.2,-raio*1.0,p.y)*1.;
vec2 vi=(u-.5);c*=1.-dot(vi,vi)*.7;gl_FragColor=vec4(c*cor,bo);
#include <colorspace_fragment>
}`;

const VP = 'varying vec2 u;uniform float t,ba;void main(){u=uv;vec3 p=position;p.x+=ba*(sin(t*1.3)+.5*sin(t*2.7+1.))*uv.y*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
const FP = 'varying vec2 u;uniform sampler2D map;uniform vec3 ar;uniform float n,e,breu,fr,t;uniform vec3 lz;' + GRADE + `void main(){vec2 v=vec2(e>.5?1.-u.x:u.x,u.y);vec4 k=texture2D(map,v);if(k.a<.004)discard;vec3 c=grade(k.rgb/max(k.a,.01));c=mix(c,ar*(.35+.65*dot(c,vec3(.3,.59,.11))*2.),n);c*=mix(1.,.5,fr);c=mix(c,ar*.7,(1.-smoothstep(0.,.3,u.y))*.45*(1.-fr));
if(lz.z>0.){vec2 q=(v-vec2(lz.x,1.-lz.y))*vec2(1.,2.);c+=vec3(1.,.83,.5)*lz.z*exp(-dot(q,q)*190.)*1.6;}
gl_FragColor=vec4(c*breu,k.a*smoothstep(0.,mix(.1,.35,fr),u.y)*smoothstep(0.,mix(.1,.3,fr),u.x)*smoothstep(1.,mix(.9,.7,fr),u.x));
#include <colorspace_fragment>
}`;

const imgs = {}, abre = s => imgs[s] = imgs[s] || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; }), cortes = {};
/* recorta um pedaço da pintura com borda macia. O borrão usa a sombra do canvas, que existe em todo navegador */
async function corta(P, padrao) {
  const src = P.im || padrao, ch = src + P.r + P.pol; if (cortes[ch]) return cortes[ch]; const i = await abre(src), [x0, y0, x1, y1] = P.r, L = (x1 - x0) * i.width, H = (y1 - y0) * i.height, k = Math.min(1, 560 / Math.max(L, H)), w = Math.round(L * k), h = Math.round(H * k), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.shadowColor = '#000'; g.shadowBlur = P.bl * 1.6 * k; g.shadowOffsetX = w * 3; g.fillStyle = '#000'; g.beginPath(); P.pol.forEach(([x, y], n) => { const X = x <= 0 ? -30 : x >= 1 ? w + 30 : x * w, Y = y <= 0 ? -30 : y >= 1 ? h + 30 : y * h; g[n ? 'lineTo' : 'moveTo'](X - w * 3, Y); }); g.closePath(); g.fill(); g.shadowColor = '#0000'; g.shadowOffsetX = 0; g.globalCompositeOperation = 'source-in'; g.drawImage(i, x0 * i.width, y0 * i.height, L, H, 0, 0, w, h);
  return cortes[ch] = { c, prop: w / h };
}

export class Cenario {
  /* A: arena; nome: lugar; q: luzes do lugar; am: ajuste da pintura; ru: ruído que se repete */
  constructor(A, nome, q, am, ru, claro) {
    this.A = A; this.L = LUGAR[nome] || LUGAR.topo; const L = this.L, u = x => ({ value: x }); this.nome = nome; this.ladoT = A.modo === 'luta' ? 17 : 10; this.fac = u(V(0, 0, 0)); this.prox = 3 + Math.random() * 4; this.vivo = true;
    this.g = { g: u(am.g), cl: u(cor(am.l)), cs: u(cor(am.s)) }; this.t = u(0); this.breu = u(1); this.ar = u(cor(q.ar));
    this.rt = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.rt.texture.anisotropy = (globalThis.matchMedia && matchMedia('(pointer: coarse)').matches ? 8 : 16); this.rt.texture.wrapS = this.rt.texture.wrapT = THREE.MirroredRepeatWrapping; this.assa();
    const m = this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.g, map: u(null), ru: u(ru), tt: u(this.rt.texture), bvp: u(new THREE.Matrix4()), cor: u(cor('#000')), ar: this.ar, quente: u(cor(L.br ? '#ff5a1c' : '#ffd890')), el: u(new THREE.Vector4(0, 0, 4, 4)), fac: this.fac, t: this.t, gy: u(L.g), hz: u(.8), my: u(1), raio: u(A.raioP), prado: u(nome === 'farol' || nome === 'jardim' ? 1 : 0), duro: u(L.duro), br: u(L.br), poca: u(L.poca), mexe: u(L.mexe), cau: u(L.cau), fol: u(L.fol), tom: u(L.tom), cheia: u(1), ladoT: u(this.ladoT), claro: u(claro ? 1 : 0) },
      vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: CHAO }); m.color = m.uniforms.cor.value;
    this.chao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); this.chao.rotation.x = -Math.PI / 2; this.chao.renderOrder = -4; this.chao.frustumCulled = false; A.s.add(this.chao);
    this.pl = []; const img = A.c.img; for (const P of PLANOS[LUGAR[nome] ? nome : 'topo']) { if (A.modo !== 'luta' && (P.f || P.so)) continue; /* so: só na luta. Fora dela a pintura já mostra a torre */ corta(P, img).then(({ c, prop }) => { if (!this.vivo) return; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.premultiplyAlpha = true; const k = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, P.v ? 6 : 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: !P.f, uniforms: { ...this.g, map: u(tx), ar: this.ar, n: u(P.n), e: u(P.e || 0), breu: this.breu, fr: u(P.f || 0), t: this.t, ba: u(POUCO ? 0 : P.v || 0), lz: u(P.luz ? V(P.luz[0], P.luz[1], 1) : V()) }, vertexShader: VP, fragmentShader: FP })); k.frustumCulled = false; k.renderOrder = P.f ? 1.5 : -3.95 + P.z * -.001 + (P.z > -9.3 ? .1 : 0) + (P.z > -8 ? .1 : 0); k.userData = { P, prop }; A.s.add(k); this.pl.push(k); this.poe(k); }).catch(() => { }); }
  }
  assa() {
    const L = this.L, r = this.A.r, s = new THREE.Scene(), m = new THREE.ShaderMaterial({ uniforms: { a: { value: cor(L.a) }, b: { value: cor(L.b) }, co: { value: cor(L.co) }, cob: { value: L.cob }, rosa: { value: L.duro }, s: { value: L.s }, br: { value: L.br }, poca: { value: L.poca }, lado: { value: this.ladoT }, sem: { value: this.nome.length * .13 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy*2.,0.,1.);}', fragmentShader: ASSA, depthTest: false, depthWrite: false }), q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; s.add(q);
    const antes = r.getRenderTarget(); r.setRenderTarget(this.rt); r.render(s, this.A.cam); r.setRenderTarget(antes); m.dispose(); q.geometry.dispose();
  }
  /* escurece() pode ter guardado o preto de antes da pintura chegar: a cor cheia é sempre branca */
  imagem(t) { this.mat.uniforms.map.value = t; this.mat.cheia = cor('#fff'); this.mat.color.setScalar(this.A.breu ?? 1); this.A.fundo.material.color.setScalar(this.A.breu ?? 1); this.A.fundo.material.cheia = cor('#fff'); }
  /* camB: câmera de descanso. A pintura fica presa ao mundo por ela; quando a câmera anda, os planos se separam */
  mede(camB, hz, my) {
    const A = this.A, u = this.mat.uniforms, R = A.raioP, luta = A.modo === 'luta'; this.camB = camB; camB.updateMatrixWorld(); u.bvp.value.multiplyMatrices(camB.projectionMatrix, camB.matrixWorldInverse); u.hz.value = hz; u.my.value = my; u.raio.value = R;
    if (luta) u.el.value.set(...(A.retrato ? [.05, .25, 2.62, 6.7] : [0, .2, 6.7, 4.9])); else if (A.modo === 'grupo') u.el.value.set(0, 3.4, 5.4, 7); else u.el.value.set(0, 3, 3.4, 5.6);
    const f = A.base.p.z + 2, l = 46; this.chao.scale.set(l, R * 1.05 + f, 1); this.chao.position.set(0, 0, (f - R * 1.05) / 2); this.pl.forEach(k => this.poe(k));
  }
  poe(k) {
    if (!this.camB) return; const { P, prop } = k.userData, A = this.A, c = this.camB, z = P.f ? P.z : P.z * A.raioP / 9.5, p = V(0, 0, z), fr = V(0, 0, -1).applyQuaternion(c.quaternion), dist = p.clone().sub(c.position).dot(fr), mv = dist * Math.tan(c.fov * Math.PI / 360) * c.aspect, e = (A.modo === 'luta' ? 1 : .62) * (P.f && !A.retrato ? 1.35 : 1), vis = 2 * dist * Math.tan(c.fov * Math.PI / 360), h = Math.max(P.h * e, P.alto ? vis * P.alto : 0), w = Math.min(h, P.h * e * 1.6) * prop;
    p.x = c.position.x * (1 - 0) + mv * P.x * (P.f && !A.retrato ? .98 : 1); k.quaternion.copy(c.quaternion); k.scale.set(w, h, 1); k.position.copy(p).add(V(0, h * .5 - h * .07, 0).applyQuaternion(c.quaternion)); if (P.f) k.position.add(V(0, -h * .3, 0).applyQuaternion(c.quaternion));
  }
  passo(dt, w) {
    const A = this.A, u = this.mat.uniforms, F = this.fac.value; this.t.value = POUCO ? 0 : w % 4000; u.cheia.value = A.leve > 1 ? 0 : 1; this.breu.value = A.breu ?? 1; this.pl.forEach((k, i) => { k.visible = !(A.leve > 1 && (k.userData.P.f || i > 1)); });
    /* o facho passa a cada poucos segundos e a luz dele também acende as feras (figura2d.js lê fac) */
    if (A.modo === 'luta' && !POUCO) { if (this.vai === undefined) { if ((this.prox -= dt) < 0) { this.vai = 0; this.dir = Math.random() > .5 ? 1 : -1; } F.z = 0; } else { this.vai += dt / 3.4; const k = this.vai; F.set(this.dir * -1.5, this.dir * (k - .5) * 1.5, Math.sin(Math.min(1, k) * Math.PI) * .75 * (A.breu ?? 1)); if (k >= 1) { this.vai = undefined; F.z = 0; this.prox = 6 + Math.random() * 6; } } }
  }
  /* quanto do facho cai num ponto do chão */
  noFacho(p) { const F = this.fac.value; if (F.z <= 0) return 0; const a = Math.atan2(p.x - F.x, p.z + this.A.raioP + 5) - F.y; return Math.exp(-a * a * 90) * F.z; }
  /* mesmos nomes da arena de guerra (arena-guerra.js), sem efeito aqui: quem chama não precisa saber em que cenário está */
  poeira() { } rachadura() { } queimado() { } pedrinhas() { } luzGolpe() { } balanca() { } pouso() { } impacto() { } limpaMarcas() { }
  solta() { this.vivo = false; const s = this.A.s; s.remove(this.chao); this.chao.geometry.dispose(); this.mat.dispose(); this.rt.dispose(); for (const k of this.pl) { s.remove(k); k.geometry.dispose(); k.material.uniforms.map.value.dispose(); k.material.dispose(); } this.pl = []; }
}
