/* Arena de guerra: o campo das lutas, em 3D de verdade. Só desenha.
   Tudo nasce por código: a pedra é assada uma vez na placa de vídeo (altura, relevo, cor), as ruínas são malhas juntadas em poucas peças.
   Quem usa: arena3d.js (pelo cenario.js). Quem faz efeitos usa arena.cen: poeira, rachadura, queimado, pedrinhas, luzGolpe, balanca, pouso, impacto, limpaMarcas.
   Os atores 3D usam arena.luzes = { sol, contra, preenche, ceu, golpe, ambiente }. */
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cor = c => new THREE.Color(c), u = x => ({ value: x }), PI = Math.PI, R = Math.random, lim = (x, a, b) => x < a ? a : x > b ? b : x;
const POUCO = globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* um clima por região; a forma do lugar é a mesma. a, b: pedra escura e clara. terra: o que há sob as lajes. sol, ceu, chao: luz de cima, do céu e devolvida. contra: luz de trás.
   ar: neblina. alto: céu de cima. raia: clarão no horizonte. ch: chama dos braseiros. br: brasa nas fendas. poca: água parada. */
export const GUERRA = {
  topo:   { a: '#39414f', b: '#a3a9b4', terra: '#4b4540', sol: '#ffe3bd', ceu: '#7f9bd0', chao: '#4a4038', contra: '#8fb4ff', ar: '#8296b8', alto: '#2b3a5c', raia: '#ffd9a8', ch: ['#ff7a1e', '#ffe08a'], br: 0, poca: .5 },
  mar:    { a: '#2c4448', b: '#a2b3a6', terra: '#4d5547', sol: '#ffeccb', ceu: '#6fb9c4', chao: '#2f4a48', contra: '#7ff0ec', ar: '#6fa9ae', alto: '#143a48', raia: '#d8ffe8', ch: ['#1fb8a8', '#c8fff0'], br: 0, poca: 1 },
  mata:   { a: '#45433a', b: '#b0a98f', terra: '#564838', sol: '#ffebc4', ceu: '#9fb09a', chao: '#4c4530', contra: '#ffe9a8', ar: '#a3a184', alto: '#4a4a38', raia: '#ffe9ac', ch: ['#ff8a1e', '#fff09a'], br: 0, poca: 0 },
  fogo:   { a: '#2a262b', b: '#8c7f7e', terra: '#33262a', sol: '#ffdcc0', ceu: '#8a6a86', chao: '#8a3214', contra: '#ff7a34', ar: '#8a4636', alto: '#2c121c', raia: '#ff9a4a', ch: ['#ff4a12', '#ffd060'], br: 1, poca: 0 },
  jardim: { a: '#5a4a42', b: '#c0b09c', terra: '#5f4c3e', sol: '#ffe9cc', ceu: '#a8a6cc', chao: '#6a5238', contra: '#ffcf9a', ar: '#c0a294', alto: '#5a5878', raia: '#fff0c8', ch: ['#ff8a2a', '#fff0a0'], br: 0, poca: 0 },
  farol:  { a: '#3c3842', b: '#aca094', terra: '#51443c', sol: '#ffdcae', ceu: '#8f88b8', chao: '#4c3c36', contra: '#c49cff', ar: '#87799a', alto: '#2e2844', raia: '#ffc890', ch: ['#ff7a1e', '#ffe08a'], br: 0, poca: .3 }
};

/* ---- receitas de pedra ---- */
const RU = `precision highp float;varying vec2 v;uniform float sem,per;
float ru(vec2 p){if(per>0.)p=mod(p,per);vec3 q=fract(vec3(p.xyx)*.1031+sem*.137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec2 r2(vec2 p){return vec2(ru(p),ru(p+vec2(37.,17.)));}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ru(i),ru(i+vec2(1.,0.)),f.x),mix(ru(i+vec2(0.,1.)),ru(i+1.),f.x),f.y);}`;
/* chão: lajes grandes assentadas em fiadas tortas, presas por emendas de ferro; pedra bruta em volta, trechos arrancados, fendas e marcas de garra. r: altura, g: sorteio da laje (2 = ferro), b: terra exposta, a: fenda */
const ALT_CHAO = RU + `uniform vec2 org,lado;
float fb(vec2 p){return no(p)*.5+no(p*2.03+7.)*.26+no(p*4.1+3.)*.15+no(p*8.3)*.09;}
vec4 vor(vec2 p){vec2 n=floor(p),f=fract(p),mg=vec2(0.),mr=vec2(0.);float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=vec2(float(i),float(j)),r=q+.14+.72*r2(n+q)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=q;}}md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 q=mg+vec2(float(i),float(j)),r=q+.14+.72*r2(n+q)-f;if(dot(mr-r,mr-r)>.0001)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return vec4(md,ru(n+mg+3.),mr);}
float garra(vec2 p,vec2 c,float a,float t){p-=c;float s=sin(a),k=cos(a);p=vec2(p.x*k+p.y*s,-p.x*s+p.y*k)/t;float h=0.;for(int i=0;i<4;i++){float f=float(i),x=p.x-(f-1.5)*.3-.12*p.y*p.y,l=1.05-.16*abs(f-1.4),q=clamp(1.-abs(p.y+.08*f)/l,0.,1.);h=max(h,sqrt(q)*(1.-smoothstep(.02*q,.085*sqrt(q)+.012,abs(x+(no(p*9.+f*7.)-.5)*.035))));}return h;}
void main(){vec2 p=org+v*lado,q=p-vec2(0.,.2);float r=length(q),a=atan(q.y,q.x)/6.28318+.5,irr=(fb(p*4.2)-.5)*.13+(no(p*17.)-.5)*.035;
/* fiadas */
vec2 z=vec2(p.x*.951+p.y*.309,-p.x*.309+p.y*.951)+(vec2(fb(p*.55+3.),fb(p*.55+33.))-.5)*.75;float sy=1.42,ro=floor(z.y/sy),fy=z.y/sy-ro,sx=1.55+1.05*ru(vec2(ro,5.)),X=z.x/sx+ru(vec2(ro,9.))*7.,co=floor(X),fx=X-co;float d1=min(min(fx,1.-fx)*sx,min(fy,1.-fy)*sy),id1=ru(vec2(co*3.+1.,ro*7.+2.));vec2 t1=vec2(fx-.5,fy-.5);
/* emenda de ferro entre duas lajes da mesma fiada */
float jx=(X-floor(X+.5))*sx,jy=(fy-.3-.4*ru(vec2(floor(X+.5),ro+3.)))*sy,fer=step(.5,ru(vec2(floor(X+.5)+11.,ro)))*max(step(abs(jx),.2)*step(abs(jy),.034),step(abs(abs(jx)-.2),.04)*step(abs(jy),.1));
/* lajes brutas em volta */
vec4 b=vor(p*.62+vec2(fb(p*.8)-.5,fb(p*.8+20.)-.5)*.55);float fora=step(7.4,r+irr*2.);float d=mix(d1,b.x*1.4,fora),id=mix(id1,b.y,fora);vec2 tl=mix(t1,b.zw,fora);
d=min(d,abs(r+irr*2.-7.4));fer*=1.-fora;float e=smoothstep(.012,.115,d+irr*.7);vec2 rd=r2(vec2(id*91.,id*47.))-.5;
float h=.42+.3*e+((id-.5)*.2+dot(tl,rd)*.26)*e+(fb(p*2.6+id*9.)-.5)*.2+(no(p*22.)-.5)*.022;
/* laje partida ao meio */
float pa=abs(dot(tl,normalize(rd+.001))+(fb(p*3.)-.5)*.35);h-=step(.62,id)*(1.-smoothstep(.0,.03,pa))*.16;
/* lascas nas quinas */
h-=smoothstep(.16,.0,d)*smoothstep(.52,.72,no(p*3.3+5.))*.2;
/* trechos arrancados: cascalho e terra */
float m=smoothstep(.555,.60,fb(p*.43+13.)+.11*smoothstep(4.5,9.,r)+irr*.25);vec4 g=vor(p*4.6+3.),g2=vor(p*9.7+8.);float ca=max(smoothstep(.0,.1,g.x-.3*(1.-g.y)-.1*no(p*13.))*(.08+.16*g.y+.12*dot(g.zw,rd)),smoothstep(0.,.12,g2.x-.34*(1.-g2.y)-.08*no(p*21.))*.08);float te=.17+(fb(p*1.9+40.)-.5)*.3+(no(p*26.)-.5)*.03+ca;h=mix(h,te,m);
/* fendas compridas */
vec2 tr=vec2(fb(p*2.3+61.)-.5,fb(p*2.3+9.)-.5)*.62+vec2(no(p*9.+3.)-.5,no(p*9.+31.)-.5)*.07;float f1=vor(p*.27+tr*.3+vec2(4.3,1.7)).x/.27,f2=vor(p*.8+tr*.6+vec2(9.,5.)).x/.8,pr=smoothstep(.36,.62,no(p*.42+22.));float fe=(1.-smoothstep(.012,.03+.075*pr*no(p*3.),f1))*pr;fe=max(fe,(1.-smoothstep(.006,.034,f2))*smoothstep(.52,.75,no(p*.5+4.))*.75);h-=fe*.36;
float ga=garra(p,vec2(.7,-2.3),.62,1.2);ga=max(ga,garra(p,vec2(-2.9,1.7),.95,1.05));ga=max(ga,garra(p,vec2(.9,3.5),-.75,1.3));ga=max(ga,garra(p,vec2(5.7,.9),-.95,1.15));ga=max(ga,garra(p,vec2(-5.9,-2.7),1.1,1.2));h-=ga*.3;
fer*=step(m,.3)*step(fe,.4);h=mix(h,.66+(no(p*30.)-.5)*.08,fer);gl_FragColor=vec4(h,mix(id,2.,fer),m,max(fe,ga*.6)*(1.-fer));}`;
/* pedra das ruínas, que se repete sem emenda */
const VORO = ALT_CHAO.slice(ALT_CHAO.indexOf('vec4 vor('), ALT_CHAO.indexOf('float garra('));
const ALT_ROCHA = RU + `float fp(vec2 p){return no(p)*.5+no(p*2.+8.)*.26+no(p*4.+16.)*.15+no(p*8.)*.09;}
` + VORO + `void main(){vec2 p=v*8.;float g=fp(p),f=abs(fp(p+vec2(24.,16.))-.5),x=1.-smoothstep(.0,.02,f);x*=smoothstep(.42,.6,no(p+8.));
/* lascas: cada pedaço é um plano inclinado, como pedra talhada na mão */
vec2 wp=(vec2(fp(p*2.+3.),fp(p*2.+21.))-.5)*.5;vec4 c=vor(p+wp),d=vor(p*3.+wp*2.+5.);float k=smoothstep(.34,.6,no(p+40.)),la=(c.y-.5)*.2+dot(c.zw,r2(vec2(c.y*91.,c.y*47.))-.5)*.5,l2=(d.y-.5)*.1+dot(d.zw,r2(vec2(d.y*71.,d.y*37.))-.5)*.2;
float bu=smoothstep(.72,.88,no(p*4.+24.))*.09+smoothstep(.74,.9,no(p*8.+40.))*.07;gl_FragColor=vec4(.3+g*.34+la*k+l2*(.35+.65*k)+(no(p*16.)-.5)*.05+(no(p*32.)-.5)*.025-x*.24-bu,mix(no(p*2.+48.),c.y,.55*k),0.,x);}`;
const REL = `precision highp float;varying vec2 v;uniform sampler2D h;uniform vec2 px;uniform float k,umi;void main(){float a=texture2D(h,v-vec2(px.x,0.)).r-texture2D(h,v+vec2(px.x,0.)).r,b=texture2D(h,v-vec2(0.,px.y)).r-texture2D(h,v+vec2(0.,px.y)).r;vec3 n=normalize(vec3(a*k,b*k,1.));vec4 q=texture2D(h,v);
float ao=clamp(1.+(q.r-textureLod(h,v,3.5+max(0.,-log2(px.x*2048.))).r)*1.5+(q.r-textureLod(h,v,5.2+max(0.,-log2(px.x*2048.))).r)*1.7,.12,1.);gl_FragColor=vec4(n.xy*.5+.5,ao,clamp(.8-.22*smoothstep(.55,.85,q.r)+.12*q.b-.3*step(1.5,q.g),0.,1.));}`;
const PINTA = RU + `uniform sampler2D h;uniform vec3 a,b,terra;uniform vec2 lado;uniform float br,poca,chao;
float fb(vec2 p){return no(p)*.5+no(p*2.+7.)*.26+no(p*4.+3.)*.15+no(p*8.)*.09;}
void main(){vec2 p=v*lado;vec4 q=texture2D(h,v);float g1=q.r-textureLod(h,v,2.6+max(0.,log2(float(textureSize(h,0).x)/2048.))).r,g2=q.r-textureLod(h,v,4.8+max(0.,log2(float(textureSize(h,0).x)/2048.))).r;float t=chao>.5?.2+.36*q.g+(fb(p*.7+5.)-.5)*.7+(no(vec2(p.x*3.+q.g*30.,p.y*9.))-.5)*.16:.32+.5*q.r;
vec3 c=mix(a,b,clamp(t,0.,1.));/* tom muda de laje para laje, e a luz da quina é mais quente que o vão */ c*=mix(vec3(.88,.96,1.1),vec3(1.1,1.02,.88),fract(q.g*7.3));vec3 te=terra*(.55+.8*fb(p*2.6+9.))+max(0.,g1)*b*.7;c=mix(c,te,q.b*.88);
c*=clamp(1.+g1*2.6+g2*(chao>.5?1.3:.9),.22,1.75);if(q.g>1.4)c=mix(vec3(.05,.047,.05),vec3(.17,.085,.05),smoothstep(.35,.7,fb(p*3.)))*(1.+g1*3.);c+=b*smoothstep(.035,.13,g1)*(chao>.5?.3-.2*q.b:.12)*vec3(1.08,1.,.86);c*=1.-.66*q.a;if(chao>.5)c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.92)*.62;
float al=0.;if(chao>.5){/* fuligem de lutas antigas */ float f=smoothstep(.57,.76,fb(p*.36+vec2(71.,3.)));c*=mix(vec3(1.),vec3(.5,.47,.46),f*.75);if(br>.5)al=smoothstep(.62,1.,q.a);else if(poca>0.){al=smoothstep(.02,.07,.47-q.r+(fb(p*.42+31.)-.62)*.75)*poca;c*=mix(1.,.58,al);}}
else{/* pinceladas, sujeira no fundo dos poros, e a máscara do que cresce em cima (até .45) e da rachadura (acima) */ float su=fb(p+19.),pi=no(vec2(p.x*2.,p.y*8.)+3.);c*=.82+.58*pi*su;c=mix(c,terra*(.7+.5*pi),smoothstep(.48,.7,su+(.42-q.r)*.9)*.55);al=mix(.45*clamp((fb(p+51.)-.3)*2.2+(.5-q.r)*.5,0.,1.),1.,smoothstep(.2,.75,q.a));}
gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),al);}`;

