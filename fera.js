/* Farol das Feras: ficha da fera, runas, artefatos, melhoria e habilidades.
   Todo número mostrado aqui sai de atributos() e previaDano(), os mesmos da batalha. */

const acha = i => S.feras.find(f => f.i === +i);
const achaItem = i => S.runas.find(r => r.i === +i) || S.artes.find(a => a.i === +i);
const runasDe = i => S.runas.filter(r => r.on === i).sort((a, b) => a.s - b.s);
const artesDe = i => S.artes.filter(a => a.on === i);
const nomeF = f => FERAS[f.id].n + (f.desp ? ', ' + FERAS[f.id].ep : '');
const poder = f => poderDe(atributos(f, S).total);
const LINHAS = [['hp', 'Vida'], ['atk', 'Ataque'], ['def', 'Defesa'], ['spd', 'Velocidade'], ['crit', 'Chance de crítico', 1], ['critd', 'Dano crítico', 1], ['prec', 'Precisão', 1], ['res', 'Resistência', 1]];
const val = (v, p) => p ? pct(v) : milhar(v);

/* ---- descrição de runa ou artefato ---- */
function fichaItem(x, marca) {
  const c = x.k && CONJUNTOS[x.k];
  return `<div class="item"><div class="cab">${x.k ? runaIcone(x) : arteIcone(x)}<div><b>${textoAtr(...x.m)}${x.tr ? ' ' + ic('cadeado') : ''}</b><small>${RAR[x.r][0]}, ${x.e} ${x.e > 1 ? 'estrelas' : 'estrela'}${x.k ? `, encaixe ${x.s}` : ''}, nota ${nota(x)}</small></div></div>
  <ul>${x.x ? `<li>${textoAtr(...x.x)} <small>de nascença</small></li>` : ''}${x.sub.map((s, i) => `<li ${marca && marca.a === s.a ? 'class="mudou"' : ''}>${textoAtr(s.a, s.v)}${s.g ? ` <em>${textoAtr(s.a, s.g).split(' ')[0]} do grind</em>` : ''}${s.j ? ` <em>gema${s.h && s.h[0] ? `, antes ${textoAtr(...s.h[0])}` : ''}</em>` : ''}</li>`).join('')}${!x.sub.length && !x.x ? '<li class="fraco">Ganha atributos em +3, +6, +9 e +12</li>' : ''}</ul>
  ${c ? `<p class="fraco">Conjunto ${c.n}, ${c.pede} peças: ${c.d}</p>` : ''}</div>`;
}
const linhaItem = (x, acao, extra = '') => `<button class="lente" data-a="${acao}">${x.k ? runaIcone(x) : arteIcone(x)}<span><b>${textoAtr(...x.m)}</b><small>${x.k ? CONJUNTOS[x.k].n + ', ' : ''}${x.x ? textoAtr(...x.x) + (x.sub.length ? ', ' : '') : ''}${x.sub.map(s => textoAtr(s.a, s.v + (s.g || 0))).join(', ') || (x.x ? '' : RAR[x.r][0].toLowerCase())}</small>${extra}</span></button>`;

/* ---- comparação: o mesmo cálculo com e sem a troca ---- */
function comRegistro(muda) { const t = { ...S, runas: S.runas.map(r => ({ ...r })), artes: S.artes.map(a => ({ ...a })) }; muda(t); return t; }
function comItem(f, x) { return comRegistro(t => { for (const y of x.k ? t.runas : t.artes) { if (y.on === f.i && (x.k ? y.s === x.s : y.t === x.t)) y.on = 0; if (y.i === x.i) y.on = f.i; } }); }
function difere(f, t1, t2 = S, f2 = f) {
  const a = atributos(f, t2).total, b = atributos(f2, t1).total, da = previaDano(f, t2), db = previaDano(f2, t1), l = [];
  for (const [k, n, p] of LINHAS) if (Math.abs(b[k] - a[k]) > .0005) l.push([n, val(a[k], p), val(b[k], p), b[k] > a[k]]);
  da.forEach((x, i) => { const y = db[i]; if (x.medio > 0 && Math.round(x.medio) !== Math.round(y.medio)) l.push([`Dano: ${x.h.n || x.h}`, milhar(x.medio), milhar(y.medio), y.medio > x.medio]); });
  return l;
}
/* conjuntos ligados na fera, e o que uma troca liga ou desliga */
const conjLig = (f, t = S) => { const n = {}; t.runas.forEach(r => { if (r.on === f.i) n[r.k] = (n[r.k] || 0) + 1; }); for (const k in n) n[k] = Math.floor(n[k] / CONJUNTOS[k].pede); return n; };
const perdeConj = (f, t, de = S) => { const a = conjLig(f, de), b = conjLig(f, t); return Object.keys(a).filter(k => a[k] > (b[k] || 0)); };
const avisoConj = (f, t) => { const p = perdeConj(f, t), g = Object.keys(conjLig(f, t)).filter(k => conjLig(f, t)[k] > (conjLig(f)[k] || 0)), um = (k, c, n) => `<p class="${c}"><b>${n} o conjunto ${CONJUNTOS[k].n}:</b> ${CONJUNTOS[k].d}</p>`; return p.map(k => um(k, 'desce1', 'Desliga')).join('') + g.map(k => um(k, 'sobe1', 'Liga')).join(''); };
const tabelaDif = l => l.length ? `<table class="dif"><tbody>${l.map(([n, a, b, m]) => `<tr><th>${n}</th><td>${a}</td><td class="${m ? 'sobe1' : 'desce1'}">${b}</td></tr>`).join('')}</tbody></table>` : '<p class="fraco">Nada muda nesta fera.</p>';

