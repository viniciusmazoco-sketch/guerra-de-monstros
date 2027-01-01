/* Farol das Feras: o que se vê quando a luta acontece. Só desenha; dano, chance e alvo vêm prontos de combate.js e luta.js.
   Três partes: 1. as peças (flocos, jato, onda, funil, coluna, poça, fita...); 2. as 15 habilidades e as passivas dos dragões;
   3. o que qualquer fera mostra no corpo: escudo, fogo, tontura, resistência, crítico e queda.
   Tudo anda com o tempo da arena (1x, 2x, 3x e pausa de impacto): nada aqui usa relógio próprio. */
import * as THREE from 'three';
import { ruido } from './elementos.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cor = c => new THREE.Color(c), u = x => ({ value: x }), { sin, cos, PI, min, max, abs, sqrt, floor, hypot, exp } = Math, R = Math.random, TAU = PI * 2;
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mist = (a, b, k) => a + (b - a) * k, sai = k => 1 - (1 - k) ** 3, macio = k => k * k * (3 - 2 * k), sinal = () => R() > .5 ? 1 : -1;
const POUCO = globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const som = (n, ...a) => { const S = globalThis.SOM; if (S && S[n]) S[n](...a); };

/* ================= peças ================= */
/* brasa: do preto ao branco, já na cor da tela */
const QUENTE = 'vec3 quente(float h){vec3 c=mix(vec3(.13,.03,.03),vec3(.82,.13,.02),smoothstep(.05,.36,h));c=mix(c,vec3(1.,.42,.04),smoothstep(.32,.68,h));c=mix(c,vec3(1.,.76,.22),smoothstep(.68,1.02,h));return mix(c,vec3(1.,.97,.8),smoothstep(1.02,1.4,h));}';
const MIX = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

/* flocos: uma chamada de desenho para todos os tipos */
const FOGO = 0, FUMO = 1, GOTA = 2, ESPUMA = 3, LUZ = 4, TREVA = 5, AR = 6, BARCO = 7, AGULHA = 8, BOLHA = 9, MAGMA = 10;
const ORDEM = [2, 0, 3, 2, 4, 1, 1, 4, 3, 3, 3]; // quem é desenhado antes de quem
const FLOCO_V = `attribute vec4 ps,pv,pd;attribute float pa;varying vec2 v;varying vec4 k;void main(){v=uv;k=pd;vec4 p=viewMatrix*vec4(ps.xyz,1.);vec2 q=position.xy*ps.w;if(pv.w>0.){vec2 d=(viewMatrix*vec4(pv.xyz,0.)).xy;float l=length(d);vec2 e=l>.001?d/l:vec2(1.,0.);q.x*=1.+pv.w*l;p.xy+=e*q.x+vec2(-e.y,e.x)*q.y;}else{float c=cos(pa),s=sin(pa);p.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c);}gl_Position=projectionMatrix*p;}`;
const FLOCO_F = `varying vec2 v;varying vec4 k;uniform sampler2D ru;uniform float t;${QUENTE}
void main(){vec2 p=v*2.-1.;float r=length(p),e=k.x,s=k.y,T=k.z,a=0.,cob=1.;if(abs(T-7.)>.5&&r>1.)discard;vec3 c=vec3(0.);vec2 n=texture2D(ru,v*.42+vec2(s,s*.37-e*.22)).rg,m=texture2D(ru,v*1.05-vec2(s*.7,s)+vec2(e*.2,0.)).rg;
if(T<.5){float b=1.-r+(n.x-.5)*1.05+(m.y-.5)*.4;a=smoothstep(.12+e*.62,.4+e*.62,b)*smoothstep(1.,.8,r)*(1.-smoothstep(.55,1.,e));c=quente(b*1.35*(1.2-e*1.05)+(m.x-.5)*.35);cob=.62+.2*e;}
else if(T<1.5){float b=1.-r+(n.x-.5)*1.1+(m.y-.5)*.4;a=smoothstep(.1+e*.45,.6+e*.4,b)*smoothstep(0.,.18,e)*.62;c=mix(vec3(.10,.07,.07),vec3(.30,.24,.23),smoothstep(-.7,.8,p.y*.8-p.x*.5+(n.y-.5)*2.));}
else if(T<2.5){a=smoothstep(1.,.72,r)*(1.-e*e);float l=smoothstep(.45,.0,length(p-vec2(-.25,.3)));c=mix(vec3(.16,.5,.78),vec3(.62,.9,1.),smoothstep(.2,1.,r))+l*.9;cob=.75;}
else if(T<3.5){float b=1.-r+(n.x-.5)*1.2+(m.y-.5)*.8;a=smoothstep(.2+e*.5,.5+e*.6,b)*.82;c=mix(vec3(.42,.74,.9),vec3(.97,1.,1.),smoothstep(.3,.7,m.x+b*.3));cob=.85;}
else if(T<4.5){float g=pow(max(0.,1.-r),2.2),x=exp(-abs(p.x)*16.)*(1.-abs(p.y))+exp(-abs(p.y)*16.)*(1.-abs(p.x));a=(g+x*.7)*(e<.2?e*5.:1.-(e-.2)/.8);c=mix(vec3(1.,.72,.2),vec3(1.,.97,.8),min(1.,g*1.6+x));cob=.15;}
else if(T<5.5){float b=1.-r+(n.x-.5)*1.15+(m.y-.5)*.5;a=smoothstep(.12+e*.5,.42+e*.5,b)*smoothstep(0.,.12,e);float z=smoothstep(.34,.12,b-e*.5);c=mix(vec3(.045,.02,.085),vec3(.5,.2,.85),z*.85+.18*smoothstep(.55,.8,m.x));a*=.94;}
else if(T<6.5){float b=(1.-abs(p.y))*(1.-p.x*p.x);a=smoothstep(.15,.9,b+(n.x-.5)*.9)*sin(min(1.,e*1.02)*3.1416)*.6;c=mix(vec3(.62,.86,.66),vec3(.96,1.,.94),b);cob=.7;}
else if(T<7.5){vec2 q=vec2(p.x*(s>5.?-1.:1.),p.y);float casco=step(abs(q.x)+max(0.,-.26-q.y)*1.6,.62)*step(q.y,-.26)*step(-.58,q.y),ve=step(-.18,q.y)*step(-.04,q.x)*step(q.x,.52*(1.-(q.y+.18)/1.02))+step(-.18,q.y)*step(q.x,-.12)*step(-.44*(1.-(q.y+.18)/.8),q.x),f=max(casco,min(1.,ve)),g=pow(max(0.,1.-r),2.)*.55;a=max(f,g)*(e<.12?e/.12:min(1.,(1.-e)*5.));c=mix(vec3(1.,.7,.2),vec3(1.,.98,.86),f);cob=f*.8+.1;}
else if(T<8.5){float b=1.-abs(p.y);a=smoothstep(0.,.5,b)*smoothstep(1.,.5,abs(p.x))*(e>.92?(1.-e)/.08:1.);c=mix(vec3(.55,.25,.95),vec3(.05,.02,.10),smoothstep(.25,.6,b));}
else if(T<9.5){float b=exp(-pow((r-.72)*9.,2.)),l=smoothstep(.3,.0,length(p-vec2(-.3,.35)));a=(b*.9+.22*step(r,.72)+l)*min(1.,e*6.)*(e>.86?(1.-e)/.14:1.);c=s>50.?mix(vec3(.5,.2,.8),vec3(.93,.7,1.),b+l):mix(vec3(.25,.65,.9),vec3(.9,1.,1.),b+l);cob=.7;}
else{float b=1.-r+(n.x-.5)*.5;a=smoothstep(.1,.22,b);b+=(m.y-.5)*.5;a=smoothstep(.1,.24,b);float g=smoothstep(.34,.56,m.x)*.75+.32-smoothstep(.1,.5,b)*.12;c=quente(g*(1.-e*.35));}
a=min(1.,a)*k.w;gl_FragColor=vec4(c*a,a*cob);}`;