/* ---- material único da pedra: sol com sombra projetada, céu, contraluz, luzes de golpe, braseiros e neblina ---- */
const VERT = `#include <common>
#include <shadowmap_pars_vertex>
varying vec3 w,nw;
#ifdef CHAO
uniform float zb;
#else
attribute vec4 tom;varying vec4 tm;varying vec2 q;
#endif
void main(){vec3 n;
#ifdef CHAO
float X=position.x*52.;vec4 worldPosition=vec4(X,0.,mix(zb+.35*sin(X*1.3)+.28*sin(X*3.1+1.)+.16*sin(X*7.7),10.,.5-position.y),1.);n=vec3(0.,1.,0.);
#else
vec4 lp=vec4(position,1.);n=normal;
#ifdef USE_INSTANCING
lp=instanceMatrix*lp;n=mat3(instanceMatrix)*n;
#endif
vec4 worldPosition=modelMatrix*lp;n=normalize(mat3(modelMatrix)*n);tm=tom;q=uv;
#endif
w=worldPosition.xyz;nw=n;vec3 transformedNormal=(viewMatrix*vec4(n,0.)).xyz;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`;
const CURVA = 'vec3 curva(vec3 c){c=max(c,0.);return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}';
const FRAG = `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 cor,S,C,cs,cc,ce,cx,ar,quente,raia;uniform sampler2D rc,rn,ruT;uniform vec3 pl[2],plc[2],fg[2];uniform float zb,t,foc,cheia;varying vec3 w,nw;
#ifdef CHAO
uniform sampler2D tc,tn;uniform vec2 org,lado;uniform float br;
#else
varying vec4 tm;varying vec2 q;
#endif
${CURVA}
void main(){
#ifndef CHAO
/* o chão não grava profundidade, para as folhas de magia não saírem cortadas na base: a pedra some sozinha onde o chão a cobriria */
if(w.y<0.){vec3 o=cameraPosition+(w-cameraPosition)*cameraPosition.y/(cameraPosition.y-w.y);if(o.z>zb+.35*sin(o.x*1.3)+.28*sin(o.x*3.1+1.)+.16*sin(o.x*7.7))discard;}
#endif
vec3 N=normalize(nw),al;float ao=1.,ro=.8,esp=0.,bz=0.,ag=0.;vec3 E=normalize(cameraPosition-w);
#ifdef CHAO
vec2 g=(w.xz-org)/lado;vec4 A=texture2D(tc,g),M=texture2D(tn,g);al=A.rgb*A.rgb;ao=M.b;ro=M.a;vec2 n=M.rg*2.-1.;
#ifndef LEVE
vec4 D=texture2D(rn,w.xz*.43);n+=(D.rg*2.-1.)*.42;al*=.72+.4*D.b;
#endif
if(br>.5)bz=A.a;else ag=A.a;n*=1.-ag;ro=mix(ro,.1,ag);ao=mix(ao,1.,ag);N=normalize(vec3(n.x,sqrt(max(.05,1.-dot(n,n))),n.y));
#else
vec4 A=texture2D(rc,q),M=texture2D(rn,q);al=mix(A.rgb*A.rgb,vec3(.3),smoothstep(-9.,-14.,w.z)*.8)*tm.rgb*.74;ao=M.b;ro=mix(M.a,.3,tm.a);esp=tm.a;
#ifndef LEVE
vec3 dx=dFdx(w),dy=dFdy(w);vec2 ux=dFdx(q),uy=dFdy(q);vec3 px=cross(dy,N),py=cross(N,dx),T=px*ux.x+py*uy.x,B=px*ux.y+py*uy.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));vec2 n=(M.rg*2.-1.)*(1.-.6*esp);N=normalize(N*sqrt(max(.05,1.-dot(n,n)))+(T*n.x+B*n.y)*iv);
#endif
ao*=mix(.42,1.,smoothstep(-.05,.9,w.y));if(w.y<-1.)ao=1.;
#endif
float so=getShadowMask(),ls=max(0.,dot(N,S))*so;vec3 lz=cs*ls+mix(cx,ce,N.y*.5+.5)*ao+cc*max(0.,dot(N,C))*(.35+.65*ao);
for(int i=0;i<2;i++){vec3 d=pl[i]-w;float r=dot(d,d);lz+=plc[i]*(.25+.75*max(0.,dot(N,d*inversesqrt(r))))/(r+.55)*smoothstep(80.,20.,r)*mix(.5,1.,ao);
d=fg[i]-w;r=dot(d,d);lz+=quente*foc*(.92+.08*sin(t*9.+float(i)*2.)*sin(t*5.3))*(.2+.8*max(0.,dot(N,d*inversesqrt(r))))/(r+.7)*mix(.6,1.,ao);}
#ifdef CHAO
/* a luz se junta no meio, onde as feras ficam */
vec2 c2=(w.xz-vec2(0.,.3))/vec2(8.4,6.4);lz*=mix(.17,1.22,exp(-dot(c2,c2)*1.15));
#endif
vec3 c=al*lz,H=normalize(S+E);float gl=1.-ro;c+=(cs*so*mix(vec3(1.),al*3.,esp))*pow(max(0.,dot(N,H)),mix(10.,140.,gl))*gl*gl*(.5+esp*1.6);
#ifdef CHAO
if(ag>.01){float f=pow(1.-max(0.,dot(N,E)),3.);float on=texture2D(ruT,w.xz*.23+t*.008).r;c=mix(c,mix(ar*.55,raia,smoothstep(.5,.72,on)*.5),ag*(.22+.6*f));}
if(bz>.02){float p=texture2D(ruT,w.xz*.17+vec2(t*.01,0.)).r;c+=vec3(1.,.23,.03)*bz*(.35+2.6*smoothstep(.42,.72,p+.06*sin(t*1.4+w.x*2.)));}
#endif
/* neblina: cresce para o fundo e enche o vale */
float fz=1.-exp(-max(0.,zb+1.6-w.z)*.042),fb=1.-smoothstep(-8.,-1.8,w.y);
#ifdef CHAO
fz+=.2*smoothstep(zb+3.5,zb,w.z);
#endif
c=mix(curva(c*1.15),ar*(.9+.25*smoothstep(4.,-9.,w.x)),clamp(fz+fb*(1.-fz),0.,.93));
gl_FragColor=vec4(c*cor,1.);
#include <colorspace_fragment>
}`;