/* ---- ficha ---- */
let abaF = 'status';
function ficha(i, aba) {
  const f = acha(i); if (!f) return fecha(); if (aba) abaF = aba;
  const b = FERAS[f.id], d = $('#folha'), mesma = d.open && d.dataset.f === String(f.i) && d.querySelector('.vit');
  const abas = [['status', 'Status'], ['evo', 'Evoluir'], ['runas', 'Runas'], ['hab', 'Skills'], ['hist', 'História']].map(([k, n]) => `<button data-a="ficha${f.i} ${k}" aria-pressed="${abaF === k}">${n}</button>`).join('');
  const corpo = { status: fStatus, evo: fEvolui, runas: fRunas, hab: fHab, hist: hfAba }[abaF](f), no = S.time.includes(f.i);
  const cab = `<h2>${nomeF(f)}</h2><div class="lin">${estrelas(estDe(f))}<span class="${b.el}">${ic(b.el)} ${EL[b.el]}</span><span>${PAPEL[b.papel]}</span><span class="poder">${ic('poder')} ${milhar(poder(f))} de poder</span></div><div class="lin acoesF">${btTrava(f, 'ficha')}<button class="cadB" data-a="dest ${f.i}">${ic('material')}O que fazer com ela</button></div>`;
  const pe = abaF === 'evo' && peEvolui(f) || `<button class="bt ${no ? 'oco' : abaF === 'status' ? 'luz' : ''}" data-a="time ${f.i}">${no ? 'Tirar da equipe' : 'Pôr na equipe'}</button>`;
  if (mesma) { d.querySelector('.cabf').innerHTML = cab; d.querySelector('.abas').innerHTML = abas; d.querySelector('.abac').innerHTML = corpo; d.querySelector('.pef').innerHTML = pe; return; }
  folha(`<div class="ficha"><div class="vit">${recorte(f.id, 'parada')}<button class="bt oco posa" data-a="posa">Ver ataques</button></div><div class="corpo"><div class="cabf">${cab}</div><div class="abas">${abas}</div><div class="abac">${corpo}</div><div class="lin pef solta">${pe}</div></div></div>`);
  d.dataset.f = f.i; vitrine(d.querySelector('.vit'), f).then(() => { if (VT && VT.a && VT.ar) enquadraVit(VT.ar, VT.a); });
}
function fStatus(f) {
  const a = atributos(f, S), pr = previaDano(f, S), teto = nvMax(f), falta = xpPara(f.lv);
  return `<div><b>Nível ${f.lv}</b> <span class="fraco">${f.lv >= teto ? 'no máximo' : `faltam ${milhar(falta - f.xp)} de experiência`}</span><div class="barra"><i style="width:${f.lv >= teto ? 100 : f.xp / falta * 100}%"></i></div>${f.lv >= teto ? (estDe(f) < EST_MAX ? `<div class="lin"><button class="bt" data-a="ficha ${f.i} evo">Evoluir para ${estDe(f) + 1} estrelas</button><span class="fraco">Abre os níveis até ${NV_ESTRELA[estDe(f) + 1]}.</span></div>` : '<p class="fraco">6 estrelas e nível 40: não sobe mais.</p>') : `<div class="lin"><button class="bt" data-a="treino ${f.i}">Treinar com repetidas</button><span class="fraco">Cada luta também dá experiência a quem está na equipe.</span></div>`}</div>
  <dl class="quatro">${LINHAS.slice(0, 4).map(([k, n]) => `<div><dt>${n === 'Velocidade' ? 'Veloc.' : n}</dt><dd>${val(a.total[k])}</dd><small class="${a.bonus[k] > 0 ? 'sobe1' : ''}">${a.bonus[k] > 0 ? '+' + val(a.bonus[k]) : 'sem bônus'}</small></div>`).join('')}</dl>
  ${despHtml(f)}<details><summary>Todos os atributos</summary><table class="stat"><thead><tr><th></th><th>Base</th><th>Bônus</th><th>Total</th></tr></thead><tbody>${LINHAS.map(([k, n, p]) => `<tr><th>${n}</th><td>${val(a.base[k], p)}</td><td class="${a.bonus[k] > 0 ? 'sobe1' : ''}">${a.bonus[k] ? (a.bonus[k] > 0 ? '+' : '') + val(a.bonus[k], p) : '0'}</td><td><b>${val(a.total[k], p)}</b></td></tr>`).join('')}</tbody></table><p class="fraco">O bônus soma runas, armas e a passiva.</p></details>
  <div class="bloco"><h3>Quanto bate</h3><p class="fraco">Em um boneco de treino. É a mesma conta da batalha.</p><table class="stat"><thead><tr><th></th><th>Normal</th><th>Crítico</th><th>Média</th></tr></thead><tbody>${pr.map(x => `<tr><th>${x.h.n || x.h}</th>${x.medio > 0 ? `<td>${milhar(x.normal)}</td><td>${milhar(x.critico)}</td><td><b>${milhar(x.medio)}</b></td>` : '<td colspan="3" class="fraco">não causa dano</td>'}</tr>`).join('')}</tbody></table></div>
  <p>${FERAS[f.id].lore}</p>`;
}
function despHtml(f) {
  if (f.desp) return '';
  const c = { lv: DESPERTA_NV, essencia: custoDesperta(f.id) }, ok = f.lv >= c.lv && S.essencia >= c.essencia;
  return `<div class="bloco"><h3>Despertar</h3><p>${HABS[f.id].h3 ? 'As habilidades 2 e 3 passam' : 'A habilidade 2 passa'} a recarregar 1 turno mais rápido, com mínimo de 2.</p>${tabelaDif(difere(f, S, S, { ...f, desp: 1 }))}<div class="lin"><button class="bt ${ok ? 'luz' : ''}" data-a="desperta ${f.i}" ${ok ? '' : 'disabled'}>Despertar ${ic('essencia')} ${milhar(c.essencia)}</button><span class="fraco">${f.lv < c.lv ? `Precisa do nível ${c.lv}.` : S.essencia < c.essencia ? `Faltam ${milhar(c.essencia - S.essencia)} essências.` : ''}</span></div></div>`;
}
/* encaixes em roda, como um relógio de seis horas */
function fRunas(f) {
  const rs = runasDe(f.i), as = artesDe(f.i), a = atributos(f, S), pos = [[50, 11], [86, 31], [86, 71], [50, 91], [14, 71], [14, 31]];
  return `<div class="rodaL"><div class="roda">${pos.map(([x, y], k) => { const r = rs.find(r => r.s === k + 1); return `<button style="left:${x}%;top:${y}%" data-a="encaixe ${f.i} ${k + 1}" aria-label="Encaixe ${k + 1}${r ? ', ' + textoAtr(...r.m) : ', vazio'}">${r ? runaIcone(r) : `<span class="runa vazia">${k + 1}</span>`}</button>`; }).join('')}<span class="meioR">${recorte(f.id)}</span></div>
  <div class="arts">${['arma', 'reliquia'].map(t => { const x = as.find(x => x.t === t); return `<button data-a="encaixe ${f.i} ${t}">${x ? arteIcone(x) : `<span class="runa vazia">${ic(t)}</span>`}<small>${x ? textoAtr(...x.m) : t === 'arma' ? 'Arma' : 'Relíquia'}</small></button>`; }).join('')}</div></div>
  ${a.conjuntos.length ? `<div class="conj">${a.conjuntos.map(c => `<div class="${c.vezes ? '' : 'fraco'}"><b>${c.n}</b> ${c.tem} de ${c.pede}${c.vezes ? ', ativo' : ''}<p>${c.d}</p></div>`).join('')}</div>` : '<p class="fraco">Toque em um encaixe para pôr uma runa. Runas do mesmo conjunto somam um bônus.</p>'}
  <div class="lin"><button class="bt luz" style="flex:1 1 100%" data-a="autoRuna ${f.i}">Equipar as melhores para ${({ ataque: 'atacar', defesa: 'defender', suporte: 'ajudar a equipe', controle: 'atrapalhar' })[FERAS[f.id].papel]}</button>${rs.length + as.length ? `<button class="bt oco" data-a="tiraTudo ${f.i}">Tirar tudo</button>` : ''}<button class="bt oco" data-a="lab ${f.i}">Laboratório: comparar builds</button></div>`;
}
/* o que muda na própria habilidade: força, chance, cura e recarga */
const cdF = (f, cd) => Math.max(2, cd - (f && f.desp ? 1 : 0));
function mudaHab({ antes: a, depois: d }, f) {
  const l = [], um = x => [].concat(x || []);
  if (a.m !== d.m) l.push(['Força', pct(a.m), pct(d.m)]);
  um(a.ef).forEach((e, i) => { const g = um(d.ef)[i]; if (g.ch !== e.ch) l.push([`Chance: ${EFX[e.k][0].toLowerCase()}`, pct(e.ch), pct(g.ch)]); });
  if (a.cura !== d.cura) l.push(['Cura', pct(a.cura), pct(d.cura)]); if (a.drena !== d.drena) l.push(['Dreno de vida', pct(a.drena), pct(d.drena)]); if (a.revive !== d.revive) l.push(['Vida ao voltar', pct(a.revive), pct(d.revive)]);
  if (a.barra !== d.barra) l.push(['Barra de turno', (a.barra > 0 ? '+' : '') + pct(a.barra), (d.barra > 0 ? '+' : '') + pct(d.barra)]);
  if (cdF(f, a.cd) !== cdF(f, d.cd)) l.push(['Recarga', cdF(f, a.cd) + ' turnos', cdF(f, d.cd) + ' turnos']);
  return l.map(([n, x, y]) => `<tr><th>${n}</th><td>${x}</td><td class="sobe1">${y}</td></tr>`).join('');
}
function fHab(f) {
  const h = HABS[f.id], tot = totalHab(f.id), falta = lumestresPara(f), livres = feras4Skill(S, f.i).filter(m => m.ok).length;
  const um = (q, k) => {
    const lv = f.hab[k], x = habNivel(f.id, k, lv), px = habProxima(f.id, k, lv), max = h[q].up.length, r = px && difere(f, S, S, { ...f, hab: f.hab.map((v, i) => i === k ? v + 1 : v) });
    return `<div class="bloco skF" data-h="${k}"><div class="habT"><i>${k + 1}</i><div><small>Nível ${lv} de ${max}${x.cd ? `, recarrega em ${cdF(f, x.cd)} turnos` : ''}</small><h3>${x.n}</h3></div></div><p>${x.d}${[].concat(x.ef || []).some(e => ['gelo', 'atordoa', 'sono'].includes(e.k)) ? ' Chefes não congelam, não dormem nem ficam atordoados.' : ''}</p>
    <ol class="degrausS">${h[q].up.map((_, n) => `<li class="${n < lv ? 'ok' : n === lv ? 'agora' : ''}"><i>${n + 1}</i><span>${habProxima(f.id, k, n).texto}</span></li>`).join('')}</ol>
    ${px ? `<table class="dif"><thead><tr><th>Se subir agora</th><td>Hoje</td><td>Depois</td></tr></thead><tbody>${mudaHab(px, f)}${r.map(([n, a, b]) => `<tr><th>${n}</th><td>${a}</td><td class="sobe1">${b}</td></tr>`).join('')}</tbody></table><div class="lin pagaS"><button class="bt ${S.lumestre ? 'luz' : ''}" data-a="ensina ${f.i} ${k} ${lv}" ${S.lumestre ? '' : 'disabled'}>${ic('lumestre')} 1 Lumestre</button><button class="bt" data-a="ensinaF ${f.i} ${k}" ${livres ? '' : 'disabled'}>${ic('feras')} 1 fera da família</button></div>` : '<p class="sobe1"><b>No nível máximo.</b></p>'}</div>`;
  };
  return `<div class="fullS ${falta ? '' : 'cheio'}"><b>${falta ? `${falta > 1 ? 'Faltam' : 'Falta'} ${falta} de ${tot} para full skill` : `Full skill: ${tot} de ${tot}`}</b><div class="barra"><i style="width:${(tot - falta) / tot * 100}%"></i></div>${falta ? `<p>Escolha a habilidade e pague com 1 Lumestre ou 1 fera da família ${FAMILIA[FERAS[f.id].fam].n}, de qualquer elemento.</p><p class="temS"><span>${ic('lumestre')} ${milhar(S.lumestre)} ${S.lumestre === 1 ? 'Lumestre' : 'Lumestres'}</span><span>${ic('feras')} ${livres} ${livres === 1 ? 'fera livre' : 'feras livres'}</span></p>` : ''}</div>
  ${um('h1', 0)}${um('h2', 1)}${h.h3 ? um('h3', 2) : ''}<div class="bloco"><div class="habT p"><i>P</i><div><small>Passiva, age sozinha</small><h3>${h.p.n}</h3></div></div><p>${h.p.d}</p></div>${h.lider ? `<div class="bloco"><div class="habT p"><i>L</i><div><small>Vale quando é a primeira do time</small><h3>Habilidade de líder</h3></div></div><p>${h.lider.d}</p></div>` : ''}`;
}

