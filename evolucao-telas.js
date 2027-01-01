/* Farol das Feras: telas de evolução por estrelas, skill up com fera da família, destino das repetidas e Loja de Troca.
   Nenhuma regra mora aqui: previaEvolui, feras4Skill, destinos, lojaTroca e companhia (premios.js) dizem o que pode; a tela só mostra e pergunta. */

/* carta de uma fera que o jogador tem: estrelas de agora, cadeado e brilho de desperta já no lugar */
const cartaF = (f, o = {}) => carta(f.id, { desp: f.desp, est: estDe(f), trava: f.trava, ...o });
const nEst = n => `${n} ${n > 1 ? 'estrelas' : 'estrela'}`;
const quantas = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;
const nomeMoeda = k => MOEDA_TROCA[k];
const pontosTxt = (k, n) => `${milhar(n)} ${n === 1 ? nomeMoeda(k).replace('Pontos', 'Ponto') : nomeMoeda(k)}`;

/* ---- perguntar antes de gastar ----
   fn(confirmou) chama a regra. Ela devolve null (não deu), a pergunta ({ confirmar }) ou o resultado. t: título; d: texto; sim: botão.
   sempre: pergunta uma vez mesmo quando a regra não exige. Devolve o resultado, null, ou 'nao' se o jogador desistiu */
async function pede(fn, { t, d = '', sim, sempre }) {
  const dono = S; let c = 0;
  const quem = l => `<ul class="vaiE">${l.slice(0, 6).map(x => `<li>${retrato(x.id)}<span><b>${FERAS[x.id].n}</b><small>${x.motivos.join(' ')}</small></span></li>`).join('')}</ul>${l.length > 6 ? `<p>E mais ${l.length - 6}.</p>` : ''}`;
  if (sempre) { if (!await certeza({ t, d, sim, nao: 'Agora não', vai: 1 }) || S !== dono) return 'nao'; }
  for (;;) {
    const r = fn(c); if (!r || !r.confirmar) return r;
    const dupla = r.etapa > 1;
    if (!await certeza({ t: dupla ? 'Tem certeza mesmo?' : t, d: `${dupla ? '<p class="alerta">Última pergunta. Depois disso, não dá para desfazer.</p>' : d}${quem(r.confirmar)}`, sim: r.etapa < r.vezes ? 'Sim, continuar' : sim, nao: 'Agora não', vai: !dupla }) || S !== dono) return 'nao';
    c = r.etapa;
  }
}
const naoDeu = () => avisa('Não deu: alguma coisa mudou. Confira e tente de novo.');