/* céu e serras: segue a tela, com a linha do horizonte em h */
const CEU = `varying vec2 v;uniform sampler2D ruT;uniform vec3 cor,ar,alto,raia;uniform float h,t,cheia,asp;uniform vec2 des;
float n(float x,float s){return texture2D(ruT,vec2(x,s)).r;}
void main(){vec2 p=vec2((v.x-.5)*asp+des.x*2.,v.y);float k=(p.y-h)/(1.-h);vec3 c=mix(ar*1.12,alto,smoothstep(.05,1.15,k));
float g=exp(-pow((p.x+.55)*1.15,2.)-pow((k-.3)*1.5,2.));c=mix(c,raia,g*.8);
if(cheia>.5){float a=texture2D(ruT,vec2(p.x*.33+t*.0016,k*.5)).r*.6+texture2D(ruT,vec2(p.x*.8-t*.002,k*1.3+.3)).r*.4;c=mix(c,mix(alto*.8,raia,g*.7+.12),smoothstep(.46,.72,a)*.42*smoothstep(.05,.5,k));}
float m1=.44+.62*(n(p.x*.42+.13,.21)-.5)+.34*abs(n(p.x*1.6,.63)-.5)+.12*(n(p.x*5.,.4)-.5),m2=.2+.7*(n(p.x*.55+.6,.77)-.5)+.4*abs(n(p.x*2.1+.3,.13)-.5)+.12*(n(p.x*6.,.9)-.5);
float e1=smoothstep(m1+.012,m1-.012,k),e2=smoothstep(m2+.012,m2-.012,k);c=mix(c,mix(ar,alto,.34)+raia*g*.14,e1*(.35+.5*smoothstep(0.,m1,k)));c=mix(c,mix(ar,alto,.62)+raia*g*.08,e2*(.3+.55*smoothstep(0.,m2+.05,k)));
gl_FragColor=vec4(c*cor,1.);
#include <colorspace_fragment>
}`;
const VUV = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const BRUMA = `varying vec2 v;uniform sampler2D ruT;uniform vec3 ar,cor;uniform float t,op,s;void main(){float n=texture2D(ruT,vec2(v.x*1.3+s-t*.006,v.y*.5+s*3.)).r*.6+texture2D(ruT,vec2(v.x*2.9+t*.009,v.y*1.1+s)).r*.4;float a=smoothstep(.3,.74,n)*smoothstep(0.,.32,v.y)*smoothstep(1.,.35,v.y)*smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x)*op;gl_FragColor=vec4(ar*1.08*cor,a);
#include <colorspace_fragment>
}`;
const CHAMA = `varying vec2 v;uniform sampler2D ruT;uniform vec3 a,b;uniform float t,s,cheia;void main(){vec2 p=vec2(v.x*2.-1.,v.y);float n=texture2D(ruT,vec2(v.x*.5+s,v.y*.42-t*.62)).r,m=texture2D(ruT,vec2(v.x*1.1-s,v.y*.8-t*1.15)).r;p.x+=(n-.5)*1.05*v.y+(m-.5)*.4*v.y;float l=.82*sqrt(max(0.,1.-v.y))*smoothstep(-.06,.3,v.y),d=1.-abs(p.x)/max(l,.001);d-=v.y*.35+(m*.55+n*.45-.4)*2.3*smoothstep(.05,.7,v.y);float f=smoothstep(0.,.42,d),q=smoothstep(.35,1.,d)*(1.-v.y*.75);vec3 c=mix(a*.9,b,q);c=mix(c,vec3(1.,.97,.85),smoothstep(.75,1.,q)*.7);gl_FragColor=vec4(c*f,f*.55);
#include <colorspace_fragment>
}`;
const HALO = 'varying vec2 v;uniform vec3 a;uniform float t,s,k;void main(){float r=length(v-.5)*2.;gl_FragColor=vec4(a*pow(max(0.,1.-r),2.4)*k*(.9+.1*sin(t*9.+s)*sin(t*5.3)),0.);}';
/* marcas no chão. tipo 0: rachadura; 1: queimado. k: idade de 0 a 1; g: quanto já abriu; q: calor */
const MARCA = `varying vec2 v;uniform sampler2D tx,ruT;uniform vec3 quente,cor;uniform float tipo,k,g,q,s,t;uniform vec2 luz;void main(){vec2 p=v*2.-1.;float r=length(p),fim=1.-smoothstep(.72,1.,k);vec3 c=vec3(0.);float a=0.;
if(tipo<.5){float ab=smoothstep(g,g-.16,r);vec4 x=texture2D(tx,v);float l=texture2D(tx,v+luz).r,f=x.r*ab;a=max(f*.92,x.g*.8*ab*smoothstep(1.,.5,r))*fim;c=vec3(.95,.86,.72)*max(0.,l-x.r)*ab*.13*fim*fim;float bz=smoothstep(.25,.9,x.r)*ab*q;c+=quente*bz*(1.4+.5*sin(t*7.+r*12.))+quente*x.g*ab*q*.35*smoothstep(1.,.3,r);}
else{float n=texture2D(ruT,p*.22+s).r,m=texture2D(ruT,p*.7+s*2.).r,d=r+(n-.5)*.8+(m-.5)*.35,x=1.-smoothstep(.3,.82,d);a=x*.66*fim*smoothstep(0.,.25,g);float bz=smoothstep(.56,.72,m*.75+q*.22)*smoothstep(.8,.45,d)*q,an=exp(-pow((d-.62+.25*(1.-q))*9.,2.))*q;c=quente*(bz*1.5+an*.75);}
gl_FragColor=vec4(sqrt(max(c,0.))*sqrt(max(c,0.)),a);
#include <colorspace_fragment>
}`;
const PO_V = 'attribute vec4 ps,pd;varying vec2 v;varying vec3 k;void main(){v=uv;k=pd.xyz;vec4 p=viewMatrix*vec4(ps.xyz,1.);float c=cos(pd.w),s=sin(pd.w);vec2 q=position.xy*ps.w;p.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c);gl_Position=projectionMatrix*p;}';
const PO = `varying vec2 v;varying vec3 k;uniform sampler2D ruT;uniform vec3 po,cor,sol;void main(){vec2 p=v*2.-1.;float r=length(p),n=texture2D(ruT,v*.42+k.y).r*.65+texture2D(ruT,v*1.1-k.y).r*.35;float a=smoothstep(1.,.35,r+(n-.5)*1.7)*smoothstep(k.x*.62,k.x*.62+.24,n+.1)*k.z;vec3 c=po*(.42+1.05*smoothstep(-.6,.7,p.y*.8-p.x*.5+(n-.5)*3.))*sol;gl_FragColor=vec4(c*cor,a);
#include <colorspace_fragment>
}`;