/* cilindro aberto de raio 1 e altura 1: serve de jato, funil, coluna e gêiser; a forma sai no vértice */
const CIL = `varying float s,g,f;uniform vec3 de,dir,l1,l2;uniform float L,r0,r1,ex,t,bal;void main(){s=position.y;g=atan(position.z,position.x)/6.2832;vec3 rd=l1*position.x+l2*position.z;float r=mix(r0,r1,pow(s,ex));vec3 P=de+dir*(s*L)+rd*r+(l1*sin(s*3.4+t*2.6)+l2*cos(s*2.7+t*3.1))*bal*s;vec4 q=viewMatrix*vec4(P,1.);vec3 n=normalize((viewMatrix*vec4(rd,0.)).xyz);f=abs(dot(n,normalize(q.xyz)));gl_Position=projectionMatrix*q;}`;
const FR = {
  /* fogo: z0 e z1 dizem onde o jato começa e até onde já chegou */
  jato: `varying float s,g,f;uniform sampler2D ru;uniform float t,op,z0,z1,sd;${QUENTE}void main(){vec2 n=texture2D(ru,vec2(g*2.+sd,s*.85-t*2.3)).rg,m=texture2D(ru,vec2(g*3.+.5,s*2.1-t*4.1+sd)).rg;float h=pow(f,.9)*(1.34-s*.55)+(n.x-.5)*(.75+s)+(m.y-.5)*(.4+s*.6)-.06;float a=smoothstep(.3+s*.12,.62+s*.12,h)*smoothstep(z0-.02,z0+.06,s)*(1.-smoothstep(.62,.97,s+(m.x-.5)*.35))*(1.-smoothstep(z1-.16,z1,s+(n.y-.5)*.14))*op;if(a<.01)discard;gl_FragColor=vec4(quente(h*1.05+.08)*a,a*.72);}`,
  agua: `varying float s,g,f;uniform sampler2D ru;uniform float t,op,z0,z1,sd;void main(){vec2 n=texture2D(ru,vec2(g*4.+sd,s*.5-t*1.1)).rg,m=texture2D(ru,vec2(g*7.,s*1.1-t*2.+sd)).rg;float b=(1.-f)*.7+smoothstep(.5,.72,n.x)*.55+smoothstep(.55,.8,m.y)*.35+smoothstep(z1-.35,z1,s)*.5;float a=min(1.,.52+b*.5)*(1.-smoothstep(z1-.12,z1,s+(n.x-.5)*.34))*smoothstep(z0-.01,z0+.05,s)*op;vec3 c=mix(vec3(.05,.33,.58),vec3(.30,.72,.92),min(1.,b));c=mix(c,vec3(.95,1.,1.),smoothstep(.75,1.25,b));gl_FragColor=vec4(c*a,a*.9);}`,
  /* funil de vento: riscos que sobem girando, terra na base */
  funil: `varying float s,g,f;uniform sampler2D ru;uniform float t,op,z0,z1,sd,olho;uniform vec3 terra;void main(){float q=g+s*.55-t*(1.25+sd*.35);vec2 n=texture2D(ru,vec2(q*2.,s*1.25-t*.35+sd)).rg,m=texture2D(ru,vec2(q*4.+.3,s*3.2-t*.7)).rg;float b=n.x*.62+m.y*.38;float a=smoothstep(.44,.68,b)*(.35+.65*(1.-f))*smoothstep(0.,.08,s)*(1.-smoothstep(.62,1.,s+(n.y-.5)*.3));a=(a+.10*(1.-f)*(1.-s))*op;vec3 c=mix(vec3(.42,.62,.48),vec3(.95,1.,.94),smoothstep(.5,.78,b));c=mix(mix(terra,c,.35),c,smoothstep(0.,.4,s+olho));gl_FragColor=vec4(c*a,a*.8);}`,
  /* coluna de sol */
  sol: `varying float s,g,f;uniform sampler2D ru;uniform float t,op,z0,z1,sd;void main(){float n=texture2D(ru,vec2(g*3.+sd,s*.12-t*.22)).r,m=texture2D(ru,vec2(g*8.+t*.05,s*.05+sd)).g;float b=pow(f,1.6);float a=(b*.75+smoothstep(.5,.75,n)*.5*f+smoothstep(.55,.8,m)*.35*f)*(1.-smoothstep(.55,1.,s))*op;a*=.34+.4*exp(-s*4.);vec3 c=mix(vec3(1.,.52,.08),vec3(1.,.88,.5),min(1.,b*.7+n*.35));gl_FragColor=vec4(c*a,min(1.,a)*.35);}`,
  /* mancha viva no chão. tp 0: lava, 1: água, 2: breu. g: quanto abriu */
  poca: `varying vec2 v;uniform sampler2D ru;uniform float t,op,g,tp,sd;${QUENTE}void main(){vec2 p=v*2.-1.;float r=length(p);vec2 n=texture2D(ru,p*.27+sd).rg,m=texture2D(ru,p*.62-sd+vec2(t*.02,-t*.03)).rg,q=texture2D(ru,p*1.3+m*.35+t*.05).rg;float d=r+(n.x-.5)*.55+(m.y-.5)*.16,b=g*.72,a=(1.-smoothstep(b-.07,b,d))*smoothstep(1.,.9,r);if(a<.01)discard;float bo=smoothstep(b-.26,b-.02,d);vec3 c;float al=a;
if(tp<.5){vec2 w=texture2D(ru,p*1.05+n*.3+vec2(t*.015,sd)).rg,z=texture2D(ru,p*2.3+w*.25-vec2(t*.03,0.)).rg;float ve=1.-smoothstep(.0,.17,abs(w.x-.5)),v2=1.-smoothstep(.0,.13,abs(z.y-.5)),bl=smoothstep(.74,.9,texture2D(ru,p*1.6+vec2(sd,t*.2)).g);c=quente((max(ve,v2*.62)*.82+bl*.5+(z.x-.5)*.25+bo*.22)*(.25+.75*op)+.03);al=a*min(1.,op*2.)*.96;}
else if(tp<1.5){float l=smoothstep(.55,.75,q.x*.6+m.y*.4),e=smoothstep(.5,.62,q.y*.55+bo*.45);c=mix(vec3(.03,.19,.28),vec3(.16,.52,.68),m.x*.8+bo*.25)+l*vec3(.35,.5,.52);c=mix(c,vec3(.86,.97,1.),e*bo*.8);al=a*op*(.62+.3*bo);}
else{float z=smoothstep(.62,.78,q.x*.55+m.y*.45);c=mix(vec3(.03,.012,.055),vec3(.45,.17,.75),min(1.,bo*.6+z*.4));al=a*op*.93;}
gl_FragColor=vec4(c*al,al);}`,
  /* selo de sol: anéis e raios que giram, no chão ou de frente */
  selo: `varying vec2 v;uniform sampler2D ru;uniform float t,op,g,sd;void main(){vec2 p=(v*2.-1.)/max(.001,g);float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;float an=1.-smoothstep(.012,.035,abs(r-.62)),a2=1.-smoothstep(.006,.02,abs(r-.52));float k=abs(fract((a+t*.5)*2.5465)-.5)*2.,ra=smoothstep((r-.64)*3.1+.1,(r-.64)*3.1+.5,k)*step(.64,r)*(1.-smoothstep(.66,.97,r));float k2=abs(fract((a-t*.8)*1.2732)-.5)*2.,ri=smoothstep(0.,.12,k2*.5-r*.9)*step(r,.5);float gl=exp(-r*r*5.)*.55;float x=an+a2*.8+ra*.9+ri+gl;x*=op;gl_FragColor=vec4(mix(vec3(1.,.7,.18),vec3(1.,.97,.8),min(1.,an+ri+gl))*x,min(1.,x)*.06);}`,
  /* buraco: preto no meio, luz presa rodando em volta */
  buraco: `varying vec2 v;uniform sampler2D ru;uniform float t,op,g,sd;void main(){vec2 p=(v*2.-1.)/max(.001,g);float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x)/6.2832;float yy=p.y*.95-p.x*.3;vec2 e=vec2(p.x*.95+p.y*.3,yy*3.1);float re=length(e),ae=atan(e.y,e.x)/6.2832;float n=texture2D(ru,vec2(a*2.+log(r+.02)*.55+t*.32,log(r+.02)*.5+t*.55)).r,m=texture2D(ru,vec2(ae*3.+t*.75,re*.9)).g;float nu=1.-smoothstep(.27,.30,r),an=exp(-pow((r-.315)*34.,2.)),di=smoothstep(.36,.46,re)*(1.-smoothstep(.75,.98,re))*smoothstep(.3,.65,m)*(yy<0.?1.:1.-nu);float br=smoothstep(.48,.72,n)*(1.-smoothstep(.45,1.,r))*(1.-nu);vec3 c=vec3(.42,.16,.78)*br*.8+vec3(.86,.62,1.)*an+mix(vec3(.62,.25,1.),vec3(1.,.9,1.),m*m)*di*1.15;float al=max(nu,(1.-smoothstep(.3,1.,r))*.72);gl_FragColor=vec4(c*op,max(al,di)*op);}`,
  /* fita: 0 ar, 1 água, 2 breu, 3 luz, 4 brasa. x anda da cauda (0) à cabeça (1) */
  fita: `varying vec2 v;uniform sampler2D ru;uniform float t,op,tp,sd,z0,z1;${QUENTE}void main(){float y=abs(v.y*2.-1.),x=v.x;vec2 n=texture2D(ru,vec2(x*1.3-t*1.4+sd,v.y*.32+sd)).rg;float pe=smoothstep(z0-.001,z0+.18,x)*(1.-smoothstep(z1-.05,z1,x)),a;vec3 c;float cob=.7;
if(tp<.5){a=smoothstep(1.,.2,y)*smoothstep(.34,.64,n.x+.22*(1.-y));c=mix(vec3(.55,.82,.62),vec3(.98,1.,.96),1.-y);a*=.85;}
else if(tp<1.5){float b=1.-y+(n.x-.5)*.5;a=smoothstep(.06,.3,b);c=mix(vec3(.10,.42,.72),vec3(.55,.88,1.),smoothstep(.55,.1,b));c+=smoothstep(.16,.02,abs(v.y-.36+(n.y-.5)*.12))*.7;cob=.85;}
else if(tp<2.5){float b=1.-y+(n.x-.5)*.9;a=smoothstep(.12,.42,b);c=mix(vec3(.6,.25,.98),vec3(.05,.02,.09),smoothstep(.25,.62,b));cob=1.;}
else if(tp<3.5){float b=pow(1.-y,1.6);a=b*(.75+.5*n.x);c=mix(vec3(1.,.68,.16),vec3(1.,.98,.86),b);cob=.2;}
else{float b=1.-y+(n.x-.5)*.8;a=smoothstep(.15,.45,b);c=quente(b*1.1);}
a=min(1.,a*pe*op);gl_FragColor=vec4(c*a,a*cob);}`,
  /* mandíbula feita do elemento. tp 1: água, 2: breu */
  dente: `varying vec3 n;varying vec3 q;varying float al;uniform sampler2D ru;uniform float t,op,tp;void main(){float f=1.-abs(dot(normalize(n),normalize(q)));float m=texture2D(ru,vec2(q.x*.35,al*.8-t*.9)).r;vec3 c;float a;if(tp<1.5){c=mix(vec3(.08,.42,.68),vec3(.90,1.,1.),smoothstep(.25,.95,f+(m-.5)*.6));a=.62+.38*f;}else{c=mix(vec3(.04,.015,.08),vec3(.72,.36,1.),smoothstep(.35,.95,f+(m-.5)*.35));a=.97;}a*=op;gl_FragColor=vec4(c*a,a);}`,
  /* escudo: casca de placas; ba é a direção da última pancada, bk a idade dela */
  escudo: `varying vec3 n,q,o;uniform float t,op,fo,bk;uniform vec3 ba,c1,c2;float hx(vec2 p){p*=vec2(1.,1.1547);vec2 a=mod(p,vec2(1.,2.))-vec2(.5,1.),b=mod(p-vec2(.5,1.),vec2(1.,2.))-vec2(.5,1.);vec2 h=dot(a,a)<dot(b,b)?a:b;h=abs(h);return .5-max(h.x,h.x*.5+h.y*.75);}void main(){float f=1.-abs(dot(normalize(n),normalize(q)));vec2 p=vec2(atan(o.z,o.x)*2.8648,asin(clamp(o.y,-.99,.99))*3.2);float e=hx(p),l=smoothstep(.07,.015,e);float yn=o.y*.5+.5,sobe=smoothstep(fo-.12,fo,yn);float d=acos(clamp(dot(o,ba),-1.,1.)),w=exp(-pow((d-bk*2.6)*3.4,2.))*(1.-bk);float a=(pow(f,2.4)*.62+l*(.14+f*.3)+w*(.45+l*.7)+exp(-pow((yn-fo)*14.,2.))*step(fo,1.)*.9)*(1.-sobe)*op;a*=smoothstep(-.98,-.6,o.y);a=min(1.,a);gl_FragColor=vec4(mix(c1,c2,min(1.,f*.6+w+l*.4))*a,a*.45);}`,
  /* astros da tontura */
  astro: `varying vec2 v;uniform float t,op,sd;void main(){vec2 p=v*2.-1.;float c=cos(sd+t*2.),s=sin(sd+t*2.);p=mat2(c,-s,s,c)*p;float a=atan(p.x,p.y),r=length(p),q=abs(fract(a/1.2566+.5)-.5)*2.,k=mix(.62,.27,q);float e=1.-smoothstep(k-.05,k+.03,r),b=smoothstep(k-.02,k-.16,r);float g=pow(max(0.,1.-r),2.5)*.6;gl_FragColor=vec4((mix(vec3(.45,.22,.02),vec3(1.,.9,.35),b)*e+vec3(1.,.75,.2)*g*(1.-e))*op,(e+g*.2*(1.-e))*op);}`,
  /* marca de dentes em brasa: duas fileiras que esfriam */
  mordida: `varying vec2 v;uniform sampler2D ru;uniform float t,op,g,sd;${QUENTE}void main(){vec2 p=v*2.-1.;float y=abs(p.y),x=p.x,cx=(floor(x*4.)+.5)/4.,ar=.24+.42*sqrt(max(0.,1.-cx*cx*1.15));float dy=(y-ar)/.24,dx=(x-cx)/(.115*(1.-.5*abs(cx)));float d=length(vec2(dx,dy*(dy<0.?.62:1.5)))+(texture2D(ru,v*1.4+sd).r-.5)*.5;float b=step(abs(cx),.9),n=smoothstep(1.05,.4,d)*b,h=smoothstep(2.3,.7,d)*b;float a=min(1.,n+h*.5)*g;gl_FragColor=vec4(quente(n*op*1.25+h*op*.5+.06)*a,a*(.35+.6*n));}`
};
const VUV = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const VN = 'varying vec3 n,q,o;void main(){o=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);q=p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}', VD = 'varying vec3 n,q;varying float al;void main(){al=position.y;vec4 p=modelViewMatrix*vec4(position,1.);q=p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}';
/* vagalhão: costas, crista que dobra e a parede de dentro. cu: quanto a crista já virou */
const ONDA_V = `varying vec2 v;varying vec3 w;varying float al;uniform vec3 org,dir,lado;uniform float larg,h,cu,t;vec2 bz(vec2 a,vec2 b,vec2 c,vec2 d,float k){float m=1.-k;return a*m*m*m+b*3.*m*m*k+c*3.*m*k*k+d*k*k*k;}
void main(){v=uv;float x=uv.x-.5,k=uv.y;vec2 li=vec2(.35+.75*cu,.98-.42*cu),p=k<.6?bz(vec2(-1.9,0.),vec2(-.8,.02),vec2(-.45,1.38),li,k/.6):bz(li,vec2(.12+.2*cu,.86),vec2(-.02,.42),vec2(.42,0.),(k-.6)/.4);float e=smoothstep(.5,.30,abs(x)),z=1.+.13*sin(x*17.+t*3.)+.08*sin(x*31.-t*4.);p.y*=e*z;p.x+=.28*sin(x*9.+t*1.7)-(1.-e)*.9;al=p.y;vec3 P=org+dir*(p.x*h)+lado*(x*larg)+vec3(0.,p.y*h+.03,0.);vec4 q=viewMatrix*vec4(P,1.);w=q.xyz;gl_Position=projectionMatrix*q;}`;
const ONDA_F = `varying vec2 v;varying vec3 w;varying float al;uniform sampler2D ru;uniform float t,op;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.z<0.)n=-n;vec2 a=texture2D(ru,vec2(v.x*4.,v.y*.9-t*.55)).rg,b=texture2D(ru,vec2(v.x*11.,v.y*1.6-t)).rg;float cr=smoothstep(.36,.60,v.y)*(1.-smoothstep(.62,.74,v.y)),ba=smoothstep(.86,1.,v.y)+smoothstep(.10,.0,v.y)*.7,es=smoothstep(.60,.86,a.x*.45+b.y*.45+(texture2D(ru,vec2(v.x*23.,v.y*5.-t*1.6)).r-.5)*.35+cr*.30+ba*.22),fi=smoothstep(.56,.70,b.x*.6+a.y*.4)*.35;float fr=pow(1.-abs(n.z),2.),sp=pow(max(0.,dot(n,normalize(vec3(-.45,.75,.5)))),26.);vec3 c=mix(vec3(.02,.20,.36),vec3(.06,.50,.68),smoothstep(0.,1.1,al)+(a.x-.5)*.3);c=mix(c,vec3(.42,.90,.92),smoothstep(.55,1.15,al)*.55+fr*.4);c+=fi*vec3(.35,.6,.62)+sp*.8;c=mix(c,vec3(.95,1.,1.),es);float l=(.86+es*.14)*op*smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x);gl_FragColor=vec4(c*l,l);}`;
/* maré: o campo inteiro cheio, com roda de ondas saindo do dragão */
const MARE_V = 'varying vec2 p;varying vec3 w;uniform float t,g;uniform vec3 org;void main(){vec3 P=(modelMatrix*vec4(position,1.)).xyz;p=P.xz;float d=distance(P.xz,org.xz);P.y+=.07*sin(d*3.2-t*5.)*smoothstep(0.,1.,d)*g;w=P;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}';
const MARE_F = `varying vec2 p;varying vec3 w;uniform sampler2D ru;uniform float t,op,g,rr;uniform vec3 org;void main(){float d=distance(p,org.xz);vec2 a=texture2D(ru,p*.11+vec2(t*.03,-t*.02)).rg,b=texture2D(ru,p*.27-vec2(t*.05,t*.03)+a*.1).rg;float bo=rr+(a.x-.5)*1.6,x=1.-smoothstep(bo-.35,bo,d);if(x<.01)discard;float ro=pow(.5+.5*sin(d*3.2-t*5.+(b.x-.5)*2.),6.),ca=smoothstep(.10,.0,abs(b.x-a.y))*.6,es=smoothstep(bo-1.1,bo-.2,d+(b.y-.5)*.9);vec3 c=mix(vec3(.02,.22,.34),vec3(.08,.46,.60),a.x)+ro*vec3(.16,.30,.32)+ca*vec3(.35,.55,.55);c=mix(c,vec3(.92,1.,1.),es*.8);float l=min(1.,x*op*(.60+es*.3+ro*.1));gl_FragColor=vec4(c*l,l);}`;

let G = null; // malhas divididas por todas as arenas
function geos() {
  if (G) return G; const cil = new THREE.CylinderGeometry(1, 1, 1, 28, 18, true); cil.translate(0, .5, 0); const quad = new THREE.PlaneGeometry(1, 1), casca = new THREE.IcosahedronGeometry(1, 4);
  /* dentes em ferradura, virados para baixo; a gengiva é um tubo da mesma matéria */
  const ps = [], ns = [], junta = g => { g = g.toNonIndexed(); for (const x of g.attributes.position.array) ps.push(x); for (const x of g.attributes.normal.array) ns.push(x); };
  for (let i = -5; i <= 5; i++) { const a = i * .29, h = i === 0 ? .34 : abs(i) === 2 ? .78 : .5 - abs(i) * .03, c = new THREE.ConeGeometry(.17, h * 1.1, 7); c.rotateX(PI); c.translate(0, -h / 2, 0); c.rotateX(-.12); c.translate(sin(a) * .78, 0, cos(a) * .95); junta(c); }
  junta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(13)].map((_, i) => { const a = (i / 12 - .5) * 3.2; return V(sin(a) * .8, .05, cos(a) * .97); })), 24, .16, 7));
  const dente = new THREE.BufferGeometry(); dente.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); dente.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3));
  const onda = new THREE.PlaneGeometry(1, 1, 64, 30), mare = new THREE.RingGeometry(.001, 1, 56, 26); mare.rotateX(-PI / 2); return G = { cil, quad, casca, dente, onda, mare };
}
const NF = 22; // pontos de cada fita

