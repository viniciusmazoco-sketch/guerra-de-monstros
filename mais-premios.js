/* mais-premios: presença de 28 dias, missão da semana com escolha, entregas, conquistas por marcos e bônus por região.
   Tudo entra na lista de missoes(S) e sai por pegaMissao(S, id), uma vez só. Prefixo: mp.
   Campos novos no progresso: marcos { trilha: quantos níveis já recebidos } e tot { contador: total da vida toda }. */

/* ---------- prêmio: fera de reforço ---------- */
/* fera de 3 estrelas de nascença que já chega com mais estrelas: serve de material para evoluir ou de melhoria de habilidade.
   Solta, trocada ou de treino vale como a de 3 estrelas que é, então não dá lucro em troca nenhuma */
const mpRef = (est, k, n = 1) => Array.from({ length: n }, () => ({ t: 'fera', k: 'nv_' + k, n: 1, est }));
entrega = (base => function (S, p, rnd) {
  const r = base(S, p, rnd); if (p.t === 'fera' && p.est && r && r.item) { r.item.est = Math.max(estDe(r.item), pzNum(p.est, 1, EST_MAX)); r.est = r.item.est; } return r;
})(entrega);
const mpTemFera = pr => pr.some(p => p.t === 'fera');

/* ---------- presença: 28 presentes, um por dia de jogo; faltar não zera ---------- */
VISITAS.splice(0, VISITAS.length,
  [pzC(500)], [pzE(8)], [pzK(40)], [pzP('elemental')], [{ t: 'energia', k: '', n: 40 }], [pzK(50)], [pzP('mistico', 2)],
  [pzC(1500)], [pzK(50)], [pzP('elemental', 2)], mpRef(4, 'panda_agua'), [pzK(60)], [pzR(1)], [pzP('luzesc'), pzK(100)],
  [{ t: 'energia', k: '', n: 60 }], [pzK(60)], [pzP('elemental', 2)], [pzL(1)], mpRef(4, 'fada_fogo'), [pzK(80)], [pzP('mistico', 3)],
  [{ t: 'energia', k: '', n: 80 }], [pzK(80)], [pzP('elemental', 2)], [{ t: 'xpdobro', k: '', n: 12 }], mpRef(4, 'ninja_vento'), [pzK(100)], [pzP('total'), pzP('luzesc'), pzK(200)]);

/* ---------- semana: missão com escolha e entregas ---------- */
/* esc: o jogador fica com um. Virou a semana sem escolher: vem o primeiro (pr) */
MISSOES.s4 = { n: 'Você escolhe', d: 'Vença 60 batalhas e fique com um dos prêmios.', tipo: 'semana', de: 'vit', q: 60, pr: [pzP('mistico', 3)],
  esc: [[pzP('mistico', 3)], [pzP('luzesc', 2)], [pzL(2)], [...mpRef(4, 'bruxinha_agua'), ...mpRef(4, 'panda_fogo')], [pzK(500)]] };
/* entrega: troca o que sobra por pergaminho, uma vez por semana cada. Moram em S.sem.pego, por isso ficam em MISSOES; nunca são pagas sozinhas */
MISSOES.e1 = { n: 'Óleo para as lanternas', d: 'Entregue 25.000 centelhas.', tipo: 'entrega', de: '', q: 1, custo: { cent: 25000 }, pr: [pzP('mistico', 2)] };
MISSOES.e2 = { n: 'Vitral da torre', d: 'Entregue 100 essências.', tipo: 'entrega', de: '', q: 1, custo: { essencia: 100 }, pr: [pzP('luzesc')] };
const mpPodeEntregar = (S, id) => { const m = MISSOES[id]; return !S.sem.pego[id] && !emDev(S) && Object.keys(m.custo).every(k => S[k] >= m.custo[k]); };