/* ---- malhas: tudo é juntado em uma lista só por grupo ---- */
function sorte(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const ondula = (x, y, z) => Math.sin(x * 2.7 + y * 1.3) * Math.sin(y * 3.1 + z * 2.2) * Math.sin(z * 2.9 + x * 1.7);
/* esfera de triângulos com os pontos repetidos já casados: a pedra sai com luz contínua, sem cara de papel dobrado */
const BOLA = {};
function bola(de) { if (BOLA[de]) return BOLA[de]; const g = new THREE.IcosahedronGeometry(1, de), P = g.attributes.position.array, m = new Map(), ix = [], un = []; for (let i = 0; i < P.length; i += 3) { const k = Math.round(P[i] * 5e3) + ',' + Math.round(P[i + 1] * 5e3) + ',' + Math.round(P[i + 2] * 5e3); let q = m.get(k); if (q === undefined) { q = un.length; m.set(k, q); const l = Math.hypot(P[i], P[i + 1], P[i + 2]); un.push(P[i] / l, P[i + 1] / l, P[i + 2] / l); } ix.push(q); } g.dispose(); return BOLA[de] = { ix, un }; }
class Monte {
  constructor(s) { this.r = sorte(s); this.p = []; this.n = []; this.q = []; this.c = []; this.m = new THREE.Matrix4(); }
  /* t: cor que multiplica a pedra; e: quanto é metal */
  poe(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, t = [1, 1, 1], e = 0, esc = 1) {
    const ma = this.m.compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(esc, esc, esc)), pr = g.userData.proprio, k = g.index ? g.toNonIndexed() : g; k.applyMatrix4(ma); const P = k.attributes.position.array, N = k.attributes.normal.array, W = pr && k.attributes.uv.array, G = pr && k.attributes.claro.array, ox = this.r(), oy = this.r(), va = .86 + this.r() * .28, { p, n, q, c } = this; if (pr) e = 3; else if (g.userData.mu && !e) e = -1; /* bloco grande: leva a textura de parede */
    for (let i = 0; i < P.length; i += 9) { const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2], X = Math.abs(ay * bz - az * by), Y = Math.abs(az * bx - ax * bz), Z = Math.abs(ax * by - ay * bx), e1 = X > Y && X > Z ? 2 : 0, e2 = e1 || Y <= Z ? 1 : 2; for (let j = i; j < i + 9; j += 3) { p.push(P[j], P[j + 1], P[j + 2]); n.push(N[j], N[j + 1], N[j + 2]); if (pr) { const o = j / 3, z = G[o] * va; q.push(W[o * 2], W[o * 2 + 1]); c.push(t[0] * z, t[1] * z, t[2] * z, e); } else { q.push(P[j + e1] * .36 + ox, P[j + e2] * .36 + oy); c.push(t[0] * va, t[1] * va, t[2] * va, e); } } }
    if (k !== g) k.dispose(); g.dispose(); return this;
  }
  malha() { const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.q, 2); f('tom', this.c, 4); return g; }
  /* bloco lavrado, com quina gasta e lascas */
  bloco(w, h, d, o = .07, sg = 3) {
    const r = this.r, g = new THREE.BoxGeometry(2, 2, 2, sg, sg, sg), P = g.attributes.position, N = g.attributes.normal, D = [w / 2, h / 2, d / 2], b = Math.min(o, ...D.map(x => x * .6)), I = D.map(x => x - b), mapa = (t, i) => { const k = Math.round((t + 1) * sg / 2), s = k < sg / 2 ? -1 : 1, q = k < sg / 2 ? k : sg - k; return s * [D[i], I[i], I[i] * .4][q]; }, cs = [...Array(3)].map(() => { const n = V((r() > .5 ? 1 : -1) * (.5 + r() * .6), (r() > .35 ? 1 : -1) * (.5 + r() * .6), (r() > .4 ? 1 : -1) * (.5 + r() * .6)).normalize(); return [n, (Math.abs(n.x) * D[0] + Math.abs(n.y) * D[1] + Math.abs(n.z) * D[2]) * (.74 + r() * .24)]; }), p = V(), q = V(), z = r() * 50;
    for (let i = 0; i < P.count; i++) { p.set(mapa(P.getX(i), 0), mapa(P.getY(i), 1), mapa(P.getZ(i), 2)); q.set(lim(p.x, -I[0], I[0]), lim(p.y, -I[1], I[1]), lim(p.z, -I[2], I[2])); const n = p.clone().sub(q).normalize(); p.copy(q).addScaledVector(n, b); for (const [c, l] of cs) { const k = p.dot(c) - l; if (k > 0) { p.addScaledVector(c, -k); n.lerp(c, Math.min(1, k * 9)).normalize(); } } p.addScaledVector(n, ondula(p.x * 2 + z, p.y * 2, p.z * 2) * .035); P.setXYZ(i, p.x, p.y, p.z); N.setXYZ(i, n.x, n.y, n.z); } g.userData.mu = Math.min(w, h, d) > .95; return g;
  }
  /* rocha quebrada: esfera cortada por planos */
  rocha(rx, ry, rz, de = rx > .4 ? 3 : 1) {
    const r = this.r, { ix, un } = bola(de), cs = [...Array(11)].map(() => [V(r() - .5, r() - .42, r() - .5).normalize(), .58 + r() * .34]), M = un.length, p = new Float32Array(M), n = new Float32Array(M);
    for (let i = 0; i < M; i += 3) { const x = un[i], y = un[i + 1], z = un[i + 2]; let k = 1; for (const [c, d] of cs) { const q = x * c.x + y * c.y + z * c.z; if (q > .05) k = Math.min(k, d / q); } k += ondula(x * 3, y * 3, z * 3) * .05; p[i] = x * k * rx; p[i + 1] = y * k * ry; p[i + 2] = z * k * rz; }
    for (let i = 0; i < ix.length; i += 3) { const a = ix[i], b = ix[i + 1], c = ix[i + 2], ax = p[b] - p[a], ay = p[b + 1] - p[a + 1], az = p[b + 2] - p[a + 2], bx = p[c] - p[a], by = p[c + 1] - p[a + 1], bz = p[c + 2] - p[a + 2], X = ay * bz - az * by, Y = az * bx - ax * bz, Z = ax * by - ay * bx; for (const q of [a, b, c]) { n[q] += X; n[q + 1] += Y; n[q + 2] += Z; } }
    const P = new Float32Array(ix.length * 3), N = new Float32Array(ix.length * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < ix.length; i++) { const a = ix[i], l = Math.hypot(n[a], n[a + 1], n[a + 2]) || 1; for (let j = 0; j < 3; j++) { P[i * 3 + j] = p[a + j]; N[i * 3 + j] = n[a + j] / l; } } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
  }
  /* pedaço de coluna canelada; q: quanto o alto está quebrado */
  tambor(ra, h, q = 0, ca = 1) {
    const g = new THREE.CylinderGeometry(1, 1, h, 36, 3), P = g.attributes.position, z = this.r() * 40; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), w = P.getZ(i), l = Math.hypot(x, w), a = Math.atan2(w, x), k = Math.abs(y) / h * 2, f = l > .1 ? 1 - ca * .085 * (Math.round((a + PI) / PI * 18) % 2) - .05 * Math.max(0, k - .75) * 4 + ondula(x * 2 + z, y * 2, w * 2) * .05 : 1; P.setXYZ(i, x * f * ra, y - (y > 0 ? q * k * (.5 + .5 * Math.sin(a * 2 + z) + .35 * Math.sin(a * 5 + z)) : 0), w * f * ra); } g.computeVertexNormals(); return g;
  }
  coluna(x, z, ra, ns, h, quebra, t) { const r = this.r; this.poe(this.bloco(ra * 2.9, .34, ra * 2.9), x, .17, z, 0, r() * .1, 0, t); this.poe(this.tambor(ra * 1.24, .26, 0, 0), x, .46, z, 0, 0, 0, t); let y = .58; for (let i = 0; i < ns; i++) { const ul = i === ns - 1; this.poe(this.tambor(ra, h, ul ? quebra : 0), x + (r() - .5) * .07, y + h / 2, z + (r() - .5) * .07, (r() - .5) * .03, r() * 6, (r() - .5) * .03, t); y += h - .01; } return y; }
  /* muro de blocos; alt(x) diz quantas fileiras */
  muro(x0, x1, z, alt, t, h = .52) { const r = this.r; for (let f = 0; f < 9; f++) { let x = x0 - r() * .4; while (x < x1) { const w = .75 + r() * .75; if (alt(x + w / 2) > f + r() * .35) this.poe(this.bloco(w - .03, h - .02, .8 + r() * .16, .06), x + w / 2, h * (f + .5), z + (r() - .5) * .12, (r() - .5) * .03, (r() - .5) * .06, (r() - .5) * .03, t); x += w; } } }
  entulho(x, z, n, a, t, e = 1) { const r = this.r; for (let i = 0; i < n; i++) { const g = r() * 6.28, d = Math.sqrt(r()) * a, s = (.09 + r() * r() * .34) * e; this.poe(r() > .55 ? this.bloco(s * 2.2, s * 1.4, s * 1.7, s * .2) : this.rocha(s * 1.25, s, s * 1.15), x + Math.cos(g) * d, s * .45, z + Math.sin(g) * d * .7, r() * .7, r() * 6, r() * .7, t); } }
  /* lança ou espada de gigante fincada */
  lanca(x, z, l, rx, rz) { const q = new THREE.Euler(rx, 0, rz), p = k => V(0, k, 0).applyEuler(q), M = [.75, .8, .92], a = p(l * .42), b = p(l * .86); this.poe(new THREE.CylinderGeometry(.045, .055, l * .9, 7), x + a.x, a.y, z + a.z, rx, 0, rz, [.42, .3, .2]); const f = new THREE.CylinderGeometry(0, .15, .62, 4); f.scale(1, 1, .3); this.poe(f, x + b.x * 1.1, b.y * 1.1, z + b.z * 1.1, rx, 0, rz, M, .9); this.poe(new THREE.TorusGeometry(.07, .03, 6, 12), x + b.x, b.y, z + b.z, rx + PI / 2, 0, rz, M, .7); }
  espada(x, z, l, rx, ry, rz) { const e = new THREE.Euler(rx, ry, rz), p = (k, h) => V(k, h, 0).applyEuler(e), M = [.62, .68, .8], O = [.85, .6, .28], s = new THREE.Shape(); s.moveTo(-.17, l); s.lineTo(-.2, l * .35); s.lineTo(-.13, l * .3); s.lineTo(-.18, l * .22); s.lineTo(-.15, -.3); s.lineTo(.15, -.3); s.lineTo(.2, l * .6); s.lineTo(.17, l); const g = new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .05, bevelThickness: .045, bevelSegments: 1 }); g.translate(0, 0, -.015); this.poe(g, x, 0, z, rx, ry, rz, M, .95); const c = p(0, l + .06); this.poe(this.bloco(.95, .16, .22, .05), x + c.x, c.y, z + c.z, rx, ry, rz, O, .6); const d = p(0, l + .45); this.poe(new THREE.CylinderGeometry(.06, .075, .68, 8), x + d.x, d.y, z + d.z, rx, ry, rz, [.4, .22, .16]); const f = p(0, l + .86); this.poe(new THREE.IcosahedronGeometry(.13, 1), x + f.x, f.y, z + f.z, 0, 0, 0, O, .7); }
  /* costelas de um bicho enorme, meio enterradas */
  ossada(x, z, n, a, ry, t = [1.25, 1.12, .9]) { const e = new THREE.Euler(0, ry, 0); for (let i = 0; i < n; i++) { const k = Math.sin((i + .8) / (n + .6) * PI), h = a * (.55 + .6 * k), w = h * .62, s = i * .62; for (const l of [-1, 1]) { if (l > 0 && i === 1) continue; const c = new THREE.CatmullRomCurve3([V(l * .12, h, s), V(l * w * .75, h * .92, s + .06), V(l * w, h * .5, s + .14), V(l * w * .72, -.15, s + .2)]), g = new THREE.TubeGeometry(c, 12, .1, 7), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const m = Math.floor(j / 8) / 12, o = c.getPoint(m), f = 1.15 - .62 * m + .18 * Math.sin(m * 9); P.setXYZ(j, o.x + (P.getX(j) - o.x) * f, o.y + (P.getY(j) - o.y) * f, o.z + (P.getZ(j) - o.z) * f); } g.computeVertexNormals(); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(e)); this.poe(g, x, 0, z, 0, 0, 0, t, .12); } const o = V(0, h + .02, s).applyEuler(e); this.poe(this.rocha(.2, .19, .3), x + o.x, o.y, z + o.z, 0, ry, 0, t); } }
  braseiro(x, z) { const p = [.5, .4, .34]; this.poe(this.bloco(.86, .5, .86), x, .25, z, 0, .1, 0); this.poe(this.bloco(.6, .5, .6), x, .74, z, 0, .05, 0); const g = new THREE.LatheGeometry([[.12, 0], [.2, .06], [.42, .2], [.56, .42], [.6, .46], [.52, .47], [.4, .3], [0, .24]].map(q => new THREE.Vector2(...q)), 18); this.poe(g, x, .98, z, 0, 0, 0, p, .7); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5; this.poe(new THREE.ConeGeometry(.07, .3, 5), x + Math.cos(a) * .58, 1.52, z + Math.sin(a) * .58, Math.sin(a) * .35, 0, -Math.cos(a) * .35, p, .7); } }
}
/* cada grupo é montado em volta de zero: fundo tem z = 0 na beira do penhasco; os lados têm x = 0 onde a pedra começa */
function montaRuinas() {
  const f = new Monte(4171), e = new Monte(903), d = new Monte(7331), l = new Monte(1553), pd = [1, 1, 1], cl = [1.12, 1.08, 1];
  /* arquibancada partida em meia-lua, com um lado desabado e um vão para o vale */
  const curva = x => (Math.abs(x) / 15) ** 2 * 4.2, falta = (x, i) => Math.sin(x * 1.7 + i * 2.1) * .5 + Math.sin(x * .63 + i) * .5;
  for (let i = 0; i < 6; i++) for (let x = -16 + i * .33; x < 16;) { const w = 1.05 + f.r() * .7, m = x + w / 2, a = Math.abs(m); if (m < -4.1 ? i < 3.9 + falta(m, 0) * 2.4 : m > 4.5 && i < (m > 8 ? 3.4 : 1.2) + falta(m, 2) * 1.6) f.poe(f.bloco(w - .03, .52, 1.3, .07), m, .26 + i * .5, .3 + curva(m) - i * 1.04, (f.r() - .5) * .05, (m < 0 ? 1 : -1) * a * .034 + (f.r() - .5) * .05, (f.r() - .5) * .04, pd); x += w; }
  f.muro(-4.2, -2.7, .35, x => 2 + Math.sin(x * 3) * .6, pd); f.muro(3.1, 4.6, .35, x => 1.3, pd); f.muro(-2.6, 3, .5, x => x < -1.7 || x > 2.2 ? 1 : 0, pd, .34);
  f.coluna(-3.35, .15, .5, 3, 1.15, .3, cl); f.coluna(3.75, .1, .5, 1, 1.05, .34, cl); f.coluna(-8.6, 1.9, .56, 4, 1.1, .2, cl); f.coluna(9.2, 2.1, .56, 2, 1.05, .4, cl);
  f.braseiro(-1.75, 1.05); f.braseiro(2.3, 1);
  f.entulho(-5.9, 1.3, 16, 1.3, pd); f.entulho(5, 1.2, 14, 1.2, pd); f.entulho(9.8, 3.2, 12, 1.4, pd); f.entulho(-10.3, 3.2, 12, 1.4, pd); f.poe(f.bloco(1.5, .6, 1.1, .08), 5.9, .3, 1.9, .2, .5, .3, pd); f.poe(f.bloco(1.3, .6, 1, .08), 6.7, .62, 1.5, -.4, .2, -.25, pd); f.entulho(.4, .15, 9, 1.6, pd, .7);
  for (let i = 0; i < 26; i++) { const x = -15 + i * 1.2 + f.r() * .5, s = .3 + f.r() * .4; f.poe(f.rocha(s * 1.6, s, s), x, -s * .45, -.15 - f.r() * .3, 0, f.r() * 6, 0, pd); }
  f.lanca(-6.6, 1.5, 2.3, .1, .24); f.lanca(-6.2, 1.2, 2, -.12, -.12); f.lanca(6.9, 1.7, 2.2, .06, -.26);
  /* lado esquerdo: coluna tombada em pedaços e espada de gigante */
  e.poe(e.tambor(.56, 1.25), -.6, .5, -2.9, PI / 2, 0, .75, cl); e.poe(e.tambor(.56, 1.1, .35), -1.7, .5, -1.7, PI / 2, .1, .55, cl); e.poe(e.tambor(.56, .7), -2.3, .52, .1, PI / 2 - .25, 0, 1.3, cl); e.coluna(-3.3, -3.9, .56, 2, 1.05, .6, cl); e.espada(-.45, -4.6, 1.5, .12, .5, -.26); e.poe(e.rocha(.75, .55, .65), -2, .2, 1.9, 0, 1, 0, pd); e.poe(e.rocha(.45, .3, .4), -1, .1, 2.6, 0, 2, 0, pd); e.entulho(-1.5, -.6, 22, 1.7, pd, .8); e.entulho(-1.6, 3.4, 9, 1, pd, .7); e.muro(-7.5, -3.4, -.6, x => x < -5 ? 3 : 1.4, pd);
  /* lado direito: ossada, blocos do muro e lanças */
  d.ossada(2.3, -3.8, 5, 2, -.5); d.poe(d.bloco(1.25, .7, .85, .1), 1.2, .3, .6, .1, .5, .12, cl); d.poe(d.bloco(1, .6, .8, .1), 2.3, .28, 1.2, -.1, -.3, 0, cl); d.poe(d.bloco(.9, .55, .75, .1), 1.75, .85, .8, .05, .9, .05, cl); d.poe(d.rocha(.7, .5, .6), 1.6, .15, 2.7, 0, 0, 0, pd); d.entulho(1.4, 0, 20, 1.6, pd, .8); d.entulho(1.5, 3.2, 8, .9, pd, .7); d.lanca(.75, -1.5, 2.1, .12, -.32); d.lanca(1.1, -4.9, 2.4, -.1, .18); d.muro(4.2, 8.5, -.8, x => x > 6 ? 3 : 1.3, pd);
  /* longe: torres de uma fortaleza vencida, abaixo da beira */
  for (const [x, y, z, w, h, n] of [[-7.4, -12, -19, 2.1, 9.1, 1], [-4.6, -13, -23, 1.7, 8.2, 0], [-.7, -14, -29, 2.6, 9.2, 1], [2.4, -14, -33, 2.2, 7.8, 0], [6.4, -12, -20, 1.9, 9.6, 1], [9.6, -13, -26, 2.8, 9.8, 0], [13.4, -12, -22, 2.4, 10.6, 1], [-12.6, -13, -24, 2.9, 11.2, 1], [-17, -13, -30, 3.4, 11.4, 0], [18.6, -14, -31, 3.2, 12, 1], [-9.8, -16, -40, 4, 9.6, 1], [5.4, -17, -44, 4.4, 9.4, 1]]) {
    const gi = l.r() * .3 - .1; l.poe(l.bloco(w, h, w, .12), x, y + h / 2, z, 0, gi, (l.r() - .5) * .05, pd); if (n) { l.poe(l.bloco(w * 1.16, .34, w * 1.16, .08), x, y + h, z, 0, gi, 0, pd); for (let i = 0; i < 5; i++) if (l.r() > .3) l.poe(l.bloco(w * .17, .4 + l.r() * .4, w * .17, .04), x + (i - 2) * w * .26, y + h + .35, z + w * .45, 0, .1, 0, pd); } else for (let i = 0; i < 4; i++) l.poe(l.bloco(w * .3, 1 + l.r() * 2, w * .8, .1), x + (i - 1.5) * w * .27, y + h + .2, z, 0, .1, (l.r() - .5) * .1, pd);
    l.poe(l.bloco(w * 2.6, h * .5, w * .7, .1), x + w * (n ? 1.6 : -1.5), y + h * .25, z + .4, 0, l.r() * .3, 0, pd); }
  /* fora da vista, à esquerda e na frente: só a sombra deles entra em cena */
  e.coluna(-4.3, 4.6, .7, 6, 1.15, .4, cl); e.coluna(-5.6, 7.4, .7, 7, 1.15, .4, cl); e.muro(-7.5, -5.2, 5.6, x => 6, pd);
  return { fundo: f.malha(), esq: e.malha(), dir: d.malha(), longe: l.malha() };
}