export class Efeitos {
  constructor(A) {
    this.A = A; this.ps = []; this.hora = u(0); this.ru = u(ruido()); this.est = new Map(); this.lixo = []; this.guarda = {}; this.fl = []; geos();
    const n = this.N = 460, q = G.quad, g = this.g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); this.at = {}; for (const [k, d] of [['ps', 4], ['pv', 4], ['pd', 4], ['pa', 1]]) { const a = this.at[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * d), d); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...MIX, side: THREE.FrontSide, uniforms: { ru: this.ru, t: this.hora }, vertexShader: FLOCO_V, fragmentShader: FLOCO_F })); this.m.frustumCulled = false; this.m.renderOrder = 1.3; A.s.add(this.m);
  }
  /* quanto enfeite este aparelho aguenta */
  get q() { return [1, .58, .32][min(2, this.A.leve || 0)] * (POUCO ? .5 : 1); }
  get teto() { return [460, 260, 130][min(2, this.A.leve || 0)]; }
  /* um floco. d: segundos; s: [começo, fim]; g: peso; f: freio; est: estica na direção; at: espera; chao: bate no piso; cai(p): ao tocar o piso; col: feras que ele abraça */
  p(tipo, p, v, d, s, o = {}) { if (this.ps.length >= this.teto) { if (R() < .5) return; this.ps.shift(); } this.ps.push({ T: tipo, p: p.clone(), v: v.clone(), t: -(o.at || 0), d, a: s[0], b: s[1] ?? s[0], g: o.g || 0, f: o.f || 0, est: o.est || 0, op: o.op ?? 1, sd: o.sd ?? R() * 9, an: o.an ?? (tipo === BARCO ? 0 : R() * TAU), w: o.w || 0, chao: o.chao ? 1 : 0, cai: o.cai, col: o.col, segue: o.segue, fn: o.fn }); }
  n(x) { x *= this.q; return floor(x) + (R() < x % 1 ? 1 : 0); } // quantidade já ajustada ao aparelho
  get h() { return min(.05, this.dt || .016); }
  passo(dt) {
    this.dt = dt; this.hora.value = (this.hora.value + dt) % 600; const at = this.at, vivos = [], ps = this.ps; this.ps = [];
    for (const q of ps) {
      if ((q.t += dt) >= q.d) continue; vivos.push(q); if (q.t < 0) continue; const h = min(dt, q.t);
      q.v.y -= q.g * h; if (q.f) q.v.multiplyScalar(max(0, 1 - q.f * h)); q.p.addScaledVector(q.v, h); if (q.segue) q.p.lerp(typeof q.segue === 'function' ? q.segue() : q.segue, lim(h * (3 + 14 * (q.t / q.d) ** 2))); q.an += q.w * h; if (q.fn) q.fn(q, h);
      if (q.col && !q.ja) for (const x of q.col) { const r = x.alt * .26, dx = q.p.x - x.raiz.position.x, dz = q.p.z - x.raiz.position.z; if (dx * dx + dz * dz < r * r && q.p.y < x.alt * 1.05 + x.sal) { q.ja = 1; const f = q.v.length(), a = R() * TAU; q.v.multiplyScalar(.16).add(V(cos(a) * f * .13, f * (.05 + R() * .13), sin(a) * f * .13)); q.f = 2.4; q.g = -1.6; q.d = max(q.d, q.t + .26 + R() * .3); q.b *= 1.25; q.est *= .3; break; } }
      if (q.p.y < .06 && q.v.y < 0) { if (q.cai) { q.cai(q.p); vivos.pop(); continue; } if (q.chao) { q.p.y = .06; q.v.y *= -.22; q.v.x *= .7; q.v.z *= .7; } }
    }
    this.ps = vivos.concat(this.ps); let n = 0; for (let o = 0; o < 5; o++) for (const q of vivos) { if (q.t < 0 || ORDEM[q.T] !== o || n >= this.N) continue; const k = q.t / q.d, s = q.a + (q.b - q.a) * sqrt(k); at.ps.setXYZW(n, q.p.x, q.p.y, q.p.z, s); at.pv.setXYZW(n, q.v.x, q.v.y, q.v.z, q.est); at.pd.setXYZW(n, k, q.sd, q.T, q.op); at.pa.setX(n++, q.an); }
    this.g.instanceCount = n; this.m.visible = n > 0; if (n) for (const k in at) at[k].needsUpdate = true;
    this.corpos(dt);
  }
  /* uma peça por d ms: f(m, k, uniforms). Devolve a promessa do tempo */
  async peca(geo, frag, d, f, { vert = VUV, uni = {}, ord = 1.1, at = 0, prof = true } = {}) {
    const A = this.A; if (at) await A.espera(at); if (!A.vivo) return; const l = this.guarda[geo + frag] = this.guarda[geo + frag] || []; let m = l.pop();
    if (!m) { m = new THREE.Mesh(G[geo], new THREE.ShaderMaterial({ ...MIX, uniforms: { ru: this.ru, t: this.hora, op: u(1), sd: u(0), ...Object.fromEntries(Object.entries(uni).map(([k, v]) => [k, u(v && v.clone ? v.clone() : v)])) }, vertexShader: vert, fragmentShader: FR[frag] || frag })); m.frustumCulled = false; this.lixo.push(m); }
    const U = m.material.uniforms; for (const k in uni) { const v = uni[k]; if (v && v.clone) U[k].value.copy(v); else U[k].value = v; } U.op.value = uni.op ?? 1; U.sd.value = uni.sd ?? R() * 7; m.material.depthTest = prof; m.renderOrder = ord; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); f(m, 0, U); A.s.add(m);
    await A.tween(d, k => f(m, k, U)); A.s.remove(m); if (A.vivo) l.push(m);
  }
  /* de frente para a câmera */
  frente(m, p, x, y = x, g = 0) { m.position.copy(p); m.quaternion.copy(this.A.cam.quaternion); if (g) m.rotateZ(g); m.scale.set(x, y, 1); }
  /* cilindro de fogo, água, vento ou sol entre dois pontos */
  cil(frag, d, f, uni = {}, o = {}) { return this.peca('cil', frag, d, (m, k, U) => { f(U, k, m); base(U.dir.value, U.l1.value, U.l2.value); }, { vert: CIL, uni: { de: V(), dir: V(0, 1, 0), l1: V(1, 0, 0), l2: V(0, 0, 1), L: 1, r0: .1, r1: .5, ex: .8, bal: 0, z0: 0, z1: 1.2, ...uni }, ...o }); }
  /* fita que segue pontos: f(k, ps) preenche NF pontos, da cauda à cabeça */
  async fita(tp, d, larg, f, { at = 0, op = 1, z0 = k => max(0, k * 1.7 - .7), z1 = k => min(1.06, k * 2.2), ord = 1.2 } = {}) {
    const A = this.A; if (at) await A.espera(at); if (!A.vivo) return; const l = this.fl; let m = l.pop(); if (!m) { const g = new THREE.BufferGeometry(), uv = [], ix = []; for (let i = 0; i < NF; i++) { uv.push(i / (NF - 1), 0, i / (NF - 1), 1); if (i) { const b = i * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } } g.setIndex(ix); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NF * 6), 3)); m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...MIX, uniforms: { ru: this.ru, t: this.hora, op: u(1), tp: u(0), sd: u(0), z0: u(0), z1: u(1) }, vertexShader: VUV, fragmentShader: FR.fita })); m.frustumCulled = false; m.ps = [...Array(NF)].map(() => V()); this.lixo.push(m); m.fita = 1; }
    const U = m.material.uniforms, P = m.geometry.attributes.position, ta = V(), la = V(), ol = V(); U.tp.value = tp; U.sd.value = R() * 7; m.renderOrder = ord; A.s.add(m);
    const faz = k => { f(k, m.ps); for (let i = 0; i < NF; i++) { const p = m.ps[i]; ta.copy(m.ps[min(NF - 1, i + 1)]).sub(m.ps[max(0, i - 1)]); la.crossVectors(ta, ol.copy(A.cam.position).sub(p)).normalize().multiplyScalar((typeof larg === 'function' ? larg(i / (NF - 1), k) : larg * sin((i + 1) / (NF + 1) * PI) ** .6) / 2); P.setXYZ(i * 2, p.x + la.x, p.y + la.y, p.z + la.z); P.setXYZ(i * 2 + 1, p.x - la.x, p.y - la.y, p.z - la.z); } P.needsUpdate = true; U.z0.value = z0(k); U.z1.value = z1(k); U.op.value = typeof op === 'function' ? op(k) : op; };
    faz(0); await A.tween(d, faz); A.s.remove(m); if (A.vivo) l.push(m);
  }
  /* mancha viva no chão que abre, fica e seca */
  poca(tp, p, tam, d, { abre = .12, at = 0, seca = .55, ord = -3.4 } = {}) { p = p.clone(); return this.peca('quad', 'poca', d, (m, k, U) => { m.position.set(p.x, .022, p.z); m.rotation.x = -PI / 2; m.scale.set(tam, tam, 1); U.g.value = sai(min(1, k / abre)); U.op.value = k < seca ? 1 : 1 - (k - seca) / (1 - seca); }, { uni: { tp, g: 0 }, ord, at, prof: false }); }
  selo(p, tam, d, { chao = 1, at = 0, segue, op = 1 } = {}) { return this.peca('quad', 'selo', d, (m, k, U) => { const q = segue ? segue() : p; if (chao) { m.position.set(q.x, .05, q.z); m.rotation.x = -PI / 2; m.scale.set(tam, tam, 1); } else this.frente(m, q, tam); U.g.value = .25 + .75 * sai(min(1, k * 4)); U.op.value = op * min(1, k * 8) * (k < .6 ? 1 : (1 - k) / .4); }, { uni: { g: 1 }, at, ord: chao ? -2.7 : 1.4, prof: false }); }
  luz(p, c, f = 1, d = .4, alt = .9) { const C = this.A.cen; if (C && C.luzGolpe) C.luzGolpe(p, c, { forca: f, dura: d, alt }); }
  /* luz que acompanha a boca ou a mão, quadro a quadro */
  acesa(p, c, f) { const l = this.A.lz; l.color.set(c); l.position.copy(p); l.intensity = f * (.85 + R() * .3) * (POUCO ? .5 : 1); }
  chao(p) { return V(p.x, 0, p.z); }
  cen(n, ...a) { const C = this.A.cen; if (C && C[n]) C[n](...a); }

  /* ---- JATO: sai da boca, segue a cabeça, cobre e empurra ----
     mira(k) dá o ponto do mundo; col: feras que o fogo abraça; cada(k): chamado a cada quadro com o jato aceso */
  async jato(a, d, mira, { col = [], grosso = 1, cada } = {}) {
    const A = this.A, bo = V(), al = V(), di = V(), t0 = 130; let t = 0, vz = 0;
    const poe = () => { bo.copy(a.boca()); al.copy(mira(lim(t / d))); di.copy(al).sub(bo); const L = max(.5, di.length()); di.divideScalar(L).lerp(a.rumoBoca(), .16).normalize(); return L; };
    [[1, 0], [.52, 3.3]].forEach(([gr, s], i) => this.cil('jato', d + 150, (U, k) => { const ms = k * (d + 150), L = poe(); U.de.value.copy(bo).addScaledVector(di, -.05); U.dir.value.copy(di); U.L.value = L * (i ? .8 : 1.04); U.r0.value = .07 * grosso * a.s; U.r1.value = .62 * grosso * gr * (1 + .1 * sin(this.hora.value * 31 + i)) * a.s; U.ex.value = .72; U.z1.value = 1.2 * min(1, ms / t0); U.z0.value = lim((ms - d) / 150) * 1.1; U.op.value = .92; }, { bal: .05, sd: s }, { ord: 1.15 + i * .02 }));
    await A.tween(d, k => {
      t = k * d; const L = poe(), dt = this.h, vel = max(11, L / .27); if (cada) cada(k);
      for (let i = this.n(dt * 150 * grosso); i > 0; i--) { const h = R() * dt, q = R(), v = di.clone().multiplyScalar(vel * (.82 + R() * .3)).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(vel * .13)); this.p(FOGO, bo.clone().addScaledVector(v, h), v, .26 + R() * .16, [.16 * a.s * grosso, (.9 + R() * .75) * a.s * grosso], { est: .045, f: .6, g: -1.2, col, chao: 1, w: (R() - .5) * 4 }); if (q < .16) this.p(FUMO, bo.clone().addScaledVector(di, L * (.35 + R() * .6)).add(V(0, .25, 0)), v.multiplyScalar(.14).add(V(0, 1.4, 0)), .8 + R() * .5, [.5, 1.5], { f: 1.4, op: .55, w: R() - .5 }); }
      /* respingo de brasa que cai pelo caminho */
      for (let i = this.n(dt * 34); i > 0; i--) this.p(MAGMA, bo.clone().addScaledVector(di, L * R()), di.clone().multiplyScalar(3 + R() * 4).add(V((R() - .5) * 2, 1 + R() * 2, (R() - .5) * 2)), .8, [.05 + R() * .05, .03], { g: 9, chao: 1 });
      vz += dt; if (vz > .07) { vz = 0; this.luz(this.chao(al), '#ff7a24', 1.5 + R() * .5, .22); } this.acesa(bo.clone().addScaledVector(di, L * .45).setY(max(.7, bo.y * .7)), '#ff8a30', 24);
    });
  }
  /* explosão de fogo que cresce do chão */
  estouraFogo(p, f = 1) { for (let i = this.n(16 * f); i > 0; i--) { const a = R() * TAU, q = sqrt(R()) * .5 * f; this.p(FOGO, p.clone().add(V(cos(a) * q, .1 + R() * .4, sin(a) * q)), V(cos(a) * 2.2, 1.6 + R() * 3.4, sin(a) * 2.2).multiplyScalar(.6 + f * .4), .32 + R() * .3, [.3 * f, 1.15 * f], { f: 2.2, g: -1, w: (R() - .5) * 5 }); } for (let i = this.n(5 * f); i > 0; i--) this.p(FUMO, p.clone().add(V((R() - .5) * f, .5, (R() - .5) * .6)), V((R() - .5) * 1.4, 1.6 + R(), 0), .9 + R() * .5, [.5 * f, 1.7 * f], { at: .1 + R() * .15, f: 1, op: .6, w: R() - .5 }); }
  gotas(p, n, f, { dir = null, s = .11 } = {}) { for (let i = this.n(n); i > 0; i--) { const a = R() * TAU, v = V(cos(a) * f * (.35 + R() * .6), f * (.5 + R() * .7), sin(a) * f * (.35 + R() * .6)); if (dir) v.addScaledVector(dir, f * .55); this.p(GOTA, p.clone().add(V((R() - .5) * .3, 0, (R() - .5) * .3)), v, .75 + R() * .35, [s * (.6 + R() * .9), s * .5], { g: 11, est: .13, chao: 1 }); } }
  espuma(p, n, f, s = 1) { for (let i = this.n(n); i > 0; i--) { const a = R() * TAU; this.p(ESPUMA, p.clone().add(V(cos(a) * .25 * s, R() * .25, sin(a) * .25 * s)), V(cos(a) * f, f * (.4 + R() * .9), sin(a) * f), .4 + R() * .35, [.3 * s, (.85 + R() * .5) * s], { g: 3.5, f: 1.6, w: (R() - .5) * 3 }); } }
  po(p, f = 1, dir = null) { this.cen('poeira', p, { forca: f, dir }); }
  impacto(p, o) { this.cen('impacto', this.chao(p), o); }
  /* fios de vida que saem do alvo e entram na boca de quem bateu */
  suga(x, a, tp, n, d, c = 0) { for (let j = 0; j < n; j++) { const de = x.centro(.3 + R() * .5), g = (R() - .5) * 1.8, h = .5 + R() * 1.1, pt = V(); this.fita(tp, d * (.85 + R() * .3), .2 + R() * .14, (k, ps) => { const ate = c ? a.peito() : a.boca(), la = V(-(ate.z - de.z), 0, ate.x - de.x).normalize(); for (let i = 0; i < NF; i++) { const s = i / (NF - 1); pt.lerpVectors(de, ate, s); pt.y += sin(s * PI) * h; pt.addScaledVector(la, sin(s * PI) * (g + sin(s * 11 - k * 16) * .10)); ps[i].copy(pt); } }, { at: j * 60, z0: k => max(0, k * 1.5 - .5), z1: k => min(1.06, k * 1.9) }); } }
}
function base(d, a, b) { const y = abs(d.y) > .92; a.set(y ? 1 : 0, y ? 0 : 1, 0).cross(d).normalize(); b.crossVectors(d, a).normalize(); }