/* ---------- conquistas: marcos da vida toda ---------- */
const mpTot = (S, k) => (S.tot && S.tot[k]) || 0;
/* v: o número de agora; niv: [meta, prêmio]. Um nível de cada vez */
const MARCOS = {
  vit: { n: 'Veterano', d: q => `Vença ${q} batalhas.`, v: S => mpTot(S, 'vit'), niv: [[50, [pzK(30)]], [150, [pzP('mistico')]], [300, [pzK(80)]], [500, [pzP('mistico', 2)]], [700, mpRef(4, 'panda_vento')], [900, [pzP('luzesc')]], [1100, [pzK(150)]], [1400, [pzP('total')]], [1800, [pzL(2)]], [2400, mpRef(5, 'fada_agua')], [3200, [pzP('total'), pzK(300)]], [4500, [pzP('luzesc', 3)]], [6000, [pzP('total', 2)]], [10000, [pzP('total', 3), pzK(500)]]] },
  chefe: { n: 'Derruba gigantes', d: q => `Vença ${q} batalhas com chefe.`, v: S => mpTot(S, 'chefe'), niv: [[25, [pzK(30)]], [75, [pzP('elemental', 2)]], [150, [pzL(1)]], [300, [pzP('luzesc')]], [450, [pzP('mistico', 3)]], [650, mpRef(4, 'ninja_fogo')], [900, [pzK(200)]], [1300, [pzP('total')]], [2000, [pzL(3)]], [3500, [pzP('total', 2)]]] },
  masm: { n: 'Conhece cada eco', d: q => `Vença ${q} andares de masmorra.`, v: S => mpTot(S, 'masm'), niv: [[20, [pzK(30)]], [60, [pzR(1)]], [150, [pzP('mistico', 2)]], [300, [pzR(2)]], [500, mpRef(4, 'bruxinha_fogo')], [750, [pzL(2)]], [1100, [pzP('total')]], [2000, [pzP('luzesc', 3)]], [3500, [pzP('total', 2)]]] },
  rapida: { n: 'Mestre da corda', d: q => `Vença ${q} vezes na Evolução Rápida.`, v: S => mpTot(S, 'rapida'), niv: [[10, [pzK(40)]], [30, mpRef(4, 'panda_agua')], [60, [{ t: 'xpdobro', k: '', n: 12 }, pzK(60)]], [90, mpRef(4, 'fada_vento', 2)], [150, [pzL(2)]], [250, mpRef(5, 'ninja_agua')], [500, [pzP('total', 2)]]] },
  melhora: { n: 'Mão de ferreiro', d: q => `Melhore runas, armas ou relíquias ${q} vezes.`, v: S => mpTot(S, 'melhora'), niv: [[50, [pzK(30)]], [150, [pzK(60)]], [300, [pzR(1)]], [500, [pzP('mistico')]], [800, [pzR(2)]], [1500, [pzP('luzesc')]], [3000, [pzP('total')]]] },
  invoca: { n: 'Voz que chama', d: q => `Invoque ${q} feras.`, v: S => mpTot(S, 'invoca'), niv: [[75, [pzK(50)]], [125, [pzP('mistico')]], [175, mpRef(4, 'fada_fogo')], [225, [pzP('luzesc')]], [300, [pzP('mistico', 3)]], [400, [pzP('total')]], [600, [pzL(3)]], [1000, [pzP('total', 2)]]] },
  especie: { n: 'Casa cheia', d: q => `Tenha ${q} feras diferentes ao mesmo tempo.`, v: S => new Set(S.feras.map(f => f.id)).size, niv: [[20, [pzK(40)]], [30, [pzP('mistico')]], [40, [pzK(120)]], [50, [pzP('luzesc', 2)]], [60, [pzP('total')]], [70, [pzL(3)]], [75, [pzP('total', 3)]]] },
  desp: { n: 'Todos de olhos abertos', d: q => `Tenha ${q} feras despertas ao mesmo tempo.`, v: S => S.feras.filter(f => f.desp).length, niv: [[4, [pzK(60)]], [8, [pzP('mistico', 2)]], [15, [pzP('luzesc')]], [25, [pzP('total')]], [40, [pzL(3)]]] },
  skill: { n: 'Lição completa', d: q => q > 1 ? `Tenha ${q} feras com todas as habilidades no máximo.` : 'Tenha uma fera com todas as habilidades no máximo.', v: S => S.feras.filter(f => totalHab(f.id) && somaHab(f) >= totalHab(f.id)).length, niv: [[1, [pzL(1)]], [3, [pzL(2)]], [6, [pzP('total')]], [10, [pzL(4)]]] },
  est6: { n: 'Seis estrelas', d: q => q > 1 ? `Tenha ${q} feras de 6 estrelas.` : 'Tenha uma fera de 6 estrelas.', v: S => S.feras.filter(f => estDe(f) >= 6).length, niv: [[1, [pzP('mistico', 3), pzK(200)]], [2, mpRef(5, 'panda_fogo')], [4, [pzP('total'), pzP('luzesc')]], [8, [pzP('total', 2), pzK(300)]]] }
};
/* bônus por vencer as 6 fases de uma região */
const REGIAO = { normal: [[pzP('mistico')], [pzP('elemental', 2)], [pzP('mistico', 2)], [pzP('luzesc'), pzK(100)]],
  dificil: [mpRef(4, 'ninja_agua'), [pzL(2), pzK(100)], mpRef(4, 'bruxinha_vento', 2), [...mpRef(5, 'fada_vento'), pzP('total')]] };