/* folha da rachadura. r: fundo da fenda, g: pedra afundada em volta */
function folhaFenda() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = sorte(271), N = 9, raios = [0, 40, 82, 128, 178, 236]; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.lineCap = 'round'; g.lineJoin = 'miter';
  /* teia de placas: cada raio quebra em ângulo a cada anel, e as placas entre eles afundam desiguais */
  const pts = [...Array(N)].map((_, i) => { let a = i * PI * 2 / N + (r() - .5) * .4; const n = 3 + Math.round(r() * 2); return raios.map((R0, j) => { a += (r() - .5) * .5; const q = R0 * (.68 + r() * .55); return j > n ? null : [256 + Math.cos(a) * q, 256 + Math.sin(a) * q]; }); });
  for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const a = pts[i], b = pts[(i + 1) % N], q = [a[j], a[j + 1], b[j + 1], b[j]]; if (q.some(x => !x)) continue; g.fillStyle = `rgb(0,${r() * 150 * (1 - j / 5) | 0},0)`; g.beginPath(); q.forEach((x, k) => g[k ? 'lineTo' : 'moveTo'](...x)); g.closePath(); g.fill(); }
  const traco = (a, b, l0, l1) => { const X = b[0] - a[0], Y = b[1] - a[1], d = Math.hypot(X, Y) || 1, nx = -Y / d, ny = X / d, P = [], Q = []; for (let k = 0; k <= 5; k++) { const m = k / 5, w = (l0 + (l1 - l0) * m) * (.55 + r() * .7), z = k % 5 ? (r() - .5) * 9 : 0, x = a[0] + X * m + nx * z, y = a[1] + Y * m + ny * z; P.push([x + nx * w, y + ny * w]); Q.unshift([x - nx * w, y - ny * w]); } g.beginPath(); [...P, ...Q].forEach((x, k) => g[k ? 'lineTo' : 'moveTo'](...x)); g.closePath(); g.fill(); };
  g.globalCompositeOperation = 'lighter'; g.fillStyle = '#f00'; g.shadowColor = '#c00'; g.shadowBlur = 2;
  for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const a = pts[i], b = pts[(i + 1) % N]; if (a[j] && a[j + 1]) { const fim = !a[j + 2]; traco(a[j], a[j + 1], 8 - j * 1.5, fim ? .3 : 6.5 - j * 1.5); if (j > 1 && r() > .6) { const w = Math.atan2(a[j + 1][1] - a[j][1], a[j + 1][0] - a[j][0]) + (r() > .5 ? .7 : -.7); traco(a[j], [a[j][0] + Math.cos(w) * 34, a[j][1] + Math.sin(w) * 34], 2, .2); } } if (j && j < 4 && a[j] && b[j] && r() > .58) traco(a[j], b[j], 2.8 - j * .4, 1.6); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = (globalThis.matchMedia && matchMedia('(pointer: coarse)').matches ? 8 : 16); return t;
}
const LIMITE = { rachadura: [8, 5, 3], queimado: [8, 5, 3], pedra: [70, 40, 20], po: [72, 44, 24] }; // por nível de folga do aparelho (arena.leve: 0, 1, 2)