/* ================= habilidades dos dragões =================
   c = { A arena, E efeitos, a dragão, el, alvos, meio (chão), pra (rumo), hit(x, força, opções) }.
   De perto: { corre(c, ms) durante o voo, antes(c, x, ms) até o golpe, toca(c, x) no golpe, outro(c, x, j) nos golpes seguintes }.
   De longe: longe(c), que chama hit em cada alvo no instante do impacto. */
const HAB = {
  /* ---- fogo ---- */
  'Mordida de Brasa': {
    corre(c, ms) { c.A.tween(ms + 380, k => { const b = c.a.boca(); for (let i = c.E.n(c.E.h * (24 + 50 * k)); i > 0; i--) c.E.p(FOGO, b.clone().add(V((R() - .5) * .12, (R() - .5) * .12, 0)), V((R() - .5) * .6, .8, 0), .24, [.13, .34], { f: 1 }); c.E.acesa(b, '#ff8a30', 6 + 10 * k); }); som('brasa'); },
    toca(c, x) {
      const { E, a } = c, p = a.boca().lerp(x.centro(.6), .55), d = c.rumo; E.peca('quad', 'mordida', 900, (m, k, U) => { E.frente(m, x.centro(.55), x.alt * .62, x.alt * .62 * (k < .05 ? 1.5 - k * 10 : 1), -.2); U.g.value = k < .55 ? 1 : (1 - k) / .45; U.op.value = 1 - k * .85; }, { uni: { g: 1 }, ord: 1.25, prof: false });
      for (const s of [-1, 1]) for (let i = E.n(9); i > 0; i--) E.p(FOGO, p, V(-d.z, 0, d.x).multiplyScalar(s * (2 + R() * 2.4)).addScaledVector(d, 1.5 + R() * 2).add(V(0, .6 + R() * 1.8, 0)), .3 + R() * .22, [.2, .85], { f: 2.6, g: -1.5, est: .05 });
      for (let i = E.n(14); i > 0; i--) E.p(MAGMA, p, V((R() - .5) * 5, 1.5 + R() * 3.5, (R() - .5) * 5).addScaledVector(d, 2), .8 + R() * .4, [.09, .04], { g: 10, chao: 1 });
      E.impacto(x.raiz.position, { forca: c.crit(x) ? 1.5 : .8, cor: '#ff7a24', fogo: true, dir: d }); som('mordida', 'fogo');
    }
  },
  /* o jato varre a fileira de ponta a ponta; as postas de magma cuspidas junto caem em cima de cada um */
  'Chuva de Magma': {
    async longe(c) {
      const { E, A, a, alvos, meio } = c; a.toca('Atk2', .1, true, 1.08); const [t0, t1] = a.sopro, dur = t1 - t0; som('puxaAr', t0 / 1000 / A.vel); c.puxa(t0, FOGO);
      const l = [...alvos].sort((p, q) => p.raiz.position.z - q.raiz.position.z), n = l.length, pts = l.map(x => x.centro(.5)), vez = l.map((x, i) => .15 + (n > 1 ? i / (n - 1) : 0) * .55);
      const mira = k => { if (n < 2) return pts[0].clone().add(V(0, 0, sin(k * 9) * .22)); const q = lim((k - .12) / .6) * (n - 1), i = min(n - 2, floor(q)); return pts[i].clone().lerp(pts[i + 1], macio(q - i)); };
      await A.espera(t0 - 30); if (!A.vivo) return; som('jato', dur / 1000 / A.vel, 1); A.treme = max(A.treme, c.tr(.07)); A.mira(meio, .16);
      /* magma: parte da boca em arco alto e cai na hora certa */
      l.forEach((x, i) => { for (let j = 0, q = max(2, E.n(4)); j < q; j++) { const voo = .62 + R() * .12; A.espera(max(0, vez[i] * dur + j * 50 - voo * 1000 + 100)).then(() => { if (!A.vivo) return; const de = a.boca(), ate = x.raiz.position.clone().add(V((R() - .5) * (j ? 2.2 : .3), 0, (R() - .5) * (j ? 1.6 : .2))), g = 12, v = V((ate.x - de.x) / voo, (g * voo * voo / 2 - de.y) / voo, (ate.z - de.z) / voo); E.p(MAGMA, de, v, 2, [.2, .3 + R() * .14], { g, w: 5, fn: (z, h) => { if (R() < h * 48 * E.q) E.p(FOGO, z.p, z.v.clone().multiplyScalar(.12), .3, [.3, .12]); }, cai: p => { E.estouraFogo(p, .5); E.cen('queimado', p, { tam: 1 + R() * .7, dura: 9 }); E.cen('pedrinhas', p, { n: 3, forca: .8 }); som('pinga'); } }); }); } });
      l.forEach((x, i) => A.espera(vez[i] * dur).then(() => { if (!A.vivo) return; E.estouraFogo(E.chao(x.raiz.position), .85); E.impacto(x.raiz.position, { forca: .95, cor: '#ff7a24', fogo: true, dir: c.pra }); c.hit(x, 1.15, { empurra: .75, ms: 520 }); }));
      await E.jato(a, dur, mira, { col: l });
      /* resto: brasa e fumaça no rastro */
      for (const x of l) for (let i = E.n(4); i > 0; i--) E.p(FUMO, E.chao(x.raiz.position).add(V((R() - .5) * 1.4, .2, (R() - .5) * .8)), V(.2, .9 + R() * .5, 0), 1.5 + R() * .6, [.4, 1.5], { at: R() * .4, op: .5, w: .4 }); await A.espera(240);
    }
  },
  /* o jato derrete o chão até virar porto de lava; ele borbulha e sobe em colunas debaixo de cada um */
  'Porto Fervido': {
    async longe(c) {
      const { E, A, a, alvos, meio } = c; a.toca('Atk3m', .1, true, 1.12); const [t0, t1] = a.sopro, dur = t1 - t0, raio = max(3.4, ...alvos.map(x => hypot(x.raiz.position.x - meio.x, x.raiz.position.z - meio.z) + 1.7)), alvo = meio.clone().setY(.15); som('puxaAr', t0 / 1000 / A.vel); c.puxa(t0, FOGO, 1.5); c.apaga(.42);
      await A.espera(t0 - 30); if (!A.vivo) return; A.mira(meio, .18); som('jato', (dur + 100) / 1000 / A.vel, 1.3); A.treme = max(A.treme, c.tr(.1)); E.poca(0, meio, raio * 2.7, dur + 2600, { abre: dur / (dur + 2600) * .95, seca: .5 }); E.po(meio, 1.4);
      await E.jato(a, dur, k => alvo.clone().add(V(sin(k * 7) * .8, 0, cos(k * 5) * .9)), { col: alvos, grosso: 1.45, cada: k => { A.treme = max(A.treme, c.tr(.05 + .06 * k)); for (let i = E.n(E.h * 46 * k); i > 0; i--) { const g = R() * TAU, r = sqrt(R()) * raio * k; E.p(R() < .4 ? MAGMA : FOGO, meio.clone().add(V(cos(g) * r, .06, sin(g) * r * .8)), V(R() - .5, 1.8 + R() * 2.4, R() - .5), .4 + R() * .3, [.1, .3], { g: 5 }); } alvos.forEach(x => { if (R() < .1) x.leva(.25, 1); }); } });
      await A.espera(110); if (!A.vivo) return; som('erupcao'); c.pausa(.06);
      await Promise.all(alvos.map(async (x, i) => {
        await A.espera(i * 85); if (!A.vivo) return; const p = E.chao(x.raiz.position);
        for (const [r, s, h] of [[.95, 0, 4.2], [.5, 2, 3.4]]) E.cil('jato', 640, (U, k) => { U.de.value.copy(p); U.dir.value.set(0, 1, 0); U.L.value = h * sai(min(1, k * 3.4)); U.r0.value = r * .85 * (1 - k * .5); U.r1.value = r * 1.5; U.ex.value = 1.6; U.z0.value = max(0, k * 1.7 - .65); U.op.value = k < .6 ? 1 : (1 - k) / .4; }, { bal: .12, sd: s + i }, { ord: 1.15 });
        E.estouraFogo(p, 1.35); for (let j = E.n(12); j > 0; j--) E.p(MAGMA, p, V((R() - .5) * 5, 5 + R() * 5, (R() - .5) * 4), 1.5, [.17, .1], { g: 12, w: 6, cai: q => E.estouraFogo(q, .28) });
        E.luz(p, '#ff6a18', 2.6, .5, 1.4); E.cen('balanca', 1.4); E.cen('pedrinhas', p, { n: 9, forca: 1.4 }); E.cen('queimado', p, { tam: 2.6, dura: 10 }); c.hit(x, 1.6, { sobe: .85, ms: 620 }); A.treme = max(A.treme, c.tr(.24));
      })); await A.espera(520);
    }
  },
  /* ---- água ---- */
  'Mordida de Maré': {
    corre(c, ms) { c.A.tween(ms, () => { const p = c.a.raiz.position; if (R() < .7) c.E.gotas(p.clone().setY(.15), 2, 1.8, { s: .08 }); if (R() < .14) c.E.poca(1, p, 1.3 + R() * .5, 1500); }); som('agua', .5); },
    /* duas mandíbulas de água se fecham junto com a boca dele */
    antes(c, x, ms) { const { E } = c, t = 360, g = Math.atan2(-c.rumo.x, -c.rumo.z); for (const s of [1, -1]) E.peca('dente', 'dente', t, (m, k, U) => { const f = k < .55 ? macio(k / .55) * .25 : .25 + .75 * ((k - .55) / .45) ** 2, z = x.alt * .62; m.position.copy(x.centro(.52)); m.rotation.set(0, g + PI, 0); m.scale.set(z, z * s, z); m.rotateX(-s * .5 * (1 - f)); m.position.y += s * z * (1.25 * (1 - f) + .28); U.op.value = min(1, k * 4); }, { vert: VD, uni: { tp: 1 }, at: max(0, ms - t + 15), ord: 1.05 }); },
    toca(c, x) {
      const { E } = c, p = x.centro(.45), b = E.chao(x.raiz.position), cr = c.crit(x) ? 1.35 : 1; E.gotas(p, 34 * cr, 4.6 * cr, { s: .13 }); E.espuma(p, 9, 2.4, .8);
      /* coroa: jatos em roda que sobem e caem */
      for (let i = 0, n = 5 + E.n(5); i < n; i++) { const a = i / n * TAU + R() * .3, r = 1 + R() * .5, h = .7 + R() * .8; E.fita(1, 560, .2, (k, ps) => { for (let j = 0; j < NF; j++) { const s = j / (NF - 1) * min(1, k * 2.2), y = h * 4 * s * (1 - s) * cr; ps[j].set(b.x + cos(a) * (.25 + r * s), max(.04, y), b.z + sin(a) * (.25 + r * s) * .8); } }, { z1: () => 1.06, op: k => k < .6 ? 1 : (1 - k) / .4 }); }
      E.poca(1, b, 3 * cr, 4200); E.impacto(b, { forca: c.crit(x) ? 1.4 : .6, cor: '#6fd0ff', dir: c.rumo }); som('mordida', 'agua');
      /* a água pesa nas patas: pinga e escorre */
      for (let i = E.n(12); i > 0; i--) E.p(GOTA, x.centro(.2 + R() * .6).add(V((R() - .5) * x.alt * .4, 0, .15)), V(0, -.2, 0), .7, [.08, .06], { at: .2 + R() * .9, g: 6, est: .15 });
    }
  },
  /* o chão mina água, ela vira parede, a crista dobra e varre todos */
  'Vagalhão': {
    async longe(c) {
      const { E, A, a, alvos, meio, pra } = c, P = a.raiz.position.clone(), lado = V(-pra.z, 0, pra.x); a.toca('Atk2', .1, true, 1.1); const [t0] = a.sopro; som('puxaAr', t0 / 1000 / A.vel);
      E.poca(1, P, 4, 2600, { abre: .2 }); for (let i = 0; i < 6; i++) { const g = i / 6 * TAU, r = 2.4 + R(); E.fita(1, t0 * .9, .18, (k, ps) => { for (let j = 0; j < NF; j++) { const s = j / (NF - 1), q = r * (1 - s) + .3; ps[j].set(P.x + cos(g + s * 1.3) * q, .06 + s * s * .55, P.z + sin(g + s * 1.3) * q * .8); } }, { at: i * 25 }); } c.puxa(t0, ESPUMA);
      await A.espera(t0 - 40); if (!A.vivo) return; som('vagalhao', 1.5 / A.vel); A.mira(meio, .13); const dist = alvos.map(x => x.raiz.position.clone().sub(P).dot(pra)), fim = max(...dist) + 1.6, ini = .7, dura = 300 + fim * 105, off = meio.clone().sub(P).dot(lado), abre = max(6.4, ...alvos.map(x => abs(x.raiz.position.clone().sub(meio).dot(lado)) * 2 + 3.6)), feitos = new Set(), org = P.clone(), alt = 2.15; let fz = 0;
      E.peca('onda', ONDA_F, dura + 420, (m, k, U) => { const ms = k * (dura + 420), q = min(1, ms / dura), s = ini + (fim - ini) * (q * .75 + q * q * .25), morre = lim((ms - dura * .86) / (420 + dura * .14)); org.copy(P).addScaledVector(pra, s).addScaledVector(lado, off * q); U.org.value.copy(org); U.h.value = alt * sai(min(1, ms / 260)) * (1 - macio(morre) * .93); U.cu.value = lim(q * 1.35 - .15) + morre * .5; U.larg.value = mist(2.6, abre, sai(q)); U.op.value = 1 - morre * morre; fz = s; }, { vert: ONDA_V, uni: { org: P, dir: pra, lado, larg: 3, h: 0, cu: 0 }, ord: .95 });
      const bate = (x, i) => { feitos.add(x); const p = x.centro(.4); E.gotas(p, 26, 5, { dir: pra, s: .14 }); E.espuma(p, 12, 3.2, 1.1); E.poca(1, x.raiz.position, 3.2, 4600); E.impacto(x.raiz.position, { forca: .9, cor: '#8fe0ff', dir: pra }); c.hit(x, 1.2, { empurra: 1.15, ms: 640 }); A.treme = max(A.treme, c.tr(.16)); som('quebraOnda'); };
      await A.tween(dura, k => { const la = mist(2.6, abre, sai(k)) * .42; for (let i = E.n(E.h * 95); i > 0; i--) { const p = org.clone().addScaledVector(lado, (R() - .5) * 2 * la); const es = R() < .6; E.p(es ? ESPUMA : GOTA, p.clone().addScaledVector(pra, .5 + 1.6 * k).setY(1.2 + R() * .8), pra.clone().multiplyScalar(3 + R() * 3).add(V(0, 1 + R() * 1.5, 0)), .5 + R() * .3, es ? [.22, .8] : [.13, .08], { g: 7, est: es ? 0 : .1, chao: 1 }); if (R() < .5) E.p(ESPUMA, p.clone().addScaledVector(pra, .8).setY(.12), pra.clone().multiplyScalar(4), .5, [.4, 1], { f: 2 }); }
        E.luz(E.chao(org), '#7fd8ff', .9, .2); A.treme = max(A.treme, c.tr(.05)); alvos.forEach((x, i) => { if (!feitos.has(x) && fz + .75 >= dist[i]) bate(x, i); }); });
      alvos.forEach((x, i) => { if (!feitos.has(x)) bate(x, i); }); await A.espera(460);
    }
  },
  /* boceja: a maré enche o campo, bolhas sobem, e cada um é erguido por um gêiser. A água volta para ele e cura */
  'Bocejo de Maré Cheia': {
    async longe(c) {
      const { E, A, a, alvos, meio } = c, P = a.raiz.position.clone(), alt = .46, total = 3300, d = a.toca('Rugido', .14, true, .82), R0 = P.distanceTo(meio) + 4.6; som('bocejo', 1.6 / A.vel); c.apaga(.6);
      await A.espera(d * .3); if (!A.vivo) return; A.mira(meio, .1); som('agua', 1.6);
      E.peca('mare', MARE_F, total, (m, k, U) => { const s = k < .30 ? macio(k / .30) : k < .62 ? 1 : 1 - macio((k - .62) / .38); m.position.set(P.x, -.05 + alt * s, P.z); m.scale.set(R0 + 3, 1, R0 + 3); U.org.value.copy(P); U.g.value = s; U.rr.value = (R0 + 1.6) * (k < .3 ? sai(k / .3) : k < .62 ? 1 : 1 - .75 * macio((k - .62) / .38)); U.op.value = k > .9 ? (1 - k) * 10 : min(1, k * 14); }, { vert: MARE_V, uni: { org: P, g: 0, rr: 0 }, ord: .8 });
      for (let i = 0; i < 4; i++) A.gesto('anel', c.cor, a.boca(), 1000, (m, k) => { const b = a.boca(), al = meio.clone().setY(.9); m.position.lerpVectors(b, al, sai(k) * .8); const q = .3 + 2.6 * k; A.poe(m, q * .55, q, A.rumo(b, al), .7 * (1 - k) * min(1, k * 6)); }, { at: i * 170 });
      await A.tween(total * .30, () => { for (let i = E.n(E.h * 26); i > 0; i--) { const x = alvos[floor(R() * alvos.length)].raiz.position; E.p(BOLHA, x.clone().add(V((R() - .5) * 1.8, .3, (R() - .5) * 1.2)), V((R() - .5) * .3, .7 + R() * .8, 0), .9 + R() * .6, [.1, .2 + R() * .2]); } alvos.forEach(x => { if (R() < .06) x.leva(.2, 1); }); });
      if (!A.vivo) return; await Promise.all(alvos.map(async (x, i) => { await A.espera(i * 95); if (!A.vivo) return; const p = E.chao(x.raiz.position); E.cil('agua', 760, (U, k) => { U.de.value.copy(p).setY(.1); U.L.value = 3.3 * sai(min(1, k * 3)) * (k > .5 ? 1 - macio((k - .5) * 2) * .75 : 1); U.r0.value = .78 * (1 - k * .35); U.r1.value = .5 + k * .5; U.ex.value = 1.4; U.z1.value = 1.05; U.op.value = k < .6 ? 1 : (1 - k) / .4; }, { bal: .08 }, { ord: 1.02 }); E.gotas(p.clone().setY(1.6), 22, 5, { s: .13 }); E.espuma(p.clone().setY(.4), 9, 2.6, 1.1); E.luz(p, '#6fd8ff', 1.7, .45); c.hit(x, 1.25, { sobe: .6, ms: 620 }); A.treme = max(A.treme, c.tr(.17)); som('quebraOnda'); E.poca(1, p, 3, 4200, { at: 900 }); }));
      /* a maré volta para o dono */
      await A.espera(230); if (!A.vivo) return; alvos.forEach(x => E.suga(x, a, 1, 2, 760, 1)); await A.espera(560); if (!A.vivo) return; for (let j = 0; j < 3; j++) c.espiral(1, a, 700, j / 3 * TAU, .16); som('cura'); await A.espera(420);
    }
  },
  /* ---- vento ---- */
  'Mordida de Rajada': {
    corre(c, ms) { for (let j = 0; j < 4; j++) { const g = (j - 1.5) * .32; c.E.fita(0, ms, .34, (k, ps) => { const p = c.a.raiz.position; for (let i = 0; i < NF; i++) { const s = i / (NF - 1); ps[i].copy(p).addScaledVector(c.rumo, -2.1 * (1 - s) + .2).add(V(0, .3 + j * .42 + sin(s * 5 + k * 9) * .08, g * 2)); } }, { z0: () => -.1, z1: () => 1.06, op: k => min(1, k * 5) * (1 - k * k) }); } som('vento', .5); },
    /* três meias-luas de ar atravessam o corpo, cada uma de um lado */
    toca(c, x) { for (let j = 0; j < 3; j++) c.lamina(x, [.75, -.6, .05][j], 1 + (j === 2 ? .25 : 0), j * 55); c.anelVento(x, 1.5); const { E } = c, b = E.chao(x.raiz.position); E.impacto(b, { forca: c.crit(x) ? 1.4 : .7, cor: '#d8ffe4', dir: c.rumo }); E.po(b, 1.2, c.rumo); som('mordida', 'vento'); }
  },
  /* uma batida de asas solta dois redemoinhos; juntos viram um tufão que ergue a fileira */
  'Asas de Tufão': {
    async longe(c) {
      const { E, A, a, alvos, meio, pra } = c, P = a.raiz.position.clone(), lado = V(-pra.z, 0, pra.x); a.toca('Atk3', .1, true, 1); const t0 = a.impacto; som('puxaAr', t0 / 1000 / A.vel);
      A.tween(t0, k => { if (R() < .6 * k) E.p(AR, P.clone().add(V((R() - .5) * 4, .2 + R() * 2.4, (R() - .5) * 3)), pra.clone().multiplyScalar(-1).add(V(0, .4, 0)), .4, [.3, .7], { est: .5, op: .7 }); });
      await A.espera(t0); if (!A.vivo) return; E.cen('pouso', P, 1.8); E.po(P, 2.4, pra); A.treme = max(A.treme, c.tr(.16)); som('tufao', 1.9 / A.vel); E.cen('balanca', 2);
      for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const h = .35 + j * .5; E.fita(0, 520, .42, (k, ps) => { for (let i = 0; i < NF; i++) { const q = i / (NF - 1), z = q + k * .25; ps[i].copy(P).lerp(meio, z).addScaledVector(lado, s * (1.7 * sin(min(1, z) * PI) + .5 * (1 - z)) * (1 - j * .12)); ps[i].y = h + .5 * sin(q * 6 + j); } }, { at: j * 35 }); }
      A.mira(meio, .13); const raio = max(1.7, ...alvos.map(x => hypot(x.raiz.position.x - meio.x, x.raiz.position.z - meio.z) * .8)), T = 1750, terra = cor(A.cen && A.cen.P ? A.cen.P.terra : '#5a5048').convertLinearToSRGB(), tv = V(terra.r, terra.g, terra.b).multiplyScalar(1.5), cen = V(), ande = k => cen.copy(P).lerp(meio, sai(min(1, k * 3.2)));
      for (const [r, h, s] of [[1, 4.6, 0], [.68, 5.1, 1], [1.28, 3.3, 2]]) E.cil('funil', T, (U, k) => { ande(k); U.de.value.copy(cen); U.L.value = h * sai(min(1, k * 3)); U.r0.value = r * (.45 + raio * .28); U.r1.value = r * raio * 1.35; U.ex.value = 1.25; U.op.value = min(1, k * 6) * (k < .74 ? 1 : (1 - k) / .26); }, { bal: .3, terra: tv, olho: 0, sd: s }, { ord: 1.1 + s * .01 });
      A.tween(T * .8, k => { ande(k); for (let i = E.n(E.h * 60); i > 0; i--) { const g = R() * TAU, r = raio * (.6 + R() * .7); E.p(AR, cen.clone().add(V(cos(g) * r, .2 + R() * 2.8, sin(g) * r)), V(-sin(g) * 7, 1.4 + R() * 2.4, cos(g) * 7), .35 + R() * .2, [.24, .5], { est: .16, op: .8 }); } if (R() < .4) E.po(cen.clone().add(V((R() - .5) * raio * 2, 0, (R() - .5) * raio)), .6); if (R() < .25) E.cen('pedrinhas', cen, { n: 3, forca: 1.5 }); A.treme = max(A.treme, c.tr(.06)); });
      await A.espera(430); await Promise.all(alvos.map(async (x, i) => { await A.espera(i * 95); if (!A.vivo) return; c.lamina(x, (R() - .5) * 2, 1.1, 0); E.luz(E.chao(x.raiz.position), '#d8ffe8', 1.1, .35); c.hit(x, 1.2, { gira: 1, sobe: 1.05, ms: 900 }); }));
      await A.espera(900); if (!A.vivo) return; alvos.forEach(x => { if (x.vivo) { E.po(x.raiz.position, 1); E.cen('rachadura', x.raiz.position, { tam: 1.7, dura: 6 }); } }); await A.espera(200);
    }
  },
  /* o ar para em volta do alvo, a parede da tempestade fecha, e cada mergulho corta de um lado */
  'Olho da Tempestade': {
    corre(c, ms) {
      const { E, A } = c, x = c.alvos[0], p = E.chao(x.pos), T = ms + 1500; c.apaga(.45); som('tufao', T / 1000 / A.vel);
      for (const [r, h, s] of [[1, 2.5, 0], [1.22, 1.9, 1.4]]) E.cil('funil', T, (U, k) => { const fe = lim((k * T - ms) / 700); U.de.value.copy(p); U.L.value = h * sai(min(1, k * 3)); U.r0.value = r * mist(3.3, 1.75, macio(fe)); U.r1.value = r * mist(3.0, 2.1, macio(fe)); U.ex.value = 1; U.op.value = .95 * min(1, k * 4) * (k < .8 ? 1 : (1 - k) / .2); }, { terra: V(.36, .42, .42), olho: .3, bal: .05, sd: s }, { ord: 1.08 });
      A.tween(T * .85, k => { for (let i = E.n(E.h * 40); i > 0; i--) { const g = R() * TAU, r = 2.5 - k * .7; E.p(AR, p.clone().add(V(cos(g) * r, .1 + R() * 1.6, sin(g) * r)), V(-sin(g) * 8, .5, cos(g) * 8), .3, [.22, .4], { est: .16, op: .8 }); } if (R() < .22) { const g = R() * TAU; E.po(p.clone().add(V(cos(g) * 2.4, 0, sin(g) * 2)), .5); } });
    },
    toca(c, x) { c.lamina(x, .8, 1.35, 0); c.lamina(x, -.15, 1.1, 40); c.E.impacto(x.raiz.position, { forca: c.crit(x) ? 1.8 : 1.3, cor: '#cfffe0', dir: c.rumo }); som('mordida', 'vento'); },
    /* o último corte abre a coluna para cima */
    outro(c, x, j) { c.lamina(x, j === 1 ? -.85 : 1.57, 1.35 + j * .12, 0); som('mordida', 'vento'); if (j < 2) return; c.anelVento(x, 2.2); const p = c.E.chao(x.raiz.position); for (let i = 0; i < 5; i++) { const g = i / 5 * TAU; c.E.fita(0, 620, .26, (k, ps) => { for (let q = 0; q < NF; q++) { const s = q / (NF - 1), a = g + s * 5 + k * 4; ps[q].set(p.x + cos(a) * (.4 + s * .9), s * 3.4, p.z + sin(a) * (.4 + s * .9)); } }); } }
  },
  /* ---- luz ---- */
  'Mordida Dourada': {
    corre(c, ms) { c.A.tween(ms + 350, () => { if (R() < .7) c.E.p(LUZ, c.a.boca(), V((R() - .5) * .5, (R() - .5) * .5, 0), .45, [.28, .1]); c.E.acesa(c.a.boca(), '#ffd76a', 9); }); som('sino'); },
    /* quatro presas de luz fecham em cruz, e o sol marca o peito do alvo */
    toca(c, x) {
      const { E, A } = c, b = E.chao(x.raiz.position), t = x.alt; for (const [g, s] of [[PI / 4, 1], [3 * PI / 4, 1], [PI / 4, -1], [3 * PI / 4, -1]]) E.fita(3, 420, (q, k) => .17 * t * sin(q * PI) * (1 - k * .8), (k, ps) => { const o = x.centro(.52); for (let i = 0; i < NF; i++) { const q = i / (NF - 1), l = s * t * (.95 - .92 * q); ps[i].copy(o).add(A.plan(cos(g) * l, sin(g) * l + sin(q * PI) * .16 * s)); } }, { z0: k => max(0, k * 1.8 - .8), z1: k => min(1.06, .2 + k * 5) });
      E.selo(null, t * .72, 1300, { chao: 0, at: 90, op: .7, segue: () => x.centro(.56) }); E.selo(b, 2.6, 1100, { at: 60 }); for (let i = E.n(22); i > 0; i--) E.p(LUZ, x.centro(.5), V((R() - .5) * 5, R() * 4, (R() - .5) * 4), .5 + R() * .5, [.34, .08], { g: 3, f: 1.5 }); E.impacto(b, { forca: c.crit(x) ? 1.4 : .7, cor: '#ffe08a', dir: c.rumo }); som('mordida', 'luz');
    }
  },
  /* um sol nasce sobre o dragão; de cada raio desce uma coluna que pousa em cima de um inimigo */
  'Colunas de Sol': {
    async longe(c) {
      const { E, A, a, alvos, meio } = c, d = a.toca('Cast', .12, true, 1), t0 = a.impacto, so = V(), onde = () => so.copy(a.raiz.position).add(V(0, a.alt * 1.52, 0)); som('sol', 1.6 / A.vel); c.apaga(.5);
      E.selo(a.raiz.position, 4, d + 200); E.selo(null, 2.5, d + 300, { chao: 0, segue: onde }); A.tween(t0, k => { E.acesa(onde(), '#ffdf8a', 26 * k); for (let i = E.n(E.h * 55); i > 0; i--) { const g = R() * TAU; E.p(LUZ, onde().clone().add(A.plan(cos(g) * 1.9, sin(g) * 1.9)), V(), .42, [.3, .12], { segue: so.clone() }); } });
      await A.espera(t0); if (!A.vivo) return; A.mira(meio, .1);
      await Promise.all(alvos.map(async (x, i) => {
        await A.espera(i * 130); if (!A.vivo) return; const p = E.chao(x.raiz.position), de = onde().clone(), ate = V(p.x, 5.6, p.z); /* o raio sai do sol e aponta o lugar */ E.fita(3, 330, .24, (k, ps) => { for (let j = 0; j < NF; j++) { const q = j / (NF - 1); ps[j].lerpVectors(de, ate, q); ps[j].y += sin(q * PI) * .9; } }, { z1: k => min(1.06, k * 3) }); E.selo(p, 3, 1500, { at: 60 }); await A.espera(210); if (!A.vivo) return; som('coluna');
        for (const [r, o, s] of [[.95, .85, 0], [.42, 1, 3]]) E.cil('sol', 980, (U, k) => { U.de.value.copy(p); U.L.value = 7.5; const w = k < .1 ? .25 + k * 9 : k < .6 ? 1.15 - (k - .1) * .3 : 1 - (k - .6) * 1.6; U.r0.value = r * w * 1.12; U.r1.value = r * w; U.ex.value = 1; U.op.value = o * min(1, k * 12) * (k < .55 ? 1 : (1 - k) / .45); }, { sd: s + i }, { ord: 1.1 });
        E.impacto(p, { forca: .95, cor: '#ffe49a' }); E.luz(p, '#ffe49a', 2.4, .6, 1.2); for (let j = E.n(16); j > 0; j--) { const g = R() * TAU, r = .4 + R() * .8; E.p(LUZ, p.clone().add(V(cos(g) * r, R() * 1.4, sin(g) * r)), V(0, 1 + R() * 2.2, 0), .7 + R() * .6, [.3, .06], { at: R() * .3 }); } c.hit(x, 1.15, { achata: 1, ms: 520 }); A.treme = max(A.treme, c.tr(.14));
      })); await A.espera(640);
    }
  },
  /* desenha a rota no chão, ligando todos; barquinhos de luz passam por ela e atravessam cada um. Depois a corrente leva o time */
  'Rota dos Trezentos': {
    async longe(c) {
      const { E, A, a, alvos, meio, pra } = c, d = a.toca('Atk3c', .12, true, 1.05), t0 = a.impacto * .72, P = a.raiz.position.clone(); som('sol', 1.4 / A.vel); c.apaga(.4);
      const l = [...alvos].sort((p, q) => q.raiz.position.z - p.raiz.position.z), pts = [P.clone().setY(1.1), ...l.map((x, i) => x.raiz.position.clone().setY(.85 + (i % 2) * .25))], ult = pts[pts.length - 1].clone().add(V(pra.x * 2.5, 2.6, -2.2)); if (l.length < 2) pts.splice(1, 0, P.clone().lerp(l[0].raiz.position, .5).add(V(0, 1.5, 1))); pts.push(ult); const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pt = V(), em = s => cv.getPointAt(lim(s), pt);
      const onde = l.map(x => { let m = 1e9, q = 0; for (let i = 0; i <= 60; i++) { const w = cv.getPointAt(i / 60).distanceTo(x.raiz.position.clone().setY(1)); if (w < m) { m = w; q = i / 60; } } return q; });
      /* a rota: linha de luz e um sol em cada parada */
      const T = t0 + 1700; E.fita(3, T, () => .13, (k, ps) => { for (let i = 0; i < NF; i++) ps[i].copy(em(i / (NF - 1) * .93)).setY(.07); }, { ord: -2.6, z0: () => -.2, z1: k => min(1.06, k * T / t0), op: k => k < .8 ? .95 : (1 - k) * 5 }); l.forEach((x, i) => E.selo(x.raiz.position.clone(), 2, T - t0 * onde[i], { at: t0 * onde[i] })); E.selo(P, 3.4, d);
      await A.espera(t0); if (!A.vivo) return; A.mira(meio, .1); const voo = 880; som('frota', 1.5 / A.vel);
      const lanca = () => { const s0 = V((R() - .5) * .9, (R() - .35) * 1.1, (R() - .5) * .9); let ant = null; E.p(BARCO, P.clone().setY(1.2), V(), voo / 1000 / (.9 + R() * .25), [.3, .62 + R() * .24], { sd: 0, fn: (q, h) => { const s = q.t / q.d; em(s); if (ant !== null && abs(pt.x - ant) > .001) q.sd = pt.x < ant ? 9 : 0; ant = pt.x; q.p.copy(pt).addScaledVector(s0, sin(min(1, s * 5) * PI / 2)); q.p.y += sin(q.t * 11 + s0.x * 9) * .05; q.an = sin(q.t * 9 + s0.z * 9) * .16; if (R() < h * 11 * E.q) E.p(LUZ, q.p, V(), .3, [.2, .04]); } }); };
      const passa = A.tween(980, () => { for (let i = E.n(E.h * 78); i > 0; i--) lanca(); }); for (let j = 0; j < 3; j++) E.fita(3, voo * 1.35, .3 - j * .06, (k, ps) => { for (let i = 0; i < NF; i++) { ps[i].copy(em(i / (NF - 1))); ps[i].y += (j - 1) * .3; ps[i].z += (j - 1) * .16; } }, { at: j * 90, z0: k => max(0, k * 1.6 - .6), z1: k => min(1.06, k * 1.35), op: .75 });
      await Promise.all(l.map(async (x, i) => { await A.espera(voo * onde[i] + 40); if (!A.vivo) return; E.luz(E.chao(x.raiz.position), '#ffe7a4', 1.7, .4); E.po(x.raiz.position, .9, pra); for (let j = E.n(12); j > 0; j--) E.p(LUZ, x.centro(.55), pra.clone().multiplyScalar(2 + R() * 4).add(V((R() - .5) * 3, R() * 3, (R() - .5) * 3)), .5 + R() * .3, [.36, .06], { g: 2, f: 1 }); E.selo(null, x.alt * .62, 1100, { chao: 0, op: .65, segue: () => x.centro(.56) }); c.hit(x, 1.2, { empurra: .5, ms: 480 }); A.treme = max(A.treme, c.tr(.1)); }));
      await passa; if (!A.vivo) return; /* a corrente empurra os amigos */ c.time().forEach((x, i) => c.espiral(3, x, 620, i, .12)); await A.espera(360);
    }
  },
  /* ---- escuridão ---- */
  'Mordida da Fossa': {
    corre(c, ms) { c.A.tween(ms, () => { if (R() < .8) c.E.p(TREVA, c.a.raiz.position.clone().add(V((R() - .5) * .8, .3 + R() * .8, (R() - .5) * .5)), c.rumo.clone().multiplyScalar(-.6).add(V(0, .3, 0)), .55, [.4, .9], { f: 1 }); }); som('trevas', .7); },
    /* a boca maior vem de baixo: o chão abre em breu e morde junto */
    antes(c, x, ms) { const { E } = c, p = E.chao(x.pos), t = 520, g = Math.atan2(-c.rumo.x, -c.rumo.z); E.poca(2, p, 3.8, 2300, { at: max(0, ms - t - 120), abre: .16 }); for (const s of [1, -1]) E.peca('dente', 'dente', t + 170, (m, k, U) => { const q = k * (t + 170) / t, f = q < .5 ? 0 : min(1, ((q - .5) / .5) ** 2), z = x.alt * .78, so = sai(min(1, q * 2)); m.position.copy(p); m.rotation.set(0, g + (s > 0 ? PI : 0), 0); m.rotateX(mist(PI * 1.03, PI * 1.45, f)); m.scale.setScalar(z * (.7 + .3 * so)); m.position.y = mist(-.4, .04, so) * z; U.op.value = q > 1 ? max(0, .6 - (q - 1) * 4) : min(.72, q * 4); }, { vert: VD, uni: { tp: 2 }, at: max(0, ms - t), ord: 1.04 }); },
    toca(c, x) { const { E, a } = c, p = x.centro(.45); for (let i = E.n(16); i > 0; i--) { const g = R() * TAU; E.p(TREVA, p, V(cos(g) * 3.4, (R() - .3) * 3.6, sin(g) * 3), .5 + R() * .3, [.3, 1.1], { f: 2.6, w: R() * 3 }); } E.impacto(x.raiz.position, { forca: c.crit(x) ? 1.5 : .8, cor: '#a45cff', dir: c.rumo }); E.suga(x, a, 2, 4, 520); for (let i = E.n(14); i > 0; i--) E.p(BOLHA, x.centro(.3 + R() * .5), V((R() - .5) * 1.5, 1 + R(), 0), .65, [.2, .08], { sd: 60, segue: () => a.boca(), at: R() * .15 }); som('mordida', 'escuridao'); }
  },
  /* sopra breu para cima; ele vira nuvem e chove agulhas que furam e envenenam o chão */
  'Chuva Negra': {
    async longe(c) {
      const { E, A, a, alvos, meio } = c; a.toca('Atk2', .1, true, 1.12); const [t0, t1] = a.sopro, alto = 3.6, raio = max(2, ...alvos.map(x => hypot(x.raiz.position.x - meio.x, x.raiz.position.z - meio.z) + .7)), ce = meio.clone().setY(alto), T = 1750; som('puxaAr', t0 / 1000 / A.vel); c.puxa(t0, TREVA); c.apaga(.5);
      await A.espera(t0 - 30); if (!A.vivo) return; A.mira(meio, .06); som('trevas', 1.4);
      A.tween((t1 - t0) * .8, () => { const b = a.boca(); for (let i = E.n(E.h * 62); i > 0; i--) { const g = R() * TAU, r = sqrt(R()) * raio, voo = .42 + R() * .15, v = ce.clone().add(V(cos(g) * r, (R() - .5) * .5, sin(g) * r * .7)).sub(b).divideScalar(voo); E.p(TREVA, b, v, voo + .1, [.25, 1.1], { est: .03, w: 2 }); } });
      A.tween(T, k => { for (let i = E.n(E.h * 34 * min(1, k * 6 + .3)); i > 0; i--) { const g = R() * TAU, r = sqrt(R()) * raio; E.p(TREVA, ce.clone().add(V(cos(g) * r, (R() - .5) * .6, sin(g) * r * .7)), V(-sin(g) * .5, 0, cos(g) * .4), .8 + R() * .4, [1, 2.1], { w: .5, op: .95 }); } });
      alvos.forEach(x => E.poca(2, x.raiz.position, 3.2, 3900, { at: 480, abre: .3 }));
      A.espera(300).then(() => A.vivo && A.tween(T - 480, () => { for (let i = E.n(E.h * 150); i > 0; i--) { const q = alvos[floor(R() * alvos.length)].raiz.position; E.p(AGULHA, V(q.x + (R() - .5) * 2.1 - .5, alto - .3, q.z + (R() - .5) * 1.5), V(1.4, -14, 0), .6, [.115, .115], { est: .7, cai: p => { E.p(BOLHA, p.clone().setY(.08), V(0, .3, 0), .26, [.08, .3], { sd: 60 }); if (R() < .16) E.p(TREVA, p.clone().setY(.1), V(0, .8, 0), .4, [.12, .4]); } }); } A.treme = max(A.treme, c.tr(.035)); if (R() < .1) som('pinga', 1); }));
      await A.espera(620); await Promise.all(alvos.map(async (x, i) => { await A.espera(i * 120); if (!A.vivo) return; for (let j = E.n(9); j > 0; j--) E.p(TREVA, x.centro(.6), V((R() - .5) * 4, R() * 2.4, (R() - .5) * 3), .5, [.25, .8], { f: 2 }); E.impacto(x.raiz.position, { forca: .8, cor: '#9a58ff' }); c.hit(x, 1.1, { achata: 1, ms: 480 }); }));
      await A.espera(460); if (!A.vivo) return; for (const x of alvos) for (let i = E.n(7); i > 0; i--) E.p(BOLHA, E.chao(x.raiz.position).add(V((R() - .5) * 1.6, .06, R() - .5)), V(0, .5 + R() * .5, 0), .7 + R() * .4, [.08, .22], { sd: 60, at: R() * .7 }); await A.espera(260);
    }
  },
  /* toda a luz do campo é engolida por um ponto; ele fecha, e a vida sai em fios para o dragão */
  'Onde a Luz Desiste': {
    async longe(c) {
      const { E, A, a, alvos, meio } = c; a.toca('Atk3m', .12, true, 1.15); const [t0, t1] = a.sopro, o = meio.clone().setY(1.75), T = t1 - t0 + 520, cresce = 420; som('puxaAr', t0 / 1000 / A.vel); c.puxa(t0, TREVA, 1.4); c.apaga(.16, t0);
      await A.espera(t0 - 30); if (!A.vivo) return; A.mira(meio, .12); som('buraco', T / 1000 / A.vel);
      A.tween(cresce, () => { const b = a.boca(), v = o.clone().sub(b); for (let i = E.n(E.h * 90); i > 0; i--) E.p(TREVA, b, v.clone().divideScalar(.34).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(2)), .36, [.2, .75], { est: .05 }); });
      E.poca(2, meio, 6.4, T + 1500, { abre: .3 }); E.peca('quad', 'buraco', T, (m, k, U) => { const ms = k * T, f = lim((ms - (T - 170)) / 170); E.frente(m, o, 5.2); U.g.value = .97 * sai(min(1, ms / cresce)) * (1 - f * f); U.op.value = 1; }, { uni: { g: 0 }, ord: 1.12 });
      /* os alvos resistem, puxados para o centro; a luz deles vai embora em riscos */
      alvos.forEach(x => { const vez = x.emp = (x.emp || 0) + 1, de = x.pos.clone(), ate = de.clone().lerp(meio, .2); A.tween(T - 170, k => { if (x.emp === vez && x.vivo) { x.raiz.position.lerpVectors(de, ate, macio(k)); x.sal = .22 * k * (1 + .2 * sin(k * 40)); if (R() < .05) x.leva(.25, 1); } }); });
      await A.tween(T - 170, k => { for (let i = E.n(E.h * 62); i > 0; i--) { const x = alvos[floor(R() * alvos.length)], p = R() < .6 ? x.centro(.2 + R() * .8) : meio.clone().add(V((R() - .5) * 9, R() * 3.4, (R() - .5) * 6)); E.p(LUZ, p, V((R() - .5) * 1.5, R() - .5, 0), .55, [.24, .08], { segue: o, est: .1 }); if (R() < .3) E.p(TREVA, p, V(), .5, [.4, .15], { segue: o }); } if (R() < .1) E.cen('pedrinhas', meio, { n: 2, forca: 1 }); A.treme = max(A.treme, c.tr(.03 + .07 * k)); });
      if (!A.vivo) return; await A.espera(150); som('erupcao', 1); c.pausa(.09); A.gesto('anel', c.cor, meio, 620, (m, k) => { const q = 1 + 8 * sai(k); A.poe(m, q, q, 0, 1 - k); }, { chao: 1 }); for (let i = E.n(26); i > 0; i--) { const g = R() * TAU; E.p(TREVA, o, V(cos(g) * 6, (R() - .5) * 5, sin(g) * 5), .55 + R() * .3, [.4, 1.7], { f: 2.6, w: 2 }); } E.cen('rachadura', meio, { tam: 4.2, dura: 7, calor: .7, cor: '#9a4cff' }); E.cen('balanca', 2); E.luz(meio, '#c08aff', 3, .6, 1.4);
      alvos.forEach(x => { x.sal = 0; c.hit(x, 1.5, { ms: 560 }); E.po(x.raiz.position, 1); E.suga(x, a, 2, 3, 760); }); A.treme = max(A.treme, c.tr(.26)); await A.espera(560); if (!A.vivo) return; c.espiral(2, a, 700, 0, .2); c.espiral(2, a, 700, PI, .2); await A.espera(280);
    }
  }
};
export const NOMES_DRAGAO = { fogo: ['Mordida de Brasa', 'Chuva de Magma', 'Porto Fervido'], agua: ['Mordida de Maré', 'Vagalhão', 'Bocejo de Maré Cheia'], vento: ['Mordida de Rajada', 'Asas de Tufão', 'Olho da Tempestade'], luz: ['Mordida Dourada', 'Colunas de Sol', 'Rota dos Trezentos'], escuridao: ['Mordida da Fossa', 'Chuva Negra', 'Onde a Luz Desiste'] };