const mpIlha = (dif, a) => `r_${dif}_${a}`, mpChaves = { ...Object.fromEntries(Object.keys(MARCOS).map(k => [k, MARCOS[k].niv.length])) };
for (const dif in REGIAO) ILHAS.forEach((_, a) => { if (REGIAO[dif][a]) mpChaves[mpIlha(dif, a)] = 1; });

function mpExtras(S) {
  const l = [], ja = S.marcos || {};
  for (const k in MARCOS) { const M = MARCOS[k], g = ja[k] || 0, N = M.niv[g]; if (!N) { l.push({ id: 'm_' + k, n: M.n, d: 'Todos os prêmios recebidos.', tipo: 'marco', q: 1, tem: 1, pronta: false, pega: true, pr: M.niv[g - 1][1], g, de: g }); continue; }
    const v = M.v(S); l.push({ id: 'm_' + k, n: M.n, d: M.d(N[0].toLocaleString('pt-BR')), tipo: 'marco', q: N[0], tem: Math.min(N[0], v), pronta: v >= N[0], pega: false, pr: N[1], g, de: M.niv.length }); }
  for (const dif in REGIAO) ILHAS.forEach((il, a) => { const id = mpIlha(dif, a), pr = REGIAO[dif][a]; if (!pr) return; const tem = Math.max(0, Math.min(6, (S.mapa[dif] || 0) - a * 6));
    l.push({ id, n: `${il.n}, ${dif === 'normal' ? 'normal' : 'difícil'}`, d: 'Vença as 6 fases desta região.', tipo: 'regiao', q: 6, tem, pronta: tem >= 6 && !ja[id], pega: !!ja[id], pr }); });
  return l;
}
pzExtras = (base => function (S) { return S.boas ? [...base(S), ...mpExtras(S)] : base(S); })(pzExtras);
/* tem espaço para as feras do prêmio? */
const mpCabe = (S, pr) => S.feras.length + pr.filter(p => p.t === 'fera').length <= BOLSA.feras;
/* ids: 's4:2' = fica com o terceiro prêmio; 'e1:0' = faz a entrega; 'm_vit' e 'r_normal_0' = marcos; 'tudo:semana,marco' = tudo que está pronto nessas partes */
pzPegaExtra = (base => function (S, id, rnd = Math.random) {
  if (id.startsWith('tudo:')) { const t = id.slice(5).split(','), r = []; for (let q = 0; q < 200; q++) { const m = missoes(S).find(m => m.pronta && t.includes(m.tipo) && !(MISSOES[m.id] || {}).esc && mpCabe(S, m.pr)), ps = m && pegaMissao(S, m.id, rnd); if (!ps) break; r.push(...ps); } return r.length ? somaPremios(r) : null; }
  const [k, x] = id.split(':');
  if (x !== undefined) { const m = pzTem(MISSOES, k) ? MISSOES[k] : null; if (!m) return null;
    if (m.esc) { const pr = /^\d$/.test(x) && m.esc[+x]; if (!pr || !pzPronta(S, k) || !mpCabe(S, pr)) return null; S.sem.pego[k] = 1; return pr.map(p => entrega(S, p, rnd)); }
    if (m.custo) { if (!mpPodeEntregar(S, k)) return null; for (const c in m.custo) S[c] -= m.custo[c]; S.sem.pego[k] = 1; return m.pr.map(p => entrega(S, p, rnd)); }
    return null; }
  const m = /^[mr]_/.test(id) ? mpExtras(S).find(m => m.id === id && m.pronta) : null;
  if (!m) { const y = pzExtras(S).find(m => m.id === id && m.pronta); return y && !mpCabe(S, y.pr) ? null : base(S, id, rnd); }
  if (!S.boas || !mpCabe(S, m.pr)) return null;
  const c = m.tipo === 'marco' ? id.slice(2) : id; S.marcos[c] = (S.marcos[c] || 0) + 1;
  return m.pr.map(p => entrega(S, p, rnd));
})(pzPegaExtra);

