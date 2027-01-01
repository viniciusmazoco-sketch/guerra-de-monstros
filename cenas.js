/* Farol das Feras: cenas em 3D fora da batalha (ganhar prêmio, melhorar item, invocar, ver a fera). O desenho 3D fica em invocacao.js. */

/* Símbolos dos pergaminhos e do Lumestre, para o 3D e para os ícones das telas. Área de 48 x 48.
   { n: nome, cor: cor principal, cor2: cor clara, f: caminho para preencher (evenodd), l: caminho de linha (pontas redondas), w: espessura da linha }
   simbolo(chave, classe) devolve o <svg> pronto, que herda a cor do texto (currentColor). */
globalThis.SIMBOLO = (() => {
  const c = Math.cos, s = Math.sin, f = v => v.toFixed(2), P = (r, a, x = 24, y = 24) => [x + r * s(a), y - r * c(a)], T = Math.PI * 2;
  const poli = ps => 'M' + ps.map(p => p.map(f).join(' ')).join('L') + 'Z', roda = (n, r, x, y, g = 0) => [...Array(n)].map((_, i) => P(Array.isArray(r) ? r[i % r.length] : r, g + i * T / n, x, y)), disco = (r, x, y) => `M${f(x + r)} ${f(y)}A${r} ${r} 0 1 1 ${f(x - r)} ${f(y)}A${r} ${r} 0 1 1 ${f(x + r)} ${f(y)}Z`;
  const petala = a => { const t = P(21, a), e = P(13, a - .62), d = P(13, a + .62), o = P(3.5, a), q = v => v.map(f).join(' '); return `M${q(o)}Q${q(e)} ${q(t)}Q${q(d)} ${q(o)}Z` + disco(2.5, ...P(12.5, a)); };
  const brilho = (r, x, y) => poli(roda(8, [r, r * .3], x, y));
  return {
    mistico: { n: 'Trevo do Mistério', cor: '#ff7ab8', cor2: '#ffd9ea', f: [0, 1, 2].map(i => petala(i * T / 3) + poli(roda(4, 2.6, ...P(16.5, i * T / 3 + T / 6)))).join(''), l: '', w: 0 },
    fogo: { n: 'Chama Dobrada', cor: '#ff6a2a', cor2: '#ffd98a', f: 'M25 2C28 12 38 17 38 29.500C38 39 31.500 46 24 46C15.500 46 10 39 10 31C10 23.500 14.500 20 16 13.500C20 16.500 21 20 21 23C25 18 27 11 25 2ZM24.500 42C29.500 42 32 38.300 32 34C32 30.300 29.300 28.300 28.300 24.500C25.500 29.500 19.500 30 19.500 36C19.500 39.800 21.800 42 24.500 42Z' + poli(roda(4, [4, 2.2], 41.5, 13)) + poli(roda(4, [3.4, 1.8], 7.5, 16.5)), l: '', w: 0 },
    agua: { n: 'Gota da Maré', cor: '#46b4ff', cor2: '#d6f3ff', f: 'M24 1C30 10 36.500 16.500 36.500 25.500A12.500 12.500 0 0 1 11.500 25.500C11.500 16.500 18 10 24 1ZM15.500 25.500C18.500 21.500 21 21.500 24 25.500S29.500 29.500 32.500 25.500A8.500 8.500 0 0 1 15.500 25.500Z', l: 'M5 44.500Q11.500 39.500 18 44.500T31 44.500T43 43.500', w: 3 },
    vento: { n: 'Três Correntes', cor: '#7ddc5a', cor2: '#eaffc8', f: 'M35 33C41 32 45 35.500 45 42.500C38.500 42.500 34.500 39 35 33Z', l: 'M4 18H25A6.500 6.500 0 1 0 18.500 11.500M8 26H37A6 6 0 1 0 31 20M4 34H25A5.500 5.500 0 1 1 19.500 39.500', w: 3.6 },
    luzesc: { n: 'Dia e Noite', cor: '#ffe9b0', cor2: '#c79bff', f: 'M22.500 12A12 12 0 0 0 22.500 36Z' + [-30, -60, -90, -120, -150].map(g => { const a = g * Math.PI / 180; return poli([P(14.5, a - .16, 22.5), P(21.5, a, 22.5), P(14.5, a + .16, 22.5)]); }).join('') + 'M26 12A12 12 0 0 1 26 36A17 17 0 0 0 26 12Z' + brilho(5, 41, 10.5) + brilho(3.6, 42, 36) + brilho(2.6, 45, 23), l: '', w: 0 },
    total: { n: 'Roda dos Cinco', cor: '#ffd86b', cor2: '#fff6d6', f: poli(roda(10, [8, 3.6])) + roda(5, 17).map(p => poli(roda(4, [6.2, 4.2], ...p))).join(''), l: roda(5, 17).map((p, i, l) => { const q = l[(i + 1) % 5], m = (a, b, k) => f(a + (b - a) * k); return `M${m(p[0], q[0], .33)} ${m(p[1], q[1], .33)}L${m(p[0], q[0], .67)} ${m(p[1], q[1], .67)}`; }).join(''), w: 2.4 },
    estrelado: { n: 'Estrela Cadente', cor: '#ffd77a', cor2: '#ffffff', f: poli(roda(10, [16.5, 7], 29, 28, .22)) + poli(roda(10, [6.6, 2.9], 29, 28, .22)) + brilho(5, 41, 7), l: 'M4 6L14 16M12 3L20 11M3 15L11 23', w: 2.8 },
    farol: { n: 'Farol Aceso', cor: '#ffcf4a', cor2: '#fff3cf', f: 'M24 1L32.500 7.500H15.500ZM17.500 9H30.500V16.500H17.500ZM21.500 11V14.500H26.500V11ZM18.800 18H29.200L30.200 25H17.800ZM17.400 27.500H30.600L31.600 34.500H16.400ZM16 37H32L33 43.500H15ZM11 45H37V47.500H11ZM14.500 9.500L2 4.500V13L14.500 14.500ZM33.500 9.500L46 4.500V13L33.500 14.500Z', l: '', w: 0 },
    lumestre: { n: 'Lanterna Mestra', cor: '#ffcf6a', cor2: '#fff6d8', f: 'M14.500 11.500H33.500L30.500 16H17.500ZM15.500 17.500H32.500L35.500 37H12.500ZM18.500 20.500L16.300 34H31.700L29.500 20.500ZM24 21C25 24.500 28.500 26 28.500 29.300A4.500 4 0 0 1 19.500 29.300C19.500 26 23 24.800 24 21ZM11 38.500H37V42.500H11ZM16 44H32V46.500H16Z', l: 'M18 9.500A6 6 0 0 1 30 9.500M4 19L9 21.500M3 29H8.500M44 19L39 21.500M45 29H39.500', w: 2.6 }
  };
})();
globalThis.simbolo = (k, classe = '') => { const s = SIMBOLO[k]; return s ? `<svg class="i ${classe}" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${s.f}"/>${s.l ? `<path fill="none" stroke="currentColor" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round" d="${s.l}"/>` : ''}</svg>` : ''; };

/* estilo só destas cenas (classes iv-) */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.iv-topo{position:absolute;inset:max(12px,env(safe-area-inset-top)) 12px auto;z-index:3;display:flex;gap:10px;align-items:center;justify-content:space-between;pointer-events:none}
.iv-topo button{pointer-events:auto;min-height:44px;padding:8px 18px;border-radius:22px;font-weight:800;font-size:16px;color:#f6ecdc;background:#120d16b8;box-shadow:inset 0 0 0 1.5px #f6ecdc55;margin-left:auto}
.iv-pontos{display:flex;flex-wrap:wrap;gap:6px;max-width:60vw}.iv-pontos i{width:13px;height:13px;rotate:45deg;border-radius:3px;background:#120d1699;box-shadow:inset 0 0 0 1.5px #f6ecdc66;transition:background .25s,box-shadow .25s}
.iv-pontos .e3{background:#6fb4ff;box-shadow:0 0 8px #6fb4ff88}.iv-pontos .e4{background:#ffc92e;box-shadow:0 0 10px #ffc92eaa}.iv-pontos .e5{background:#c07bff;box-shadow:0 0 13px 2px #c07bffcc}.iv-pontos .aqui{outline:2px solid #f6ecdc;outline-offset:3px}
.iv-ests{display:inline-flex;gap:3px;font-size:21px;color:#ffc53d;filter:drop-shadow(0 0 6px #ffb52e99)}.iv-ests .i{animation:ivEst .34s both}@keyframes ivEst{from{opacity:0;transform:scale(2.2)}}
.iv-nome{display:grid;gap:4px;justify-items:center;text-align:center;animation:ivNome .3s both}.iv-nome h2{font-size:34px;line-height:1.05;text-shadow:0 0 22px var(--r),0 2px 8px #000}.iv-nome small{font-weight:800;font-size:16px}@keyframes ivNome{from{opacity:0;transform:translateY(14px)}}
.iv-selo{display:inline-block;padding:3px 12px;border-radius:12px;font-weight:800;font-size:15px;background:#f6ecdc;color:#241d29}.iv-selo.novo{background:#ffd23e;color:#2b1a05}.iv-selo.rep{background:#2b2431;color:#e7dbdf;box-shadow:inset 0 0 0 1.5px #f6ecdc55}
.iv-emb{width:42px;height:42px;font-size:42px;color:var(--r);filter:drop-shadow(0 0 10px var(--r))}
.iv-quadro{width:100%;max-width:620px;display:grid;gap:12px;justify-items:center;text-align:center;animation:ivNome .35s both}.iv-quadro h2{font-size:32px;line-height:1.05;text-shadow:0 0 22px var(--r),0 2px 8px #000}
.iv-grade{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));gap:9px;width:100%}
.iv-c{position:relative;aspect-ratio:3/3.7;border-radius:10px;overflow:hidden;padding:0;background:#1b1522;box-shadow:0 0 0 2px var(--m);animation:ivCarta .3s both;animation-delay:calc(var(--i)*45ms)}@keyframes ivCarta{from{opacity:0;transform:translateY(18px) scale(.9)}}
.iv-c img{width:100%;height:100%;object-fit:cover;display:block}.iv-c.e3{--m:#5f93cf}.iv-c.e4{--m:#ffc92e}.iv-c.e5{--m:#c07bff}.iv-c.e4{box-shadow:0 0 0 2px var(--m),0 0 12px #ffc92e66}.iv-c.e5{box-shadow:0 0 0 2.5px var(--m),0 0 18px 3px #a02cffaa}
.iv-c.melhor::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,#fff0 38%,#fff9 50%,#fff0 62%) 0 0/300% 100%;animation:ivBrilho 2.6s .6s infinite}@keyframes ivBrilho{from{background-position:120% 0}60%,to{background-position:-40% 0}}
.iv-c[aria-pressed=true]{outline:3px solid #f6ecdc;outline-offset:3px}.iv-c .est{position:absolute;inset:auto 0 0;justify-content:center;font-size:10px;padding:12px 0 4px;background:linear-gradient(#0000,#0d0910e8)}.iv-c .n{position:absolute;top:0;right:0;padding:1px 6px;border-radius:0 0 0 8px;font-size:12px;font-weight:800;background:#ffd23e;color:#2b1a05}
.iv-foto{width:min(200px,46vw);margin:0 auto}
#raio.iv .legenda{pointer-events:none}#raio.iv .legenda button{pointer-events:auto}
@media (max-width:500px){.iv-quadro .bt{flex:1}.iv-grade{gap:7px}}
@media (min-aspect-ratio:1/1){.iv-grade{grid-template-columns:repeat(auto-fit,minmax(74px,96px));justify-content:center}.iv-quadro{max-width:860px}}
@media (prefers-reduced-motion:reduce){.iv-ests .i,.iv-nome,.iv-c,.iv-quadro,.iv-c.melhor::after{animation:none}}` }));

let C = null; // cena aberta: { ar, vai (resolve do toque), toque (o que o toque na cena faz) }

async function cAbre(cena = 'farol') {
  if (C) return C;
  const r = $('#raio'); r.hidden = false; r.className = '';
  r.innerHTML = `<div class="palco"></div><div class="iv-topo"></div><div class="legenda"></div>`;
  const c = C = { t: performance.now() }; let M; try { M = await palco; if (C !== c) return null; c.ar = new M.Arena(r.querySelector('.palco'), { cena, modo: 'vitrine', baixo: true }); } catch (e) { if (C === c) cFecha(); throw e; }
  r.querySelector('.palco').addEventListener('click', () => C === c && performance.now() - c.t > 500 && c.toque && c.toque());
  return c;
}
function cFecha() { const c = C; C = null; travaToque(); if (c) { try { c.ar && c.ar.fecha(); } catch (e) { console.error(e); } c.vai && c.vai('fecha'); } const r = $('#raio'); r.hidden = true; r.className = ''; r.innerHTML = ''; }
const cLegenda = h => { const e = $('#raio .legenda'); if (e) { e.innerHTML = h; const b = e.querySelector('.bt'); b && b.focus({ preventScroll: true }); } };
const cTopo = h => { const e = $('#raio .iv-topo'); if (e && e.innerHTML !== h) e.innerHTML = h; };
const cEspera = c => new Promise(r => c.vai = r);
/* carrega a fera sem nunca prender a cena: se a arte não chegar a tempo, a cena segue com o retrato */
const cEntra = (c, v) => Promise.race([c.ar.entra(v).then(a => { if (a) { a.raiz.visible = false; c.ar.silhueta(a); } return a; }).catch(e => { console.error(e); return null; }), espera(9000).then(() => null)]);
/* apressar: o relógio da cena corre até a próxima parada */
const cCorre = c => { if (c && c.ar) c.ar.vel = 40; };
const ACC = {
  cVai(x) { const v = C && C.vai; if (v) { C.vai = null; v(x || 'ok'); } },
  cPula() { cCorre(C); },
  cTudo() { if (!C) return; C.tudo = 1; cCorre(C); ACC.cVai('pula'); },
  cMostra(i) { C && C.mostra && C.mostra(+i); }
};

/* o que cada prêmio é: objeto 3D, raridade, nome e texto */
function retratoPremio(p) {
  const x = p.item, q = p.n > 1 ? ` x${milhar(p.n)}` : '';
  switch (p.t) {
    case 'runa': return { o: { t: 'runa', cor: RAR[x.r][1], glifo: glifo(x.k) }, r: x.r, n: `Runa ${CONJUNTOS[x.k].n}`, h: fichaItem(x), cls: 'Runa' };
    case 'arte': return { o: { t: x.t, cor: RAR[x.r][1] }, r: x.r, n: x.t === 'arma' ? 'Arma' : 'Relíquia', h: fichaItem(x), cls: 'Artefato' };
    case 'pedra': return { o: { t: x.t, cor: RAR[x.r][1] }, r: x.r, n: `${x.t === 'grind' ? 'Grind' : 'Gema'} de ${CONJUNTOS[x.k].n}`, h: `<p>${x.t === 'grind' ? 'Aumenta' : 'Troca um atributo da runa por'} ${pedraTxt(x)}</p>`, cls: 'Pedra' };
    case 'perg': return { o: { t: 'perg', k: p.k }, cor: SIMBOLO[p.k].cor, r: { luzesc: 3, total: 4, estrelado: 4 }[p.k] || 2, n: PERG[p.k][0] + q, h: '<p>Use na tela Invocar.</p>', cls: 'Pergaminho' };
    case 'farol': return { o: { t: 'farol', cor: '#ffcf4a' }, cor: '#ffcf4a', r: 3, n: `Pedaço do Pergaminho do Farol${q}`, h: '<p>Com 200 pedaços você escolhe uma fera 5 estrelas de fogo, água ou vento.</p>', cls: 'Pergaminho' };
    case 'peca': return { o: { t: 'peca', cor: COR_EL[FERAS[p.k].el], img: FERAS[p.k].img }, r: FERAS[p.k].e - 1, n: `Peça de ${FERAS[p.k].n}${q}`, h: `<p>${typeof custoPecas === 'function' && typeof S === 'object' && S ? `Você tem ${S.pecas[p.k] || 0} de ${custoPecas(p.k)} para chamar esta fera.` : 'Junte peças para chamar esta fera.'}</p>`, cls: 'Peça' };
    case 'cristal': return { o: { t: 'cristal', cor: '#5fd8ff' }, r: 2, n: `${milhar(p.n)} cristais`, h: '', cls: 'Moeda' };
    case 'energia': return { o: { t: 'cristal', cor: '#ffd23e' }, cor: '#ffd23e', r: 2, n: `${milhar(p.n)} de energia`, h: '<p>Já entrou na sua conta. Pode passar do máximo.</p>', cls: 'Energia' };
    case 'essencia': return { o: { t: 'essencia', cor: '#7de0a0' }, r: 1, n: `${milhar(p.n)} ${p.n > 1 ? 'essências' : 'essência'}`, h: '<p>Servem para despertar feras.</p>', cls: 'Moeda' };
    case 'lumestre': return { o: { t: 'lumestre', cor: '#ffcf6a' }, cor: '#ffcf6a', r: 4, n: `Lumestre${q}`, h: '<p>Gaste 1 para subir um nível de uma habilidade, à sua escolha.</p>', cls: 'Lanterna mestra' };
    case 'recomeco': return { o: { t: 'gema', cor: '#7ff0d8' }, cor: '#7ff0d8', r: 4, n: `Pedra do Recomeço${q}`, h: '<p>Sorteia de novo os atributos secundários de uma runa +12. Você compara e escolhe com qual ficar.</p>', cls: 'Pedra rara' };
    case 'xpdobro': return { o: { t: 'lumestre', cor: '#ffcf6a' }, cor: '#ffcf6a', r: 3, n: `XP em Dobro por ${p.n} horas`, h: '<p>Já está valendo, em tempo real.</p>', cls: 'Treino' };
    case 'fera': return { fera: { ...FERAS[p.k].v, el: FERAS[p.k].el }, r: FERAS[p.k].e - 1, n: FERAS[p.k].n, h: `<p>${FERAS[p.k].lore}</p>`, cls: 'Fera', id: p.k };
    default: return { o: { t: 'cent', cor: '#ffb347' }, r: 0, n: `${milhar(p.n)} centelhas`, h: '', cls: 'Moeda' };
  }
}
const COR_EL = { fogo: '#ff5a26', agua: '#2f9bff', vento: '#59c94a', luz: '#ffd23e', escuridao: '#8d49e8' };
const ivEstrelas = n => `<span class="iv-ests" role="img" aria-label="${n} estrelas">${[...Array(n)].map((_, i) => `<svg class="i" style="animation-delay:${i * 60}ms" aria-hidden="true"><use href="#i-estrela"/></svg>`).join('')}</span>`;

/* mostra um por um o que importa; moedas e experiência ficam no placar */
async function cenaPremios(lista) {
  const vs = lista.filter(p => !['cent', 'xp', 'essencia', 'mare', 'eclipse'].includes(p.t) && !(p.t === 'cristal' && p.n < 100)); if (!vs.length) return;
  try {
    const c = await cAbre(); if (!c) return;
    for (let i = 0; i < vs.length; i++) {
      const v = retratoPremio(vs[i]), ult = i === vs.length - 1; cLegenda(''); c.ar.limpa(); c.ar.zera(); c.ar.escurece(.78, 260); c.ar.vel = 1; c.toque = () => cCorre(c);
      $('#raio').style.setProperty('--r', v.cor || RAR[v.r][1]);
      let foto = ''; if (v.fera) { if (!await cFera(c, v.fera, v.r + 1) && C === c) foto = `<div class="iv-foto">${carta(v.id)}</div>`; } else await c.ar.presenteia(v.o, v.r);
      if (C !== c) return; c.ar.vel = 1; c.toque = () => ACC.cVai();
      const it = vs[i].item, eq = it && !vs[i].vendida && (vs[i].t === 'runa' || vs[i].t === 'arte');
      cLegenda(`<div class="premio">${foto}<small>${v.fera ? '' : v.cor ? v.cls : v.cls + ', ' + RAR[v.r][0].toLowerCase()}</small><h2>${v.n}</h2>${v.fera ? ivEstrelas(v.r + 1) : ''}${v.h}<div class="lin">${eq ? `<button class="bt oco" data-a="cVai vende">Vender ${ic('cent')} ${milhar(vende(it))}</button>` : ''}<button class="bt luz" data-a="cVai">${ult ? 'Continuar' : `Próximo (${vs.length - i - 1})`}</button>${vs.length - i > 2 ? '<button class="bt oco" data-a="cVai pula">Pular</button>' : ''}</div></div>`);
      let r; do r = await cEspera(c); while (r === 'vende' && eq && C === c && await vendeItem(it.i) === false); if (r === 'pula' || C !== c) break;
    }
  } catch (e) { console.error(e); }
  cFecha();
}
async function cFera(c, v, est) { const a = await cEntra(c, v); if (!a || C !== c) return null; c.a = a; await c.ar.surge(a, est); return a; }

/* invocação: o pergaminho desce, a pessoa rompe o lacre, a energia cresce, os raios contam as estrelas e a fera surge.
   rs: [{ id, nova, garantida, ganho? }] na ordem do sorteio. ganho: texto opcional do que a repetida deu na hora */
const TEMA_CENA = { fogo: 'fogo', agua: 'mar', vento: 'mata', total: 'farol', estrelado: 'topo', farol: 'farol' }, COR_EST = { 3: '#6fb4ff', 4: '#ffc92e', 5: '#c07bff' };
const ivRepetida = r => { const f = r.ganho ? 0 : S.feras.find(x => x.i === r.i) || S.feras.findLast(x => x.id === r.id); return r.ganho || (f ? 'Você decide a seguir: guardar, skill up, material, pontos ou soltar.' : 'Dá para usar as duas na mesma equipe.'); };
const ivMelhor = rs => rs.reduce((m, r, i) => { const p = x => FERAS[x.id].e * 10 + (PAR.includes(FERAS[x.id].el) ? 4 : 0) + (x.nova ? 2 : 0); return p(r) > p(rs[m]) ? i : m; }, 0);
async function cenaInvoca(tipo, rs) {
  if (!rs.length) return; const varias = rs.length > 1, nome = PERG[tipo] ? PERG[tipo][0] : 'Pergaminho do Farol', s = SIMBOLO[tipo] || SIMBOLO.mistico; let visto = false;
  const topo = i => cTopo(varias ? `<div class="iv-pontos" role="img" aria-label="${i + 1} de ${rs.length}">${rs.map((r, k) => `<i class="${k < i ? 'e' + FERAS[r.id].e : k === i ? 'aqui' : ''}"></i>`).join('')}</div><button data-a="cTudo">Ver todas</button>` : '<button data-a="cPula">Pular</button>');
  try {
    const c = await cAbre(TEMA_CENA[tipo] || 'topo'); if (!c) return; const ar = c.ar, R = $('#raio'); R.classList.add('iv');
    ar.escurece(.7, 500); ar.tema(tipo); R.style.setProperty('--r', s.cor);
    let entra = cEntra(c, { ...FERAS[rs[0].id].v, el: FERAS[rs[0].id].el }); const desce = ar.presenteia({ t: 'perg', k: tipo }, 1);
    /* sinal raro e sincero: só aparece quando há mesmo 5 estrelas, e nem sempre */
    if (rs.some(r => FERAS[r.id].e > 4) && Math.random() < .25) ar.espera(1200).then(() => ar.vivo && !c.rompeu && ar.presagia(1));
    cLegenda(`<div class="premio"><span class="iv-emb">${simbolo(tipo)}</span><h2>${nome}</h2><p>${varias ? rs.length + ' invocações' : s.n}</p><div class="lin"><button class="bt luz" data-a="cVai">Romper o lacre</button></div></div>`);
    c.toque = () => ACC.cVai(); if (await cEspera(c) === 'fecha' || C !== c) return; c.rompeu = 1; cLegenda(''); topo(-1); c.toque = () => cCorre(c); await desce; if (C !== c) return; await ar.rompe(tipo); if (C !== c) return;
    for (let i = 0; i < rs.length && !c.tudo; i++) {
      const r = rs[i], b = FERAS[r.id], falta = rs.length - i - 1, rapido = varias && rs.length > 3 ? 1 : 0; topo(i); cLegenda(''); c.toque = () => cCorre(c); if (i) ar.vel = 1;
      if (i) { ar.limpa(); ar.zera(); ar.escurece(.7, 160); ar.tema(tipo); R.style.setProperty('--r', s.cor); entra = cEntra(c, { ...b.v, el: b.el }); }
      await ar.anuncia(b.e, { rapido, k: tipo }); if (C !== c) return; const a = c.a = await entra; if (C !== c) return; if (c.tudo) break; R.style.setProperty('--r', COR_EST[b.e]);
      if (a) await ar.surge(a, b.e, true, { rapido }); else { ar.tiraObjeto(); ar.zera(); } if (C !== c) return; if (c.tudo) break;
      ar.vel = 1; visto = true; const foto = a ? '' : `<div class="iv-foto">${carta(r.id)}</div>`, selo = r.nova ? '<span class="iv-selo novo">Fera nova</span>' : `<span class="iv-selo rep">Repetida</span>`;
      if (varias) {
        const para = b.e > 4; cLegenda(`<div class="iv-nome">${foto}${ivEstrelas(b.e)}<h2>${b.n}</h2><small><span class="${b.el}">${ic(b.el)} ${EL[b.el]}</span></small>${selo}${para ? `<div class="lin" style="margin-top:8px"><button class="bt luz" data-a="cVai">${falta ? `Próxima (${falta})` : 'Ver quem veio'}</button></div>` : ''}</div>`);
        if (para) { c.toque = () => ACC.cVai(); const x = await cEspera(c); if (x === 'fecha' || C !== c) return; } else await ar.espera(b.e > 3 ? 1150 : 620);
      } else {
        cTopo(''); c.toque = () => a && ACC.cGolpe(); cLegenda(`<div class="premio">${foto}${selo}<h2>${b.n}</h2><div>${ivEstrelas(b.e)}</div><div><span class="${b.el}">${ic(b.el)} ${EL[b.el]}</span>, ${PAPEL[b.papel]}${r.garantida ? ', pela garantia' : ''}</div><p>${r.nova ? b.lore : ivRepetida(r)}</p><div class="lin">${a ? '<button class="bt oco" data-a="cGolpe">Ver ataque</button>' : ''}<button class="bt luz" data-a="cVai">Continuar</button></div></div>`);
        await cEspera(c); if (C !== c) return;
      }
      if (C !== c) return;
    }
    if (varias) { await ivQuadro(c, rs); visto = true; }
  } catch (e) { console.error(e); visto = visto && !varias; }
  cFecha();
  if (!visto) folha(`<div class="corpo"><h2>Quem veio</h2><div class="grade">${rs.map(r => carta(r.id, { marca: r.nova ? 'Nova' : '' })).join('')}</div><div class="lin"><button class="bt luz" data-a="fecha">Fechar</button></div></div>`);
}
/* quadro final: a melhor fera viva em cena e todas embaixo; tocar em uma troca quem aparece */
async function ivQuadro(c, rs) {
  const m = ivMelhor(rs), novas = rs.filter(r => r.nova).length, cabe = rs.length > 5 ? 5 : rs.length; c.ar.vel = 1; cTopo(''); c.ar.limpa(); let aqui = -1;
  const cab = i => { const r = rs[i], b = FERAS[r.id]; return `<div>${ivEstrelas(b.e)}</div><h2>${b.n}</h2><p><span class="${b.el}">${ic(b.el)} ${EL[b.el]}</span>, ${PAPEL[b.papel]}. ${r.nova ? '<b>Fera nova!</b>' : ivRepetida(r)}</p>`; };
  cLegenda(`<div class="iv-quadro"><div class="iv-nome" id="ivCab" aria-live="polite"></div><div class="iv-grade" style="--n:${cabe}">${rs.map((r, i) => `<button class="iv-c e${FERAS[r.id].e} ${i === m ? 'melhor' : ''}" style="--i:${i}" data-a="cMostra ${i}" aria-label="${FERAS[r.id].n}, ${FERAS[r.id].e} estrelas${r.nova ? ', nova' : ''}">${retrato(r.id)}${r.nova ? '<span class="n">Nova</span>' : ''}${estrelas(FERAS[r.id].e)}</button>`).join('')}</div><div class="lin"><button class="bt luz" data-a="cVai">Continuar</button></div><small class="fraco">${novas ? `${novas} ${novas > 1 ? 'feras novas' : 'fera nova'} na coleção` : 'Nenhuma fera nova desta vez'}</small></div>`);
  c.mostra = i => { if (i === aqui || C !== c || !rs[i]) return; aqui = i; const b = FERAS[rs[i].id]; $('#raio').style.setProperty('--r', COR_EST[b.e]); const e = $('#ivCab'); if (e) e.innerHTML = cab(i); document.querySelectorAll('#raio .iv-c').forEach((x, k) => x.setAttribute('aria-pressed', k === i)); c.ar.palanque({ ...b.v, el: b.el }, b.e).then(a => { if (a) c.a = a; }).catch(e => console.error(e)); };
  c.toque = () => c.a && c.a.vivo && ACC.cGolpe(); c.mostra(m); await cEspera(c); c.mostra = null;
}
/* a fera mostra o golpe no próprio lugar */
ACC.cGolpe = function () { const c = C, a = c && c.a; if (a && c.ar.atores.includes(a)) cPose(c.ar, a); };
let poseN = 0;
async function cPose(ar, a, qual) {
  const n = ['Atk1', 'Atk2', 'Cast', 'Win'], x = qual || n[poseN++ % n.length], d = a.toca(x, .1, true); ar.clarao(a.raiz.position, a.v.el, 26);
  await ar.espera(d * .4); if (x === 'Atk1') ar.corte(a.centro().add({ x: 0, y: 0, z: .7 }), a.v.el, 0, 2.4); else if (x === 'Atk2') { ar.estouro(a.centro(), a.v.el, 50, 5); ar.onda(a.raiz.position, a.v.el, 5); } else ar.aura(a, a.v.el);
  await ar.espera(d * .6); if (ar.vivo && a.vivo) a.toca('Idle', .2);
}
/* despertar e habilidade nova usam a mesma cena, com a própria fera */
async function cenaFera(f, titulo, texto, estr = 5) {
  try {
    const b = FERAS[f.id], c = await cAbre({ fogo: 'fogo', agua: 'mar', vento: 'mar', luz: 'topo', escuridao: 'topo' }[b.el]); if (!c) return; $('#raio').style.setProperty('--r', RAR[4][1]); c.ar.escurece(.6, 400); c.toque = () => cCorre(c);
    const nasce = titulo === 'Despertou', a = await cFera(c, { ...b.v, el: b.el, desp: nasce ? 0 : f.desp }, estr); if (C !== c) return;
    if (a && nasce && c.ar.despertaFera) { if (globalThis.SOM) SOM.surge(5); try { await c.ar.despertaFera(a); } catch (e) { console.warn(e); } if (C !== c) return; } c.ar.vel = 1; c.toque = () => a && ACC.cGolpe();
    cLegenda(`<div class="premio">${a ? '' : `<div class="iv-foto">${carta(f.id)}</div>`}<small>${titulo}</small><h2>${f.desp ? `${b.n}, ${b.ep}` : b.n}</h2>${texto}<div class="lin">${a ? '<button class="bt oco" data-a="cGolpe">Ver ataque</button>' : ''}<button class="bt luz" data-a="cVai">Continuar</button></div></div>`);
    await cEspera(c);
  } catch (e) { console.error(e); }
  cFecha();
}

/* vitrine da ficha: a fera viva dentro da folha */
let VT = null;
async function vitrine(alvo, f) {
  fechaVitrine(); const v = VT = {}, M = await palco.catch(() => null); if (!M || VT !== v || !alvo.isConnected) return;
  const b = FERAS[f.id]; v.ar = new M.Arena(alvo, { cena: { fogo: 'fogo', agua: 'mar', vento: 'mata', luz: 'farol', escuridao: 'topo' }[b.el], modo: 'vitrine' });
  const a = await v.ar.entra({ ...b.v, el: b.el, desp: f.desp }); if (!a || VT !== v) return; v.a = a; a.flash.value = 1; v.ar.onda(a.raiz.position, b.el, 4);
}
function fechaVitrine() { const v = VT; VT = null; if (v && v.ar) v.ar.fecha(); }