const PE = Efeitos.prototype;
/* a habilidade que esta fera vai mostrar; null: segue o roteiro antigo. Contra-ataque e golpe de chefe usam a primeira do elemento que sirva à distância */
PE.plano = function (a, h, perto) { const l = a.tres && a.v.fig === 'dragao' && !['cura', 'bencao'].includes(h.fx) && NOMES_DRAGAO[a.v.el]; if (!l) return null; const q = HAB[h.n]; return q && !!q.longe !== perto ? q : HAB[perto ? l[0] : l[1]]; };
PE.contexto = function (a, alvos, impacto) {
  const A = this.A, E = this, el = a.v.el, casa = a.raiz.position.clone(), meio = alvos.reduce((s, x) => s.add(x.raiz.position), V()).multiplyScalar(1 / alvos.length).setY(0), pra = meio.clone().sub(casa).setY(0).normalize(), feitos = new Set(); let escuro = 0;
  const c = {
    A, E, a, el, alvos, meio, pra, rumo: pra, cor: A.corDe(el), crit: x => !!(A.critico && A.critico(x)), tr: v => POUCO ? 0 : v, time: () => A.atores.filter(x => x.vivo && x.vaga && a.vaga && x.vaga[0] === a.vaga[0]), pausa: s => { if (!POUCO) A.trava = max(A.trava || 0, s / max(1, A.vel * .6)); },
    apaga: (k, ms = 300) => { if (POUCO || !A.fundo.material.map) return; escuro = 1; A.escurece(k, ms); }, acende: () => { if (escuro) { escuro = 0; A.escurece(1, 320); } },
    /* número, tranco e recuo no mesmo instante. empurra: distância; sobe: altura; gira: roda no ar; achata: vem de cima */
    hit(x, f = 1, o = {}) { if (feitos.has(x)) return; feitos.add(x); A.vert = o.achata ? -1 : o.sobe ? 1 : 0; const tv = A.trava || 0; A.baque(a, x, el, f, o); /* em fileira a pausa é curta, para não arrastar */ if (alvos.length > 1) A.trava = max(tv, min(A.trava, c.crit(x) ? .085 : .035)); c.avisa(() => impacto(x, alvos.indexOf(x), alvos.length)); },
    /* luta.js solta um estouro igual para toda terceira habilidade; aqui cada uma já tem o seu */
    avisa(f) { const tr = A.treme; A.mudo = 1; try { f(); } finally { A.mudo = 0; A.treme = tr; } },
    /* o ar corre para a boca enquanto o peito enche */
    puxa(ms, T, f = 1) { const co = { [FOGO]: '#ff8a30', [ESPUMA]: '#7fd8ff', [TREVA]: '#9a58ff' }[T]; A.tween(ms, k => { const b = a.boca(); if (k > .12) for (let i = E.n(E.h * 48 * f); i > 0; i--) { const g = R() * TAU, r = (.6 + R() * .9) * a.s * f; E.p(T === FOGO && R() < .55 ? MAGMA : T, b.clone().addScaledVector(pra, .5).add(A.plan(cos(g) * r, sin(g) * r)), V(), .3, T === FOGO ? [.07, .05] : [.3, .1], { segue: () => a.boca() }); } E.acesa(b, co, 14 * k * k * f); }); },
    lamina(x, g, t, at) { const L = x.alt * 1.15 * t; E.fita(0, 330, (q, k) => .31 * x.alt * sin(q * PI) ** 1.4 * (1 - k * .7), (k, ps) => { const o = x.centro(.5); for (let i = 0; i < NF; i++) { const q = i / (NF - 1) - .5, cx = q * 1.24 * L, cy = (.25 - q * q) * L * .75 * (g > 0 ? 1 : -1); ps[i].copy(o).add(A.plan(cos(g) * cx - sin(g) * cy, sin(g) * cx + cos(g) * cy)); } }, { at, z0: k => max(-.2, k * 2.2 - 1.1), z1: k => min(1.06, k * 5), op: 1.3 }); for (let i = E.n(5); i > 0; i--) E.p(AR, x.centro(.5), A.plan(cos(g), sin(g)).multiplyScalar(sinal() * (5 + R() * 5)), .28, [.25, .5], { at: at / 1000, est: .16 }); },
    anelVento(x, r) { const p = E.chao(x.raiz.position); for (let j = 0; j < 2; j++) E.fita(0, 480, .22, (k, ps) => { const q = r * (.25 + sai(k)); for (let i = 0; i < NF; i++) { const g = i / (NF - 1) * TAU * .92 + j * 2 + k * 3; ps[i].set(p.x + cos(g) * q, .18 + j * .3, p.z + sin(g) * q * .85); } }, { at: j * 50, z0: () => -.1, z1: () => 1.06, op: k => 1 - k }); },
    espiral(tp, x, d, g0, l) { E.fita(tp, d, l * x.alt / 1.9, (k, ps) => { const p = x.raiz.position; for (let i = 0; i < NF; i++) { const s = i / (NF - 1), g = g0 + s * 8 + k * 2.5; ps[i].set(p.x + cos(g) * x.alt * .36, .08 + s * x.alt * 1.05 + x.sal, p.z + sin(g) * x.alt * .36); } }); }
  }; return c;
};
/* de longe, do começo ao fim. A arena já virou a fera e a câmera */
PE.longe = async function (a, alvos, q, impacto) {
  const A = this.A, c = this.contexto(a, alvos, impacto), casa = a.pos.clone(), vez = a.emp; a.olhaPara(c.meio); A.mira(a.raiz.position, .06);
  try { await q.longe(c); } catch (e) { console.error(e); } if (!A.vivo) return; alvos.forEach(x => c.hit(x, 1)); c.acende(); A.foco = null; a.olhaPara(null); if (a.emp === vez && a.vivo) { a.raiz.position.copy(casa); a.toca('Idle', .3); } alvos.forEach(x => { if (x.vivo && x.at !== 'Hit') x.toca('Idle', .25); }); await A.espera(200);
};