/* ---------- registro ---------- */
const MP_CONTA = ['vit', 'chefe', 'masm', 'melhora', 'invoca', 'rapida'];
conta = (base => function (S, k, n = 1) { base(S, k, n); if (MP_CONTA.includes(k)) { S.tot = S.tot || {}; S.tot[k] = (S.tot[k] || 0) + n; } })(conta);
novoRegistro = (base => function () { const S = base(); S.marcos = {}; S.tot = {}; return S; })(novoRegistro);
/* progresso de antes dos marcos: o que dá para provar pelo que já foi vencido entra na conta */
const mpSemente = (S, o) => { const so = x => Object.values(x).reduce((a, b) => a + b, 0), masm = so(S.masm), f = S.sem.feito;
  return { vit: Math.max(so(S.mapa) + masm + S.torre.facil + S.torre.dificil, f.vit || 0), chefe: f.chefe || 0, masm: Math.max(masm, f.masm || 0), melhora: [...S.runas, ...S.artes].reduce((a, x) => a + x.n, 0), invoca: Math.max(S.hist.length, S.feras.length - 3, 0), rapida: f.rapida || 0 }; };
limpaRegistro = (base => function (o, teste = false) { const S = base(o, teste); if (!S) return S;
  S.marcos = {}; const a = pzObj(o.marcos); for (const k in mpChaves) { const n = pzTem(a, k) ? pzNum(a[k], 0, mpChaves[k]) : 0; if (n) S.marcos[k] = n; }
  S.tot = pzMapa(o.tot && typeof o.tot === 'object' ? o.tot : mpSemente(S, o), MP_CONTA, 1e9); return S; })(limpaRegistro);