/* ---------- evolução por estrelas (aba da ficha) ---------- */
let evo = { i: 0, l: [] };
const ATR4 = LINHAS.slice(0, 4);
function fEvolui(f) {
  const p = previaEvolui(S, f.i); if (evo.i !== f.i) evo = { i: f.i, l: [] };
  if (p.de >= EST_MAX) return `<div class="topoE"><span>${estrelas(EST_MAX)}<b>Estrelas no máximo</b><small>Nível até ${p.nvDe}</small></span></div><p>${FERAS[f.id].n} já chegou às 6 estrelas. Agora ela cresce com nível, runas e habilidades.</p>`;
  const livres = p.materiais.filter(m => m.ok), nivelOk = f.lv >= nvMax(f), falta = p.precisa - p.livres;
  evo.l = evo.l.filter(i => livres.some(m => m.fera.i === i)).slice(0, p.precisa);
  const topo = `<div class="topoE"><span>${estrelas(p.de)}<b>Nível até ${p.nvDe}</b></span><i class="setaE" aria-hidden="true"></i><span class="vem">${estrelas(p.para)}<b>Nível até ${p.nvPara}</b></span></div>`;
  const tab = `<div class="muda4"><p><b>Hoje, nível ${f.lv}</b><i></i><b class="sobe1">No nível ${p.nvPara}</b></p><dl class="quatro">${ATR4.map(([k, n]) => `<div><dt>${n === 'Velocidade' ? 'Veloc.' : n}</dt><small>${milhar(p.agora[k])}</small><dd class="${p.depois[k] > p.agora[k] ? 'sobe1' : ''}">${milhar(p.depois[k])}</dd></div>`).join('')}</dl><p class="fraco">Evoluir abre mais níveis. A força vem ao treinar até o novo máximo.</p></div>`;
  if (f.leg) return `${topo}<p class="alerta">${p.motivo}</p>${tab}`;
  const req = `<ul class="reqE"><li class="${nivelOk ? 'ok' : ''}"><i></i><span>${nivelOk ? `Nível ${p.nvDe}: pronto` : `Precisa do nível ${p.nvDe}. Está no ${f.lv}.`}</span>${nivelOk ? '' : `<button class="bt" data-a="treino ${f.i}">Treinar</button>`}</li><li class="${falta <= 0 ? 'ok' : ''}"><i></i><span>${falta <= 0 ? `Material: ${quantas(p.livres, 'fera livre', 'feras livres')} de ${nEst(p.de)}` : `Material: ${p.livres} de ${p.precisa} feras de ${nEst(p.de)}`}</span></li></ul>`;
  const como = falta > 0 ? `<div class="alerta"><p><b>${falta === 1 ? 'Falta 1 fera' : `Faltam ${falta} feras`} de ${nEst(p.de)}.</b> ${p.de > 3 || S.teste && p.de > 1 ? `É preciso treinar feras: leve uma de ${nEst(p.de - 1)} até o nível ${NV_ESTRELA[p.de - 1]} e evolua ela${p.de >= 3 && p.de <= 5 ? `, ou invoque uma que já nasça com ${p.de}` : ''}` : `Elas vêm das invocações${p.de === 3 ? ': quase toda repetida de 3 estrelas serve' : ''}`}.</p></div>` : '';
  const soq = `<div class="soqs" style="--n:${p.precisa}">${[...Array(p.precisa)].map((_, k) => { const g = evo.l[k] && acha(evo.l[k]); return g ? `<button class="soq cheio" data-a="evoEsc ${f.i} ${g.i}" aria-label="Tirar ${FERAS[g.id].n} do material">${retrato(g.id)}<em>×</em></button>` : `<span class="soq" aria-label="Lugar vazio">${ic('estrela')}</span>`; }).join('')}</div>`;
  const simples = livres.filter(m => !m.vezes && !evo.l.includes(m.fera.i)).length;
  return `${topo}${tab}${req}${como}<div class="escM"><div class="cabM"><h3>Escolha ${quantas(p.precisa, 'fera', 'feras')} de ${nEst(p.de)}</h3>${simples && evo.l.length < p.precisa ? `<button class="bt oco" data-a="evoAuto ${f.i}">Pegar as mais simples</button>` : ''}</div>${soq}
  ${p.materiais.length ? `<div class="escolha">${p.materiais.slice(0, limite.mat).map(m => cartaMat(m, `evoEsc ${f.i} ${m.fera.i}`, evo.l.includes(m.fera.i))).join('')}</div>${maisBt('mat', p.materiais.length)}` : `<p class="fraco">Você não tem outra fera de ${nEst(p.de)}.</p>`}</div>`;
}
/* material na lista: livre escolhe; presa diz por quê */
const cartaMat = (m, a, on) => cartaF(m.fera, m.ok ? { a, p: on, c: on ? 'noTime' : '', sub: `Nível ${m.fera.lv}`, marca: m.vezes > 1 ? 'Rara' : m.vezes ? 'Cuidado' : '' } : { a: 'porque ' + m.motivo, c: 'presa', sub: m.motivo.replace(/^Está /, '').replace('.', '').replace('usando runa ou equipamento', 'com runa').replace(/^./, x => x.toUpperCase()) });
function peEvolui(f) {
  const p = previaEvolui(S, f.i); if (p.de >= EST_MAX || f.leg) return '';
  const falta = p.precisa - evo.l.length, ok = p.pronta && !falta;
  return `<button class="bt ${ok ? 'luz' : ''}" data-a="evoluiVai ${f.i}" ${ok ? '' : 'disabled'}>${ok ? `Evoluir para ${p.para} estrelas` : f.lv >= nvMax(f) && p.livres < p.precisa ? (p.precisa - p.livres > 1 ? `Faltam ${p.precisa - p.livres} feras` : 'Falta 1 fera') + ` de ${nEst(p.de)}` : p.motivo ? p.motivo.replace(/\.$/, '') : `Escolha mais ${falta}`}</button>`;
}
async function evoluiVai(i) {
  const f = acha(i), l = [...evo.l]; if (!f || evo.i !== f.i) return; const p = previaEvolui(S, f.i);
  const gs = l.map(acha).filter(Boolean), vezes = Math.max(0, ...p.materiais.filter(m => l.includes(m.fera.i)).map(m => m.vezes));
  const r = await pede(c => evolui(S, f.i, l, c), { t: `Evoluir ${FERAS[f.id].n}?`, d: `<p>${l.length > 1 ? 'Vão embora' : 'Vai embora'}: <b>${nomesDe(gs)}</b>. ${FERAS[f.id].n} passa a ter ${p.para} estrelas e pode chegar ao nível ${p.nvPara}.</p>`, sim: 'Evoluir', sempre: !vezes });
  if (r === 'nao') return; if (!r) return naoDeu();
  evo = { i: 0, l: [] }; salva(); fecha();
  await cenaFera(f, 'Evoluiu', `<div class="subiuE">${ivEstrelas(r.para)}</div><p>De ${r.de} para <b>${r.para} estrelas</b>. O nível máximo agora é <b class="sobe1">${r.nvMax}</b>.</p>`, Math.min(5, r.para)); desenha(); ficha(f.i, 'evo');
}