/* passivas: gesto e efeito de quem ativou, junto da faixa com o nome */
const PASSIVA = {
  'Sangue de Maré': (E, a, c) => { a.toca('Cast', .1, true, 1.5); E.poca(1, a.raiz.position, 3, 1500); for (let j = 0; j < 3; j++) c.espiral(1, a, 820, j / 3 * TAU, .2); som('agua', .6); },
  'Corrente de Ar': (E, a, c) => { a.toca('Rugido', .1, true, 1.7); E.po(a.raiz.position, 1.6); som('vento', .9); E.A.espera(260).then(() => c.time().forEach((x, i) => { const de = a.centro(.6); if (x !== a) for (let j = 0; j < 2; j++) E.fita(0, 560, .3, (k, ps) => { const z = x.centro(.4); for (let q = 0; q < NF; q++) { const s = q / (NF - 1); ps[q].lerpVectors(de, z, s); ps[q].y += sin(s * PI) * (.8 + j * .4); } }, { at: i * 50 }); E.A.espera(320 + i * 50).then(() => c.espiral(0, x, 640, i, .24)); })); },
  'Coração de Magma': (E, a, c) => { const p = () => a.peito(), x = E.A.daVez && E.A.daVez !== a ? E.A.daVez : null; a.toca('Rugido', .06, true, 1.9); som('erupcao', 1); E.A.tween(420, k => { E.acesa(p(), '#ff6a18', 26 * (1 - k)); for (let i = E.n(E.h * 60); i > 0; i--) E.p(FOGO, p(), V((R() - .5) * 3, 1 + R() * 2, (R() - .5) * 3), .3, [.2, .7], { f: 2 }); }); for (let i = E.n(9); i > 0; i--) { const de = p(), ate = x ? x.centro(.4).add(V((R() - .5) * .6, (R() - .5) * .6, 0)) : de.clone().add(c.pra), t = .42 + R() * .1; E.p(MAGMA, de, V((ate.x - de.x) / t, (ate.y - de.y) / t + 6 * t, (ate.z - de.z) / t), t, [.2, .13], { g: 12, w: 6, fn: (z, h) => { if (R() < h * 40 * E.q) E.p(FOGO, z.p, V(), .24, [.24, .08]); } }); } },
  'Das Profundezas': (E, a) => { som('trevas', 1); E.poca(2, a.raiz.position, 4.6, 2400); for (let i = E.n(18); i > 0; i--) { const g = R() * TAU; E.p(TREVA, E.chao(a.raiz.position).add(V(cos(g) * 1.3, .1, sin(g))), V(-cos(g), 1.6 + R() * 1.6, -sin(g)), .8 + R() * .5, [.4, 1.3], { at: R() * .7, f: .6 }); } }
};
const CORESC = { fogo: ['#ff7a24', '#ffe0a0'], agua: ['#2f9bff', '#d0f6ff'], vento: ['#5fd070', '#f0ffd8'], luz: ['#ffc23a', '#fffbe0'], escuridao: ['#8d49e8', '#f0d0ff'] };
PE.passiva = function (a, nome) {
  if (!a) return; const A = this.A, c = this.contexto(a, [A.atores.find(x => x !== a) || a], () => { }), f = a.tres && PASSIVA[nome]; if (f) return f(this, a, c); if (!a.vivo || !a.raiz.visible) return;
  if (a.at === 'Idle' || a.at === 'Hit') { const d = a.toca('Win', .08, true, 1.6); A.espera(min(620, d * .5)).then(() => { if (a.vivo && a.at === 'Win') a.toca('Idle', .25); }); } this.luz(a.raiz.position, (CORESC[c.el] || CORESC.agua)[0], .9, .5); A.gesto('halo', c.cor, a.raiz.position, 620, (m, k) => { const q = a.alt * (.9 + .5 * sai(k)); m.position.y = .06 + a.alt * .9 * k; A.poe(m, q, q, k * 2, min(1, k * 7) * (1 - k)); }, { chao: 1, frente: 1 });
};