/* ---- escolher o que encaixar ---- */
let escolhe1 = null;
function encaixe(i, s, sel) {
  const f = acha(i), arte = isNaN(+s), todos = arte ? S.artes.filter(a => a.t === s) : S.runas.filter(r => r.s === +s), at = todos.find(x => x.on === f.i);
  const ls = todos.filter(x => x !== at).sort((a, b) => !!a.on - !!b.on || nota(b) - nota(a));
  escolhe1 = [f.i, s]; const x = sel && achaItem(sel);
  folha(`<div class="corpo"><h2>${arte ? (s === 'arma' ? 'Arma' : 'Relíquia') : 'Encaixe ' + s} de ${FERAS[f.id].n}</h2>
  ${x ? `<div class="versusI"><div><small>Agora</small>${at ? fichaItem(at) : '<p class="fraco">Vazio</p>'}</div><div><small>Depois</small>${fichaItem(x)}</div></div><h3>O que muda</h3>${avisoConj(f, comItem(f, x))}${tabelaDif(difere(f, comItem(f, x)))}${x.on ? `<p class="fraco">Está com ${FERAS[acha(x.on).id].n}, que ficará sem ela.</p>` : ''}<div class="lin solta"><button class="bt luz" data-a="poe ${x.i} ${f.i}">Equipar</button><button class="bt oco" data-a="encaixe ${f.i} ${s}">Voltar à lista</button></div>`
    : `${at ? `<div>${fichaItem(at)}</div><div class="lin"><button class="bt" data-a="forja ${at.i} ${f.i}">Melhorar</button><button class="bt oco" data-a="tira ${at.i} ${f.i}">Desencaixar</button></div>` : ''}
    ${ls.length ? `<h3>${at ? 'Trocar por' : 'Escolha uma'}</h3><div class="lista">${ls.slice(0, limite.encaixe).map(y => { const v = poderDe(atributos(f, comItem(f, y)).total) - poder(f); return linhaItem(y, `encaixe ${f.i} ${s} ${y.i}`, `<small class="${v >= 0 ? 'sobe1' : 'desce1'}">Poder ${v >= 0 ? '+' : ''}${milhar(v)}${perdeConj(f, comItem(f, y)).map(k => ', desliga ' + CONJUNTOS[k].n).join('')}${y.on ? ', com ' + FERAS[acha(y.on).id].n : ''}</small>`); }).join('')}</div>${maisBt('encaixe', ls.length)}` : `<p class="fraco">Nenhuma ${arte ? 'peça' : 'runa deste encaixe'} guardada. ${arte ? 'Armas e relíquias' : 'Runas'} caem no mapa e nas masmorras.</p>`}
    <div class="lin"><button class="bt oco" data-a="ficha ${f.i} runas">Voltar para ${FERAS[f.id].n}</button></div>`}</div>`);
  $('#folha').scrollTop = 0;
}
function vesteItem(x, i) { for (const y of x.k ? S.runas : S.artes) if (y !== x && y.on === i && (x.k ? y.s === x.s : y.t === x.t)) y.on = 0; x.on = i; }
/* o que cada papel aproveita de verdade: quem cura quer velocidade e vida, quem controla quer velocidade e precisão */
const PESO_PAPEL = { ataque: [.5, 1.2, .4, 1.5, 20, 30], defesa: [1.3, .35, 1.4, 1.2, 30, 80], suporte: [1.3, .15, 1, 3, 20, 120], controle: [.8, .5, .6, 3, 250, 60] };
const rende = (f, S1) => { const a = atributos(f, S1).total, [h, k, d, v, p, r] = PESO_PAPEL[FERAS[f.id].papel] || PESO_PAPEL.ataque; return a.hp / 8 * h + a.atk * (1 + a.crit * a.critd) * k + a.def * d + a.spd * v + a.prec * p + a.res * r; };
/* escolhe, encaixe por encaixe, a peça livre que mais serve ao papel da fera, sem desligar conjunto que já está ligado */
function autoRuna(i) {
  const f = acha(i); let n = 0;
  for (const s of [1, 2, 3, 4, 5, 6, 'arma', 'reliquia']) {
    const ls = (typeof s === 'number' ? S.runas.filter(r => r.s === s) : S.artes.filter(a => a.t === s)).filter(x => !x.on); let m = null, mp = rende(f, S);
    for (const x of ls) { if (x.k && perdeConj(f, comItem(f, x)).length) continue; const p = rende(f, comItem(f, x)); if (p > mp) { mp = p; m = x; } }
    if (m) { vesteItem(m, f.i); n++; }
  }
  if (n) salva(); const diz = (n ? `${n} ${n > 1 ? 'peças encaixadas' : 'peça encaixada'}` : 'Nada livre melhora esta fera'); ficha(i, 'runas'); avisa(diz);
}