/* ---------- skill up com fera da mesma família ---------- */
/* passo 1, na ficha: qual habilidade. Aqui: quem ensina (i aprende a habilidade k; x é a fera que vai embora) */
function verMestres(i, k, x) {
  const f = acha(i); if (!f) return; k = +k; const l = feras4Skill(S, f.i), px = habProxima(f.id, k, f.hab[k]), g = x && acha(x), d = $('#folha'), y = x && d.open ? d.scrollTop : 0; if (!px) return ficha(f.i, 'hab');
  folha(`<div class="corpo mestres"><h2>Quem ensina?</h2><div class="alvoS">${cartaF(f)}<div><small>${FERAS[f.id].n} aprende</small><h3>${px.antes.n}</h3><p>${px.texto}, nível ${f.hab[k]} para ${f.hab[k] + 1}</p></div></div>
  <p>A fera escolhida vai embora. Serve qualquer uma da família ${FAMILIA[FERAS[f.id].fam].n}, de qualquer elemento.</p>
  ${l.length ? `<div class="grade">${l.map(m => cartaMat(m, `ensinaF ${f.i} ${k} ${m.fera.i}`, g === m.fera)).join('')}</div>` : `<p class="alerta">Você não tem outra fera desta família. Use um Lumestre.</p>`}
  <div class="solta lin"><button class="bt oco" data-a="ficha ${f.i} hab">Voltar</button><button class="bt ${g ? 'luz' : ''}" data-a="ensinaVai ${f.i} ${k} ${g ? g.i : 0} ${f.hab[k]}" ${g ? '' : 'disabled'}>${g ? `Aprender com ${FERAS[g.id].n}` : 'Escolha uma fera'}</button></div></div>`);
  d.scrollTop = y;
}
async function ensinaVai(i, k, x, de) {
  const f = acha(i), g = acha(x); if (!f || !g) return; k = +k; const px = habProxima(f.id, k, +de), m = feras4Skill(S, f.i).find(q => q.fera === g); if (!px || !m) return naoDeu();
  const r = await pede(c => sobeHabFera(S, f.i, k, g.i, c, +de), { t: `Usar ${FERAS[g.id].n}?`, d: `<p><b>${FERAS[g.id].n}</b>, nível ${g.lv}, vai embora. <b>${px.antes.n}</b>, de ${FERAS[f.id].n}, sobe para o nível ${+de + 1}: ${px.texto}.</p>`, sim: 'Aprender', sempre: !m.vezes });
  if (r === 'nao') return; if (!r) return naoDeu();
  saiDaFila(g.i); await aprendeu(f, k, px, r);
}
/* comemoração curta: a fera festeja na ficha. O full skill ganha cena própria */
async function aprendeu(f, k, px, r) {
  salva();
  if (!r.falta) { fecha(); await cenaFera(f, 'Full skill', `<p>Todas as habilidades de ${FERAS[f.id].n} estão no máximo.</p><table class="dif"><tbody>${mudaHab(px, f)}</tbody></table>`, 5); desenha(); if (filaR.length) verChegou(); else ficha(f.i, 'hab'); return; }
  const diz = `${px.depois.n}: nível ${r.nivel} de ${r.max}. ${r.falta > 1 ? 'Faltam' : 'Falta'} ${r.falta} para full skill.`; som('premio'); desenha(); if (filaR.length) { verChegou(); return avisa(diz); } ficha(f.i, 'hab'); avisa(diz);
  const b = $(`#folha [data-h="${k}"]`); if (b) { b.classList.add('subiu'); b.scrollIntoView({ block: 'nearest' }); }
  if (VT && VT.a) cPose(VT.ar, VT.a, 'Win');
}

