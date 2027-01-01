/* mais-loja: ofertas do dia, aviso do que falta na Loja de Troca, resumo da invocação, invocar sem animação e trava de toque duplo.
   Nomes daqui começam com lj (funções), LJ_ (tabelas) e lj- (classes). Não há campo novo no progresso: a compra do dia usa S.loja.hoje. */

/* ---------- regras (sem tela) ---------- */
/* três ofertas por dia, uma de cada grupo, sorteadas pela data: recarregar não muda. Cada uma só uma vez por dia.
   antes: preço do MESMO item fora da oferta. Centelhas não viram cristais em lugar nenhum, então não há volta com lucro */
const LJ_DIA = [
  { od_energia: () => ({ n: '40 de energia', antes: LOJA.energia40.custo.cristal, custo: { cristal: 20 }, pr: { t: 'energia', k: '', n: 40 } }),
    od_energia2: () => ({ n: '100 de energia', antes: LOJA.energia100.custo.cristal, custo: { cristal: 45 }, pr: { t: 'energia', k: '', n: 100 } }),
    od_xp: () => ({ n: 'XP em Dobro por 12 horas', d: 'Outro igual soma o tempo.', antes: LOJA.xp12.custo.cristal, custo: { cristal: 45 }, pr: { t: 'xpdobro', k: '', n: 12 } }) },
  { od_essencia: () => ({ n: '8 essências', d: 'Servem para despertar feras.', custo: { cent: 900 }, pr: pzE(8) }),
    od_peca3: r => { const id = pzUm(pzFeras(3, [...TRIO, ...PAR]), r); return { n: `5 peças de ${FERAS[id].n}`, d: 'Fera de 3 estrelas.', custo: { cent: 500 }, pr: { ...pzPc(5), k: id } }; },
    od_peca4: r => { const id = pzUm(pzFeras(4, [...TRIO, ...PAR]), r); return { n: `5 peças de ${FERAS[id].n}`, d: 'Fera de 4 estrelas.', custo: { cent: 1200 }, pr: { ...pzPc(5), k: id } }; } },
  { od_mistico: () => ({ n: 'Pergaminho místico', antes: LOJA.mistico.custo.cristal, custo: { cristal: 250 }, pr: pzP('mistico') }),
    od_elemento: r => { const el = pzUm(TRIO, r); return { n: PERGAMINHOS[el].n, antes: LOJA.elemental.custo.cristal, custo: { cristal: 210 }, pr: pzP(el) }; },
    od_peca5: r => { const id = pzUm(pzFeras(5, TRIO), r); return { n: `5 peças de ${FERAS[id].n}`, d: 'Fera de 5 estrelas.', custo: { cristal: 85 }, pr: { ...pzPc(5), k: id } }; },
    od_centelha: () => ({ n: '1.500 centelhas', d: 'Servem para melhorar runas, armas e relíquias.', custo: { cristal: 60 }, pr: pzC(1500) }) }
];
for (const g of LJ_DIA) for (const k in g) OFERTAS_DIA[k] = 1;
/* sorteio fixo por texto: a mesma data dá sempre o mesmo resultado */
function ljSorteio(txt) {
  let s = 2166136261; for (const c of txt) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const ljOfertasDe = dia => { const r = ljSorteio('dia ' + dia); return LJ_DIA.map(g => { const k = pzUm(Object.keys(g), r); return { k, dia: 1, max: 1, ...g[k](r) }; }); };
ofertasDia = S => { viraDia(S); return ljOfertasDe(S.dia.d); };

/* quantos pontos dariam, hoje, as repetidas livres: as mesmas da tela Repetidas, menos as que usam runa ou equipamento */
function ljPontosLivres(moeda) {
  const l = copias().filter(f => !motivoFica(S, f) && pontosDe(f).moeda === moeda);
  return { n: l.reduce((a, f) => a + pontosDe(f).n, 0), feras: l.length };
}
/* média real de 5 estrelas contando a garantia: a cada quantos pergaminhos vem uma */
const ljMedia5 = tipo => { const P = PERGAMINHOS[tipo], p = P.fatias.filter(f => f.e === 5).reduce((a, f) => a + f.p, 0) / 100; return P.garante ? (1 - (1 - p) ** P.garante) / p : 1 / p; };

/* ---------- textos ---------- */
/* o que falta para um item da Loja de Troca. curto: uma linha, para a prateleira */
function ljFalta(x, curto) {
  const falta = x.custo - x.saldo; if (falta <= 0) return x.motivo;
  const tem = ljPontosLivres(x.moeda), resto = falta - tem.n, nome = MOEDA_TROCA[x.moeda], um = falta === 1;
  const livres = !tem.n ? '' : ` ${tem.feras > 1 ? `Suas ${tem.feras} repetidas livres valem` : 'Sua repetida livre vale'} ${milhar(tem.n)}: ${resto <= 0 ? 'trocando, já dá.' : `trocando, ${resto > 1 ? 'faltariam' : 'faltaria'} ${milhar(resto)}.`}`;
  const base = `${um ? 'Falta' : 'Faltam'} ${milhar(falta)} ${um ? nome.replace('Pontos', 'Ponto') : nome}.`;
  if (curto) return base + livres;
  const q = [5, 4, 3].map(e => `<b>${milhar(Math.ceil(falta / PONTOS_FERA[e]))}</b> de ${e} estrelas`);
  return `<b>${base}</b>${livres} Isso equivale a ${q[0]}, ${q[1]} ou ${q[2]}, ${x.moeda === 'eclipse' ? 'de luz ou escuridão' : 'de fogo, água ou vento'}.`;
}
const ljGarante = k => { const g = faltaGarantia(S, k); return g === null ? '' : g === 1 ? 'O próximo deste pergaminho é 5 estrelas, com certeza.' : `5 estrelas garantido em até ${g} deste pergaminho.`; };

/* ---------- repetidas comuns de uma vez ---------- */
/* só as simples que acabaram de chegar: 3 estrelas de fogo, água ou vento, sem treino. O jogador confirma */
const ljComuns = () => filaR.map(acha).filter(f => f && FERAS[f.id].e === 3 && !cuidadosCom(f).vezes && !motivoFica(S, f));
const ljBtComuns = () => { const n = ljComuns().length; return n > 1 ? `<button class="bt" data-a="ljComuns">Trocar as ${n} comuns ${ic('mare')} ${n}</button>` : ''; };

/* ---------- resumo sem animação ---------- */
const ljPeso = r => FERAS[r.id].e * 10 + (PAR.includes(FERAS[r.id].el) ? 4 : 0) + (r.nova ? 2 : 0);
const ljOrdem = rs => rs.map((r, i) => ({ r, i })).sort((a, b) => ljPeso(b.r) - ljPeso(a.r) || a.i - b.i);
function ljPlacar(k, rs) {
  const c = e => rs.filter(r => FERAS[r.id].e === e).length, novas = rs.filter(r => r.nova).length, rep = rs.length - novas, g = k === 'farol' ? '' : ljGarante(k), certa = rs.some(r => r.garantida);
  return `<div class="lj-placar">${[5, 4, 3].map(e => c(e) ? `<span class="lj-e${e}"><b>${c(e)}</b>${estrelas(e)}</span>` : '').join('')}${novas ? `<span class="lj-nova"><b>${novas}</b>${novas > 1 ? 'novas' : 'nova'}</span>` : ''}${rep ? `<span><b>${rep}</b>${rep > 1 ? 'repetidas' : 'repetida'}</span>` : ''}</div>${certa || g ? `<p class="lj-gar">${certa ? 'A garantia valeu desta vez. ' : ''}${g}</p>` : ''}`;
}
let ljUltimo = null;
function ljResumo(k, rs) {
  ljUltimo = { k, rs }; filaR = rs.filter(r => !r.nova && acha(r.i)).map(r => r.i); const n = filaR.length, tem = S.teste ? 10 : S.perg[k] || 0, mais = rs.length > 1 ? Math.min(10, tem) : Math.min(1, tem);
  folha(`<div class="corpo lj-res"><h2>${rs.length > 1 ? `Vieram ${rs.length} feras` : 'Quem veio'}</h2>${ljPlacar(k, rs)}
  <div class="grade">${ljOrdem(rs).map(({ r }) => { const b = FERAS[r.id], f = acha(r.i); return carta(r.id, { a: !f ? '' : r.nova ? `ficha ${r.i} status` : `dest ${r.i}`, c: `lj-c ${r.nova ? 'lj-n' : 'lj-r'} ${b.e > 4 ? 'lj-top' : ''}`, marca: r.nova ? 'Nova' : '', sub: r.nova ? 'Ver a ficha' : f ? 'Repetida: decidir' : 'Repetida' }); }).join('')}</div>
  ${n ? '<p class="fraco">Repetidas ficam na sua coleção até você decidir.</p>' : ''}<div class="solta lin">${ljBtComuns()}${n ? `<button class="bt" data-a="chegou">${n > 1 ? `Decidir as ${n} repetidas` : 'Decidir a repetida'}</button>` : ''}${mais ? `<button class="bt oco" data-a="invocar ${k} ${mais}">Invocar mais ${mais}</button>` : ''}<button class="bt luz" data-a="fecha">Continuar</button></div></div>`);
  som('premio'); travaToque(700);
}
/* preferência do aparelho, fora do progresso */
const ljChave = () => (CHAVES.dicas || 'farol-dicas') + '-semcena';
const ljSemCena = () => { try { return localStorage.getItem(ljChave()) === '1'; } catch { return false; } };

/* ---------- loja ---------- */
function ljLoja(antes, k) {
  if (k) return antes(k);
  const d8 = (8 - agoraPremios().getDay()) % 7 || 7, volta = d8 > 1 ? `em ${d8} dias` : 'amanhã', m = Math.ceil(ateVirar() / 6e4), falta = m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
  const NOME = { cristal: ['cristal', 'cristais'], cent: ['centelha', 'centelhas'] };
  const linha = ([k, x]) => {
    const r = lojaRestam(S, k), [mo, c] = Object.entries(x.custo)[0], cheio = x.pr.t === 'farol' && !emDev(S) && S.farol + x.pr.n > FAROL_MAX, pobre = S[mo] < c, pode = r && !pobre && !cheio, dif = c - S[mo];
    const pc = x.pr.t === 'peca' && x.pr.k ? ` Você tem ${S.pecas[x.pr.k] || 0} de ${custoPecas(x.pr.k)} peças.` : '';
    return `<div class="missao of ${r ? '' : 'lj-fim'}"><span class="medalha">${icPremio(x.pr)}</span>${x.antes && r ? `<em class="lj-desc">-${Math.round((1 - c / x.antes) * 100)}%</em>` : ''}<div><b>${x.n}</b>${x.d ? `<p>${x.d}</p>` : ''}<small>${cheio ? 'Você já tem os 200 pedaços: use antes de comprar.' : r ? `${r > 1 ? 'Restam' : 'Resta'} ${r} de ${x.max} ${x.dia ? 'hoje' : 'nesta semana'}.${pc}` : `Esgotado. Volta ${x.dia ? 'à meia-noite' : volta}.`}</small>${r && !cheio && pobre ? `<small class="lj-falta">${dif > 1 ? 'Faltam' : 'Falta'} ${milhar(dif)} ${NOME[mo][+(dif > 1)]}.</small>` : ''}</div><button class="bt" data-a="${x.escolha ? 'loja' : 'compra'} ${k}" ${pode ? '' : 'disabled'} aria-label="Comprar ${x.n} por ${c} ${NOME[mo][1]}${x.antes ? `, antes ${x.antes}` : ''}">${x.antes ? `<s>${milhar(x.antes)}</s> ` : ''}${ic(mo)} ${milhar(c)}</button></div>`; };
  const parte = g => Object.entries(LOJA).filter(([, x]) => x.g === g).map(linha).join(''), of = l => l.map(o => linha([o.k, o])).join('');
  folha(`<div class="corpo"><h2>Loja</h2>${abasLoja('loja')}<div class="saldo"><span class="moeda">${ic('cristal')}${emDev(S) ? '∞' : milhar(S.cristal)} cristais</span><span class="moeda">${ic('cent')}${emDev(S) ? '∞' : milhar(S.cent)}</span><span class="moeda">${ic('energia')}${enTxt()}</span></div><p>Tudo se compra com moedas ganhas jogando.</p>
  ${dobroHtml()}<h3>Ofertas de hoje<small class="lj-rel">Trocam em ${falta}</small></h3>${of(ofertasDia(S))}<h3>Ofertas da semana<small class="lj-rel">Trocam ${volta}</small></h3>${of(ofertasSemana(S))}<h3>Energia<small class="lj-rel">Volta à meia-noite</small></h3>${parte('energia')}<h3>Treino e runas</h3>${parte('treino')}<h3>Pergaminhos e Lumestre<small class="lj-rel">Voltam ${volta}</small></h3>${parte('perg')}<h3>Peças de feras<small class="lj-rel">Voltam ${volta}</small></h3>${parte('peca')}</div>`);
}

/* ---------- chances e histórico ---------- */
function ljChances(antes, k) {
  antes(k); const c = $('#folha .corpo'); if (!c || !pzTem(PERGAMINHOS, k)) return; const P = PERGAMINHOS[k], m = ljMedia5(k).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  c.insertAdjacentHTML('beforeend', `<div class="bloco"><h3>Garantia</h3><p>${P.garante ? `Se ${P.garante - 1} seguidos não trouxerem 5 estrelas, o de número ${P.garante} traz. A conta volta ao começo quando vem uma de 5 estrelas. ${ljGarante(k)}` : 'Este pergaminho não tem garantia: vale só a chance acima.'}</p><p>Em média, uma fera de 5 estrelas a cada ${m} pergaminhos${P.garante ? ', já contando a garantia' : ''}.</p></div><div class="lin"><button class="bt luz" data-a="fecha">Voltar</button></div>`);
}
function ljHist(k) {
  const tipos = [...new Set(S.hist.map(x => x.k))]; if (!tipos.includes(k)) k = '';
  const h = k ? S.hist.filter(x => x.k === k) : S.hist, c = [3, 4, 5].map(e => h.filter(x => FERAS[x.id].e === e).length), u = h.findIndex(x => FERAS[x.id].e === 5);
  folha(`<div class="corpo"><h2>Últimas invocações</h2>${h.length ? `${tipos.length > 1 ? `<div class="lin">${['', ...tipos].map(x => `<button class="bt ${x === k ? 'luz' : 'oco'}" aria-pressed="${x === k}" data-a="historico ${x}">${x ? PERG_CURTO[x] : 'Todos'}</button>`).join('')}</div>` : ''}<p>${h.length > 1 ? `${h.length} guardadas` : 'A última'}, da mais nova para a mais antiga. O jogo guarda ${HIST_MAX}.</p><div class="lin">${c.map((n, i) => `<span>${estrelas(i + 3)} ${n} (${pct1(n / h.length)})</span>`).join('')}</div>
  <p>${u < 0 ? 'Nenhuma de 5 estrelas nesta lista.' : u ? `A última de 5 estrelas veio há ${u} ${u > 1 ? 'invocações' : 'invocação'}.` : 'A mais nova é de 5 estrelas.'} ${k ? ljGarante(k) : ''}</p><div class="histI">${h.map(x => `<div class="e${FERAS[x.id].e}"><span class="mini1">${retrato(x.id)}</span><span><b>${FERAS[x.id].n}</b><small>${estrelas(FERAS[x.id].e)} ${PERG_CURTO[x.k]}${x.g ? ', pela garantia' : ''}</small></span><small>${new Date(x.t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</small></div>`).join('')}</div>` : '<p>Nenhuma ainda. As próximas aparecem aqui.</p>'}<div class="lin"><button class="bt luz" data-a="fecha">Voltar</button></div></div>`);
}

/* ---------- toque duplo ---------- */
/* enquanto um gasto não termina, nenhum outro começa, mesmo que o segundo toque caia em outro botão. Libera sozinho se algo se perder */
const LJ_GASTA = ['invocar', 'compra', 'compraT', 'junta', 'usaF', 'trocaVai', 'soltaVai', 'destino', 'ljComuns'];
let ljVez = 0, ljDesde = -1e9, ljAberto = false;
const ljOcupado = () => { const t = performance.now() - ljDesde; return t < 700 || (ljAberto && (t < 1500 || !!C || $('#certeza').open)); };
const ljTranca = f => async function (...a) {
  if (ljOcupado()) return; const v = ++ljVez; ljDesde = performance.now(); ljAberto = true;
  try { return await f(...a); } finally { if (v === ljVez) ljAberto = false; }
};

/* ---------- ligar tudo depois que as telas existem (em regras.html não há telas) ---------- */
function ljLiga() {
  if (typeof AC !== 'object' || typeof cenaInvoca !== 'function') return;
  const loja0 = verLoja, chances0 = chances, invocar0 = tInvocar, cena0 = cenaInvoca, quadro0 = ivQuadro;
  verLoja = k => ljLoja(loja0, k); AC.loja = k => verLoja(k);
  AC.chances = k => ljChances(chances0, k); AC.historico = ljHist;
  AC.ljComuns = async () => { const l = ljComuns().map(f => f.i); if (l.length) await porPontos(l, () => filaR.length ? verChegou() : fecha()); };
  AC.ljPref = () => { const on = !ljSemCena(); try { localStorage.setItem(ljChave(), on ? '1' : '0'); } catch { } desenha(); avisa(on ? 'Invocar mostra o resultado na hora' : 'Invocar mostra a animação'); };

  /* tela de invocar: liga e desliga a animação, e diz quando não há garantia */
  tInvocar = function () {
    const h = invocar0(), on = !ljSemCena(), sem = pgSel !== 'farol' && PERGAMINHOS[pgSel] && !PERGAMINHOS[pgSel].garante ? '<small class="fraco">Este pergaminho não tem garantia de 5 estrelas.</small>' : '';
    return h.replace('<button class="liga" data-a="historico">', `<button class="liga" role="switch" aria-checked="${on}" data-a="ljPref">Animação: ${on ? 'ligada' : 'desligada'}</button>$&`).replace(/<div class="lin">(?![\s\S]*<div class="lin">)/, sem + '$&');
  };

  /* a cena, com um jeito de pular tudo antes de romper o lacre */
  cenaInvoca = async function (k, rs) {
    aoFechar = null; if (!rs.length) return;
    if (ljSemCena()) return ljResumo(k, rs);
    ljUltimo = { k, rs }; let pulou; const pula = new Promise(ok => pulou = ok), cena = cena0(k, rs), minha = C, R = $('#raio');
    if (minha && !R.hidden) { const b = Object.assign(document.createElement('button'), { className: 'lj-pula', textContent: 'Pular animação' }); b.addEventListener('click', e => { e.stopPropagation(); if (C === minha && performance.now() - minha.t > 500) pulou('pulou'); }); R.append(b); }
    if (await Promise.race([cena, pula]) !== 'pulou') return;
    if (C === minha) cFecha(); cena.catch(() => { }); ljResumo(k, rs);
  };
  /* quadro final da 10x: raras e novas na frente, com a contagem e a garantia */
  ivQuadro = function (c, rs) {
    const p = quadro0(c, rs), q = $('#raio .iv-quadro'); if (!q || !ljUltimo || ljUltimo.rs !== rs) return p;
    ljOrdem(rs).forEach(({ r, i }, n) => { const b = q.querySelectorAll('.iv-c')[i]; b.style.order = n; b.style.setProperty('--i', n); if (!r.nova) b.classList.add('lj-rep'); });
    const f = q.querySelector('small.fraco:last-child'); if (f) f.outerHTML = ljPlacar(ljUltimo.k, rs);
    return p;
  };

  for (const k of LJ_GASTA) if (AC[k]) AC[k] = ljTranca(AC[k]);
  UMA_VEZ.add('ljComuns').add('ljPref');
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.lj-placar{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.lj-placar>span{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:14px;font-weight:800;font-size:15px;color:#f6ecdc;background:#0a1f3bd9;box-shadow:inset 0 0 0 1.5px #79c4b680}.lj-placar b{font-size:20px;line-height:1}
.lj-placar .lj-e5{box-shadow:inset 0 0 0 2px #c07bff,0 0 14px #a02cff88}.lj-placar .lj-e4{box-shadow:inset 0 0 0 2px #ffc92e}.lj-placar .lj-nova{background:#ffd23e;color:#2b1a05;box-shadow:none}
.lj-gar{text-align:center;font-weight:700;margin:0}
.lj-res .lj-n{outline:3px solid #ffd23e;outline-offset:1px}.lj-res .lj-top{box-shadow:0 0 0 2.5px #c07bff,0 0 22px 5px #a02cffaa}.lj-res .lj-r:not(.lj-top)>img,.iv-c.lj-rep.e3 img{filter:saturate(.55) brightness(.78)}
.lj-pula{position:absolute;z-index:4;right:12px;top:max(12px,env(safe-area-inset-top));min-height:44px;padding:8px 18px;border-radius:22px;font-weight:800;font-size:16px;color:#f6ecdc;background:#120d16b8;box-shadow:inset 0 0 0 1.5px #f6ecdc55}.iv-topo:not(:empty)~.lj-pula{display:none}
#folha h3 .lj-rel{float:right;font:700 15px/1.6 var(--txt,inherit);color:var(--fraco)}
.lj-desc{position:absolute;top:10px;right:10px;padding:2px 8px;border-radius:9px;font-style:normal;font-weight:800;font-size:14px;background:#ffd23e;color:#2b1a05}.lj-falta{color:var(--luz2);font-weight:700}.lj-fim{opacity:.6}
@media(max-width:560px){.lj-res .solta.lin{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lj-res .solta.lin .bt{width:auto;min-width:0;padding:8px 6px;font-size:16px}.lj-res .solta.lin .bt.luz:last-child:nth-child(odd){grid-column:1/-1}}` }));
  if (tela === 'invocar') desenha();
}
if (typeof document === 'object') document.addEventListener('DOMContentLoaded', ljLiga);