/* ---- lista de itens ---- */
/* a peça na coleção: engaste na cor da raridade, atributo principal grande, secundários e quem usa */
function peca(x) {
  const u = x.on && acha(x.on);
  return `<button class="gemaC ${u ? 'usa' : ''} ${x.n >= 12 ? 'alta' : ''}" style="--r:${RAR[x.r][1]}" data-a="forja ${x.i}"><span class="engaste">${x.k ? runaIcone(x) : arteIcone(x)}</span><span class="diz"><em>${RAR[x.r][0]}${x.k ? ' · ' + CONJUNTOS[x.k].n : x.t === 'arma' ? ' · Arma' : ' · Relíquia'}</em><b>${textoAtr(...x.m)}</b>${x.sub.length || x.x ? `<small>${x.x ? `<i>${textoAtr(...x.x)}</i>` : ''}${x.sub.map(s => `<i>${textoAtr(s.a, s.v + (s.g || 0))}</i>`).join('')}</small>` : ''}</span><span class="dono">${u ? `<span class="mini1">${retrato(u.id)}</span><span>${FERAS[u.id].n}</span>` : '<span>Livre</span>'}</span></button>`;
}
/* a pedra sorteia dentro da faixa quando é usada */
const pedraTxt = x => { const [a, z] = faixaPedra(x), t = textoAtr(x.a, z), p = textoAtr(x.a, a).split(' ')[0]; return a === z ? t : `${p} a ${t.replace('+', '')}`; };
const pedraItem = x => `<div class="gemaC" style="--r:${RAR[x.r][1]}"><span class="engaste"><span class="runa arte">${ic(x.t)}</span></span><span class="diz"><em>${RAR[x.r][0]} · ${x.t === 'grind' ? 'Grind' : 'Gema'}</em><b>${pedraTxt(x)}</b><small><i>Para runas ${CONJUNTOS[x.k].n}</i></small></span></div>`;
let filtro = { t: 'runas', s: 0, k: '' };
function tRunas() {
  const pedras = filtro.t === 'pedras', artes = filtro.t === 'artes';
  let ls = pedras ? S.pedras : artes ? S.artes : S.runas.filter(r => (!filtro.s || r.s === filtro.s) && (!filtro.k || r.k === filtro.k));
  ls = [...ls].sort((a, b) => pedras ? b.r - a.r : b.n - a.n || nota(b) - nota(a));
  const cheia = S[filtro.t].length >= BOLSA[filtro.t], fr = pedras ? [] : fracas(S, filtro.t), lb = abre(S, 'pedras');
  return `<div class="pag"><h1>Runas</h1><div class="abas">${[['runas', `Runas ${S.runas.length}/${BOLSA.runas}`], ['artes', `Artefatos ${S.artes.length}`], ['pedras', `Pedras ${S.pedras.length}`]].map(([k, n]) => `<button data-a="filtra t ${k}" aria-pressed="${filtro.t === k}">${n}</button>`).join('')}</div>
  ${filtro.t === 'runas' ? `<div class="filtros"><div class="encs" role="group" aria-label="Encaixe">${[0, 1, 2, 3, 4, 5, 6].map(n => `<button data-a="filtra s ${n}" aria-pressed="${filtro.s === n}" aria-label="${n ? 'Encaixe ' + n : 'Todos os encaixes'}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l19 11v22L24 46 5 35V13z"/></svg><b>${n || 'Todos'}</b></button>`).join('')}</div><label>Conjunto <select data-m="k"><option value="">Todos</option>${Object.entries(CONJUNTOS).map(([k, c]) => `<option value="${k}" ${filtro.k === k ? 'selected' : ''}>${c.n}</option>`).join('')}</select></label></div>` : ''}
  ${pedras ? `<p>${lb ? abre(S, 'pedras') : 'Grind aumenta um atributo secundário de runa +12 ou mais. Gema troca um atributo por outro, uma por runa. Use na bancada da runa.'}</p><p><b>${ic('recomeco')} ${milhar(S.recomeco)} ${S.recomeco === 1 ? 'Pedra do Recomeço' : 'Pedras do Recomeço'}</b>. Sorteia de novo os secundários de uma runa +12.</p>` : ''}${cheia ? `<p class="alerta"><b>Bolsa cheia.</b> O que cair agora vira centelhas na hora. ${pedras ? 'Use pedras nas suas runas para abrir espaço.' : 'Venda o que não usa para abrir espaço.'}</p>` : ''}${fr.length ? `<div><button class="bt ${cheia ? 'luz' : 'oco'}" data-a="fracas">Vender fracas (${fr.length})</button></div>` : ''}
  ${ls.length ? `<div class="lista gemas">${ls.slice(0, limite.runas).map(x => pedras ? pedraItem(x) : peca(x)).join('')}</div>${maisBt('runas', ls.length)}` : `<div class="vazio">${ic(pedras ? 'gema' : artes ? 'arma' : 'runas')}<p>${filtro.t === 'runas' && (filtro.s || filtro.k) ? 'Nenhuma runa com esse filtro.' : `Nada por aqui ainda. ${pedras ? 'Pedras caem na Pedreira da Lua.' : artes ? 'Armas e relíquias caem na Forja Naufragada.' : 'Runas caem na Gruta dos Ecos e no mapa.'}`}</p><button class="bt luz" data-a="aba masm">Ir às masmorras</button></div>`}</div>`;
}

/* ---- melhoria automática: repete a melhoria comum (mesmo custo, mesmo sorteio) até o nível pedido. Cada passo já fica salvo ---- */
const ATE = [3, 9, 12, 15];
/* gasto médio até o nível, já contando as falhas */
const custoAte = (x, n) => { let c = 0; for (let k = x.n; k < n; k++) c += custoMelhora({ ...x, n: k }) / chanceMelhora({ ...x, n: k }); return Math.round(c); };
const ganhoTxt = g => `${g.tipo === 'novo' ? 'Novo' : 'Aumentou'}: ${textoAtr(g.a, g.v)}`;
async function sobeAte(c, x, alvo) {
  const de = x.n, antes = x.m[1], gs = []; let gasto = 0, vezes = 0, falhas = 0, parou = '';
  cLegenda(`<div class="premio banca auto"><h2>Subindo até +${alvo}</h2><b class="autoN" id="autoN">+${x.n}</b><div class="barra"><i id="autoB" style="width:0%"></i></div><p id="autoM">${textoAtr(...x.m)}</p><ul id="autoG" aria-live="polite"></ul><div class="lin"><button class="bt luz" data-a="cVai para">Parar</button></div></div>`);
  cEspera(c).then(() => { parou = 'Você parou aqui.'; });   // Parar, Voltar do celular e Esc param do mesmo jeito
  while (C === c && !parou && x.n < alvo) {
    const custo = custoMelhora(x); if (S.cent < custo) { parou = 'As centelhas acabaram.'; break; }
    const m = tentaMelhora(x); if (!m.ok) break;
    S.cent -= custo; gasto += custo; if (m.falhou) falhas++; else vezes++; Object.assign(x, m.item); if (!m.falhou) conta(S, 'melhora'); salva();
    if (m.falhou) { $('#autoN').textContent = `+${x.n}, falhou`; som('ruim'); await espera(200); continue; }
    $('#autoN').textContent = '+' + x.n; $('#autoB').style.width = 100 * (x.n - de) / (alvo - de) + '%'; $('#autoM').textContent = textoAtr(...x.m);
    if (m.ganhou) { gs.push({ n: x.n, ...m.ganhou }); $('#autoG').insertAdjacentHTML('beforeend', `<li><b>+${x.n}</b> ${ganhoTxt(m.ganhou)}</li>`); }
    const luz = m.ganhou || x.n === alvo ? c.ar.forja(x.r, true) : (som('forja'), 0); if (luz && luz.catch) luz.catch(() => { });
    await espera(m.ganhou ? 380 : 130);
  }
  if (C !== c) return null;
  return { de, ate: x.n, vezes, falhas, gasto, gs, parou, a: x.m[0], antes, depois: x.m[1] };
}
const resumoAte = q => `<div class="item resumoA" aria-live="polite"><b>De +${q.de} para +${q.ate}${q.parou ? `. ${q.parou}` : ''}</b><p>${q.vezes} ${q.vezes === 1 ? 'melhoria' : 'melhorias'}, ${q.falhas ? `${q.falhas} ${q.falhas === 1 ? 'falha' : 'falhas'}` : 'nenhuma falhou'}. Gasto: ${ic('cent')} ${milhar(q.gasto)}${q.vezes ? `. ${textoAtr(q.a, q.antes)} foi para <b class="sobe1">${textoAtr(q.a, q.depois)}</b>` : ''}</p>${q.gs.length ? `<ul>${q.gs.map(g => `<li><b>+${g.n}</b> ${ganhoTxt(g)}</li>`).join('')}</ul>` : ''}</div>`;