/* ---------- tela de Missões ---------- */
let mpAba = 'hoje';
const MP_ABAS = { hoje: ['Hoje', ['visita', 'passo', 'dia']], semana: ['Semana', ['semana']], marco: ['Conquistas', ['marco', 'regiao']], album: ['Álbum', ['album']] };
const mpTxt = p => p.t === 'fera' && p.est ? `${FERAS[p.k].n} com ${p.est} estrelas` : premioTxt(p);
const mpTxts = pr => somaPremios(pr.filter(p => p.t !== 'fera')).concat(pr.filter(p => p.t === 'fera')).map(mpTxt).join(', ');
function mpCalendario(S) {
  const hoje = S.visita.d === S.dia.d, N = VISITAS.length, pos = (S.visita.n + (hoje ? N - 1 : 0)) % N, feitos = hoje ? pos + 1 : pos;
  return `<section class="lista1"><h3>Presença</h3><p class="fraco">Um presente por dia de jogo. Se faltar um dia, a conta espera por você.</p><ol class="mpCal">${VISITAS.map((pr, i) => {
    const ok = i < feitos, agora = i === pos && !hoje, t = mpTxts(pr), q = pr[0].t === 'fera' ? pr[0].est + '★' : curto(pr[0].n);
    return `<li class="${ok ? 'ok' : agora ? 'agora' : ''} ${i % 7 === 6 ? 'gr' : ''}" title="${t}" aria-label="Dia ${i + 1}: ${t}${ok ? ', recebido' : ''}"><small>${i + 1}</small><i>${icPremio(pr[0])}</i><b>${ok ? 'Ok' : q}</b></li>`; }).join('')}</ol>
    <div class="missao ${hoje ? 'feito' : 'pronta'}"><span class="medalha">${icPremio(VISITAS[pos][0])}</span><div><b>Dia ${pos + 1} de ${N}</b><small>Prêmio: ${mpTxts(VISITAS[pos])}</small></div>${hoje ? '<span class="sobe1">Recebida</span>' : mpCabe(S, VISITAS[pos]) ? '<button class="bt luz" data-a="pega visita">Receber</button>' : '<small>Bolsa de feras cheia</small>'}</div></section>`;
}
function mpCartao(m) {
  const M = MISSOES[m.id] || {}, cheia = m.pronta && !M.esc && !mpCabe(S, m.pr);
  return `<div class="missao ${m.pega ? 'feito' : m.pronta ? 'pronta' : ''}"><span class="medalha">${icPremio(m.pr[0])}</span><div><b>${m.n}${m.tipo === 'marco' ? ` <small class="mpNv">${m.g} de ${m.de}</small>` : ''}</b><p>${m.d}</p>${m.q > 1 && !m.pega ? `<div class="barra"><i style="width:${m.tem / m.q * 100}%"></i></div>` : ''}<small>${m.q > 1 && !m.pega ? `${milhar(m.tem)} de ${milhar(m.q)}. ` : ''}${m.pega && m.tipo === 'marco' ? '' : 'Prêmio: ' + (M.esc ? 'um de ' + M.esc.length + ', à sua escolha' : mpTxts(m.pr))}</small></div>${
    m.pega ? '<span class="sobe1">Recebida</span>' : cheia ? '<small>Bolsa de feras cheia</small>' : M.esc ? `<button class="bt ${m.pronta ? 'luz' : 'oco'}" data-a="mpEscolhe ${m.id}">${m.pronta ? 'Escolher' : 'Ver'}</button>` : m.pronta ? `<button class="bt luz" data-a="pega ${m.id}">Receber</button>` : m.ir ? `<button class="bt oco" data-a="${m.ir}">Ir</button>` : ''}</div>`;
}
const mpEntrega = id => { const m = MISSOES[id], feita = S.sem.pego[id], c = Object.keys(m.custo)[0], ok = mpPodeEntregar(S, id);
  return `<div class="missao ${feita ? 'feito' : ''}"><span class="medalha">${ic(c)}</span><div><b>${m.n}</b><p>${m.d}</p><small>${feita ? '' : `Você tem ${emDev(S) ? '∞' : milhar(S[c])}. `}Recebe: ${mpTxts(m.pr)}</small></div>${feita ? '<span class="sobe1">Entregue</span>' : `<button class="bt ${ok ? 'luz' : 'oco'}" data-a="${ok ? `pega ${id}:0` : 'mpFalta ' + id}">Entregar</button>`}</div>`; };