/* ================= o corpo mostra o que a regra fez ================= */
/* luta.js guarda em L o que já foi mostrado na tela; ler daqui mantém corpo e placa juntos */
const mostrado = a => { try { return a.u && L ? L.at.get(a.u.k) : null; } catch { return null; } };
PE.corpos = function (dt) {
  const A = this.A; if (A.modo !== 'luta') return; const calmo = !A.agindo;
  for (const a of A.atores) {
    if (!a.u) continue; let s = this.est.get(a); if (!s) this.est.set(a, s = { esc: 0, tonto: 0, le: 0, fase: R() * 9 }); const x = mostrado(a), vivo = a.vivo && a.raiz.visible, tem = k => vivo && a.u.st.some(e => e.k === k);
    /* escudo: forma, treme na pancada, quebra */
    const esc = vivo && x ? x.esc : 0; if (esc > 0 && !s.casca) this.poeEscudo(a, s); if (s.casca) { if (esc < s.esc && esc > 0) this.bateEscudo(a, s); if (esc <= 0) this.quebraEscudo(a, s); } s.esc = esc; if (s.casca) this.passoEscudo(a, s, dt);
    /* os outros entram só quando a luta mostra o efeito (a conta sai antes da cena) e saem com todos parados */
    if (s.le > 0) s.le -= dt; if (s.le <= 0 && s.pede) { s.pede = 0; s.tontoA = tem('atordoa'); s.fogoA = tem('queima'); s.venA = tem('veneno'); } else if (calmo) { s.tontoA = s.tontoA && tem('atordoa'); s.fogoA = s.fogoA && tem('queima'); s.venA = s.venA && tem('veneno'); } if (!vivo) s.tontoA = s.fogoA = s.venA = false;
    if (s.fogoA) { const h = a.alt; for (let i = this.n(dt * 30); i > 0; i--) { const g = R() * TAU, y = R(); this.p(FOGO, a.raiz.position.clone().add(V(cos(g) * h * .24 * (1 - y * .4), h * (.05 + y * .75) + a.sal, sin(g) * h * .16 + (a.d2 ? .22 : 0))), V((R() - .5) * .3, 1 + R() * .9, 0), .42 + R() * .28, [.14 * h, .42 * h], { f: .5 }); } if (R() < dt * 3 * this.q) this.p(FUMO, a.centro(1), V(.1, 1, 0), 1, [.3, .9], { op: .4 }); if (a.d2 && a.at === 'Idle' && R() < dt * 2.2) { a.ve.c += sinal() * 2.6; a.ve.x += (R() - .5) * 1.6; } }
    if (s.venA && a.d2 && R() < dt * 5 * this.q) this.p(BOLHA, a.raiz.position.clone().add(V((R() - .5) * a.alt * .4, a.alt * (.2 + R() * .6), .25)), V(0, .5, 0), .7, [.06, .16], { sd: 60 });
    /* tontura: astros em roda da cabeça; a fera de desenho balança com a cabeça caída */
    if (s.tontoA && !s.astros) this.poeAstros(s); if (!s.astros) continue; s.tonto += ((s.tontoA ? 1 : 0) - s.tonto) * (1 - exp(-dt * 7)); s.fase += dt; const o = a.tres ? a.ponto('cabeca', 0, .55, .1) : a.raiz.position.clone().add(V(0, a.alt * (1 + (a.F.voa || 0)), .1)); s.astros.forEach((m, i) => { const g = s.fase * 3.4 + i / 3 * TAU; m.position.set(o.x + cos(g) * a.alt * .27, o.y + sin(s.fase * 2 + i) * .05, o.z + sin(g) * a.alt * .18); m.quaternion.copy(A.cam.quaternion); m.scale.setScalar(a.alt * (.29 + .05 * sin(g)) * s.tonto + .001); m.material.uniforms.op.value = s.tonto; }); if (a.d2 && a.vivo && a.at === 'Idle') { a.pend = .13 * sin(s.fase * 2.5) * s.tonto; a.ve.c += dt * 17 * s.tonto; } if (!s.tontoA && s.tonto < .02) { if (a.d2 && a.at === 'Idle') a.pend = 0; this.tiraAstros(s); }
  }
  for (const [a, s] of this.est) if (!A.atores.includes(a)) { this.larga(s); this.est.delete(a); }
};
PE.tiraAstros = function (s) { if (s.astros) s.astros.forEach(m => { this.A.s.remove(m); m.material.dispose(); }); s.astros = null; };
PE.larga = function (s) { if (s.casca) { this.A.s.remove(s.casca); s.casca.material.dispose(); s.casca = null; } this.tiraAstros(s); };
PE.poeAstros = function (s) { s.astros = [0, 1, 2].map(i => { const m = new THREE.Mesh(G.quad, new THREE.ShaderMaterial({ ...MIX, depthTest: false, uniforms: { t: this.hora, op: u(0), sd: u(i * 2) }, vertexShader: VUV, fragmentShader: FR.astro })); m.frustumCulled = false; m.renderOrder = 1.25; this.A.s.add(m); return m; }); som('tonto'); };
PE.poeEscudo = function (a, s) { const c = (CORESC[a.v.el] || CORESC.agua).map(q => { const w = cor(q).convertLinearToSRGB(); return V(w.r, w.g, w.b); }); s.casca = new THREE.Mesh(G.casca, new THREE.ShaderMaterial({ ...MIX, side: THREE.FrontSide, uniforms: { t: this.hora, op: u(1), fo: u(0), bk: u(1), ba: u(V(1, 0, 0)), c1: u(c[0]), c2: u(c[1]) }, vertexShader: VN, fragmentShader: FR.escudo })); s.casca.frustumCulled = false; s.casca.renderOrder = 1.06; s.nasce = 0; s.inc = 0; this.A.s.add(s.casca); };
PE.passoEscudo = function (a, s, dt) { const m = s.casca, U = m.material.uniforms; s.nasce += dt; s.inc *= exp(-dt * 9); U.fo.value = min(1.3, s.nasce / .42 * 1.3); U.bk.value = min(1, U.bk.value + dt * 2.1); U.op.value = .85 + s.inc; m.position.copy(a.raiz.position).add(V(0, a.alt * .5 * (1 + (a.F.voa || 0)) + a.sal, 0)); const q = 1 + s.inc * .10 * sin(s.nasce * 60); m.scale.set(a.alt * .56 * q, a.alt * .64 / q, a.alt * .56 * q); };
PE.bateEscudo = function (a, s) { const U = s.casca.material.uniforms, z = this.A.daVez; U.ba.value.copy(z && z !== a ? z.raiz.position.clone().sub(a.raiz.position).setY(.4).normalize() : V(0, 0, 1)); U.bk.value = 0; s.inc = .9; som('escudoBate'); };
PE.quebraEscudo = function (a, s) {
  const A = this.A, m = s.casca, U = m.material.uniforms, p = m.position.clone(), c = A.corDe(a.v.el); s.casca = null; som('escudoQuebra'); A.tween(180, k => { U.op.value = (1 - k) * 2; m.scale.multiplyScalar(1.012); }).then(() => { A.s.remove(m); m.material.dispose(); });
  for (let i = 0, n = 6 + this.n(12); i < n; i++) { const g = R() * TAU, e = (R() - .4) * 2, d = V(cos(g) * cos(e), sin(e), sin(g) * cos(e)), q0 = p.clone().addScaledVector(d, a.alt * .52), v = 1.4 + R() * 2, w = (R() - .5) * 16, z = a.alt * (.12 + R() * .13), r = R() * 6; A.gesto('caco', c, q0, 620, (f, k) => { const t = k * .62; f.position.copy(q0).addScaledVector(d, v * t); f.position.y = max(.05, f.position.y - 5 * t * t); A.poe(f, z, z * 1.4, r + w * t, k < .6 ? 1 : (1 - k) / .4); }); }
};
/* avisos da luta: v é o evento de combate.js, no instante em que a tela o mostra */
PE.evento = function (v, a) {
  const s = this.est.get(a), A = this.A; if (v.t === 'efeito' && s) { s.pede = 1; s.le = A.agindo ? .32 : 0; } if (v.t !== 'resiste' || !a.vivo) return;
  /* o efeito bate no corpo e escorre: anel que fecha, faíscas para fora, e a fera se endireita */
  const c = A.corDe(a.v.el), p = a.centro(.5), t = a.alt; if (A.agindo && a.at === 'Hit') { a.ve.c += 5; a.ve.t += 1.6; } for (let i = 0; i < 2; i++) A.gesto('anel', c, p, 380, (m, k) => { m.position.copy(a.centro(.5)); const q = t * (1.45 - .65 * sai(k)) * (1 - i * .16); A.poe(m, q * .8, q, i, min(1, k * 6) * (1 - k) * .95); }, { at: i * 60 }); for (let i = 0; i < 6; i++) { const g = i / 6 * TAU + .3; A.gesto('caco', c, p, 420, (m, k) => { const l = t * (.5 + .4 * sai(k)); m.position.copy(p).add(A.plan(cos(g) * l, sin(g) * l - k * k * .5)); A.poe(m, t * .1, t * .15, g + k * 5, 1 - k); }, { at: 70 }); } som('resiste');
};
PE.solta = function () { for (const m of this.lixo) { this.A.s.remove(m); m.material.dispose(); if (m.fita) m.geometry.dispose(); } for (const s of this.est.values()) this.larga(s); this.est.clear(); this.A.s.remove(this.m); this.g.dispose(); this.m.material.dispose(); this.ps = []; };
/* compila antes da luta tudo o que os dragões usam, para o primeiro golpe não engasgar */
PE.aquece = function () {
  if (this.pronto) return; this.pronto = 1; const A = this.A, g = new THREE.Group(), mat = (geo, frag, vert) => { const m = new THREE.Mesh(G[geo], new THREE.ShaderMaterial({ ...MIX, uniforms: { ru: this.ru, t: this.hora }, vertexShader: vert, fragmentShader: FR[frag] || frag })); this.lixo.push(m); g.add(m); };
  for (const f of ['jato', 'agua', 'funil', 'sol']) mat('cil', f, CIL); for (const f of ['poca', 'selo', 'buraco', 'fita', 'mordida', 'astro']) mat('quad', f, VUV); mat('dente', 'dente', VD); mat('casca', 'escudo', VN); mat('onda', ONDA_F, ONDA_V); mat('mare', MARE_F, MARE_V); try { A.r.compile(g, A.cam, A.s); A.r.initTexture(this.ru.value); } catch (e) { console.warn(e); }
};