const maiorDano = f => Math.max(...previaDano(f, S).map(d => d.medio));
/* ---- bancada: a peça em 3D recebe as faíscas a cada melhoria ---- */
async function forja(i, volta) {
  let x = achaItem(i); if (!x) return; fecha();
  const c = await cAbre('fogo').catch(() => null); if (!c) { cFecha(); return avisa('A cena 3D não abriu. Confira a internet.'); }
  $('#raio').className = 'bancada'; $('#raio').style.setProperty('--r', RAR[x.r][1]);
  c.ar.presenteia(x.k ? { t: 'runa', cor: RAR[x.r][1], glifo: glifo(x.k) } : { t: x.t, cor: RAR[x.r][1] }, x.r);
  let marca = null, msg = '', pedras = false, res = null, ruim = false;
  while (C === c) {
    x = achaItem(i); const p = previaMelhora(x), ps = x.k ? S.pedras.filter(q => q.k === x.k) : [], us = [];
    if (pedras) for (const q of ps) x.sub.forEach((s, k) => { if (podePedra(x, q, k).ok) us.push([q, k]); });
    const f = x.on && acha(x.on);
    cLegenda(`<div class="premio banca"><h2>${x.k ? 'Runa ' + CONJUNTOS[x.k].n : x.t === 'arma' ? 'Arma' : 'Relíquia'}${x.n ? ' +' + x.n : ''}</h2>${msg ? `<p class="${ruim ? 'desce1' : 'sobe1'}"><b>${msg}</b></p>` : ''}${res ? resumoAte(res) : ''}${fichaItem(x, marca).replace(res ? /<p class="fraco">Conjunto[^<]*<\/p>/ : '', '')}
    ${pedras ? `${us.length ? `<div class="lista pq">${us.map(([q, k]) => `<button class="lente" data-a="cVai p:${q.i}:${k}"><span><b>${q.t === 'grind' ? 'Grind' : 'Gema'}: ${pedraTxt(q)}</b><small>${q.t === 'grind' ? x.sub[k].g ? `Fica o maior entre este e o grind de ${textoAtr(x.sub[k].a, x.sub[k].g)} em` : 'Soma a' : 'Troca'} ${textoAtr(x.sub[k].a, x.sub[k].v)}${q.t !== 'grind' && x.sub[k].g ? ' e apaga o grind dele' : ''}</small></span></button>`).join('')}</div>` : `<p class="fraco">${abre(S, 'pedras') ? abre(S, 'pedras') + ' ' : x.n < 12 && !ps.some(q => q.t === 'gema') ? 'Grinds pedem runa +12. ' : ''}Nenhuma pedra sua serve nesta runa agora.</p>`}<div class="lin"><button class="bt oco" data-a="cVai voltap">Voltar</button></div>`
      : `${p ? `<p>${textoAtr(p.a, p.antes)} vai para <b class="sobe1">${textoAtr(p.a, p.depois)}</b>. ${p.marco}</p><p class="sorteM ${p.chance < 1 ? 'risco' : ''}">Chance de dar certo: <b>${pct(p.chance)}</b>.${p.chance < 1 ? ' Se falhar, gasta as centelhas e a peça fica como está.' : ''}</p>` : '<p class="fraco">Já está no nível máximo.</p>'}
    ${p ? `<div class="ate" role="group" aria-label="Melhorar sozinho até">${ATE.filter(n => n > x.n).map(n => `<button class="bt" data-a="cVai ate:${n}" ${S.cent < p.custo ? 'disabled' : ''}>Até +${n}<small>${ic('cent')}${n > 6 ? '±' : ''}${curto(custoAte(x, n))}</small></button>`).join('')}</div>` : ''}<div class="lin">${p ? `<button class="bt luz" data-a="cVai sobe" ${S.cent < p.custo ? 'disabled' : ''}>Melhorar ${ic('cent')} ${milhar(p.custo)}</button>` : ''}${x.k ? '<button class="bt oco" data-a="cVai pedra">Grind e gema</button>' : ''}${x.k && x.n >= 12 ? `<button class="bt oco" data-a="cVai reav">${ic('recomeco')} Reavaliar (${milhar(S.recomeco)})</button>` : ''}${x.k ? '<button class="bt oco" data-a="cVai sorte">Chances</button>' : ''}<button class="bt oco" data-a="cVai tranca">${ic('cadeado')} ${x.tr ? 'Desproteger' : 'Proteger'}</button>${f || x.tr ? '' : `<button class="bt oco" data-a="cVai vende">Vender ${ic('cent')} ${milhar(vende(x))}</button>`}<button class="bt oco" data-a="cVai sai">Pronto</button></div><p class="fraco">Você tem ${milhar(S.cent)} centelhas.${f ? ` Peça de ${FERAS[f.id].n}. ${previaDano(f, S).filter(d => d.medio > 0).map(d => `${d.h.n || d.h}: ${milhar(d.medio)} de dano`).join(', ')}.` : ''}</p>`}</div>`);
    const r = await cEspera(c); if (C !== c) return; msg = ''; marca = null; res = null; ruim = false;
    if (r.startsWith('ate:')) { const f0 = f && maiorDano(f); res = await sobeAte(c, x, +r.slice(4)); if (!res) return; const u = res.gs[res.gs.length - 1], d = f && maiorDano(f); marca = u; if (f && d > f0) msg = `Dano médio de ${milhar(f0)} para ${milhar(d)}`; continue; }
    if (r === 'sobe') {
      const m = tentaMelhora(x); if (!m.ok || S.cent < m.custo) continue; cLegenda('');
      const antes = f && maiorDano(f); S.cent -= m.custo; Object.assign(x, m.item); if (!m.falhou) conta(S, 'melhora'); salva();
      if (m.falhou) { som('ruim'); await espera(260); ruim = true; msg = `Falhou. A peça continua em ${x.n ? '+' + x.n : '+0'}`; continue; }
      await c.ar.forja(x.r, x.n % 3 === 0); marca = m.ganhou; const dep = f && maiorDano(f);
      msg = m.ganhou ? `Em +${x.n}, ${m.ganhou.tipo === 'novo' ? 'atributo novo' : 'aumentou'}: ${textoAtr(m.ganhou.a, m.ganhou.v)}` : `Agora é +${x.n}`; if (f && dep > antes) msg += `. Dano médio de ${milhar(antes)} para ${milhar(dep)}`;
    } else if (r === 'sorte') { await cChances(c, x); if (C !== c) return; } else if (r === 'tranca') { x.tr = x.tr ? 0 : 1; if (!x.tr) delete x.tr; salva(); msg = x.tr ? 'Protegida: não dá para vender nem reavaliar' : 'Proteção tirada'; }
    else if (r === 'reav') { const q = await cReavalia(c, x); if (C !== c) return; if (q) { msg = q; ruim = q[0] === '!'; msg = msg.replace('!', ''); } }
    else if (r === 'pedra') pedras = true; else if (r === 'voltap') pedras = false;
    else if (r.startsWith('p:')) { const [, q, k] = r.split(':'), pd = S.pedras.find(z => z.i === +q); if (pd && pd.t !== 'grind' && !await certeza({ t: 'Trocar este atributo?', d: `<p>Sai ${textoAtr(x.sub[+k].a, x.sub[+k].v)}, entra ${pedraTxt(pd)}, sorteado na hora. Não dá para desfazer.${x.sub[+k].g ? ' O grind dele se perde.' : ''}</p>`, sim: 'Trocar', nao: 'Deixar como está' })) continue; if (C !== c) return; const nx = pd && aplicaPedra(x, pd, +k); if (nx) { cLegenda(''); Object.assign(x, nx); S.pedras = S.pedras.filter(z => z !== pd); salva(); await c.ar.forja(pd.r, true); marca = x.sub[+k]; msg = 'Ficou: ' + textoAtr(x.sub[+k].a, x.sub[+k].v + (x.sub[+k].g || 0)); pedras = false; } }
    else if (r === 'vende') { if (await vendeItem(x.i)) break; if (C !== c) return; } else break;
  }
  if (C === c) cFecha(); desenha(); if (volta) ficha(volta, 'runas');
}
/* a tabela de chances: os mesmos pesos que o sorteio usa, para esta runa */
async function cChances(c, x) {
  const l = chancesSub(x).sort((a, b) => b.p - a.p), cheia = x.sub.length >= 4;
  cLegenda(`<div class="premio banca"><h2>Chances desta runa</h2><p>${cheia ? 'Ela já tem 4 secundários: em +3, +6, +9 e +12, um deles aumenta, com chance igual para cada.' : 'Próximo atributo novo:'}</p>
  ${cheia ? '' : `<table class="stat chanS"><thead><tr><th>Atributo</th><th>Chance</th><th>Valor</th></tr></thead><tbody>${l.map(q => `<tr><th>${ATRS[q.a].n}${ATRS[q.a].pct ? ' %' : ''}</th><td><b>${pct1(q.p)}</b></td><td>${textoAtr(q.a, q.de).split(' ')[0]} a ${textoAtr(q.a, q.ate).split(' ')[0].replace('+', '')}</td></tr>`).join('')}</tbody></table>`}
  <p>Cada valor da faixa tem a mesma chance. Melhorar: 100% até +6, depois 90%, 85%, 80%, 75%, 70%, 65%, 60%, 55% e 50% no +15.</p><p>${rnNotaTexto(x)}</p><div class="lin"><button class="bt luz" data-a="cVai volta">Voltar</button></div></div>`);
  await cEspera(c);
}
const pct1 = v => (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
/* reavaliar: gasta a pedra, mostra as duas e o jogador fica com a que quiser. A pedra já saiu quando a nova aparece. Fechar no meio mantém a runa antiga e guarda a nova em x.rv: ao voltar, a escolha continua sem gastar outra */
async function cReavalia(c, x) {
  const por = podeReavaliar(x); if (por) return '!' + por; if (S.recomeco < 1 && !x.rv) return '!Você não tem Pedra do Recomeço. Ela cai na Pedreira da Lua, no Abismo e na Escada';
  const perde = x.sub.some(s => s.g || s.j), cara = x.r > 3 || x.e > 5;
  if (!x.rv && !await certeza({ t: 'Reavaliar esta runa?', d: `<p>Gasta 1 Pedra do Recomeço. Encaixe, conjunto, principal, atributo de nascença e nível ficam. Os secundários e todos os aumentos são sorteados de novo.</p>${perde ? '<p><b>A versão nova vem sem os grinds e sem a gema.</b></p>' : ''}<p>Você vê as duas e escolhe com qual fica.</p>`, sim: 'Reavaliar', nao: 'Agora não' })) return ''; if (C !== c) return '';
  let msg = '';
  while (C === c) {
    const nova = rnReavPaga(S, x); if (!nova) return msg; salva(); cLegenda(''); await c.ar.forja(x.r, true); if (C !== c) return '';
    const f = x.on && acha(x.on), dif = f ? tabelaDif(difere(f, comRegistro(t => Object.assign(t.runas.find(r => r.i === x.i), nova)))) : '';
    let r; do {
      cLegenda(`<div class="premio banca reavT"><h2>Qual fica?</h2><div class="versusI"><div><small>Como está, nota ${nota(x)}</small>${fichaItem(x)}</div><div><small>Nova, nota ${nota(nova)}</small>${fichaItem(nova)}</div></div>${dif}<div class="lin"><button class="bt" data-a="cVai fica">Ficar com a atual</button><button class="bt ${nota(nova) > nota(x) ? 'luz' : ''}" data-a="cVai aceita">Aceitar a nova</button>${S.recomeco ? `<button class="bt oco" data-a="cVai outra">Tentar de novo ${ic('recomeco')} ${milhar(S.recomeco)}</button>` : ''}</div><p class="fraco">Tentar de novo descarta a nova e mantém a atual para comparar.</p></div>`);
      r = await cEspera(c); if (C !== c) return '';
      if (r === 'aceita' && cara && !await certeza({ t: `Trocar a runa ${x.r > 3 ? RAR[x.r][0].toLowerCase() : 'de 6 estrelas'}?`, d: `<p>Os atributos de agora somem para sempre.${perde ? ' Os grinds e a gema também.' : ''}</p>`, sim: 'Trocar', nao: 'Voltar' })) r = '';
      if (C !== c) return '';
    } while (!r);
    if (r === 'outra') { delete x.rv; continue; }
    rnReavFecha(x, r === 'aceita'); salva(); if (r === 'aceita') { return 'Runa reavaliada'; }
    return 'Você ficou com a runa que tinha';
  }
}
/* ---- vender e soltar: tudo o que some pode voltar por alguns segundos ---- */
function vendeLista(quais) {
  const v = vendeItens(S, quais), dono = S; if (!v) return false; salva(); som('moeda');
  avisa(`${v.n > 1 ? `${v.n} peças vendidas` : 'Vendida'} por ${milhar(v.cent)} centelhas`, () => {
    if (S !== dono || !desfazVenda(S, v)) return S === dono && S.cent < v.cent ? 'As centelhas da venda já foram gastas' : 'Não dá mais para desfazer';
    salva(); desenha(); return 'Venda desfeita: tudo voltou para a bolsa';
  }); return true;
}
/* peça rara ou já melhorada pede confirmação; a comum só oferece desfazer */
async function vendeItem(i) {
  const x = achaItem(i); if (!x || x.on) return false; if (x.tr) { avisa('Esta peça está protegida'); return false; }
  if ((x.r > 1 || x.n) && !await certeza({ t: `Vender esta ${x.k ? 'runa' : x.t === 'arma' ? 'arma' : 'relíquia'}?`, d: `${fichaItem(x)}<p>Você recebe ${milhar(vende(x))} centelhas.</p>`, sim: 'Vender', nao: 'Ficar com ela' })) return false;
  return achaItem(i) === x && vendeLista([x.i]);
}
/* as fracas, cada uma com o motivo; tocar em uma guarda */
let guardadas = new Set();
function verFracas(i) {
  if (i === undefined) guardadas = new Set(); else guardadas.has(+i) ? guardadas.delete(+i) : guardadas.add(+i);
  const l = fracas(S, filtro.t), vai = l.filter(x => !guardadas.has(x.item.i)), d = $('#folha'), y = i !== undefined && d.open ? d.scrollTop : 0;
  folha(`<div class="corpo"><h2>Vender as fracas</h2><p>Estas peças perdem para o que você já tem. Toque em uma para guardar.</p>
  <div class="lista">${l.map(({ item: x, motivo }) => `<button class="lente ${guardadas.has(x.i) ? 'guarda' : ''}" data-a="fracas ${x.i}" aria-pressed="${!guardadas.has(x.i)}">${x.k ? runaIcone(x) : arteIcone(x)}<span><b>${textoAtr(...x.m)}</b><small>${motivo}</small><small class="${guardadas.has(x.i) ? 'sobe1' : ''}">${guardadas.has(x.i) ? 'Fica na bolsa' : `Vende por ${milhar(vende(x))}`}</small></span></button>`).join('')}</div>
  <div class="solta lin"><button class="bt ${vai.length ? 'luz' : ''}" data-a="vendeFracas" ${vai.length ? '' : 'disabled'}>${vai.length ? `Vender ${vai.length} ${ic('cent')} ${milhar(vai.reduce((a, x) => a + vende(x.item), 0))}` : 'Nenhuma para vender'}</button></div></div>`);
  d.scrollTop = y;
}
/* cópias: de cada fera fica a melhor, e a equipe não entra. As que dá para soltar sem pena já vêm marcadas */
function copias() {
  const por = {}, eq = f => S.time.includes(f.i); S.feras.forEach(f => (por[f.id] = por[f.id] || []).push(f));   // travada conta como a que fica
  return Object.values(por).flatMap(l => l.length < 2 ? [] : l.sort((a, b) => eq(b) - eq(a) || (b.trava || 0) - (a.trava || 0) || estDe(b) - estDe(a) || (b.desp || 0) - (a.desp || 0) || somaHab(b) - somaHab(a) || b.lv - a.lv).slice(1).filter(f => !eq(f) && !f.trava)).sort((a, b) => FERAS[a.id].e - FERAS[b.id].e || a.lv - b.lv);
}
/* o que renderia soltar estas, na mesma conta da entrega, sem mexer no progresso */
const rendeSoltar = is => somaPremios(soltaFeras({ ...S, feras: [...S.feras], pecas: { ...S.pecas }, runas: S.runas.map(x => ({ ...x })), artes: S.artes.map(x => ({ ...x })) }, is) || []);
let soltaS = new Set();
/* nada vem marcado: o jogador escolhe quem vai e se vira ponto ou essência */
function verRepetidas(i) {
  const l = copias(), bom = new Set(repetidas(S).filter(x => !cuidadosCom(acha(x)).vezes)), d = $('#folha'), y = i !== undefined && d.open ? d.scrollTop : 0;   // simples: nem 5 estrelas, nem luz ou escuridão, nem treinada
  if (i === undefined) soltaS = new Set(); else if (i === 'simples') soltaS = bom; else if (i === 'nenhuma') soltaS = new Set(); else if (i !== 'fica') soltaS.has(+i) ? soltaS.delete(+i) : soltaS.add(+i);
  soltaS = new Set(l.filter(f => soltaS.has(f.i)).map(f => f.i)); const vai = l.filter(f => soltaS.has(f.i)), presa = vai.find(f => motivoFica(S, f)), g = { mare: 0, eclipse: 0 }; vai.forEach(f => { const p = pontosDe(f); g[p.moeda] += p.n; });
  const rende = Object.keys(g).filter(k => g[k]).map(k => `${ic(k)} ${milhar(g[k])}`).join(' ');
  folha(`<div class="corpo repT"><h2>Repetidas</h2>${l.length ? `<p>A melhor cópia de cada fera, a equipe e as travadas ficam fora desta lista. Marque quem vai embora. Para skill up ou material, abra a ficha da fera.</p>
  <div class="lin"><button class="bt oco" data-a="repetidas simples" ${bom.size ? '' : 'disabled'}>Marcar as simples (${bom.size})</button>${vai.length ? '<button class="bt oco" data-a="repetidas nenhuma">Desmarcar</button>' : ''}</div>
  <div class="grade">${l.map(f => cartaF(f, { a: `repetidas ${f.i}`, p: soltaS.has(f.i), c: soltaS.has(f.i) ? 'dentro' : '', marca: soltaS.has(f.i) ? 'Vai' : motivoFica(S, f) ? 'Com runa' : estDe(f) > FERAS[f.id].e ? 'Evoluída' : cuidadosCom(f).vezes > 1 ? 'Rara' : bom.has(f.i) ? '' : 'Treinada', sub: `Nível ${f.lv}` })).join('')}</div>
  <div class="solta duasS">${presa ? `<p class="alerta">${FERAS[presa.id].n} está com runa ou equipamento. Tire antes de trocar por pontos.</p>` : ''}<div class="lin"><button class="bt" data-a="soltaVai" ${vai.length ? '' : 'disabled'}>${vai.length ? `Soltar ${vai.length}: ${ic('essencia')} ${milhar(vai.reduce((a, f) => a + valeSoltar(S, f).essencia, 0))}` : 'Soltar'}</button><button class="bt ${vai.length && !presa ? 'luz' : ''}" data-a="trocaVai" ${vai.length && !presa ? '' : 'disabled'}>${vai.length ? `Trocar ${vai.length}: ${rende}` : 'Marque quem vai'}</button></div></div>` : '<p>Você não tem repetidas livres. As travadas e as da equipe não aparecem aqui.</p><div class="lin"><button class="bt" data-a="fecha">Fechar</button></div>'}</div>`);
  d.scrollTop = y;
}
/* treino: quem vai já vem marcado, das mais simples para as melhores, só até encher o nível */
let treinoS = new Set(), treinoI = 0;
const paraTreino = f => copias().filter(x => x !== f && S.feras.some(y => y !== x && y.id === x.id));
function verTreino(i, x) {
  const f = acha(i), d = $('#folha'), y = x !== undefined && d.open ? d.scrollTop : 0; if (!f) return; const l = paraTreino(f), falta = faltaTeto(f);
  if (x === undefined) { treinoS = new Set(); treinoI = +i; const bom = new Set(repetidas(S)); let n = 0; for (const q of l) if (n < falta && bom.has(q.i) && FERAS[q.id].e < 5) { treinoS.add(q.i); n += xpTreino(q); } }
  else if (!+x) treinoS.clear(); else if (treinoS.has(+x)) treinoS.delete(+x);
  else if (l.filter(q => treinoS.has(q.i)).reduce((a, q) => a + xpTreino(q), 0) >= falta) return avisa(`${FERAS[f.id].n} já chega ao nível ${nvMax(f)}. Desmarque outra para trocar.`); else treinoS.add(+x);
  const vai = l.filter(q => treinoS.has(q.i)), xp = vai.reduce((a, q) => a + xpTreino(q), 0), t = { ...f }; ganhaXp({ feras: [t] }, t.i, xp);
  folha(`<div class="corpo treino"><h2>Treinar ${FERAS[f.id].n}</h2>${l.length ? `<p>As repetidas marcadas vão embora e viram experiência. A melhor de cada uma fica com você.</p>
  <p class="nivelT"><b>Nível ${f.lv}</b> ${vai.length ? `<span aria-hidden="true">→</span> <b class="sobe1">nível ${t.lv}</b>` : ''} <span class="fraco">+${milhar(xp)} de experiência${xp > falta ? `. <b class="desce1">${milhar(xp - falta)} se perdem</b>` : ''}</span></p>
  <div class="grade">${l.map(q => cartaF(q, { a: `treino ${f.i} ${q.i}`, p: treinoS.has(q.i), c: treinoS.has(q.i) ? 'dentro' : '', marca: treinoS.has(q.i) ? 'Vai' : '', sub: `Nível ${q.lv}${somaHab(q) ? ', hab. treinada' : ''}<br>+${milhar(xpTreino(q))} exp.` })).join('')}</div>
  <div class="solta lin"><button class="bt ${vai.length ? 'luz' : ''}" data-a="treinaVai" ${vai.length ? '' : 'disabled'}>${vai.length ? `Treinar: ${vai.length}` : 'Marque quem vai'}</button>${vai.length ? `<button class="bt oco" data-a="treino ${f.i} 0">Desmarcar</button>` : ''}</div>` : `<p>Você não tem repetidas fora da equipe. Lute com ${FERAS[f.id].n} na equipe para ganhar experiência.</p><div class="lin"><button class="bt" data-a="ficha ${f.i} status">Voltar</button></div>`}</div>`);
  d.scrollTop = y;
}
async function treinaCom() {
  const f = acha(treinoI), dono = S, vai = f ? paraTreino(f).filter(q => treinoS.has(q.i)) : []; if (!vai.length) return;
  const cinco = vai.filter(q => FERAS[q.id].e > 4).length, perde = vai.reduce((a, q) => a + xpTreino(q), 0) - faltaTeto(f), cuidou = vai.filter(q => q.desp || somaHab(q)).length;
  if (!await certeza({ t: `Treinar ${FERAS[f.id].n}?`, d: `<p>Vão embora: <b>${nomesDe(vai)}</b>. As runas que usam voltam para a bolsa. Não dá para desfazer.</p>${cinco ? `<p class="alerta">${cinco > 1 ? `${cinco} delas têm` : 'Uma delas tem'} 5 estrelas.</p>` : ''}${cuidou ? `<p class="alerta">${cuidou > 1 ? `${cuidou} delas já despertaram ou têm` : 'Uma delas já despertou ou tem'} habilidade treinada.</p>` : ''}${perde > 0 ? `<p class="alerta">${FERAS[f.id].n} chega ao nível ${nvMax(f)}, e ${milhar(perde)} de experiência se perdem.</p>` : ''}`, sim: 'Treinar', nao: 'Agora não' }) || S !== dono) return;
  const a0 = { ...f }, r = treina(S, f.i, vai.map(q => q.i)); if (!r) return avisa('Não deu para treinar agora. Confira as marcadas.');
  const dif = difere(a0, S, S, f); salva(); fecha();
  if (r.item.para > r.item.de) await cenaFera(f, `Nível ${r.item.para}`, tabelaDif(dif), 4); else avisa(`+${milhar(r.n)} de experiência`);
  desenha(); ficha(f.i, 'status');
}
const nomesDe = l => { const m = new Map(); l.forEach(f => m.set(f.id, (m.get(f.id) || 0) + 1)); return [...m].map(([id, n]) => (n > 1 ? n + ' ' : '') + FERAS[id].n).join(', '); };
async function soltaCom(l) {
  if (!l.length) return; const is = l.map(f => f.i), bom = new Set(repetidas(S)), tr = l.filter(f => !bom.has(f.i)).length, uma = l.length < 2, dono = S;
  if (!await certeza({ t: uma ? `Soltar ${FERAS[l[0].id].n}?` : `Soltar ${l.length} feras?`, d: `<p>${uma ? valeSoltar(S, l[0]).texto : `Vão embora: <b>${nomesDe(l)}</b>.`} As runas que usam voltam para a bolsa.</p>${!uma && tr ? `<p class="alerta">${tr > 1 ? `${tr} delas já foram treinadas` : 'Uma delas já foi treinada'}.</p>` : ''}`, sim: 'Soltar', nao: uma ? 'Ficar com ela' : 'Ficar com elas' }) || S !== dono) return;
  const eq = [...S.runas, ...S.artes].filter(x => is.includes(x.on)).map(x => [x, x.on]), ps = soltaFeras(S, is); if (!ps) return avisa('Ela está travada, na equipe, ou é a sua última fera.');
  const g = somaPremios(ps); salva(); fecha(); desenha(); som('premio');
  avisa('Você recebeu ' + g.map(premioTxt).join(', '), () => {
    if (S !== dono || S.feras.length + l.length > BOLSA.feras) return 'Não dá mais para desfazer'; if (g.some(p => (p.t === 'peca' ? S.pecas[p.k] || 0 : S.essencia) < p.n)) return 'O que você recebeu já foi gasto';
    g.forEach(p => { somaReal(S, p.t, p.k, -p.n); if (p.t === 'peca') { S.pecas[p.k] -= p.n; if (!S.pecas[p.k]) delete S.pecas[p.k]; } else S.essencia -= p.n; });
    S.feras.push(...l); eq.forEach(([x, i]) => { if (!x.on && achaItem(x.i) === x) x.on = i; }); salva(); desenha(); return uma ? 'Ela voltou' : 'Elas voltaram';
  });
}
const ACF = {
  soltar(i) { const f = acha(i); if (f) soltaCom([f]); }, fracas: verFracas, repetidas: verRepetidas, trocaVai() { porPontos(copias().filter(f => soltaS.has(f.i)).map(f => f.i), () => verRepetidas()); }, soltaVai() { soltaCom(copias().filter(f => soltaS.has(f.i))); },
  ficha, encaixe, forja, autoRuna, treino: verTreino, treinaVai: treinaCom,
  posa() { if (VT && VT.a) cPose(VT.ar, VT.a); },
  time(i) { mudaTime(+i); ficha(i); desenha(); },
  poe(x, i) { vesteItem(achaItem(x), +i); salva(); ficha(i, 'runas'); if (VT && VT.a) cPose(VT.ar, VT.a, 'Win'); },
  tira(x, i) { achaItem(x).on = 0; salva(); ficha(i, 'runas'); },
  tiraTudo(i) { for (const x of [...S.runas, ...S.artes]) if (x.on === +i) x.on = 0; salva(); ficha(i, 'runas'); },
  filtra(k, v) { filtro[k] = k === 's' ? +v : v; desenha(); },
  vendeFracas() { const l = fracas(S, filtro.t).map(x => x.item.i).filter(i => !guardadas.has(i)); if (!l.length) return; fecha(); vendeLista(l); desenha(); },
  /* de: o nível que o botão mostrava. Se já mudou, a regra devolve null e nada é gasto */
  async ensina(i, k, de) {
    const f = acha(i); k = +k; const px = f && habProxima(f.id, k, +de), r = px && sobeHab(S, +i, k, +de); if (r) await aprendeu(f, k, px, r);
  },
  async desperta(i) {
    const f = acha(i), d = difere(f, S, S, { ...f, desp: 1 }); if (!desperta(S, +i)) return;
    salva(); fecha(); await cenaFera(f, 'Despertou', tabelaDif(d), 5); desenha(); ficha(i, 'status');
  }
};
/* na ficha em pé, a câmera recua até a fera inteira caber, da cabeça (ou auréola) ao chão, com folga para o botão */
function enquadraVit(ar, a) {
  const mede = Object.getPrototypeOf(ar).mede, alt = a.alt + (a.F && a.F.voa || 0) * (a.s || 0) * 1.4;
  ar.mede = function () {
    mede.call(this); if (!this.retrato) return; const w = this.alvo.clientWidth || 1, h = this.alvo.clientHeight || 1, tan = Math.tan(this.base.f * Math.PI / 360);
    const vis = Math.max(alt / .72, alt * 1.15 / .96 * h / w), d = vis / 2 / tan, y = vis * .32; this.base.p.set(0, y + d * .2, d); this.base.o.set(0, y, 0); this.camP.copy(this.base.p); this.camO.copy(this.base.o);
    if (this.fundo) { const q = this.cam.clone(); q.position.copy(this.base.p); q.lookAt(this.base.o); q.updateMatrixWorld(); this.camB = q; this.fundo.material.uniforms.h.value = Math.min(.9, this.base.p.clone().set(0, 0, -(this.raioP || 9)).project(q).y / 2.24 + .5); }
  };
  ar.mede();
}