/* ---------- o que fazer com esta fera ---------- */
const ICD = { guardar: 'guardar', skill: 'skill', material: 'material', pontos: 'mare', soltar: 'soltar' };
const lista2 = (l, tot) => l.slice(0, 2).join(', ') + (tot > 2 ? ` e mais ${tot - 2}` : '');
function verDestinos(i) {
  const f = acha(i), d = f && destinos(S, f.i); if (!d) return; const n = S.feras.filter(x => x.id === f.id).length;
  const nomes = l => lista2([...new Set(l.map(a => FERAS[acha(a).id].n))], new Set(l.map(a => acha(a).id)).size);
  const diz = { guardar: () => ['Fica na coleção', 'Outra cópia, com runas e nível próprios.'], skill: x => ['Ensina 1 nível de habilidade', x.ok ? `Para ${nomes(x.alvos)}.` : ''], material: x => [`Vale 1 fera de ${nEst(estDe(f))} na evolução`, x.ok ? `Prontas para evoluir: ${nomes(x.alvos)}.` : ''],
    pontos: x => [`Rende ${pontosTxt(x.moeda, x.pontos)}`, 'Para gastar na Loja de Troca.'], soltar: x => [`Rende ${quantas(x.rende.essencia, 'essência', 'essências')}${x.rende.peca ? ` e ${quantas(x.rende.peca.n, 'peça', 'peças')} de ${FERAS[x.rende.peca.k].n}` : ''}`, 'As runas dela voltam para a bolsa.'] };
  folha(`<div class="corpo dest"><h2>O que fazer com ela?</h2><div class="alvoS">${cartaF(f)}<div><h3>${FERAS[f.id].n}</h3><p>${estrelas(estDe(f))}</p><p><span class="${FERAS[f.id].el}">${ic(FERAS[f.id].el)} ${EL[FERAS[f.id].el]}</span>, nível ${f.lv}</p><p class="fraco">${n > 1 ? `Você tem ${n} iguais.` : 'É a única que você tem.'} ${d.motivos.join(' ')}</p>${btTrava(f, 'dest')}</div></div>
  <div class="dests">${d.destinos.map(x => { const [g, t] = diz[x.k](x); return `<button class="destB d-${x.k}" data-a="${x.ok ? `destino ${x.k} ${f.i}` : `porque ${x.motivo}`}" ${x.ok ? '' : 'aria-disabled="true"'}><span class="medalha">${ic(x.ok ? x.k === 'pontos' ? x.moeda : ICD[x.k] : 'cadeado')}</span><span><b>${x.n}</b><strong>${g}</strong><small>${x.ok ? t : x.motivo}</small></span></button>`; }).join('')}</div>
  ${filaR.length ? '<div class="lin"><button class="bt oco" data-a="chegou">Voltar às que chegaram</button></div>' : `<div class="lin"><button class="bt oco" data-a="ficha ${f.i} status">Ver a ficha</button></div>`}</div>`);
}
const btTrava = (f, de) => `<button class="cadB" data-a="trava ${f.i} ${de}" aria-pressed="${!!f.trava}">${ic(f.trava ? 'cadeado' : 'aberto')}${f.trava ? 'Travada' : 'Travar'}</button>`;
/* as repetidas que vieram na última invocação e ainda esperam uma decisão */
let filaR = [];
const saiDaFila = i => { filaR = filaR.filter(x => x !== +i); };
function verChegou(l) {
  if (l) filaR = l; filaR = filaR.filter(acha); if (!filaR.length) return fecha();
  folha(`<div class="corpo"><h2>${filaR.length > 1 ? `${filaR.length} repetidas chegaram` : 'Uma repetida chegou'}</h2><p>Elas já estão na sua coleção. Toque em uma para escolher: skill up, material, pontos ou soltar. Nada acontece sozinho.</p>
  <div class="grade">${filaR.map(acha).map(f => cartaF(f, { a: `dest ${f.i}`, sub: 'Decidir' })).join('')}</div><div class="solta lin">${ljBtComuns()}<button class="bt luz" data-a="guardaTodas">${filaR.length > 1 ? 'Guardar todas' : 'Guardar'}</button></div></div>`);
}
/* escolher para quem ela vai, quando há mais de uma opção */
function verAlvos(k, i, l) {
  const g = acha(i);
  folha(`<div class="corpo"><h2>${k === 'skill' ? 'Quem aprende?' : 'Quem vai evoluir?'}</h2><p>${k === 'skill' ? `${FERAS[g.id].n} ensina uma habilidade e vai embora.` : `${FERAS[g.id].n} entra como material. Falta escolher as outras na próxima tela.`}</p><div class="grade">${l.map(acha).map(f => cartaF(f, { a: `alvo ${k} ${i} ${f.i}`, sub: k === 'skill' ? `Faltam ${lumestresPara(f)} para full` : `Nível ${f.lv}` })).join('')}</div><div class="lin"><button class="bt oco" data-a="dest ${i}">Voltar</button></div></div>`);
}
/* qual habilidade a escolhida aprende */
function verHabs(x, i) {
  const f = acha(i), g = acha(x);
  folha(`<div class="corpo"><h2>O que ela aprende?</h2><div class="alvoS">${cartaF(f)}<div><h3>${FERAS[f.id].n}</h3><p>Faltam ${lumestresPara(f)} de ${totalHab(f.id)} para full skill.</p><p class="fraco">${FERAS[g.id].n} ensina e vai embora.</p></div></div>
  <div class="dests">${f.hab.map((n, k) => { const px = habProxima(f.id, k, n), h = habNivel(f.id, k, n), max = habMax(f.id, k); return `<button class="destB" data-a="${px ? `ensinaVai ${f.i} ${k} ${g.i} ${n}` : 'porque Esta habilidade já está no máximo.'}" ${px ? '' : 'aria-disabled="true"'}><span class="medalha num">${k + 1}</span><span><b>${h.n}</b><strong>${px ? px.texto : 'No máximo'}</strong><small>Nível ${n} de ${max}</small></span></button>`; }).join('')}</div><div class="lin"><button class="bt oco" data-a="dest ${x}">Voltar</button></div></div>`);
}
async function destino(k, i) {
  const f = acha(i); if (!f) return; const q = destinos(S, f.i).destinos.find(x => x.k === k); if (!q.ok) return avisa(q.motivo);
  if (k === 'guardar') { saiDaFila(i); if (filaR.length) verChegou(); else fecha(); return avisa(`${FERAS[f.id].n} fica na coleção`); }
  if (k === 'skill') return q.alvos.length > 1 ? verAlvos(k, i, q.alvos) : verHabs(i, q.alvos[0]);
  if (k === 'material') return q.alvos.length > 1 ? verAlvos(k, i, q.alvos) : alvo(k, i, q.alvos[0]);
  if (k === 'soltar') { await soltaCom([f]); if (!acha(i)) { saiDaFila(i); if (filaR.length) verChegou(); } return; }
  await porPontos([+i], () => filaR.length ? verChegou() : fecha());
}
function alvo(k, x, i) { if (k === 'skill') return verHabs(x, i); evo = { i: +i, l: [+x] }; ficha(i, 'evo'); }
/* troca por pontos: uma ou várias */
async function porPontos(l, depois) {
  const fs = l.map(acha).filter(Boolean); if (!fs.length) return;
  const g = { mare: 0, eclipse: 0 }; fs.forEach(f => { const p = pontosDe(f); g[p.moeda] += p.n; });
  const vezes = Math.max(...fs.map(f => cuidadosCom(f).vezes)), rende = Object.keys(g).filter(k => g[k]).map(k => pontosTxt(k, g[k])).join(' e ');
  const r = await pede(c => trocaPontos(S, l, c), { t: fs.length > 1 ? `Trocar ${fs.length} feras?` : `Trocar ${FERAS[fs[0].id].n}?`, d: `<p>${fs.length > 1 ? `Vão embora: <b>${nomesDe(fs)}</b>.` : 'Ela vai embora.'} Você recebe <b>${rende}</b>. Não dá para desfazer.</p>`, sim: 'Trocar', sempre: !vezes });
  if (r === 'nao') return; if (!r) return avisa('Não deu para trocar. Veja se alguma está travada, na equipe ou com runa.');
  l.forEach(saiDaFila); salva(); som('premio'); depois(); desenha(); avisa('Você recebeu ' + r.premios.map(premioTxt).join(' e '));
}