/* ================= ligação com a arena ================= */
const VISTO = new WeakSet();
export function poeEfeitos(Arena) {
  const P = Arena.prototype; P.ganhaEfeitos = function () { this.ef = new Efeitos(this); escutaLuta(); };
  P.evento = function (v, a) { if (!this.ef || !a || !v || typeof v !== 'object' || VISTO.has(v)) return; VISTO.add(v); this.ef.evento(v, a); }; P.passiva = function (a, nome) { this.ef && this.ef.passiva(a, nome); };
  /* derrota da fera de desenho: o golpe arranca ela do chão para longe de quem bateu, ela bate, cede sobre o próprio peso e se desfaz
     em brasas do elemento. Nunca deita: de lado, o desenho parece um recorte */
  P.cai2 = async function (x) {
    const vez = x.vez = (x.vez || 0) + 1, viva = () => this.vivo && x.vez === vez, pe = lim((x.peso || 1) * x.alt / 2, .6, 2.2), d = this.daVez, dir = d && d !== x ? x.pos.clone().sub(d.pos).setY(0).normalize() : V(x.vaga && x.vaga[0] ? 1 : -1, 0, 0);
    if (!this.retrato && abs(x.pos.x + dir.x) > 5) dir.x *= .35; const lado = (Math.sign(dir.x) || 1) * x.lado, sal0 = x.sal || 0, R0 = x.raiz.position.clone(), longe = (this.retrato ? .55 : 1.05) / pe ** .5, alto = POUCO ? 0 : .55 / pe ** .5, fim = R0.clone().addScaledVector(dir, longe), c = this.corDe(x.v.el), leve = this.leve ? .5 : 1;
    if (!x.F.caldeirao) { x.quedaV = x.quedaV || x.queda; x.queda = 'Assenta'; }
    x.emp = (x.emp || 0) + 1; x.toca('Death', .05, true); x.flash.value = POUCO ? .2 : .55; x.un.op.value = 1; for (let i = 0; i < 4; i++) this.poeira(x, dir);
    if (!POUCO) { this.trava = max(this.trava || 0, .13 / max(1, this.vel * .6)); this.quadro = [x]; this.mira(fim, this.retrato ? .3 : .4); }
    await this.tween(360, k => { if (!viva()) return; x.raiz.position.lerpVectors(R0, fim, sai(k)); x.sal = sal0 * (1 - k) + alto * 4 * k * (1 - k); x.voo = 1 - k; x.pend = .46 * lado * sai(k); }); if (!viva()) { this.foco = null; return; }
    x.sal = 0; if (this.cen && this.cen.pouso) this.cen.pouso(fim, pe * .9); som('baque', pe); if (!POUCO) this.treme = max(this.treme, .08 + .08 * pe); this.onda(fim.clone().setY(.06), x.v.el, 1.8 + pe * .5, 460);
    this.atores.forEach(o => { if (o !== x && o.vivo && o.leva && o.pos.distanceTo(x.pos) < 3.4) o.leva(.16 * pe, 1); });
    this.tween(300, k => { if (viva()) x.pend = lado * (.46 - .3 * macio(k)); }).then(() => { if (!viva()) return; this.clarao(fim, x.v.el, POUCO ? 10 : 34); this.salpica(c, x.centro(.45), floor(22 * leve), 3.4); return this.tween(900, k => { if (viva()) { x.som = k; x.pend = lado * (.16 + .1 * k); } }); }).then(() => { if (viva() && !x.vivo) x.raiz.visible = false; });
    await this.espera(420); if (this.quadro && this.quadro[0] === x) { this.foco = null; this.quadro = null; }
  };
  /* golpe em um corpo só, já com o crítico. o: { empurra, sobe, gira, achata, ms } */
  P.baque = function (a, x, el, f = 1, o = {}) {
    const crit = !!(this.critico && this.critico(x)); this.tranco(a, x, el, f * .82 + (crit ? .5 : 0), this.vert || 0); if (crit) this.critica(a, x, el); if (f > 1 || crit) this.plateia(x, f + (crit ? .4 : 0)); if (!x.vivo || !(o.empurra || o.sobe)) return;
    const vez = x.emp = (x.emp || 0) + 1, de = x.raiz.position.clone(), dir = x.pos.clone().sub(a.raiz.position).setY(0).normalize(), k0 = (crit ? 1.25 : 1) / (x.peso || 1) ** .5 * (this.retrato ? .7 : 1), ate = x.pos.clone().addScaledVector(dir, (o.empurra || .15) * k0), h = POUCO ? 0 : (o.sobe || 0) * k0, gi = o.gira && !POUCO; if (POUCO) ate.copy(x.pos);
    this.tween(o.ms || 500, k => { if (x.emp !== vez || !x.vivo) return; if (h) { x.sal = max(0, h * 4 * k * (1 - k) * (gi ? 1 + .12 * sin(k * 20) : 1)); if (gi) { if (x.tres) x.giro = TAU * macio(k); else x.pend = .5 * sin(k * TAU); } } x.raiz.position.lerpVectors(de, ate, k < .3 ? sai(k / .3) : 1); if (o.empurra && k < .55 && R() < .4) this.poeira(x, dir); }).then(() => {
      if (x.tres) x.giro = 0; if (x.emp !== vez || !x.vivo) return; x.sal = 0; if (!x.tres) x.pend = 0; if (h) { x.pousa(.8 + h * .5); if (el === 'agua') { this.ef.espuma(this.ef.chao(x.raiz.position), 7, 2, .8); this.ef.gotas(this.ef.chao(x.raiz.position), 12, 3); } else if (this.cen && this.cen.pouso) this.cen.pouso(x.raiz.position, min(2, .5 + h * (x.peso || 1))); som('baque', .5); }
      const p0 = x.raiz.position.clone(); this.tween(300, k => { if (x.emp === vez && x.vivo) x.raiz.position.lerpVectors(p0, x.pos, macio(k)); }).then(() => { if (x.emp === vez && x.vivo && x.at === 'Hit') x.toca('Idle', .2); });
    });
  };
  /* crítico: o tempo prende, a câmera aperta, o golpe risca a tela e o chão sente */
  P.critica = function (a, x, el) {
    if (!POUCO) { this.trava = max(this.trava || 0, .15 / max(1, this.vel * .6)); this.soco = max(this.soco || 0, 3.4); this.treme = max(this.treme, .15); } const c = this.corDe(el), p = x.centro(.55), t = x.alt; this.gesto('estouro', c, p, 240, (m, k) => { const q = t * (.8 + 1.1 * sai(k)); this.poe(m, q, q, .4, 1 - k * k); }); this.gesto('brilho', c, p, 330, (m, k) => { const q = t * (1.2 + 1.7 * sai(k)); this.poe(m, q * 1.5, q * .7, -.35, 1 - k); });
    for (let i = 0; i < 9; i++) { const g = i / 9 * TAU + R() * .4, l = t * (.7 + R() * .6); this.gesto('reta', c, p, 260, (m, k) => { m.position.copy(p).add(this.plan(cos(g), sin(g)).multiplyScalar(t * (.45 + 1.1 * sai(k)))); this.poe(m, l * (1 - k * .6), t * .09, g, 1 - k); }); } if (this.cen && this.cen.impacto) this.cen.impacto(x.raiz.position, { forca: 1.5, cor: '#fff2d8' }); som('critico');
  };
}
/* a luta ainda não avisa a arena de cada evento (uma linha em lConta e outra em lFaixa resolvem). Até lá, escuta por fora; evento repetido é ignorado */
function escutaLuta() {
  const g = globalThis; if (g.escutaDragao || typeof g.lConta !== 'function' || typeof g.lFaixa !== 'function') return; g.escutaDragao = 1; const c = g.lConta, f = g.lFaixa;
  g.lConta = function (p, v) { const r = c.apply(this, arguments); try { const x = v && v.u && p.at.get(v.u.k); if (x && p.ar && p.ar.evento) p.ar.evento(v, x.a); } catch (e) { console.warn(e); } return r; };
  g.lFaixa = async function (p, un, tipo, tag, nome, txt) { try { const pas = tipo === 'pas' && tag === 'Passiva' ? nome : tipo === 'volta' && /Das Profundezas/.test(txt || '') ? 'Das Profundezas' : '', x = pas && p.at.get(un.k); if (x && p.ar.passiva) p.ar.passiva(x.a, pas); } catch (e) { console.warn(e); } return f.apply(this, arguments); };
}