export class ArenaGuerra {
  constructor(A, nome, ru) {
    this.A = A; this.guerra = true; this.nome = nome; this.vivo = true; const L = this.P = GUERRA[nome] || GUERRA.topo; this.L = { g: .6 }; this.fac = u(V()); this.zb = u(-6.8); this.tempo = u(0); this.breu = u(cor('#fff')); this.ru = ru; this.lixo = []; this.marcas = []; this.soltas = []; this.nuvens = []; const s = A.s, r = A.r, g = x => { this.lixo.push(x); return x; };
    /* poeira e brilhos do palco usam as cores daqui */
    A.c = { ...A.c, claro: 0, chao: L.b, borda: L.a, ceu: L.ceu }; A.luzFig = cor(L.ceu).lerp(cor('#fff'), .6); if (A.luz) { A.luz.rc.value.set(L.contra); A.luz.ar.value.set(L.ar); A.luz.breu.value.set(L.a).multiplyScalar(.22); }
    A.sopra = () => this.brasinha(); // no ar, só as fagulhas dos braseiros: nada de chuva, pétala ou pólen
    r.shadowMap.type = THREE.PCFShadowMap; this.asso(ru);
    /* luzes de verdade, para os atores 3D */
    A.hemi.color.set(L.ceu); A.hemi.groundColor.set(L.chao); A.hemi.intensity = .55; const sol = A.sol; sol.color.set(L.sol); sol.intensity = 3.1; sol.position.set(-6.5, 9.5, 6); const so = sol.shadow, sc = so.camera; Object.assign(sc, { left: -13, right: 13, top: 10, bottom: -10, near: 1, far: 34 }); sc.updateProjectionMatrix(); so.mapSize.setScalar(A.leve ? 1024 : 2048); so.bias = -.0008; so.normalBias = .035; so.radius = 2; if (so.map) { so.map.dispose(); so.map = null; }
    this.contra = new THREE.DirectionalLight(L.contra, 2.4); this.contra.position.set(5, 5.5, -9); this.preenche = new THREE.DirectionalLight(L.ceu, .7); this.preenche.position.set(8, 4, 7); this.lg = new THREE.PointLight('#fff', 0, 12, 1.6); s.add(this.contra, this.preenche, this.lg); this.ambiente();
    A.luzes = { sol, contra: this.contra, preenche: this.preenche, ceu: A.hemi, golpe: this.lg, ambiente: this.env.texture };
    /* material da pedra */
    const lin = (c, k) => { const q = cor(c); return u(V(q.r, q.g, q.b).multiplyScalar(k)); }; this.uni = { cor: this.breu, S: u(sol.position.clone().normalize()), C: u(this.contra.position.clone().normalize()), cs: lin(L.sol, 1.7), cc: lin(L.contra, .45), ce: lin(L.ceu, .4), cx: lin(L.chao, .4), ar: u(cor(L.ar)), raia: u(cor(L.raia)), quente: lin(L.ch[0], 1), rc: u(this.rocC.texture), rn: u(this.rocN.texture), ruT: u(ru), pl: u([V(), V()]), plc: u([V(), V()]), fg: u([V(), V()]), zb: this.zb, t: this.tempo, foc: u(2.3), cheia: u(1), ...this.maisUni() };
    const mate = (def, mais) => { const m = g(new THREE.ShaderMaterial({ lights: true, defines: def, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...this.uni, ...mais }, vertexShader: this.trocaV(VERT), fragmentShader: this.trocaF(FRAG) })); return m; };
    const mc = this.mat = mate({ CHAO: 1 }, { tc: u(this.chC.texture), tn: u(this.chN.texture), org: u(this.org), lado: u(this.lado), br: u(L.br) }); mc.depthWrite = false; mc.color = this.breu.value; mc.cheia = cor('#fff'); this.pedra = mate({}, {}); this.mats = [mc, this.pedra];
    this.chao = new THREE.Mesh(g(new THREE.PlaneGeometry(1, 1, 160, 1)), mc); this.chao.receiveShadow = true; this.chao.frustumCulled = false; this.chao.renderOrder = -4; s.add(this.chao);
    this.g = new THREE.Group(); s.add(this.g); const rs = this.ruinas(); for (const k in rs) { const m = this[k] = new THREE.Mesh(g(rs[k]), this.pedra); m.castShadow = k !== 'longe'; m.receiveShadow = k !== 'longe'; m.frustumCulled = false; this.g.add(m); }
    this.ceu(L, g); this.enfeites(L, g); this.efeitos(L, g);
  }
  /* trocados pelo campo novo em visual-luta.js */
  ruinas() { return montaRuinas(); }
  trocaV(s) { return s; }
  trocaF(s) { return s; }
  alturaChao() { return ALT_CHAO; }
  uniChao() { return {}; }
  maisUni() { return {}; }
  /* assa altura, relevo e cor. Depois disso sobra uma leitura de textura por ponto */
  asso(ru) {
    const L = this.P, r = this.A.r, leve = this.A.leve || 0, cena = new THREE.Scene(), pg = new THREE.PlaneGeometry(2, 2), q = new THREE.Mesh(pg), cam = new THREE.Camera(); q.frustumCulled = false; cena.add(q); this.org = new THREE.Vector2(-13, -9.6); this.lado = new THREE.Vector2(26, 17.2); const /* no computador o chão tem o dobro de pontos; no toque e no modo leve fica como era */ fino = !leve && r.capabilities.maxTextureSize >= 4096 && !(globalThis.matchMedia && matchMedia('(pointer: coarse)').matches) ? 1.5 : 1, W = leve ? 1024 : 2048 * fino, H = leve ? 680 : 1360 * fino, antes = r.getRenderTarget(), auto = r.shadowMap.needsUpdate;
    const alvo = (w, h, tipo, rep) => { const t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, type: tipo, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); t.texture.wrapS = t.texture.wrapT = rep ? THREE.RepeatWrapping : THREE.MirroredRepeatWrapping; t.texture.anisotropy = (globalThis.matchMedia && matchMedia('(pointer: coarse)').matches ? 8 : 16); return t; };
    const faz = (t, frag, un) => { q.material = new THREE.ShaderMaterial({ uniforms: un, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag, depthTest: false, depthWrite: false }); r.setRenderTarget(t); r.render(cena, cam); q.material.dispose(); }, hc = alvo(W, H, THREE.HalfFloatType), RS = 512 /* o detalhe fino vem das texturas HD */, hr = alvo(RS, RS, THREE.HalfFloatType, 1), U8 = THREE.UnsignedByteType, cs = { a: u(cor(L.a)), b: u(cor(L.b)), terra: u(cor(L.terra)), br: u(L.br), poca: u(L.poca) }, sem = 3 + this.nome.length * 1.7;
    this.chC = alvo(W, H, U8); this.chN = alvo(W, H, U8); this.rocC = alvo(RS, RS, U8, 1); this.rocN = alvo(RS, RS, U8, 1); r.shadowMap.needsUpdate = false;
    faz(hc, this.alturaChao(), { ...this.uniChao(), org: u(this.org), lado: u(this.lado), sem: u(sem), per: u(0) }); faz(this.chN, REL, { h: u(hc.texture), px: u(new THREE.Vector2(1 / W, 1 / H)), k: u(leve ? 3.2 : 5.4 * fino) }); faz(this.chC, PINTA, { h: u(hc.texture), lado: u(this.lado), sem: u(sem), per: u(0), chao: u(1), ...cs });
    faz(hr, ALT_ROCHA, { sem: u(2), per: u(8) }); faz(this.rocN, REL, { h: u(hr.texture), px: u(new THREE.Vector2(1 / RS, 1 / RS)), k: u(7 * RS / 512) }); faz(this.rocC, PINTA, { h: u(hr.texture), lado: u(new THREE.Vector2(8, 8)), sem: u(2), per: u(8), chao: u(0), ...cs });
    r.setRenderTarget(antes); r.shadowMap.needsUpdate = auto; hc.dispose(); hr.dispose(); pg.dispose();
  }
  /* mapa de ambiente para metal e escama: céu da região, chão escuro, sol e contraluz */
  ambiente() {
    const L = this.P, s = new THREE.Scene(), g = new THREE.SphereGeometry(20, 32, 20), m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: u(cor(L.alto)), b: u(cor(L.ar)), c: u(cor(L.chao)), s: u(cor(L.sol)), k: u(cor(L.contra)), S: u(this.A.sol.position.clone().normalize()), C: u(this.contra.position.clone().normalize()) }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 a,b,c,s,k,S,C;void main(){vec3 n=normalize(d);vec3 q=n.y>0.?mix(b*1.1,a*1.1,pow(n.y,.6)):mix(b*.8,c*.35,pow(-n.y,.45));q+=s*5.*smoothstep(.93,.985,dot(n,S))+k*3.*smoothstep(.88,.97,dot(n,C));gl_FragColor=vec4(q,1.);}' }); s.add(new THREE.Mesh(g, m));
    const p = new THREE.PMREMGenerator(this.A.r); this.env = p.fromScene(s, .03, .1, 50); p.dispose(); g.dispose(); m.dispose(); this.A.s.environment = this.env.texture;
  }
  ceu(L, g) { const f = this.A.fundo, m = g(new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { cor: u(cor('#fff')), ruT: u(this.ru), ar: this.uni.ar, alto: u(cor(L.alto)), raia: this.uni.raia, h: u(.8), t: this.tempo, cheia: this.uni.cheia, des: u(new THREE.Vector2()), asp: u(1.7), my: u(1), y: u(0) }, vertexShader: VUV, fragmentShader: CEU })); f.material.dispose(); f.material = m; m.map = g(new THREE.DataTexture(new Uint8Array(4), 1, 1)); /* arena3d.js só escurece o campo quando o fundo tem imagem */ m.color = m.uniforms.cor.value; m.cheia = cor('#fff'); this.ceuM = m; }
  enfeites(L, g) {
    const q = this.quad = g(new THREE.PlaneGeometry(1, 1)), un = { ruT: u(this.ru), ar: this.uni.ar, cor: this.breu, t: this.tempo }, junta = (m, o) => { m.frustumCulled = false; m.renderOrder = o; this.g.add(m); return m; };
    this.brumas = [[-3, 1.1, -1.6, 24, 4.4, .62], [5, .6, -.75, 20, 2.6, .5], [-7, -.4, -9, 34, 6, .75], [9, .5, 2.1, 9, 1.7, .22], [-9.5, .5, 2.3, 9, 1.8, .22]].map(([x, y, z, w, h, o], i) => { const m = junta(new THREE.Mesh(q, g(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...un, op: u(o), s: u(i * .37) }, vertexShader: VUV, fragmentShader: BRUMA }))), -3.7 + (z + 9) * .02); m.scale.set(w, h, 1); m.userData = { x, y, z }; return m; });
    this.chamas = []; for (const i of [0, 1]) { const c = { ...un, a: u(cor(L.ch[0])), b: u(cor(L.ch[1])), s: u(i * .41 + .1), k: u(.5) }, f = junta(new THREE.Mesh(q, g(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: c, vertexShader: VUV, fragmentShader: CHAMA }))), -3.2), h = junta(new THREE.Mesh(q, g(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: c, vertexShader: VUV, fragmentShader: HALO }))), -3.1); f.scale.set(1.35, 1.75, 1); h.scale.setScalar(4.6); this.chamas.push([f, h, i ? V(2.3, 1.38, 1) : V(-1.75, 1.38, 1.05)]); }
    /* correntes de ferro presas nas colunas: balançam só quando um golpe forte sacode o lugar. [de, até, barriga]; sem "até" a ponta fica solta */
    const elo = new Monte(5), tg = new THREE.TorusGeometry(.13, .042, 4, 9); tg.scale(.72, 1.25, 1); elo.poe(tg, 0, 0, 0, 0, 0, 0, [.42, .36, .34], .75);
    this.cor = [[V(-3.4, 3.35, .65), V(-8.5, 3.9, 2.35), 1.5], [V(-3.05, 2.9, .7), null, 1.5], [V(9.1, 2.35, 2.5), V(4.1, 1.5, .55), .75], [V(-8.2, 3.2, 2.5), null, 1.9]]; this.elos = junta(new THREE.InstancedMesh(g(elo.malha()), this.pedra, 90), 0); this.elos.castShadow = true; this.bal = 0; this.poeCorrentes(0);
  }

  poeCorrentes(b) {
    const m = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Quaternion(), y = V(0, 1, 0), um = V(1, 1, 1), t = this.tempo.value; let n = 0;
    this.cor.forEach(([de, ate, l], c) => { const ponto = ate ? k => { const s = Math.sin(k * PI); return de.clone().lerp(ate, k).add(V(b * .12 * s, -l * (1 - (2 * k - 1) ** 2), b * .55 * s * Math.cos(t * 7 + c))); } : k => { const a = b * .5 * k * Math.sin(t * 6 + c - k * 1.6); return de.clone().add(V(Math.sin(a) * l * k, -Math.cos(a) * l * k, a * .3)); }, comp = ate ? de.distanceTo(ate) + l * .95 : l, q = Math.floor(comp / .25); for (let i = 0; i < q && n < 90; i++) { const p = ponto(i / q), d = ponto((i + 1) / q).sub(p).normalize(); Q.setFromUnitVectors(y, d).multiply(T.setFromAxisAngle(y, i % 2 * PI / 2 + .3)); this.elos.setMatrixAt(n++, m.compose(p, Q, um)); } }); this.elos.count = n; this.elos.instanceMatrix.needsUpdate = true;
  }
  /* sacode as correntes; param sozinhas em cerca de 2 segundos */
  balanca(forca = 1) { if (!POUCO) this.bal = Math.min(1.5, this.bal + lim(forca, 0, 3) * .5); }

  /* ---- o que a luta deixa no campo ---- */
  efeitos(L, g) {
    this.fenda = g(folhaFenda()); const q = this.quad, dim = i => LIMITE[i][0];
    const novaM = () => { const m = new THREE.Mesh(q, g(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tx: u(this.fenda), ruT: u(this.ru), cor: this.breu, quente: u(cor('#ff5a14')), tipo: u(0), k: u(0), g: u(0), q: u(0), s: u(0), t: this.tempo, luz: u(new THREE.Vector2()) }, vertexShader: VUV, fragmentShader: MARCA }))); m.rotation.x = -PI / 2; m.visible = false; m.frustumCulled = false; this.A.s.add(m); return m; };
    this.vagas = { rachadura: [...Array(dim('rachadura'))].map(novaM), queimado: [...Array(dim('queimado'))].map(novaM) };
    const mp = new Monte(77); mp.poe(mp.rocha(1, .8, .9)); this.cacos = new THREE.InstancedMesh(g(mp.malha()), this.pedra, dim('pedra')); this.cacos.count = 0; this.cacos.frustumCulled = false; this.A.s.add(this.cacos);
    const n = dim('po'), ig = this.poG = g(new THREE.InstancedBufferGeometry()); ig.index = q.index; ig.attributes.position = q.attributes.position; ig.attributes.uv = q.attributes.uv; ig.setAttribute('ps', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); ig.setAttribute('pd', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); ig.instanceCount = 0;
    this.poM = new THREE.Mesh(ig, g(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { ruT: u(this.ru), po: u(cor('#c4ab8e').lerp(cor(L.b), .45)), sol: u(cor(L.sol)), cor: this.breu }, vertexShader: PO_V, fragmentShader: PO }))); this.poM.frustumCulled = false; this.poM.renderOrder = .9; this.A.s.add(this.poM);
  }
  cabe(t) { return LIMITE[t][Math.min(2, this.A.leve || 0)]; }
  /* nuvem baixa que se abre em roda. forca 0.3 a 3; n: quantos flocos; dir: Vector3, para onde o vento do golpe leva; cor: outra cor de poeira não é aceita, ela é da pedra */
  poeira(p, { forca = 1, n = Math.round(6 + forca * 5), dir = null } = {}) {
    if (!this.vivo || POUCO && forca < 1) return; const f = lim(forca, .2, 3); for (let i = 0; i < Math.min(n, 24); i++) { if (this.nuvens.length >= this.cabe('po')) this.nuvens.shift(); const a = i / n * 6.283 + R() * .7, v = V(Math.cos(a), 0, Math.sin(a) * .75).multiplyScalar((1 + R() * 1.2) * f); if (dir) v.multiplyScalar(.5).addScaledVector(dir, 1.7 * f); this.nuvens.push({ p: V(p.x + Math.cos(a) * .2 * f, .12 + R() * .12, p.z + Math.sin(a) * .15 * f), v, t: -R() * .06, d: .75 + R() * .55 + f * .15, s: (.42 + R() * .4) * (.7 + f * .3), g: R() * 6, w: (R() - .5) * 1.6, r: R() * 9 }); }
  }
  marca(tipo, p, tam, dura, cq, quente, ang) {
    const l = this.marcas.filter(m => m.tipo === tipo); while (l.length >= this.cabe(tipo)) this.tiraMarca(l.shift()); const o = this.vagas[tipo].pop(); if (!o) return null; const U = o.material.uniforms, g = ang ?? R() * 6.283; U.tipo.value = tipo === 'queimado' ? 1 : 0; U.quente.value.set(cq); U.s.value = R(); U.k.value = U.g.value = 0; U.q.value = quente; o.position.set(p.x, .012 + (tipo === 'queimado' ? 0 : .004), p.z); o.rotation.z = g; o.scale.set(tam, tam, 1); o.renderOrder = tipo === 'queimado' ? -3.5 : -3.45; const s = this.uni.S.value; U.luz.value.set(Math.cos(g) * s.x - Math.sin(g) * s.z, -Math.sin(g) * s.x - Math.cos(g) * s.z).multiplyScalar(.008); o.visible = true; const m = { tipo, o, t: 0, d: Math.max(.6, dura), quente }; this.marcas.push(m); return m;
  }
  tiraMarca(m) { m.o.visible = false; this.vagas[m.tipo].push(m.o); this.marcas.splice(this.marcas.indexOf(m), 1); }
  /* chão que se parte. tam: largura em unidades (uma fera tem perto de 2); dura: segundos até sumir; calor 0 a 1: brasa dentro da fenda, que esfria sozinha */
  rachadura(p, { tam = 2.4, dura = 7, calor = 0, cor: c = '#ff5a14', ang } = {}) { if (this.vivo) this.marca('rachadura', p, lim(tam, .5, 8), dura, c, lim(calor, 0, 1), ang); }
  /* mancha queimada; a brasa apaga em cerca de um terço do tempo e a fuligem some no fim */
  queimado(p, { tam = 2.2, dura = 8, calor = 1, cor: c = '#ff5a14' } = {}) { if (this.vivo) this.marca('queimado', p, lim(tam, .5, 8), dura, c, lim(calor, 0, 1)); }
  /* lascas de pedra que pulam, quicam, param e somem */
  pedrinhas(p, { n = 10, forca = 1, dir = null, tam = 1 } = {}) {
    if (!this.vivo) return; const f = lim(forca, .2, 3); for (let i = 0; i < Math.min(n, 30); i++) { if (this.soltas.length >= this.cabe('pedra')) this.soltas.shift(); const a = R() * 6.283, v = V(Math.cos(a) * (.6 + R() * 1.7), 2 + R() * 3, Math.sin(a) * (.6 + R() * 1.5)).multiplyScalar(.6 + f * .45); if (dir) v.addScaledVector(dir, 1.8 * f); this.soltas.push({ p: V(p.x + Math.cos(a) * .25, .08, p.z + Math.sin(a) * .25), v, e: new THREE.Euler(R() * 6, R() * 6, R() * 6), w: V(R() - .5, R() - .5, R() - .5).multiplyScalar(16), s: (.035 + R() * R() * .11) * tam, t: 0, d: 1.7 + R() * 1.1 }); }
  }
  /* clarão que bate de verdade no chão, nas ruínas e nos atores 3D */
  luzGolpe(p, c = '#fff', { forca = 1, dura = .4, alt = .9 } = {}) { if (!this.vivo) return; this.lg.color.set(c); this.lg.position.set(p.x, (p.y || 0) + alt, p.z + .3); this.cl = { t: 0, d: Math.max(.08, dura), f: lim(forca, .1, 3) * (POUCO ? 6 : 16) }; }
  /* prontos: fera pousando (peso 0.3 leve a 3 gigante) e golpe que chega ao chão */
  pouso(p, peso = 1) { this.poeira(p, { forca: .5 + peso * .5 }); if (peso > .9) this.pedrinhas(p, { n: Math.round(3 + peso * 4), forca: peso * .5 }); if (peso > 1.6) this.balanca(peso * .6); if (peso > 1.6) this.rachadura(p, { tam: 1.4 + peso * .7, dura: 6 }); }
  impacto(p, { forca = 1, cor: c = '#fff', fogo = false, dir = null } = {}) { this.luzGolpe(p, c, { forca }); if (forca >= 1) this.balanca(forca); this.poeira(p, { forca: forca * .8, dir }); this.pedrinhas(p, { n: Math.round(4 + forca * 6), forca, dir }); if (forca >= 1) this.rachadura(p, { tam: 1.3 + forca * 1.1, calor: fogo ? 1 : 0, cor: fogo ? c : undefined }); if (fogo) this.queimado(p, { tam: 1.3 + forca, cor: c }); }
  limpaMarcas() { [...this.marcas].forEach(m => this.tiraMarca(m)); this.soltas = []; this.nuvens = []; this.cl = null; this.lg.intensity = 0; }
  brasinha() { if (R() > .45) return; const c = this.chamas[R() * 2 | 0][2], p = this.fundo.position; this.A.fx.solta({ p: V(c.x + (R() - .5) * .5, 1.7, c.z + p.z), v: V((R() - .4) * .5, .9 + R() * .8, .1), c: cor(R() > .4 ? this.P.ch[0] : this.P.ch[1]), s: .05 + R() * .05, t: 0, d: 1.4 + R() }); }

  /* ---- ligação com o palco ---- */
  imagem() { }
  noFacho() { return 0; }
  /* a mesma ruína, arrumada para cada formato: em pé, o fundo vai mais longe e os lados chegam perto */
  mede(camB) {
    const A = this.A, em = A.retrato, zb = this.zb.value = em ? -8.4 : -6.9, as = A.cam.aspect; this.camB = camB; camB.updateMatrixWorld(); this.fundo.position.set(em ? -.25 : 0, 0, zb); const meia = z => { const p = V(0, 0, z), d = p.clone().sub(camB.position).dot(V(0, 0, -1).applyQuaternion(camB.quaternion)); return d * Math.tan(camB.fov * PI / 360) * as; };
    if (em) { this.esq.position.set(-Math.max(2.6, meia(-2) - 1.3) - .3, 0, -1.2); this.dir.position.set(Math.max(2.4, meia(-2) - 1.5), 0, -1.4); } else { const k = Math.max(0, meia(0) - 7.6); this.esq.position.set(-6.75 - k * .75, 0, 0); this.dir.position.set(6.1 + k * .75, 0, 0); } this.longe.position.set(0, em ? -.6 : 0, zb + 6.9);
    for (const m of this.brumas) { const q = m.userData; m.position.set(q.x, q.y, q.z + zb); m.quaternion.copy(camB.quaternion); } this.chamas.forEach(([f, h, p], i) => { f.position.copy(p).add(this.fundo.position).add(V(0, .72, 0)); h.position.copy(p).add(this.fundo.position).add(V(0, .5, .1)); h.quaternion.copy(camB.quaternion); f.quaternion.copy(camB.quaternion); this.uni.fg.value[i].copy(p).add(this.fundo.position).add(V(0, .7, .25)); }); this.elos.position.copy(this.fundo.position);
    const c = this.ceuM.uniforms; c.asp.value = as; A.r.shadowMap.needsUpdate = true; this.sombraJa = 3;
  }
  passo(dt, w) {
    const A = this.A, U = this.uni, lv = A.leve || 0, b = A.breu ?? 1; this.tempo.value = POUCO ? 0 : w % 2000; U.cheia.value = lv > 1 ? 0 : 1; if (this.lv !== lv) { this.lv = lv; for (const m of this.mats) { const x = lv > 1 ? 1 : 0; if (!!m.defines.LEVE !== !!x) { A.r.shadowMap.type = x ? THREE.BasicShadowMap : THREE.PCFShadowMap; this.sombraJa = 3; if (x) m.defines.LEVE = 1; else delete m.defines.LEVE; m.needsUpdate = true; } } this.brumas.forEach((m, i) => { m.visible = lv < 2 || i < 1; }); }
    this.ceuM.uniforms.h.value = this.hz(); /* céu preso à beira do penhasco mesmo quando a câmera anda */ U.foc.value = 2.3 * (.4 + .6 * b);
    if (this.bal > 0) { this.bal = this.bal < .02 ? 0 : this.bal * Math.exp(-2 * Math.min(.05, dt)); this.poeCorrentes(this.bal); }
    /* sombra projetada: parada, é feita uma vez; com ator 3D no campo, a cada quadro */
    if (this.sombraJa > 0) { this.sombraJa--; A.r.shadowMap.needsUpdate = true; } else if (A.atores.some(a => !a.d2)) A.r.shadowMap.needsUpdate = true;
    A.lz.intensity = Math.min(A.lz.intensity, 26); if (this.cl) { const c = this.cl; c.t += dt * Math.max(1, A.vel * .8); const k = c.t / c.d; this.lg.intensity = k >= 1 ? 0 : c.f * (k < .12 ? k / .12 : (1 - (k - .12) / .88) ** 1.6); if (k >= 1) this.cl = null; } [A.lz, this.lg].forEach((l, i) => { U.pl.value[i].copy(l.position); U.plc.value[i].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * .5); });
    const d = Math.min(.05, dt) * Math.max(1, A.vel * .8);
    for (const m of [...this.marcas]) { m.t += d; const k = m.t / m.d, x = m.o.material.uniforms; if (k >= 1) { this.tiraMarca(m); continue; } x.k.value = k; x.g.value = 1.16 * (1 - (1 - Math.min(1, m.t / .22)) ** 3); x.q.value = m.quente * Math.max(0, 1 - k / .42) ** 1.4; }
    const C = this.cacos, M = this.mx = this.mx || new THREE.Matrix4(), Q = this.qt = this.qt || new THREE.Quaternion(), Es = this.es = this.es || V(); let n = 0; this.soltas = this.soltas.filter(s => (s.t += d) < s.d); for (const s of this.soltas) { s.v.y -= 13 * d; s.p.addScaledVector(s.v, d); s.e.x += s.w.x * d; s.e.y += s.w.y * d; s.e.z += s.w.z * d; const y = s.s * .55; if (s.p.y < y) { s.p.y = y; if (s.v.y < -.9) { s.v.y *= -.38; s.v.x *= .62; s.v.z *= .62; s.w.multiplyScalar(.55); } else { s.v.set(0, 0, 0); s.w.set(0, 0, 0); } } const f = Math.min(1, (s.d - s.t) * 3); C.setMatrixAt(n++, M.compose(s.p, Q.setFromEuler(s.e), Es.setScalar(s.s * f))); } if (C.count || n) C.instanceMatrix.needsUpdate = true; C.count = n; C.visible = n > 0;
    n = 0; const a = this.poG.attributes; this.nuvens = this.nuvens.filter(s => (s.t += d) < s.d); for (const s of this.nuvens) { if (s.t < 0) continue; const k = s.t / s.d; s.v.multiplyScalar(Math.max(0, 1 - 3.4 * d)); s.p.addScaledVector(s.v, d); s.p.y += .28 * d; a.ps.setXYZW(n, s.p.x, s.p.y + s.s * .2 * k, s.p.z, s.s * (.7 + 1.9 * Math.sqrt(k))); a.pd.setXYZW(n++, k, s.r, .62 * Math.min(1, k * 9) * (1 - k * k), s.g + s.w * k); } if (n) a.ps.needsUpdate = a.pd.needsUpdate = true; this.poG.instanceCount = n; this.poM.visible = n > 0;
  }
  hz() { const c = this.A.cam; c.updateMatrixWorld(); return lim(V(c.position.x, -.3, this.zb.value).project(c).y / 2.24 + .5, .1, .97); }
  solta() {
    this.vivo = false; const A = this.A, s = A.s; this.elos.dispose(); delete A.sopra; s.environment = null; A.luzes = null; s.remove(this.chao, this.g, this.cacos, this.poM, this.contra, this.preenche, this.lg); for (const k in this.vagas) this.vagas[k].forEach(m => s.remove(m)); this.marcas.forEach(m => s.remove(m.o)); this.marcas = []; this.soltas = []; this.nuvens = []; this.cacos.dispose(); this.lixo.forEach(x => x.dispose()); this.lixo = []; for (const t of [this.chC, this.chN, this.rocC, this.rocN, this.env]) t.dispose(); if (A.sol.shadow.map) { A.sol.shadow.map.dispose(); A.sol.shadow.map = null; }
  }
}
/* peças que visual-luta.js usa para montar os campos novos e o colosso */
export const PECAS = { THREE, GUERRA, ArenaGuerra, Monte, VERT, FRAG, RU, ALT_CHAO, VUV, CHAMA, HALO, BRUMA, PO_V };