/* ---------- Loja de Troca ---------- */
const abasLoja = q => `<div class="abas abasL"><button data-a="loja" aria-pressed="${q === 'loja'}">${ic('cristal')} Cristais</button><button data-a="troca" aria-pressed="${q === 'troca'}">${ic('mare')} Loja de Troca</button></div>`;
/* três feras de exemplo em cada prateleira, tiradas das escolhas de verdade: uma por família */
const amostraT = l => { const v = {}; for (const { id } of l) if (!v[FERAS[id].fam]) v[FERAS[id].fam] = id; const u = Object.values(v); return [u[1], u[0], u[2]].filter(Boolean); };
function verTroca() {
  const d = lojaTroca(S), um = x => `<section class="ofT m-${x.moeda} ${x.escolhas ? '' : 'lum'}"><div class="vitT">${x.escolhas ? amostraT(x.escolhas).map(id => recorte(id)).join('') : ic(x.k)}</div><div class="dizT">${x.escolhas ? estrelas(LOJA_TROCA[x.k].e) : ''}<b>${x.n}</b><small>${x.d}</small><div class="barra"><i style="width:${Math.min(100, x.saldo / x.custo * 100)}%"></i></div><small class="motT">${x.ok ? 'Dá para trocar agora.' : ljFalta(x, 1)}</small></div><button class="bt ${x.ok ? 'luz' : ''}" data-a="${x.escolhas ? `trocaEsc ${x.k}` : `compraT ${x.k} - ${x.saldo}`}" ${x.ok || x.escolhas ? '' : 'disabled'}>${x.escolhas && !x.ok ? 'Ver' : ''} ${ic(x.moeda)} ${x.custo}</button></section>`;
  const parte = (m, txt) => `<div class="saldoT m-${m}"><span class="moedaT">${ic(m)}</span><div><small>${nomeMoeda(m)}</small><b>${milhar(d[m])}</b></div><p>${txt}</p></div>${d.itens.filter(x => x.moeda === m).map(um).join('')}`;
  folha(`<div class="corpo trocaL"><h2>Loja</h2>${abasLoja('troca')}<div class="ganhaT"><p>Fera repetida vira pontos: ${Object.entries(PONTOS_FERA).map(([e, n]) => `<b>${e} estrelas</b> = ${n}`).join(', ')}.</p><button class="bt" data-a="repetidas">Trocar repetidas</button></div>
  ${parte('mare', 'Vêm de feras de fogo, água e vento.')}${parte('eclipse', 'Vêm de feras de luz e escuridão.')}</div>`);
}
let tr = { k: '', fam: '', id: '' };
function trocaEsc(k, fam, id) {
  const x = lojaTroca(S).itens.find(q => q.k === k); if (!x || !x.escolhas) return; const fams = [...new Set(x.escolhas.map(e => FERAS[e.id].fam))];
  if (tr.k !== k) tr = { k, fam: fams[0], id: '' }; if (fam) { if (fam !== tr.fam) tr.id = ''; tr.fam = fam; } if (id) tr.id = id;
  const l = x.escolhas.filter(e => FERAS[e.id].fam === tr.fam); if (!l.some(e => e.id === tr.id)) tr.id = l[0].id; const b = FERAS[tr.id], h = HABS[tr.id], y = fam && $('#folha').open ? $('#folha').scrollTop : 0;
  folha(`<div class="corpo escT"><h2>${x.n}</h2><div class="saldo"><span class="moeda">${ic(x.moeda)}${pontosTxt(x.moeda, x.saldo)}</span></div>
  ${x.ok ? '' : `<p class="alerta">${ljFalta(x)}</p>`}<div class="famT" role="group" aria-label="Família">${fams.map(q => `<button data-a="trocaEsc ${k} ${q}" aria-pressed="${q === tr.fam}"><span class="mini1">${retrato(x.escolhas.find(e => FERAS[e.id].fam === q).id)}</span>${FAMILIA[q].n}</button>`).join('')}</div>
  <div class="elT" role="group" aria-label="Elemento">${l.map(e => carta(e.id, { a: `trocaEsc ${k} ${tr.fam} ${e.id}`, p: e.id === tr.id, c: e.id === tr.id ? 'dentro' : '', sub: e.tem ? `Você tem ${e.tem}` : 'Nova para você' })).join('')}</div>
  <div class="bloco"><h3>${b.n}</h3><p><span class="${b.el}">${ic(b.el)} ${EL[b.el]}</span>, ${PAPEL[b.papel].toLowerCase()}. ${b.lore}</p>${[h.p, h.h1, h.h2, h.h3].filter(Boolean).map((q, n) => `<p><b>${n ? `${n}. ` : 'Passiva: '}${q.n}.</b> ${q.d}</p>`).join('')}</div>
  <div class="solta lin"><button class="bt oco" data-a="troca">Voltar</button><button class="bt ${x.ok ? 'luz' : ''}" data-a="compraT ${k} ${tr.id} ${x.saldo}" ${x.ok ? '' : 'disabled'}>${x.ok ? `Trocar ${ic(x.moeda)} ${x.custo}` : x.motivo.replace(/\.$/, '')}</button></div></div>`);
  $('#folha').scrollTop = y;
}
async function compraT(k, id, saldo) {
  const L1 = LOJA_TROCA[k], r = await pede(c => compraTroca(S, k, id === '-' ? undefined : id, c, +saldo), { t: id === '-' ? '' : `Chamar ${FERAS[id].n}?`, d: '', sim: 'Trocar' });
  if (r === 'nao') return; if (!r) return naoDeu();
  salva(); fecha(); await cenaPremios(r.premios); desenha(); verTroca(); avisa(`${maiusc(r.premios.map(premioTxt).join(', '))}. Restam ${pontosTxt(L1.moeda, r.resta)}.`);
}