function mpTela(aba) {
  if (pzTem(MP_ABAS, aba || '')) mpAba = aba;
  const ms = missoes(S), prontas = k => ms.filter(m => m.pronta && MP_ABAS[k][1].includes(m.tipo));
  const parte = (t, n, d) => { const l = ms.filter(m => m.tipo === t).sort((a, b) => b.pronta - a.pronta || a.pega - b.pega || (t === 'marco' ? b.tem / b.q - a.tem / a.q : 0)); return l.length ? `<section class="lista1"><h3>${n}</h3>${d ? `<p class="fraco">${d}</p>` : ''}${l.map(mpCartao).join('')}</section>` : ''; };
  const juntas = prontas(mpAba).filter(m => !(MISSOES[m.id] || {}).esc && mpCabe(S, m.pr)).length;
  const corpo = { hoje: () => (S.boas ? mpCalendario(S) : '') + parte('passo', 'Primeiros passos', 'Receba todos e ganhe um Pergaminho estrelado.') + parte('dia', 'Missões do dia', `Receba as quatro para ganhar 2 pedaços do Pergaminho do Farol. Você tem ${S.farol} de 200.`),
    semana: () => parte('semana', 'Missões da semana', 'Recomeçam na segunda-feira.') + `<section class="lista1"><h3>Entregas da semana</h3><p class="fraco">${emDev(S) ? 'Fechadas no modo desenvolvedor.' : 'Troque o que está sobrando por pergaminhos. Uma vez por semana cada.'}</p>${mpEntrega('e1')}${mpEntrega('e2')}</section>`,
    marco: () => parte('marco', 'Conquistas', 'Contam a vida toda e não têm prazo.') + parte('regiao', 'Regiões completas'), album: () => parte('album', 'Do álbum') || '<p>O álbum abre depois do presente de chegada.</p>' }[mpAba]();
  folha(`<div class="corpo"><h2>Missões</h2><div class="abas mpAbas">${Object.keys(MP_ABAS).map(k => { const n = prontas(k).length; return `<button data-a="missoes ${k}" aria-pressed="${k === mpAba}">${MP_ABAS[k][0]}${n ? ` <span class="mpN">${n}</span>` : ''}</button>`; }).join('')}</div>${juntas > 1 ? `<div class="lin"><button class="bt luz" data-a="pega tudo:${MP_ABAS[mpAba][1].join()}">Receber tudo (${juntas})</button></div>` : ''}${corpo}</div>`);
}
function mpEscolhe(id) {
  const m = MISSOES[id], ok = pzPronta(S, id); if (!m || !m.esc) return;
  folha(`<div class="corpo"><h2>${m.n}</h2><p>${ok ? 'Fique com um. Os outros voltam na semana que vem.' : `${m.d} Hoje você está em ${Math.min(m.q, S.sem.feito[m.de] || 0)} de ${m.q}.`}</p><section class="lista1">${m.esc.map((pr, i) => `<div class="missao ${ok ? 'pronta' : ''}"><span class="medalha">${icPremio(pr[0])}</span><div><b>${maiusc(mpTxts(pr))}</b>${mpTemFera(pr) ? '<small>Material pronto para evoluir estrelas.</small>' : ''}</div>${!ok ? '' : mpCabe(S, pr) ? `<button class="bt luz" data-a="pega ${id}:${i}">Quero este</button>` : '<small>Bolsa de feras cheia</small>'}</div>`).join('')}</section><div class="lin"><button class="bt oco" data-a="missoes semana">Voltar</button></div></div>`);
}
/* as telas nascem em principal.js, carregado depois: liga quando a página termina. Sem tela (regras.html), nada acontece */
addEventListener('DOMContentLoaded', () => {
  if (typeof verMissoes !== 'function' || typeof AC !== 'object') return;
  verMissoes = mpTela; AC.missoes = mpTela; AC.mpEscolhe = mpEscolhe;
  AC.mpFalta = id => avisa(emDev(S) ? 'Entregas ficam fechadas no modo desenvolvedor' : S.sem.pego[id] ? 'Já entregue nesta semana' : 'Ainda falta juntar para esta entrega');
  const c = document.createElement('style'); c.textContent = `.mpCal{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.mpCal li{display:grid;justify-items:center;gap:1px;padding:4px 2px 6px;border-radius:10px;background:#0b2744e6;box-shadow:inset 0 0 0 1px #4c7d92;min-width:0;font-size:13px}.mpCal li.gr{background:#3b2d18;box-shadow:inset 0 0 0 1.5px var(--latao)}.mpCal li.ok{opacity:.5}.mpCal li.agora{box-shadow:inset 0 0 0 2px var(--luz),0 0 14px #ffb04a66}.mpCal small{color:var(--fraco);font-size:12px}.mpCal i svg{width:26px;height:26px}.mpN{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 5px;border-radius:11px;background:var(--luz);color:var(--tinta);font-size:13px}.mpNv{display:inline;color:var(--fraco);font-weight:400}@media(max-width:560px){.mpAbas button{padding:0 9px;font-size:15px}.mpCal{gap:4px}}`; document.head.append(c);
});