const ACE = {
  porque(...t) { avisa(t.join(' ')); }, dest: verDestinos, destino, alvo, chegou: () => verChegou(), evoluiVai, ensinaF: verMestres, ensinaVai, troca: verTroca, trocaEsc, compraT,
  guardaTodas() { const n = filaR.length; filaR = []; fecha(); avisa(n > 1 ? `As ${n} ficam na coleção` : 'Ela fica na coleção'); },
  evoEsc(i, x) { x = +x; const p = previaEvolui(S, i), d = $('#folha'), y = d.scrollTop, n = evo.l.indexOf(x); if (n >= 0) evo.l.splice(n, 1); else if (evo.l.length >= p.precisa) return avisa(`Já tem ${p.precisa}. Tire uma para trocar.`); else evo.l.push(x); ficha(i, 'evo'); d.scrollTop = y; },
  evoAuto(i) { const p = previaEvolui(S, i), d = $('#folha'), y = d.scrollTop; for (const m of p.materiais) if (m.ok && !m.vezes && evo.l.length < p.precisa && !evo.l.includes(m.fera.i)) evo.l.push(m.fera.i); ficha(i, 'evo'); d.scrollTop = y; },
  trava(i, de) { const r = travaFera(S, i), d = $('#folha'), y = d.scrollTop; if (!r) return; salva(); de === 'dest' ? verDestinos(i) : ficha(i); d.scrollTop = y; avisa(r.trava ? 'Travada: não vira material, skill up nem troca' : 'Destravada'); }
};
