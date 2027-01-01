/* Farol das Feras: progresso salvo, telas e ações.
   Regras em equip.js, combate.js e premios.js; cenas em arena3d.js, luta.js e cenas.js; ficha e runas em fera.js. */

/* ---------- versão de teste ---------- */
/* ligada: quem abre sem progresso começa no modo de teste, e tudo é guardado com outro nome, longe do jogo publicado.
   Para virar o jogo normal, basta trocar por false */
const VERSAO_DE_TESTE = true;
Object.assign(CHAVES, { modo: 'farol-modo', dicas: 'farol-dicas', chegou: 'farol-chegou' });
if (VERSAO_DE_TESTE) for (const k in CHAVES) CHAVES[k] = 'previa-' + CHAVES[k];
leDicas();

/* ---------- progresso ---------- */
const le = (o, teste) => { const r = !o || typeof o !== 'object' ? null : o.v === 1 ? migraV1(o) : limpaRegistro(o, teste); return r && r.dev && r.dev.on ? devLiga(r) : r; };
const doAparelho = k => { try { return le(JSON.parse(localStorage.getItem(k)), k === CHAVES.teste); } catch { return null; } };
/* em qual dos dois jogos a pessoa estava: recarregar não troca de jogo */
const guardaModo = m => { try { localStorage.setItem(CHAVES.modo, m); } catch { } }, modoSalvo = () => { try { return localStorage.getItem(CHAVES.modo); } catch { return null; } };
const doTeste = () => doAparelho(CHAVES.teste) || registroTeste(), doNormal = () => doAparelho(CHAVES.normal) || doAparelho(CHAVES.v1);
let S = (n => modoSalvo() === 'teste' || (VERSAO_DE_TESTE && !n && !modoSalvo()) ? doTeste() : n || novoRegistro())(doNormal());
let nuvem = null, nuvemOk = false, meuId = null, enviando = false, sujo = false, souDono = false;

function salva() {
  S.n++; devEnche(S);
  try { localStorage.setItem(S.teste ? CHAVES.teste : CHAVES.normal, JSON.stringify(paraSalvar(S))); salva.falhou = 0; } catch { if (!salva.falhou) setTimeout(() => avisa('Não consegui salvar neste aparelho. Seu progresso pode se perder.')); salva.falhou = 1; }
  if (!S.teste) { sujo = true; envia(); }
}
async function envia() {
  if (!nuvemOk || enviando || !sujo) return;
  enviando = true;
  while (sujo && !S.teste) {
    sujo = false;
    try { await nuvem.set(JSON.parse(JSON.stringify(paraSalvar(S)))); } catch { sujo = true; break; }
    await espera(1200);
  }
  enviando = false;
}
/* na conta e no aparelho: vale o registro com mais jogadas. O modo de teste nunca passa por aqui */
async function puxa() {
  if (!nuvem || S.teste) return;
  try {
    const snap = await nuvem.get(), cache = snap.metadata && snap.metadata.fromCache;
    if (S.teste || (!snap.exists && cache)) return;
    const c = snap.exists ? le(snap.data()) : null;
    if (S.u && S.u !== meuId) S = novoRegistro();
    if (c && c.n > S.n && !L && !C) { S = c; try { localStorage.setItem(CHAVES.normal, JSON.stringify(paraSalvar(S))); } catch { } if (!$('#folha').open) desenha(); }
    S.u = meuId;
    if (!cache) { nuvemOk = true; if (S.n && (!c || S.n > c.n)) { sujo = true; envia(); } }
  } catch { }
}
async function ligaNuvem() {
  try {
    if (!window.claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return;
    meuId = await user.id(); if (!meuId) return;
    nuvem = db.doc('data/users/' + meuId + '/save');
    await puxa(); souDono = (await user.isOwner()) === true;
    if (souDono && !L && !C && !$('#folha').open) desenha();
  } catch { }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { puxa(); envia(); } });

/* ---------- telas ---------- */
const TELAS = { farol: 'Farol', mapa: 'Mapa', feras: 'Feras', runas: 'Runas', invocar: 'Invocar' };
let tela = 'farol', aba = 'mapa';
/* volta: função de desfazer; o aviso ganha um botão e fica mais tempo */
let volta1 = null;
function avisa(t, volta) {
  const a = $('#aviso'); volta1 = volta || null; a.innerHTML = '<span></span>' + (volta ? '<button class="bt" data-a="desfaz">Desfazer</button>' : ''); a.firstChild.textContent = t; clearTimeout(avisa.t);
  a.classList.remove('on'); poeAviso(); void a.offsetWidth; a.classList.add('on');
  avisa.t = setTimeout(() => { a.classList.remove('on'); volta1 = null; setTimeout(() => { if (a.showPopover && !a.classList.contains('on') && a.matches(':popover-open')) a.hidePopover(); }, 260); }, volta ? 9000 : 3200);
}
/* com uma folha aberta, só o que está dentro dela recebe toque: o aviso muda de lugar junto */
function poeAviso() {
  const a = $('#aviso'), d = $('#folha'), pai = d.open ? d : document.body; if (a.parentNode !== pai) pai.append(a);
  if (a.showPopover) { if (a.matches(':popover-open')) a.hidePopover(); a.showPopover(); }
}
function desenha(sobe) {
  viraDia(S); if (avisoDia && !L && !C) { avisoDia = 0; salva(); avisa('Prêmios de missões de ontem já estão na sua bolsa'); }
  const pg = Object.values(S.perg).reduce((a, b) => a + b, 0), pr = missoes(S).filter(m => m.pronta).length;
  $('#nav').innerHTML = Object.entries(TELAS).map(([k, n]) => `<button data-a="ir ${k}" ${k === tela ? 'aria-current="page"' : ''}>${ic(k)}${n}${k === 'invocar' && pg && !emDev(S) ? cta(pg, 'pergaminhos') : k === 'farol' && pr ? cta(pr, 'missões prontas') : ''}</button>`).join('');
  $('#bolsa').innerHTML = `${S.teste ? '' : emDev(S) ? '<button class="sai dev" data-a="dev">Modo desenvolvedor</button>' : ''}${[['cent', 'Centelhas'], ['cristal', 'Cristais'], ['essencia', 'Essências']].map(([k, n]) => `<button class="moeda nua ${k === 'essencia' ? 'so' : ''}" title="${n}" aria-label="${n}: ${S[k]}" data-a="moeda ${k}">${ic(k)}${emDev(S) ? '∞' : curto(S[k])}</button>`).join('')}<button id="en" class="moeda" data-a="energia" aria-label="Energia: ver e recarregar">${ic('energia')}<b>${enTxt()}</b></button><button class="engre" data-a="opcoes" aria-label="Opções">${ic('engre')}</button>`;
  document.body.dataset.modo = S.teste ? 'teste' : tela === 'farol' ? 'entra' : '';
  $('#teste').innerHTML = S.teste ? '<b>Modo de teste</b><button data-a="painelTeste">Repor e demonstração</button><button data-a="saiTeste">Sair</button>' : tela === 'farol' ? '<button class="entraT" data-a="teste">Entrar no modo de teste</button>' : '';
  const t = $('#tela'), y = t.scrollTop;
  if (tela !== 'farol') fechaCasa();
  if (tela === 'farol') tFarol(t); else t.innerHTML = { mapa: tMapa, feras: tFeras, runas: tRunas, invocar: tInvocar }[tela]();
  t.scrollTop = sobe ? 0 : y;
  const at = sobe && tela === 'mapa' && aba !== 'masm' && t.querySelector('.agora'); if (at) { at.scrollIntoView({ block: 'center' }); if (aba === 'mapa') livraNome(t, at); }
}
/* o botão de lutar não pára em cima do nome da ilha: a tela sobe ou desce o pouco que faltar, com a fase atual sempre à vista */
function livraNome(t, at) {
  const p = at.closest('.terra').querySelector('.placaT').getBoundingClientRect(), b = t.querySelector('.acao .bt').getBoundingClientRect().top - 8, f = t.querySelector('.fixo').getBoundingClientRect().bottom, a = at.getBoundingClientRect();
  if (p.bottom <= b || p.top >= b + 60) return; const mostra = p.bottom - b, some = b + 62 - p.top;
  if (a.top - mostra > f) t.scrollTop += mostra; else if (a.bottom + some < b) t.scrollTop -= some;
}
const cta = (n, oq) => `<em class="cta" aria-label="${n} ${oq}">${n > 99 ? '99+' : n}</em>`;
/* ---- energia ---- */
const enTxt = () => S.teste ? 'livre' : emDev(S) ? '∞' : `${energia(S)}/${ENERGIA.max}`;
const enCusto = (id, vezes = 1) => { const c = custoEnergia(S, id) * vezes; return c ? ` <span style="white-space:nowrap">${ic('energia')}${vezes > 1 ? 'até ' : ''}${c}</span>` : ''; };
const relogio = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s} s`).replace(/ /g, '\u00a0'); };
const enLinhas = () => { const w = esperaEnergia(S); return S.teste ? 'No modo de teste, lutar não gasta energia.' : emDev(S) ? 'No modo desenvolvedor, a energia não acaba.' : w.prox ? `Próximo ponto em <b>${relogio(w.prox)}</b>. Cheia em <b>${relogio(w.cheia)}</b>.` : 'Sua energia está cheia.'; };
/* id: a luta que não coube na energia de agora */
function verEnergia(id) {
  const c = id ? custoEnergia(S, id) : 0, falta = c - energia(S), w = esperaEnergia(S);
  folha(`<div class="corpo"><h2>${falta > 0 ? 'Energia insuficiente' : 'Energia'}</h2>${falta > 0 ? `<p>Esta luta pede ${c}. ${falta > 1 ? 'Faltam' : 'Falta'} ${falta}: dá para lutar em ${relogio(w.prox + (falta - 1) * EN_PASSO)}.</p>` : ''}
  <h3>${ic('energia')} <span id="enN">${enTxt()}</span></h3><p id="enT">${enLinhas()}</p>
  <p class="fraco">Volta 1 ponto a cada ${ENERGIA.minutos} minutos, mesmo com o jogo fechado, até ${ENERGIA.max}. O que você compra ou ganha pode passar disso. Só a vitória gasta energia: se perder ou sair, não paga nada.</p>
  <p class="fraco">Mapa: 5. Mapa difícil: 7. Masmorras: 7 até o andar 5, 8 até o 10 e 12 no Abismo. Fenda: 10. Escada: 5. Escada difícil: 8. Evolução Rápida: não gasta energia, só passe.</p>
  <div class="lin"><button class="bt luz" data-a="loja">Ir para a loja</button><button class="bt oco" data-a="fecha">Fechar</button></div></div>`);
}
setInterval(() => { const e = $('#en b'); if (e && e.textContent !== enTxt()) e.textContent = enTxt(); if ($('#folha').open && $('#enN')) { $('#enN').textContent = enTxt(); $('#enT').innerHTML = enLinhas(); } }, 1000);
const curto = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : n >= 1e4 ? Math.floor(n / 1e3) + ' mil' : milhar(n);

/* ---- Farol: a torre viva, com a melhor fera do jogador na frente. A luz cresce a cada fase vencida ---- */
let casa = null;
function fechaCasa() { const c = casa; casa = null; if (c && c.ar) c.ar.fecha(); }
const melhorFera = () => S.feras.reduce((m, f) => !m || poder(f) > poder(m) ? f : m, null);
function tFarol(t) {
  if (!t.querySelector('.casa')) t.innerHTML = `<div class="casa"><div class="ceu"><img src="img/bg_farol.jpg" alt=""><div class="feixe"><i></i></div><div class="lampada"></div></div><div class="relampago"></div><div class="nevoa"></div><div class="palco"></div><div class="casaT"><h1>Guerra<br>de Monstros</h1><p></p></div><div class="base"><button class="quemE"></button><div class="atalhos"></div><div class="guia quadro"></div></div></div>`;
  const n = S.mapa.normal || 0, pr = missoes(S).filter(m => m.pronta).length, f = melhorFera(), g = guia(), q = t.querySelector('.quemE');
  t.querySelector('.casa').style.setProperty('--forca', (.38 + .62 * n / 24).toFixed(2));
  t.querySelector('.casaT p').innerHTML = `${ic('farol')} ${n < 24 ? `Luz do farol: ${n} de 24 fases` : 'O farol está aceso'}`;
  q.dataset.a = `ficha ${f.i} status`; q.innerHTML = `<span>${FERAS[f.id].n} <span class="fraco">nível ${f.lv}</span></span>${estrelas(estDe(f))}`;
  t.querySelector('.atalhos').innerHTML = [['', 'missoes', 'missao', 'Missões', pr], ['', 'loja', 'loja', 'Loja'], ['runas', 'aba masm', 'masm', 'Masmorras'], ['escada', 'aba escada', 'escada', 'Escada']].map(([l, a, i, nome, c]) => {
    const tr = l && abre(S, l); return `<button class="${tr ? 'trava' : ''}" data-a="${tr ? 'fechado ' + l : a}"><span class="medalha">${ic(tr ? 'cadeado' : i)}${c ? cta(c, 'prontas') : ''}</span>${nome}</button>`; }).join('');
  t.querySelector('.guia').innerHTML = `${g[4] ? `<small>${g[4]}</small>` : ''}<b>${g[0]}</b><p>${g[1]}</p><button class="bt luz" data-a="${g[3]}">${g[2]}</button>`;
  poeCasa(t.querySelector('.palco'), f);
}
/* um passo de cada vez: o que vale mais a pena fazer agora */
function guia() {
  const lider = acha(S.time[0]) || S.feras[0], prox = proximaFase(S), f = prox && FASES[prox], livres = S.runas.filter(r => !r.on);
  if (!S.boas) return ['O farol apagou', 'Três feras ouviram o seu chamado. Venha conhecer cada uma.', 'Conhecer minhas feras', 'chegada'];
  if (S.perg.estrelado && !emDev(S)) return ['Um pergaminho especial', 'Dentro dele há uma fera de 4 estrelas ou mais, com certeza.', 'Invocar', 'ir invocar'];
  /* os primeiros passos conduzem a chegada; passo que ainda não dá para fazer cede a vez à próxima luta */
  const ps = missoes(S).filter(m => m.tipo === 'passo'), pd = S.feras.find(x => !x.desp && x.lv >= DESPERTA_NV && S.time.includes(x.i) && S.essencia >= custoDesperta(x.id));
  const conta = ps.length ? `Primeiros passos: ${ps.filter(m => m.pega).length} de ${ps.length}` : '', ok = ps.find(m => m.pronta);
  if (ok) return [ok.n + ': feito', `Seu prêmio: ${ok.pr.map(premioTxt).join(', ')}.`, 'Receber', 'pega ' + ok.id, conta];
  const comRuna = S.runas.find(r => r.on && r.n < 3 && S.cent >= previaMelhora(r).custo), pode = {
    p1: Object.keys(S.perg).some(k => S.perg[k]) && ['ir invocar', 'Ir para Invocar'], p2: S.feras.length >= TIME_MAX && ['ir feras', 'Escolher feras', 'Toque em uma fera e em Pôr na equipe. Cabem quatro.'],
    p3: livres.length && [`ficha ${lider.i} runas`, 'Encaixar runa', `Runas deixam a fera mais forte. Encaixe em ${FERAS[lider.id].n} e veja quanto o golpe aumenta.`], p4: comRuna && [`forja ${comRuna.i}`, 'Melhorar runa', 'Gaste centelhas para subir a runa até +3. Em +3 ela ganha um atributo novo ou melhora um que já tem.'],
    p5: S.lumestre && S.mapa.normal > 1 && [`ficha ${lider.i} hab`, 'Escolher habilidade', 'O Lumestre ensina: gaste um para subir um nível de uma habilidade. Antes de gastar, você vê o que melhora.'],
    p6: !abre(S, 'runas') && ['aba masm', 'Ver masmorras'], p7: !abre(S, 'escada') && ['aba escada', 'Ver a Escada'], p9: pd && [`ficha ${pd.i} status`, 'Ver o despertar', `${FERAS[pd.id].n} já pode: fica mais forte e ganha título.`] };
  const m = ps.find(q => !q.pega && pode[q.id]); if (m) { const q = pode[m.id]; return [m.n, q[2] || m.d, q[1], q[0], conta]; }
  if (pd) return [`${FERAS[pd.id].n} pode despertar`, 'Fica mais forte e ganha título.', 'Ver o despertar', `ficha ${pd.i} status`];
  if (f) return [f.n, `${f.sub === 'dificil' ? 'Mapa difícil, fase' : 'Fase'} ${f.k + 1}. ${f.t}`, 'Ir para a luta', `preparo ${prox}`];
  return ['O farol brilha de novo', 'A Escada do Farol recomeça todo mês.', 'Subir a Escada', 'aba escada'];
}
async function poeCasa(alvo, f) {
  const k = f.i + '.' + f.id + f.desp; if (casa && casa.k === k) return;
  fechaCasa(); const c = casa = { k }; alvo.innerHTML = recorte(f.id, 'parada');
  const M = await palco.catch(() => null); if (casa !== c || !M) return;
  try {
    c.ar = new M.Arena(alvo, { cena: 'farol', modo: 'vitrine', transparente: true }); c.ar.chao.visible = false; enquadraCasa(c.ar, 2.4);
    c.ar.el.addEventListener('click', e => { const r = c.ar.el.getBoundingClientRect(), a = c.ar.toque(e.clientX - r.left, e.clientY - r.top); if (a) cPose(c.ar, a); });
    const a = await c.ar.entra({ ...FERAS[f.id].v, el: FERAS[f.id].el, desp: f.desp }); if (a && casa === c) { luzSemFundo(a); enquadraCasa(c.ar, a.alt + (a.F && a.F.voa || 0) * (a.s || 0) * 1.4); alvo.querySelector('.parada')?.remove(); }
  } catch (e) { console.error(e); if (casa === c) { c.ar && c.ar.fecha(); c.ar = null; } }
}
/* sobre fundo transparente, a luz somada (aditiva) pintava um retângulo preto atrás da fera: aqui ela soma cor sem tapar a página */
function luzSemFundo(a) { a.raiz.traverse(m => { const t = m.material; if (t && t.blending === 2) Object.assign(t, { blending: 5, blendEquation: 100, blendSrc: 204, blendDst: 201, blendEquationAlpha: 100, blendSrcAlpha: 200, blendDstAlpha: 201, needsUpdate: true }); }); }
/* a casa usa a tela inteira: recua a câmera até a fera caber entre o título e os botões */
function enquadraCasa(ar, alt) {
  const mede = Object.getPrototypeOf(ar).mede;
  ar.mede = function () {
    mede.call(this); const w = this.alvo.clientWidth || 1, h = this.alvo.clientHeight || 1, r = this.retrato, tan = Math.tan(this.base.f * Math.PI / 360), larg = alt * 1.25;
    const vis = Math.max(alt / (r ? .35 : .62), larg / (r ? .98 : .5) * h / w), pe = r ? .43 : .2, d = vis / 2 / tan, y = vis * (.5 - pe);
    this.base.p.set(0, y + .25, d); this.base.o.set(0, y, 0); this.camP.copy(this.base.p); this.camO.copy(this.base.o);
    this.cam.setViewOffset(w, h, r ? w * .06 : -w * .06, 0, w, h);
  };
  ar.mede();
}
/* só uma cena 3D desenha por vez */
function pausaCasa(p) { if (casa && casa.ar) casa.ar.pausa = p; }

/* ---- Mapa: um caminho só, da enseada até o topo do farol ---- */
const abasDe = (l, at, ac) => `<div class="abas">${l.map(([k, n]) => `<button data-a="${ac} ${k}" aria-pressed="${k === at}">${n}</button>`).join('')}</div>`;
let dif = 'normal', difE = 'facil';
const PONTOS = [[[50, 74], [24, 65], [44, 54], [75, 46], [47, 34], [30, 18]], [[42, 74], [75, 65], [60, 54], [26, 46], [42, 33], [70, 18]], [[62, 74], [30, 66], [27, 54], [62, 48], [74, 34], [44, 18]], [[38, 74], [72, 65], [66, 54], [30, 47], [28, 33], [54, 19]]];
/* curva suave pelos pontos, de baixo para cima */
const curva = ps => ps.slice(1).reduce((d, p, i) => { const a = ps[i], m = (a[1] + p[1]) / 2; return d + `C${a[0]} ${m} ${p[0]} ${m} ${p[0]} ${p[1]}`; }, `M${ps[0]}`);
function tMapa() {
  const tm = abre(S, 'runas'), te = abre(S, 'escada'), tr = (t, n) => (t ? ic('cadeado') : '') + n;
  const cab = x => `<div class="fixo">${abasDe([['mapa', 'Ilhas'], ['masm', tr(tm, 'Masmorras')], ['escada', tr(te, 'Escada')], ['rapida', tr(abre(S, 'rapida'), 'Treino')]], aba, 'aba')}${x || ''}</div>`;
  if (aba === 'masm') return cab() + tMasm();
  if (aba === 'escada') return tEscada(cab);
  if (aba === 'rapida') return cab() + tRapida();
  const trD = abre(S, 'dificil'), n = S.mapa[dif] || 0, prox = `${dif}-${n + 1}`, f = FASES[prox];
  const duas = `<div class="abas pq"><button data-a="dif normal" aria-pressed="${dif === 'normal'}">Normal</button><button class="${trD ? 'trava' : ''}" data-a="${trD ? 'fechado dificil' : 'dif dificil'}" aria-pressed="${dif === 'dificil'}">${trD ? ic('cadeado') : ''}Difícil</button></div>`;
  return cab(duas) + `<div class="mapa">${[...ILHAS].reverse().map(il => {
    const a = ILHAS.indexOf(il), ps = PONTOS[a], ini = a * 6, topo = a === ILHAS.length - 1, todos = [[50, 100], ...ps, ...(topo ? [] : [[50, 0]])], fe = Math.max(0, Math.min(ps.length + 2, n - ini + 2));
    return `<section class="terra ${ini > n && !S.teste ? 'fechada' : ''}"><img src="img/bg_${il.cena}.jpg" alt=""><div class="campo"><svg class="trilha" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="t0" d="${curva(todos)}"/><path class="t1" d="${curva(todos)}"/>${n >= ini && fe > 1 ? `<path class="t2" d="${curva(todos.slice(0, n - ini > 5 ? todos.length : fe))}"/>` : ''}</svg>
    ${il[dif].map((id, b) => { const f = FASES[id], e = f.k < n ? 'feito' : f.k === n ? 'agora' : 'fecho'; return `<button class="ponto ${e} ${f.chefe ? 'ch' : ''}" style="left:${ps[b][0]}%;top:${ps[b][1]}%" data-a="preparo ${id}" aria-label="Fase ${f.k + 1}, ${f.n}, ${{ feito: 'vencida', agora: 'é a próxima', fecho: 'fechada' }[e]}"><i>${f.chefe ? retrato(f.chefe) : e === 'fecho' ? ic('cadeado') : f.k + 1}</i><span>${f.n}</span>${e === 'agora' ? `<small>Nível ${f.nv}${f.chefe ? ', chefe' : ''}</small>` : ''}</button>`; }).join('')}
    </div><div class="placaT"><h2>${il.n}</h2><p>${il.t}</p></div></section>`; }).join('')}</div>
  <div class="acao">${f && !faltaFase(S, prox) ? `<button class="bt luz" data-a="preparo ${prox}">Lutar na fase ${n + 1}${enCusto(prox)}</button>` : '<button class="bt luz" data-a="aba escada">Mapa completo. Subir a Escada</button>'}</div>`;
}
/* ---- Evolução Rápida ---- */
/* data-ate: hora em que o relógio chega a zero; um só intervalo atualiza todos */
const relogioVivo = ate => `<b data-ate="${ate}">${relogio(Math.max(0, ate - agoraPremios()))}</b>`;
setInterval(() => document.querySelectorAll('[data-ate]').forEach(e => { const m = +e.dataset.ate - agoraPremios(), t = m > 0 ? relogio(m) : 'acabou'; if (e.textContent !== t) e.textContent = t; }), 1000);
const dobroHtml = () => xpDobro(S) ? `<p class="dobroX">${ic('xpdobro')} XP em Dobro ligado. Acaba em ${relogioVivo(S.xpd)}</p>` : '';
function tRapida() {
  const tr = abre(S, 'rapida'), p = passes(S), img = `<img src="img/bg_${RAPIDA.cena}.jpg" alt="">`;
  if (tr) return `<div class="portas"><section class="porta fechada">${img}<h2>${RAPIDA.n}</h2><p>${RAPIDA.t}</p><p class="cadeado">${ic('cadeado')} Fechada. ${tr}</p></section></div>`;
  const time = S.time.map(acha).filter(Boolean), nv = time.length ? Math.round(time.reduce((a, f) => a + f.lv, 0) / time.length) : 1;
  return `<div class="portas rapT"><section class="porta">${img}<h2>${RAPIDA.n}</h2><p>${RAPIDA.t}</p><p>Cada vitória dá 5,5 vezes a experiência de uma fase do mesmo nível. O passe só sai se você vencer.</p>
  <div class="passesT" role="img" aria-label="${p.restam} de ${p.total} passes">${[...Array(p.total)].map((_, i) => `<i class="${i < p.restam ? 'on' : ''}">${ic('farol')}</i>`).join('')}</div><p><b>${S.teste ? 'Sem limite no modo de teste' : `${p.restam} de ${p.total} passes hoje`}</b>. Renova em ${relogioVivo(+agoraPremios() + ateVirar())}</p>${dobroHtml()}
  <div class="lin">${S.teste ? '' : `<button class="bt" data-a="maisPasses" ${p.comprou || S.cristal < RAPIDA.preco ? 'disabled' : ''}>${p.comprou ? 'Você já comprou hoje' : `Mais ${RAPIDA.pacote} passes ${ic('cristal')} ${RAPIDA.preco}`}</button>`}<button class="bt oco" data-a="loja">XP em Dobro na loja</button></div></section>
  ${RAPIDA.grupos.map((g, i) => { const t2 = i && abre(S, i > 1 ? 'rapidaF' : 'rapidaM'); return `<section class="quadro rapG ${t2 ? 'fechada' : ''}"><h3>${g.n}</h3>${t2 ? `<p class="cadeado">${ic('cadeado')} ${t2}</p>` : g.fases.map(k => { const id = RAPIDA.fases[k], f = FASES[id], bom = nv >= f.nv - 2; return `<button class="lente rapL" data-a="preparo ${id}"><span class="mini1">${retrato(f.ondas[1][0].id)}</span><span><b>${f.n}</b><small>Nível recomendado: ${f.nv}. <em class="${bom ? 'sobe1' : 'desce1'}">Sua equipe: ${nv}</em></small><small>+${milhar(f.premio.xp * (xpDobro(S) ? 2 : 1))} de experiência para cada fera</small></span></button>`; }).join('')}</section>`; }).join('')}</div>`;
}
const DA = { essencia: 'essencia', runas: 'runas', artes: 'arma', pedras: 'gema', fenda: 'grind' };
function tMasm() {
  return `<div class="portas">${Object.entries(MASMORRAS).sort(([a], [b]) => !!abre(S, a) - !!abre(S, b)).map(([k, m]) => { const tr = abre(S, k), n = S.masm[k] || 0, vai = Math.min(n, m.fases.length - 1), id = m.fases[vai], ult = m.fases[Math.min(n, m.fases.length) - 1];
    return `<section class="porta ${tr ? 'fechada' : ''}"><img src="img/bg_${m.cena}.jpg" alt=""><h2>${m.n}</h2><p>${m.t}</p><p class="da">${ic(DA[k])} ${m.da}</p>${tr ? `<p class="cadeado">${ic('cadeado')} Fechada. ${tr}</p>` : `<div class="andares">${m.fases.map((x, i) => `<button data-a="preparo ${x}" class="${i < n ? 'feito' : i === n ? 'agora' : ''} ${i > 9 ? 'abis' : ''}" aria-label="${i > 9 ? 'Abismo' : 'Andar ' + (i + 1)}${i > n ? ', fechado' : ''}">${i > 9 ? 'Abismo' : i + 1}</button>`).join('')}</div>
    <button class="bt luz" data-a="preparo ${id}">${n < m.fases.length ? n > 9 ? 'Descer ao Abismo' : `Descer ao andar ${n + 1}` : n > 10 ? 'Voltar ao Abismo' : `Voltar ao andar ${m.fases.length}`}${enCusto(id)}</button>`}</section>`; }).join('')}</div>`;
}
function tEscada(cab) {
  const tr = abre(S, 'escada'), trD = abre(S, 'escadaDificil'), n = S.torre[difE] || 0, l = ESCADA[difE], fundo = '<img class="fundo" src="img/bg_topo.jpg" alt="">';
  if (tr) return `<div class="escada">${fundo}${cab()}<div class="pag"><div class="quadro vazio">${ic('cadeado')}<h2>Escada do Farol</h2><p>${ESCADA.t}</p><p class="cadeado">${tr}</p><button class="bt luz" data-a="aba mapa">Ir para o mapa</button></div></div></div>`;
  const duas = `<div class="abas pq"><button data-a="difE facil" aria-pressed="${difE === 'facil'}">Fácil ${S.torre.facil || 0}/100</button><button class="${trD ? 'trava' : ''}" data-a="${trD ? 'fechado escadaDificil' : 'difE dificil'}" aria-pressed="${difE === 'dificil'}">${trD ? ic('cadeado') : ''}Difícil ${S.torre.dificil || 0}/100</button></div>`;
  /* perto do jogador, todos os andares; mais acima, só os chefes que esperam */
  const ve = l.map((id, i) => ({ id, i, f: FASES[id] })).filter(({ i, f }) => S.teste || (i >= (vencidos ? 0 : n - 2) && i <= n + 6) || (i > n && f.chefe));
  const premio = q => `<span title="${premioTxt(q)}">${icPremio(q)}${q.n > 1 ? milhar(q.n) : ''}</span>`;
  const um = ({ id, i, f }) => {
    const ult = f.ondas[f.ondas.length - 1], quem = f.chefe || ult.reduce((a, b) => FERAS[b.id].e > FERAS[a.id].e ? b : a).id, e = i < n ? 'feito' : i === n ? 'agora' : '', tx = f.premio.primeira.map(premioTxt).join(', ');
    return `<button data-a="preparo ${id}" class="andar ${e} ${f.chefe ? 'ch' : ''} ${i % 2 ? 'dir' : ''}" aria-label="Andar ${i + 1}${f.chefe ? ', chefe' : ''}, ${FERAS[quem].n}, nível ${f.nv}. ${i < n ? 'Vencido' : `Prêmio: ${tx}`}"><span class="janela">${retrato(quem)}<i class="el ${FERAS[quem].el}">${ic(FERAS[quem].el)}</i></span>
    <span class="txt"><b>${i + 1}</b>${f.chefe ? `<strong>${FERAS[quem].n}</strong>` : ''}<small>${i < n ? 'Vencido. Toque para treinar' : `${i === n ? 'Você está aqui, nível' : f.chefe ? 'Chefe, nível' : 'Nível'} ${f.nv}`}</small>${i < n ? '' : `<span class="da2">${f.premio.primeira.map(premio).join('')}</span>`}</span><svg class="degrau" viewBox="0 0 60 80" aria-hidden="true"><path d="M0 80V68H12V54H24V40H36V26H48V12H60V80Z"/><path class="fio" d="M0 68H12V54H24V40H36V26H48V12H60"/></svg></button>`; };
  return `<div class="escada">${fundo}${cab(duas + (n < 100 ? (() => { const a = (Math.floor(n / 10) + 1) * 10, p = FASES[l[a - 1]].premio.primeira[0]; return `<button class="grandeP" data-a="premiosE"><i>${icPremio(p)}</i><span><small>Prêmio do andar ${a}</small><b>${maiusc(premioTxt(p))}</b></span><em>Ver todos</em></button>`; })() : ''))}<div class="torre">${ve.reverse().map((x, k, v) => um(x) + (v[k + 1] && v[k + 1].i < x.i - 1 ? `<div class="pulo"><span>${ic('escada')} mais ${x.i - 1 - v[k + 1].i} andares</span></div>` : '')).join('')}${n > 2 ? `<button class="bt oco verV" data-a="vencidos">${vencidos ? 'Esconder os andares vencidos' : 'Ver todos os andares vencidos'}</button>` : ''}</div>
  <div class="acao">${n < 100 ? `<div class="lin"><button class="bt" data-a="sobe ${difE}">Subir ${Math.min(SOBE_MAX, 100 - n)}${enCusto(l[n], Math.min(SOBE_MAX, 100 - n))}</button><button class="bt luz" data-a="preparo ${l[n]}">Andar ${n + 1}${enCusto(l[n])}</button></div>` : '<b>Você chegou ao topo neste mês.</b>'}<small>Recomeça no dia 1 de cada mês, com os prêmios de volta.</small></div></div>`;
}
const comoE = p => typeof p.e === 'number' && RAR[p.r] ? ` ${RAR[p.r][0].toLowerCase()} de ${p.e} estrelas` : '';
/* os prêmios grandes da Escada: um por linha, a cada 10 andares */
function premiosEscada() {
  const n = S.torre[difE] || 0, l = ESCADA[difE], todos = l.map((id, i) => { const f = FASES[id]; return `<tr class="${i < n ? 'ok' : ''} ${f.chefe ? 'ch' : ''}"><th>${i + 1}</th><td>${f.premio.primeira.map(q => `${icPremio(q)} ${maiusc(premioTxt(q))}`).join('<br>')}</td><td>${i < n ? 'Recebido' : f.chefe ? 'Chefe' : ''}</td></tr>`; }).join('');
  folha(`<div class="corpo"><h2>Prêmios da Escada</h2><p>Escada ${difE === 'facil' ? 'fácil' : 'difícil'}. Os prêmios voltam no dia 1 de cada mês.</p><ol class="dez">${[...Array(10)].map((_, i) => { const a = (i + 1) * 10, ps = FASES[l[a - 1]].premio.primeira, ok = n >= a, prox = !ok && n >= a - 10; return `<li class="${ok ? 'ok' : prox ? 'prox' : ''}"><b>${a}</b><i>${icPremio(ps[0])}</i><span><strong>${maiusc(premioTxt(ps[0]))}</strong><small>${ok ? 'Recebido neste mês' : 'E mais ' + ps.slice(1).map(premioTxt).join(', ') + (prox ? `. ${a - n === 1 ? 'Falta 1 andar' : `Faltam ${a - n} andares`}` : '')}</small></span></li>`; }).join('')}</ol><details><summary>Ver os 100 andares</summary><table class="stat cem"><thead><tr><th>Andar</th><th>Primeira vitória do mês</th><th></th></tr></thead><tbody>${todos}</tbody></table></details><div class="lin"><button class="bt luz" data-a="fecha">Voltar</button></div></div>`);
}
const maiusc = t => t[0].toUpperCase() + t.slice(1);
const premioTxt = p => ({ cent: () => `${milhar(p.n)} centelhas`, cristal: () => `${milhar(p.n)} cristais`, essencia: () => `${p.n} ${p.n > 1 ? 'essências' : 'essência'}`, lumestre: () => `${p.n} ${p.n > 1 ? 'Lumestres' : 'Lumestre'}`, recomeco: () => `${p.n} ${p.n > 1 ? 'Pedras do Recomeço' : 'Pedra do Recomeço'}`, xpdobro: () => `XP em Dobro por ${p.n} horas`, perg: () => `${p.n}x ${PERG[p.k] ? PERG[p.k][0] : 'pergaminho de elemento'}`, farol: () => `${p.n} pedaços do Pergaminho do Farol`, energia: () => `${p.n} de energia`, peca: () => `${p.n} ${p.n > 1 ? 'peças' : 'peça'} de ${FERAS[p.k].n}`, fera: () => FERAS[p.k].n, mare: () => pontosTxt('mare', p.n), eclipse: () => pontosTxt('eclipse', p.n), runa: () => 'runa' + comoE(p), arte: () => 'arma ou relíquia' + comoE(p), pedra: () => 'grind ou gema' }[p.t] || (() => ''))();

/* tabela de queda: as mesmas chances que drops() usa, já com a sorte de hoje */
function quedaHtml(f) {
  const x = sorteDoDia(S).x, tot = l => l.reduce((a, b) => a + b, 0), n = q => Array.isArray(q.n) ? `${q.n[0]} a ${q.n[1]} essências` : premioTxt(q);
  const linha = q => { const eq = ['runa', 'arte', 'pedra'].includes(q.t), nome = { runa: 'Runa', arte: 'Arma ou relíquia', pedra: 'Grind ou gema' }[q.t] || maiusc(n(q));
    const de = eq ? [q.t !== 'pedra' && [...q.e].map((p, i) => p ? `${i + 1} estrelas ${pct1(p / tot(q.e))}` : '').filter(Boolean).join(', '), q.r.map((p, i) => p ? `${RAR[i][0]} ${pct1(p / tot(q.r))}` : '').filter(Boolean).join(', ')].filter(Boolean) : [];
    return `<tr><th>${icPremio(q)} ${nome}${de.map(t => `<small>${t}</small>`).join('')}</th><td><b>${pct1(Math.min(1, q.ch * (q.limite ? x : 1)))}</b></td></tr>`; };
  return f.premio.sorte.length ? `<details class="queda"><summary>Chance de cada prêmio</summary><table class="stat"><tbody>${f.premio.sorte.map(linha).join('')}</tbody></table><p class="fraco">Vale para toda vitória, inclusive na repetição. Os conjuntos de runa têm a mesma chance entre si.</p></details>` : '';
}
/* ---- preparo da luta ---- */
/* vagas: rascunho do time desta tela, uma posição por vaga. Só vira a equipe (S.time) quando a luta começa */
let naFila = null, vagas = [], vencidos = false;
const noPreparo = id => naFila === id && $('#folha').open && !!$('#folha .prep');
const usaVagas = id => { if (noPreparo(id)) S.time = vagas.filter(acha); };
/* pares do time que se ajudam, tirados dos dados das habilidades. forte: um golpe que rende mais por causa do outro */
function combina(ids) {
  const r = [], n = id => `<b>${FERAS[id].n}</b>`, hs = id => [HABS[id].h1, HABS[id].h2, HABS[id].h3].filter(Boolean), ef = k => `${efIcone(k)} ${{ queima: 'queimando', lento: 'lento', quebra: 'com a defesa quebrada', marca: 'marcado', atordoa: 'atordoado', gelo: 'congelado', fraco: 'enfraquecido', semcura: 'sem cura', veneno: 'envenenado', provoca: 'provocado', sono: 'dormindo', esquece: 'esquecido' }[k]}`;
  const poe = (id, k) => [...hs(id), HABS[id].p].some(h => h && !['aoCair', 'aliadoCai'].includes(h.g) && [].concat(h.ef || []).some(e => e.k === k));
  for (const a of ids) for (const h of hs(a)) if (h.bonus) for (const b of ids) if (b !== a && poe(b, h.bonus.se) && !r.some(q => q.a === a && q.k === h.bonus.se)) r.push({ a, b, k: h.bonus.se, forte: 1, t: `${n(b)} deixa o inimigo ${ef(h.bonus.se)}, e ${h.n}, de ${n(a)}, bate mais forte nele.` });
  const v = ids.filter(id => poe(id, 'veneno')); if (v.length > 1) r.push({ a: v[0], b: v[1], k: 'veneno', forte: 1, t: `${n(v[0])} e ${n(v[1])} somam doses de veneno no mesmo inimigo.` });
  for (const k of ['quebra', 'marca']) { const b = ids.find(id => poe(id, k)), a = b && ids.find(id => id !== b && FERAS[id].papel === 'ataque'); if (a) r.push({ a, b, k, t: `${n(b)} deixa o inimigo ${ef(k)}, e ${n(a)} aproveita para bater.` }); }
  return r;
}
function preparo(id) {
  const f = FASES[id], tr = faltaFase(S, id); if (!f) return; if (tr) return avisa(tr);
  const y = $('#folha').open && naFila === id ? $('#folha').scrollTop : 0; if (!noPreparo(id)) vagas = timeDe(S, id).t; naFila = id;
  const ini = [...new Map(f.ondas.flat().map(e => [e.id, e])).values()].sort((a, b) => (a.chefe || 0) - (b.chefe || 0)), feito = venceu(S, id), time = vagas.map(acha).filter(Boolean), fora = [...S.feras].sort((a, b) => poder(b) - poder(a));
  const salvo = timeDe(S, id), mesmo = feito && salvo.daqui && salvo.t.filter(Boolean).length === S.times[id].length && salvo.t.join() === vagas.join(), livres = vagas.filter(i => !acha(i)).length;
  const meu = time.reduce((a, x) => a + poder(x), 0), dele = Math.max(...f.ondas.map(o => o.reduce((a, e) => a + poderDe(criaUnidade(1, e, e)), 0)));
  const els = {}; ini.forEach(e => { const el = FERAS[e.id].el; els[el] = (els[el] || 0) + 1; }); const forte = Object.keys(els).sort((a, b) => els[b] - els[a])[0], bate = Object.keys(EL).find(e => relacao(e, forte) > 0);
  const fracos = time.filter(x => x.lv < f.nv * .6 && f.nv - x.lv > 4);
  const ids = time.map(x => x.id), pares = combina(ids), casa = x => time.length && time.length < vagas.length && !ids.includes(x.id) && combina([...ids, x.id]).some(q => q.forte && (q.a === x.id || q.b === x.id));
  const ch = ini.filter(e => e.chefe), linha = ch.length ? [...ini.slice(0, 2), ch[0], ...ini.slice(2, -1)].slice(0, 5) : ini.slice(0, 5);
  folha(`<div class="prep"><div class="prepT"><img src="img/bg_${CENA_IMG[f.cena] || f.cena}.jpg" alt=""><h2>${f.modo === 'mapa' ? f.k + 1 + '. ' : ''}${f.n}</h2><p>${f.t || `${f.ondas.length} ondas de inimigos.`}</p>
  <div class="fila">${linha.map(e => `<span class="${e.chefe ? 'ch' : ''}">${recorte(e.id)}<i class="el ${FERAS[e.id].el}">${ic(FERAS[e.id].el)}</i></span>`).join('')}</div></div>
  <div class="corpo">${ch.length && ch[0].titulo ? `<p><b>${FERAS[ch[0].id].n}, ${ch[0].titulo}.</b> ${(ch[0].pas || []).map(q => q.d).join(' ')}</p>${ch[0].golpe ? `<p class="avisoG"><b>Golpe anunciado: ${ch[0].golpe.n}.</b> ${ch[0].golpe.d}</p>` : ''}` : ''}<div class="duelo"><span>Sua equipe<b class="${meu >= dele ? 'sobe1' : ''}">${milhar(meu)}</b>de poder</span><i>contra</i><span>${f.ondas.length} ondas, nível ${f.nv}<b class="${meu < dele ? 'desce1' : ''}">${milhar(dele)}</b>na mais forte</span></div>
  <div class="vagasT"><div class="vagasC"><b>${livres ? `Toque nas feras abaixo: ${livres > 1 ? `faltam ${livres}` : 'falta 1'}` : mesmo ? 'O time que venceu aqui' : 'Time completo'}</b><button class="bt oco" data-a="limpaV" ${time.length ? '' : 'disabled'}>Limpar</button></div><div class="vagas" style="--v:${vagas.length}">${vagas.map((n, i) => { const x = acha(n); return x ? `<button class="vaga" data-a="tiraV ${i}" aria-label="Tirar ${FERAS[x.id].n} da equipe">${x === time[0] ? '<em class="lid">Líder</em>' : ''}${recorte(x.id)}<span>${FERAS[x.id].n}</span>${f.sub === 'fenda' ? `<small class="posF ${time.indexOf(x) < 2 ? 'fr' : ''}">${time.indexOf(x) < 2 ? 'Frente' : 'Atrás'}</small>` : ''}<i class="x">×</i></button>` : `<button class="vaga livre" data-a="vagaLivre"><i>+</i><span>Vaga livre</span></button>`; }).join('')}</div></div>
  ${f.sub === 'fenda' ? '<p class="alerta"><b>Frente e trás.</b> As duas primeiras ficam na frente. Golpe em um alvo só pega quem está atrás depois que as duas da frente caírem. Golpe em todos pega todo mundo. Ponha as mais resistentes primeiro.</p>' : ''}${time.length ? `<div class="lidL"><p><b>Líder: ${FERAS[time[0].id].n}.</b> ${HABS[time[0].id].lider ? HABS[time[0].id].lider.d : 'Feras de 3 estrelas não têm habilidade de líder.'}</p>${time.length > 1 ? '<button class="bt oco" data-a="lider">Trocar líder</button>' : ''}</div>` : ''}
  ${fracos.length ? `<div class="alerta fraca"><p><b>${fracos.map(x => FERAS[x.id].n).join(', ')}</b> ${fracos.length > 1 ? 'estão' : 'está'} bem abaixo do nível ${f.nv} desta luta. Estrela alta só rende com nível e runas: treine com repetidas, na ficha dela, ou lute: fera atrasada ganha até 6 vezes mais experiência.</p><button class="bt" data-a="fortes">Usar as mais fortes</button></div>` : ''}${pares.length ? `<div class="pares"><h3>Combinam entre si</h3>${pares.slice(0, 3).map(q => `<p>${q.t}</p>`).join('')}</div>` : ''}
  <p>Muitos inimigos de <b class="${forte}">${ic(forte)} ${EL[forte].toLowerCase()}</b>. Leve feras de <b class="${bate}">${ic(bate)} ${EL[bate].toLowerCase()}</b>: elas batem mais forte.</p>
  ${f.modo === 'rapida' && time.length ? `<div><h3>Quanto cada uma ganha</h3><div class="ganhos" style="justify-content:start;margin-top:8px">${time.map(x => `<span>${FERAS[x.id].n}: ${x.lv >= nvMax(x) ? 'no nível máximo' : `+${milhar(xpNaFase(S, f, x.lv))} de exp.`}</span>`).join('')}</div><p class="fraco">${S.teste ? 'Sem limite no modo de teste.' : `Restam ${passes(S).restam} passes hoje.`} Perder ou sair não gasta passe e não dá experiência.</p></div>` : ''}<div ${f.modo === 'rapida' ? 'hidden' : ''}><h3>${feito ? 'Pode render' : 'Prêmio da primeira vitória'}</h3><div class="ganhos" style="justify-content:start;margin-top:8px">${feito ? [`<span>${ic('cent')} ${milhar(f.premio.cent)}</span>`, `<span>${milhar(f.premio.xp * (xpDobro(S) ? 2 : 1))} de experiência</span>`, ...[...new Set(f.premio.sorte.map(p => p.t))].map(t => ({ runa: ['runas', 'Runas'], arte: ['arma', 'Armas e relíquias'], pedra: ['grind', 'Grinds e gemas'], peca: ['feras', 'Peças do chefe'], perg: ['perg', 'Pergaminho'], essencia: ['essencia', 'Essências'], lumestre: ['lumestre', 'Lumestre'] }[t])).filter(Boolean).map(([i, n]) => `<span>${ic(i)} ${n}</span>`)].join('') : ganhosHtml(f.premio.primeira)}</div>${feito ? '' : `<p class="fraco" style="margin-top:6px">E o de toda vitória: ${milhar(f.premio.cent)} centelhas, ${milhar(f.premio.xp)} de experiência e o que cair.</p>`}${dobroHtml()}${quedaHtml(f)}</div>
  ${bolsaCheia(S, id) ? `<p class="alerta"><b>Bolsa de ${bolsaCheia(S, id)} cheia.</b> O que cair vira centelhas na hora. <button class="liga" data-a="arruma ${id}">Abrir espaço</button></p>` : ''}
  ${feito && f.modo === 'escada' ? '<p class="fraco">Treino: o prêmio da primeira vitória deste andar você já recebeu neste mês.</p>' : ''}${feito && f.premio.sorte.some(s => s.limite) ? `<p class="fraco">${sorteDoDia(S).texto}</p>` : ''}
  <div class="bancoF"><h3>Suas feras</h3>${fora.length ? `<div class="escolha" style="margin-top:8px">${fora.slice(0, limite.banco).map(x => cartaF(x, { a: `poeV ${x.i}`, p: vagas.includes(x.i), c: vagas.includes(x.i) ? 'noTime' : '', sub: 'Nível ' + x.lv, marca: [relacao(FERAS[x.id].el, forte) > 0 && 'Forte', casa(x) && 'Combina'].filter(Boolean).join('<br>') })).join('')}</div>${maisBt('banco', fora.length)}` : ''}</div>
  <div class="solta lin">${podeRepetir(S, id) ? `<button class="bt" data-a="repete ${id}">Repetir ${REPETE_MAX}x${enCusto(id, REPETE_MAX)}</button>` : ''}<button class="bt luz" data-a="lutar ${id}" ${time.length ? '' : 'disabled'}>${time.length ? (mesmo ? 'Repetir com o mesmo time' : 'Lutar') + enCusto(id) : 'Escolha uma fera'}</button></div></div></div>`);
  $('#folha').scrollTop = y;
  dica('equipe', 'Estas são as vagas do seu time. Toque em uma fera da lista para preencher a próxima vaga, ou em uma vaga para esvaziar. Depois, toque em Lutar.', $('#folha .duelo'), 1);
}
/* a próxima fera do time passa a ser a líder; as vagas livres ficam onde estão */
function trocaLider() { if (!noPreparo(naFila)) return; const on = vagas.map((n, i) => acha(n) ? i : -1).filter(i => i >= 0), l = on.map(i => vagas[i]); l.push(l.shift()); on.forEach((i, k) => vagas[i] = l[k]); preparo(naFila); }
const CENA_IMG = { jardim: 'farol' };
async function lutar(id) {
  if (!L) usaVagas(id);
  if (L || !S.time.length || faltaFase(S, id)) return; if (!temEnergia(S, id)) return verEnergia(id);
  const f = FASES[id], time = S.time.map(acha).filter(Boolean); fecha(); pausaCasa(true);
  let feito = null;
  /* Auto começa desligado em toda luta; a velocidade fica como o jogador deixou */
  await abreLuta({ nome: f.n, guarda: r => { feito = guardaLuta(id, r); }, cena: f.cena, auto: false, vel: S.op.vel, op(a, v) { S.op.vel = v; salva(); },
    time: time.map(x => criaUnidade(0, x, S)), ondas: f.ondas.map((_, n) => montaOnda(id, n)),
    saiu() { pausaCasa(false); avisa('Você saiu da batalha. Nada foi perdido.'); },
    fim: r => fimLuta(id, r, feito || guardaLuta(id, r)) });
  if (!L) pausaCasa(false);
}
function guardaLuta(id, r) { const nova = r.venceu && !venceu(S, id), ps = drops(S, id, r.venceu) || []; salva(); return { nova, ps }; }
async function fimLuta(id, r, { nova, ps }) {
  travaToque(300);
  const f = FASES[id]; desenha();
  if (r.venceu) await cenaPremios(ps.filter(p => !p.vendida));
  if (nova && id === 'normal-24') folha(`<div class="corpo"><h2>O farol acendeu</h2>${HISTORIA_FIM.map(t => `<p>${t}</p>`).join('')}<div class="lin"><button class="bt luz" data-a="fecha">Continuar</button></div></div>`), await new Promise(ok => aoFechar = ok);
  placar(f, id, r, ps);
}
/* o que não coube na bolsa vira uma linha só, com o que rendeu */
const ganhosHtml = ps => { const v = ps.filter(p => p.vendida), t = v.reduce((a, p) => a + p.vendida, 0); return somaPremios(ps.filter(p => p.t !== 'xp' && !p.vendida)).map(p => `<span>${p.item && p.t === 'runa' ? runaIcone(p.item) : p.item && p.t === 'arte' ? arteIcone(p.item) : icPremio(p)} ${p.item && p.t !== 'fera' ? (p.t === 'runa' || p.t === 'pedra' ? CONJUNTOS[p.item.k].n + ': ' : '') + (p.t === 'pedra' ? pedraTxt(p.item) : textoAtr(...p.item.m)) : premioTxt(p)}</span>`).join('') + (t ? `<span>${ic('cent')} Bolsa cheia: ${v.length} ${v.length > 1 ? 'peças viraram' : 'peça virou'} ${milhar(t)} centelhas</span>` : ''); };
const xpHtml = (xs, us, r = {}) => { const dano = r.dano || {}, ap = r.apoio || {}, tot = us.reduce((a, u) => a + (dano[u.k] || 0), 0); return `<div class="sobe">${xs.map(x => { const q = acha(x.k), u = us.find(u => u.i === x.k), dn = u ? dano[u.k] || 0 : 0, cu = u ? ap[u.k] || 0 : 0; return `<div>${cartaF(q, { sub: 'Nível ' + q.lv })}<div class="barra"><i style="width:${x.item.cheio ? 100 : q.xp / xpPara(q.lv) * 100}%"></i></div>${x.item.para > x.item.de ? `<em>Subiu ${x.item.para - x.item.de} ${x.item.para - x.item.de > 1 ? 'níveis' : 'nível'}</em><small>+${milhar(x.n)} de exp.</small>` : x.item.cheio ? 'Nível no teto' : x.n ? `+${milhar(x.n)} de exp.` : 'Sem exp.'}${u ? `${dn || !cu ? `<small>${milhar(dn)} de dano${tot ? ` (${Math.round(dn / tot * 100)}%)` : ''}</small>` : ''}${cu ? `<small>${milhar(cu)} de cura e escudo</small>` : ''}` : ''}</div>`; }).join('')}</div>`; };
/* a primeira vez de cada coisa: o que é e onde usar */
function novidade(ps) {
  const f = acha(S.time[0]); if (!f) return '';
  const um = (t, d, aba, b) => `<div class="bloco"><h3>${t}</h3><p>${d}</p><button class="bt" data-a="ficha ${f.i} ${aba}">${b}</button></div>`;
  if (ps.some(p => p.t === 'runa' && !p.vendida) && !S.runas.some(r => r.on)) return um('Sua primeira runa', 'Runas dão força à fera que as usa. Peças do mesmo conjunto somam um bônus.', 'runas', `Encaixar em ${FERAS[f.id].n}`);
  if (ps.some(p => p.t === 'lumestre') && !S.feras.some(somaHab)) return um('Você ganhou um Lumestre', 'Ele sobe um nível de uma habilidade, à sua escolha.', 'hab', 'Ver habilidades');
  if (ps.some(p => p.t === 'arte' && !p.vendida) && !S.artes.some(r => r.on)) return um('Seu primeiro artefato', 'Cada fera leva uma arma e uma relíquia, ao lado das runas.', 'runas', `Encaixar em ${FERAS[f.id].n}`);
  return '';
}
/* quem mais bateu na equipe e quem responde a isso */
function carrasco(r) {
  const u = (r.us || []).filter(u => u.lado && r.dano[u.k]).sort((a, b) => r.dano[b.k] - r.dano[a.k])[0]; if (!u) return '';
  const el = FERAS[u.id].el, bate = Object.keys(EL).find(e => relacao(e, el) > 0);
  return `<div class="algoz"><span class="mini1">${retrato(u.id)}</span><p>Quem mais bateu: <b>${FERAS[u.id].n}</b>, com ${milhar(r.dano[u.k])} de dano. É de <span class="${el}">${ic(el)} ${EL[el].toLowerCase()}</span>: feras de <span class="${bate}">${ic(bate)} ${EL[bate].toLowerCase()}</span> batem mais forte nela.</p></div>`;
}
/* r.feitas: lutas repetidas, uma lanterna por luta e acesas as vencidas */
function placar(f, id, r, ps) {
  const xs = ps.filter(p => p.t === 'xp'), n = r.feitas, prox = f.modo === 'rapida' ? null : f.modo === 'mapa' ? proximaFase(S) : (f.modo === 'masmorra' ? MASMORRAS[f.sub].fases : ESCADA[f.sub])[f.k + 1], us = r.us ? r.us.filter(u => !u.lado) : [], segue = r.venceu && prox && prox !== id && !faltaFase(S, prox), resta = consolosHoje(S);
  const der = r.venceu ? '' : `${dicaDerrota(f)} ${f.modo === 'rapida' ? 'Seu passe continua guardado.' : 'A derrota não gasta energia.'} ${f.modo === 'rapida' ? '' : resta ? `Hoje, perder ainda dá alguma experiência mais ${resta} ${resta > 1 ? 'vezes' : 'vez'}.` : 'Por hoje, perder não dá mais experiência. Vencer continua dando tudo.'}`;
  const tit = n ? `${r.vitorias} de ${n} vitórias` : r.venceu ? 'Vitória' : 'Desta vez não deu', txt = n ? `${f.n}.${r.venceu ? ` Em média, ${r.turnos} turnos.` : ' ' + der} ${r.texto}` : r.venceu ? `${f.n}, em ${r.turnos} turnos.` : der;
  folha(`<div class="placar ${r.venceu ? 'vit' : 'der'} ${n ? 'anda' : ''}" style="--n:${n || 0}"><h2>${tit}</h2>${n ? `<div class="voltas" aria-hidden="true">${[...Array(n)].map((_, i) => `<i class="${i < r.vitorias ? 'on' : ''}" style="--i:${i}">${ic('farol')}</i>`).join('')}</div>` : ''}<p>${txt}</p>${r.venceu || n ? '' : carrasco(r)}<div class="ganhos">${ganhosHtml(ps)}</div>
  ${xpHtml(xs, us, r)}${r.venceu ? novidade(ps) : ''}
  <div class="lin">${segue ? `<button class="bt luz" data-a="preparo ${prox}">Próxima luta</button>` : ''}${faltaFase(S, id) ? '' : `<button class="bt ${segue ? '' : 'luz'}" data-a="lutar ${id}">${r.venceu ? 'Repetir' : 'Tentar de novo'} com o mesmo time${enCusto(id)}</button><button class="bt" data-a="trocaTime ${id}">Trocar o time</button>`}${r.venceu ? '' : '<button class="bt" data-a="ir feras">Melhorar minhas feras</button>'}<button class="bt oco" data-a="fecha">Fechar</button></div></div>`);
  for (let i = 0; i < n; i++) setTimeout(() => $('#folha .voltas') && som(i < r.vitorias ? 'moeda' : 'ruim'), i * 130 + 60); $('#folha').scrollTop = 0;
}
function dicaDerrota(f) {
  const t = S.time.map(acha).filter(Boolean);
  if (S.time.length < TIME_MAX && S.feras.length > S.time.length) return 'Sua equipe tem lugar sobrando: leve quatro feras.';
  if (t.some(x => runasDe(x.i).length < 6) && S.runas.some(r => !r.on)) return 'Há runas livres na bolsa. Encaixe nas feras da equipe e compare o dano.';
  if (t.some(x => x.lv < f.nv)) return `Os inimigos são nível ${f.nv}. Repita fases vencidas para subir de nível.`;
  return 'Tente feras com vantagem de elemento, ou melhore as runas de quem mais bate.';
}
function repete(id) {
  usaVagas(id);
  if (!temEnergia(S, id)) return verEnergia(id); const r = repeteFase(S, id); if (!r) return avisa('Escolha pelo menos uma fera para a equipe.');
  salva(); if (!r.feitas) return folha(`<div class="corpo"><h2>Falta espaço</h2><p>${r.texto}</p><div class="lin"><button class="bt luz" data-a="arruma ${id}">Abrir espaço</button><button class="bt oco" data-a="preparo ${id}">Voltar</button></div></div>`);
  desenha(); placar(FASES[id], id, { ...r, venceu: r.vitorias > 0 }, r.premios);
}
/* ---- subir até 10 andares da Escada em sequência. Cada vitória é entregue e salva na hora, como na luta comum;
   a sequência só vive na memória: recarregar a página ou sair da luta acaba com ela ---- */
const SOBE_MAX = 10, rotuloSobe = n => 100 - n >= SOBE_MAX ? `Subir ${SOBE_MAX} andares` : n < 99 ? `Subir os últimos ${100 - n}` : 'Subir o último';
let subida = null;
async function sobeAndares(d) {
  if (subida || L || C || !ESCADA[d]) return;
  if (!S.time.map(acha).some(Boolean)) return avisa('Escolha pelo menos uma fera para a equipe.');
  const eu = subida = { para: false, vel: S.op.vel }, total = Math.min(SOBE_MAX, 100 - (S.torre[d] || 0)), ps = []; let n = 0, fim = '', id = null;
  fecha(); pausaCasa(true);
  try {
    while (n < total && !eu.para) {
      const k = S.torre[d] || 0; id = ESCADA[d][k]; const f = FASES[id];
      fim = faltaFase(S, id) || ''; if (fim) break;
      if (!temEnergia(S, id)) { if (!n) { subida = null; pausaCasa(false); return verEnergia(id); } fim = `A energia acabou: o andar ${k + 1} pede ${custoEnergia(S, id)} e você tem ${energia(S)}. Volta 1 ponto a cada ${ENERGIA.minutos} minutos.`; break; }
      let g = null; const luta = new Promise(ok => {
        const p = abreLuta({ nome: `Andar ${k + 1} · ${n + 1} de ${total}`, cena: f.cena, auto: true, vel: eu.vel, op(a, v) { eu.vel = v; },
          time: S.time.map(acha).filter(Boolean).map(x => criaUnidade(0, x, S)), ondas: f.ondas.map((_, w) => montaOnda(id, w)), guarda: r => { g = drops(S, id, r.venceu); salva(); }, saiu: () => ok('saiu'), fim: ok });
        p.then(() => ok('falhou'), () => ok('falhou'));
      });
      /* a subida é sempre no automático: sem esse botão, o de parar cabe no celular */
      const aut = $('#luta [data-a=lAuto]'); if (aut) aut.style.display = 'none';
      const sai = $('#luta [data-a=lSai]'); if (sai) { sai.textContent = 'Parar'; sai.dataset.a = 'paraSobe'; }
      const r = await luta;
      if (typeof r === 'string') { fim = r === 'saiu' ? 'Você saiu da batalha.' : 'A cena da batalha não abriu.'; break; }
      if (!g) { fim = 'Este andar não está mais aberto.'; break; }
      ps.push(...g);
      if (!r.venceu) { fim = 'perdeu'; break; }
      n++;
    }
  } finally { subida = null; pausaCasa(false); }
  desenha();
  const perdeu = fim === 'perdeu', topo = (S.torre[d] || 0) >= 100, xs = somaPremios(ps).filter(p => p.t === 'xp');
  const porque = perdeu ? `Parou no andar ${FASES[id].k + 1}: ${dicaDerrota(FASES[id])}` : fim || (topo ? 'Você chegou ao topo neste mês.' : n < total ? 'Você pediu para parar.' : 'Subida completa.');
  folha(`<div class="placar ${n ? 'vit' : 'der'}"><h2>${n ? `${n} ${n > 1 ? 'andares vencidos' : 'andar vencido'}` : 'Nenhum andar vencido'}</h2><p>${porque}</p><div class="ganhos">${ganhosHtml(ps)}</div>
  ${xpHtml(xs, [])}
  <div class="lin">${perdeu ? `<button class="bt luz" data-a="sobe ${d}">Tentar de novo${enCusto(id, Math.min(SOBE_MAX, 100 - S.torre[d]))}</button><button class="bt" data-a="preparo ${id}">Mudar equipe</button>` : `${topo ? '' : `<button class="bt luz" data-a="sobe ${d}">${rotuloSobe(S.torre[d] || 0).replace('Subir 10 andares', 'Subir mais 10')}${enCusto(ESCADA[d][S.torre[d] || 0], Math.min(SOBE_MAX, 100 - (S.torre[d] || 0)))}</button>`}<button class="bt oco" data-a="aba escada">Voltar</button>`}</div></div>`);
}
function paraSobe() { if (!subida) return; subida.para = true; const b = $('#luta [data-a=paraSobe]'); if (b) { b.textContent = 'Parando'; b.disabled = true; } lFala('Para no fim da luta'); }
/* ---- Feras ---- */
let filF = '';
function tFeras() {
  const fs = S.feras.filter(f => !filF || FERAS[f.id].el === filF).sort((a, b) => S.time.includes(b.i) - S.time.includes(a.i) || estDe(b) - estDe(a) || poder(b) - poder(a)), tenho = new Set(S.feras.map(f => f.id)), falta = Object.keys(FERAS).filter(i => !tenho.has(i) && (!filF || FERAS[i].el === filF)).sort((a, b) => (S.pecas[b] || 0) / custoPecas(b) - (S.pecas[a] || 0) / custoPecas(a)), todas = Object.keys(FERAS).length, rep = copias().length;
  return `<div class="pag"><div class="cabeca"><h1>Suas feras</h1><div class="lin">${rep ? `<button class="bt oco" data-a="repetidas">Repetidas (${rep})</button>` : ''}<button class="bt" data-a="fichas">${ic('album')} Álbum</button><button class="bt" data-a="hfLivro">Bestiário</button></div></div>
  <div><p><b>${tenho.size} de ${todas}</b> já responderam ao chamado</p><div class="barra" style="margin-top:6px"><i style="width:${tenho.size / todas * 100}%"></i></div></div>
  ${abasDe([['', 'Todas'], ...Object.keys(EL).map(k => [k, `<span class="${k}">${ic(k)}</span><span class="so">${EL[k]}</span>`])], filF, 'filF')}
  ${fs.length ? `<div class="grade">${fs.slice(0, limite.feras).map(f => cartaF(f, { a: `ficha ${f.i} status`, marca: S.time.includes(f.i) ? 'Equipe' : '', sub: `Nível ${f.lv}` })).join('')}</div>${maisBt('feras', fs.length)}` : `<div class="vazio">${ic('feras')}<p>Nenhuma fera de ${EL[filF].toLowerCase()} ainda. O pergaminho certo resolve.</p><button class="bt luz" data-a="ir invocar">Ir para Invocar</button></div>`}
  ${falta.length ? `<h2>Ainda no escuro</h2><p class="fraco">Toque para ver onde encontrar cada uma.</p><div class="grade">${falta.map(id => carta(id, { a: `sombra ${id}`, c: 'falta', oculta: 1, sub: `${S.pecas[id] || 0} de ${custoPecas(id)} peças` })).join('')}</div>` : ''}</div>`;
}
function sombra(id) {
  const c = custoPecas(id), t = S.pecas[id] || 0, onde = Object.values(FASES).find(f => f.chefe === id && f.modo !== 'escada'), b = FERAS[id];
  folha(`<div class="prep"><div class="prepT"><img src="img/bg_${CENA_EL[b.el]}.jpg" alt=""><h2>${b.n}</h2><p>${estrelas(b.e)} <span class="${b.el}">${ic(b.el)} ${EL[b.el]}</span>, ${PAPEL[b.papel]}</p><div class="fila"><span class="so1">${recorte(id)}</span></div></div><div class="corpo"><p>${b.lore}</p><div><b>${t} de ${c} peças</b><div class="barra" style="margin-top:6px"><i style="width:${Math.min(100, t / c * 100)}%"></i></div></div>
  <p class="fraco">Vem no pergaminho de ${EL[b.el].toLowerCase()}${chancesDe('mistico').some(x => x.feras.some(f => f.id === id)) ? ' e no místico' : ''}.${onde ? ` As peças caem em ${onde.n}.` : ''}${b.e > 3 && !(b.e === 5 && PAR.includes(b.el)) ? ' A loja também vende peças.' : ''}</p><div class="solta lin"><button class="bt ${t >= c ? 'luz' : ''}" data-a="junta ${id}" ${t >= c ? '' : 'disabled'}>${t >= c ? 'Juntar as peças' : `Faltam ${c - t} peças`}</button></div></div></div>`);
}
const CENA_EL = { fogo: 'fogo', agua: 'mar', vento: 'mata', luz: 'farol', escuridao: 'topo' };

/* ---- Invocar: a prateleira em cima, o pergaminho escolhido no altar ---- */
/* SIMBOLO vem da frente de invocação; sem ele, o desenho mais próximo que o jogo já tem */
const SELO_RESERVA = { mistico: 'olho', fogo: 'fogo', agua: 'agua', vento: 'vento', luzesc: 'luz', total: 'runas', estrelado: 'estrela', farol: 'farol' };
function selo(k) {
  const s = typeof SIMBOLO === 'object' && SIMBOLO && SIMBOLO[k];
  return s && s.f !== undefined ? `<svg viewBox="0 0 48 48" aria-hidden="true">${s.f ? `<path fill-rule="evenodd" d="${s.f}"/>` : ''}${s.l ? `<path d="${s.l}" style="fill:none;stroke:currentColor;stroke-width:${s.w || 3};stroke-linecap:round;stroke-linejoin:round"/>` : ''}</svg>` : ic(SELO_RESERVA[k] || 'perg');
}
const corPerg = k => (typeof SIMBOLO === 'object' && SIMBOLO && SIMBOLO[k] && SIMBOLO[k].cor) || (k === 'farol' ? '#ffd23e' : PERG[k][1]);
/* o rolo fechado, com o papel, o metal, a fita e a ponta que ele tem na cena; o lacre leva o símbolo */
const FEITIO = { mistico: ['#ecd3c6', '#d98762', '#8b2459', 'redonda'], fogo: ['#e9b67c', '#8d5a48', '#7d1a10', 'chama'], agua: ['#c4e2ea', '#c3d4e4', '#14539a', 'gota'], vento: ['#dde9bd', '#c2b95e', '#2f7540', 'broto'], luzesc: ['#f6ecd4', '#efd9a0', '#4a3a78', 'cristal', '#3a2f5c', '#7a68b4'], total: ['#f4ead0', '#f0b944', '#a82f3a', 'cristal'], estrelado: ['#26306a', '#f0c25a', '#d9a233', 'estrela'], farol: ['#fff0cb', '#ffc545', '#c4342a', 'lanterna'] };
const PONTA = { redonda: 'M-2 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0Z', chama: 'M-3-10C5-16 9-8 15-13C14-7 20-5 29-2C20-1 17 4 21 11C13 6 8 14-3 10Z', gota: 'M-3 0C2-13 14-9 26 0C14 9 2 13-3 0Z', broto: 'M-3 0C4-14 18-12 26-9C22 0 14 3 5 2C13 5 18 9 20 13C10 14 0 10-3 0Z', cristal: 'M-3-7L8-11L25 0L8 11L-3 7Z', estrela: 'M11-15L14.500-5L25-4.600L16.700 1.800L19.600 12L11 6L2.400 12L5.300 1.800L-3-4.600L7.500-5Z', lanterna: 'M-3-6H3V-10H16V-6L25 0L16 6V10H3V6H-3Z' };
function rolo(k) {
  const [pa, me, fi, po, pa2, me2] = FEITIO[k] || FEITIO.mistico, s = (typeof SIMBOLO === 'object' && SIMBOLO && SIMBOLO[k]) || {}, a = s.cor || corPerg(k), b = s.cor2 || '#fff', brilho = (id, c, t = 0) => `<linearGradient id="${id}" x2="0" y2="1">${[[0, '#000', .42], [.2, '#fff', .3 + t], [.45, '#fff', 0], [1, '#000', .55]].map(([o, q, v]) => `<stop offset="${o}" stop-color="color-mix(in srgb,${q} ${v * 100}%,${c})"/>`).join('')}</linearGradient>`;
  const tubo = (y, p, m) => `<g transform="translate(0 ${y})"><g fill="url(#rm${m})" stroke="#0006"><path d="${PONTA[po]}" transform="translate(212 0)"/><path d="${PONTA[po]}" transform="matrix(-1 0 0 1 48 0)"/></g><rect x="50" y="-22" width="160" height="44" rx="5" fill="url(#rp${p})"/><path d="M62 9H198M62-10H198" stroke="${a}" stroke-opacity=".5" stroke-width="1.500"/><g fill="url(#rm${m})"><rect x="42" y="-24" width="13" height="48" rx="4"/><rect x="205" y="-24" width="13" height="48" rx="4"/></g></g>`;
  return `<svg viewBox="0 0 260 150" role="img" aria-label="Pergaminho fechado com lacre"><defs>${brilho('rp1', pa)}${brilho('rp2', pa2 || pa)}${brilho('rm1', me, .3)}${brilho('rm2', me2 || me, .3)}${brilho('rf', fi, .1)}<radialGradient id="rl" cx=".36" cy=".28" r=".85"><stop stop-color="${b}"/><stop offset=".4" stop-color="${a}"/><stop offset="1" stop-color="color-mix(in srgb,#000 50%,${a})"/></radialGradient></defs>
  ${tubo(52, 1, 1)}${tubo(96, 2, 2)}<path d="M116 27H144V146L130 136L116 146Z" fill="url(#rf)"/><path d="M130 39C140 37 147 43 154 45C163 48 163 58 166 65C169 72 169 80 165 86C162 93 160 100 152 103C145 107 139 112 130 110C121 112 114 107 107 103C100 100 97 93 95 86C91 80 92 72 95 65C97 58 98 49 107 45C114 42 121 37 130 39Z" fill="url(#rl)" stroke="#0005" stroke-width="1.500"/><circle cx="130" cy="75" r="27" fill="none" stroke="#0004" stroke-width="2.500"/><g transform="translate(108.500 53.500) scale(.9)" style="color:${b}" fill="${b}"><g style="filter:drop-shadow(0 1.500px 0 #0008)">${s.f ? `<path fill-rule="evenodd" d="${s.f}"/>` : ''}${s.l ? `<path d="${s.l}" fill="none" stroke="${b}" stroke-width="${s.w || 3}" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g></g></svg>`;
}
const PERG_CURTO = { mistico: 'Místico', fogo: 'Fogo', agua: 'Água', vento: 'Vento', luzesc: 'Luz e escuridão', total: 'Todos', estrelado: 'Estrelado', farol: 'Do Farol' };
let pgSel = '';
function tInvocar() {
  const ks = [...Object.keys(PERGAMINHOS).filter(k => k !== 'estrelado' || S.perg.estrelado || S.teste).sort((a, b) => emDev(S) ? 0 : (b === 'estrelado') - (a === 'estrelado')), 'farol'];
  if (!ks.includes(pgSel) || (pgSel !== 'farol' && !S.perg[pgSel] && !S.teste && !tInvocar.fixo)) pgSel = ks.find(k => S.perg[k]) || pgSel || ks[0]; if (!ks.includes(pgSel)) pgSel = ks[0]; tInvocar.fixo = 0;
  const k = pgSel, F = k === 'farol', p = PERGAMINHOS[k], n = F ? S.farol : S.perg[k], g = F ? null : faltaGarantia(S, k), pronto = S.farol >= FAROL_MAX;
  const nome = F ? 'Pergaminho do Farol' : p.n, txt = F ? 'Junte 200 pedaços e escolha: qualquer fera 5 estrelas de fogo, água ou vento.' : p.d, tx = F ? [] : [3, 4, 5].map(e => p.fatias.filter(f => f.e === e).reduce((a, f) => a + f.p, 0));
  return `<div class="altar" style="--r:${corPerg(k)}"><img class="fundo" src="img/bg_topo.jpg" alt=""><div class="prat" role="group" aria-label="Seus pergaminhos">${ks.map(x => { const q = x === 'farol' ? (pronto ? 1 : 0) : S.perg[x]; return `<button data-a="pgEsc ${x}" aria-pressed="${x === k}" class="${q || S.teste ? '' : 'zero'}" style="--r:${corPerg(x)}"><span class="selo">${selo(x)}</span>${PERG_CURTO[x] || PERG[x][0]}${q && !S.teste && !emDev(S) ? cta(q, 'na bolsa') : ''}</button>`; }).join('')}</div>
  <div class="rolo">${rolo(k)}</div>
  <div class="altarP"><h2>${nome}</h2><p>${txt}</p>${F ? `<div class="garante"><div class="barra"><i style="width:${Math.min(100, S.farol / 2)}%"></i></div>${S.farol} de 200 pedaços.${S.farol > FAROL_MAX ? ' O que passa de 200 fica guardado.' : ''}</div>` : `<div class="taxas">${tx.map((x, i) => x ? `<span>${estrelas(i + 3)} ${pct(x / 100)}</span>` : '').join('')}</div><button class="liga" data-a="chances ${k}">Ver a chance de cada fera</button><button class="liga" data-a="historico">Últimas invocações</button>${g ? `<div class="garante"><div class="barra"><i style="width:${(1 - (g - 1) / p.garante) * 100}%"></i></div>${g === 1 ? 'O próximo é 5 estrelas, com certeza.' : `5 estrelas garantido em até ${g}.`}</div>` : ''}`}
  <div class="lin">${F ? `<button class="bt ${pronto ? 'luz' : ''}" data-a="farolP">${pronto ? 'Escolher a fera' : 'Ver quem dá para escolher'}</button>` : n || S.teste ? `${n > 1 || S.teste ? `<button class="bt" data-a="invocar ${k} 10">Invocar ${S.teste ? 10 : Math.min(10, n)}</button>` : ''}<button class="bt luz" data-a="invocar ${k} 1">Invocar 1</button>` : `<button class="bt" data-a="${k === 'estrelado' ? 'aba mapa' : 'loja'}">Você não tem este. Ver na loja</button>`}</div>
  ${F || S.teste ? '' : `<small class="fraco">${emDev(S) ? 'Sem fim no modo desenvolvedor. As chances são as de sempre.' : n ? `Você tem ${n}.` : 'Também se ganha no mapa, na Escada e nas missões.'}</small>`}</div></div>`;
}
function chances(k) {
  const l = chancesDe(k);
  folha(`<div class="corpo"><h2>${PERG[k][0]}</h2><p>Os mesmos números usados no sorteio. Somam 100%.</p>${[5, 4, 3].map(e => l.filter(x => x.e === e).length ? `<div class="bloco"><h3>${estrelas(e)} ${pct(l.filter(x => x.e === e).reduce((a, x) => a + x.p, 0) / 100)}</h3>${l.filter(x => x.e === e).map(x => `<p><span class="${x.el}">${ic(x.el)} ${EL[x.el]} ${pct(x.p / 100)}</span>: ${x.feras.map(f => FERAS[f.id].n).join(', ')}, ${(x.feras[0] ? x.feras[0].p : 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% cada</p>`).join('')}</div>` : '').join('')}</div>`);
}
function historico() {
  const h = S.hist, c = [3, 4, 5].map(e => h.filter(x => FERAS[x.id].e === e).length);
  folha(`<div class="corpo"><h2>Últimas invocações</h2>${h.length ? `<p>${h.length > 1 ? `As últimas ${h.length}` : 'A última'}, da mais nova para a mais antiga.</p><div class="lin">${c.map((n, i) => `<span>${estrelas(i + 3)} ${n} (${pct1(n / h.length)})</span>`).join('')}</div><div class="histI">${h.map(x => `<div class="e${FERAS[x.id].e}"><span class="mini1">${retrato(x.id)}</span><span><b>${FERAS[x.id].n}</b><small>${estrelas(FERAS[x.id].e)} ${PERG_CURTO[x.k]}${x.g ? ', pela garantia' : ''}</small></span><small>${new Date(x.t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</small></div>`).join('')}</div>` : '<p>Nenhuma ainda. As próximas aparecem aqui.</p>'}<div class="lin"><button class="bt luz" data-a="fecha">Voltar</button></div></div>`);
}
/* sem lugar para mais feras: diz por quê e leva a quem pode ir embora */
function semVaga() {
  if (S.feras.length < BOLSA.feras) return false; const r = copias().length;
  folha(`<div class="corpo"><h2>Não cabe mais ninguém</h2><p>Você tem ${S.feras.length} feras, e o máximo é ${BOLSA.feras}. Solte algumas para abrir lugar. Seu pergaminho continua guardado.</p><div class="lin"><button class="bt luz" data-a="${r ? 'repetidas' : 'ir feras'}">${r ? 'Escolher entre as repetidas' : 'Ver minhas feras'}</button><button class="bt oco" data-a="fecha">Fechar</button></div></div>`); return true;
}
async function invocar(k, n) {
  if (L || C || semVaga()) return;
  const rs = []; for (let i = 0; i < +n; i++) { const r = invoca(S, k); if (!r) break; rs.push({ id: r.k, i: r.item.i, nova: r.novo, garantida: r.garantido }); }
  if (!rs.length) return avisa('Você não tem este pergaminho agora.'); salva(); fecha(); pausaCasa(true); try { localStorage.setItem(CHAVES.chegou, JSON.stringify(rs.map(r => r.id))); } catch { } await cenaInvoca(k, rs); try { localStorage.removeItem(CHAVES.chegou); } catch { } pausaCasa(false); desenha();
  if (rs.length < +n && S.feras.length >= BOLSA.feras && (S.perg[k] || S.teste)) avisa(`Só ${rs.length > 1 ? `couberam ${rs.length}` : 'coube uma'}: você chegou a ${BOLSA.feras} feras`);
  /* repetida: o jogador escolhe o que fazer com cada uma; a sugestão de equipe vem depois que ele fechar */
  const d = $('#folha'), rep = rs.filter(r => !r.nova && acha(r.i)).map(r => r.i), dono = S; if (rep.length && !d.open) verChegou(rep);
  if (!d.open) sugere(rs); else aoFechar = () => { filaR = []; if (tela === 'invocar' && S === dono) sugere(rs); };
}
/* quem chegou vale mais do que alguém da equipe? Compara como está hoje e, se perder, no mesmo nível e sem runas */
function sugere(rs) {
  const time = S.time.map(acha).filter(Boolean), novas = rs.map(r => acha(r.i)).filter(f => f && !S.time.includes(f.i) && !time.some(t => t.id === f.id)); if (!novas.length || !time.length || L || C) return;
  const crua = f => poderDe(atributos({ ...f, i: -1, lv: 1, desp: 0, hab: [0, 0] }, S).total), maior = (l, q) => l.reduce((a, b) => q(b) > q(a) ? b : a), menor = (l, q) => l.reduce((a, b) => q(b) < q(a) ? b : a);
  if (time.length < TIME_MAX) { const f = maior(novas, poder); return entrada(f, null, `Sua equipe tem lugar sobrando. ${FERAS[f.id].n} pode entrar agora.`, poder); }
  const a = maior(novas, poder), sai = menor(time, poder);
  if (poder(a) > poder(sai)) return entrada(a, sai, `${FERAS[a.id].n} já é mais forte que ${FERAS[sai.id].n}, mesmo começando agora.`, poder);
  const b = maior(novas, crua), s2 = menor(time, crua);
  if (crua(b) > crua(s2) * 1.12) entrada(b, s2, `No mesmo nível e sem runas, ${FERAS[b.id].n} é mais forte que ${FERAS[s2.id].n}. Hoje ela ainda é nível ${b.lv}, mas fera bem abaixo do nível da fase aprende em dobro quando a equipe vence.`, crua, 1);
}
function entrada(f, sai, txt, q, depois) {
  folha(`<div class="corpo"><h2>${depois ? 'Vale a pena treinar' : 'Equipe mais forte'}</h2><p>${txt}</p><div class="troca1">${sai ? `<div>${cartaF(sai, { sub: 'Nível ' + sai.lv })}<b>${milhar(q(sai))}</b><small>de poder</small></div><i>${ic('poder')}</i>` : ''}<div>${cartaF(f, { sub: 'Nível ' + f.lv })}<b class="sobe1">${milhar(q(f))}</b><small>de poder</small></div></div>${sai && runasDe(sai.i).length ? `<p class="fraco">As runas de ${FERAS[sai.id].n} continuam com ela. Dá para passar depois.</p>` : ''}
  <div class="lin duas"><button class="bt ${depois ? '' : 'luz'}" data-a="entra ${f.i} ${sai ? sai.i : 0}">${sai ? 'Trocar na equipe' : 'Pôr na equipe'}</button><button class="bt ${depois ? 'luz' : 'oco'}" data-a="fecha">${depois ? 'Deixar como está' : 'Agora não'}</button></div></div>`);
}
function farolP(id) {
  const ok = S.farol >= FAROL_MAX;
  folha(`<div class="corpo"><h2>Pergaminho do Farol</h2><p>${ok ? 'Os 200 pedaços estão juntos. Quem você chama?' : `Você tem ${S.farol} de 200 pedaços.`}</p>${ok ? '' : `<div class="bloco"><h3>De onde vêm os pedaços</h3>${FAROL_FONTES.map(t => `<p>${t}</p>`).join('')}</div>`}${id ? `<div class="bloco"><h3>${FERAS[id].n}</h3><p>${FERAS[id].lore}</p><p><b>${HABS[id].h1.n}:</b> ${HABS[id].h1.d}</p><p><b>${HABS[id].h2.n}:</b> ${HABS[id].h2.d}</p>${HABS[id].h3 ? `<p><b>${HABS[id].h3.n}:</b> ${HABS[id].h3.d}</p>` : ''}<p><b>${HABS[id].p.n}:</b> ${HABS[id].p.d}</p>${ok ? `<div class="lin"><button class="bt luz" data-a="usaF ${id}">Chamar ${FERAS[id].n}</button></div>` : ''}</div>` : ''}<div class="grade">${escolhasFarol().map(x => carta(x, { a: `farolP ${x}`, p: x === id, c: x === id ? 'dentro' : '', sub: PAPEL[FERAS[x].papel] })).join('')}</div></div>`);
  $('#folha').scrollTop = 0;
}

/* ---- Missões e loja ---- */
const icPremio = p => ic({ perg: 'perg', peca: 'feras', fera: 'feras', runa: 'runas', arte: 'arma', pedra: 'gema' }[p.t] || p.t);
function verMissoes() {
  const ms = missoes(S), um = m => `<div class="missao ${m.pega ? 'feito' : m.pronta ? 'pronta' : ''}"><span class="medalha">${icPremio(m.pr[0])}</span><div><b>${m.n}</b><p>${m.d}</p>${m.q > 1 ? `<div class="barra"><i style="width:${m.tem / m.q * 100}%"></i></div>` : ''}<small>${m.q > 1 ? `${m.tem} de ${m.q}. ` : ''}Prêmio: ${somaPremios(m.pr).map(premioTxt).join(', ')}</small></div>${m.pega ? '<span class="sobe1">Recebida</span>' : m.pronta ? `<button class="bt luz" data-a="pega ${m.id}">Receber</button>` : m.ir ? `<button class="bt oco" data-a="${m.ir}">Ir</button>` : ''}</div>`;
  /* o que está pronto vem primeiro em cada parte; parte sem missão não aparece */
  const parte = (t, n, d) => { const l = ms.filter(m => m.tipo === t).sort((a, b) => b.pronta - a.pronta || a.pega - b.pega); return l.length ? `<section class="lista1"><h3>${n}</h3>${d ? `<p class="fraco">${d}</p>` : ''}${l.map(um).join('')}</section>` : ''; };
  folha(`<div class="corpo"><h2>Missões</h2>${parte('visita', 'Presente de hoje')}${parte('passo', 'Primeiros passos', 'Receba todos e ganhe um Pergaminho estrelado.')}${parte('dia', 'Do dia', `Receba as quatro para ganhar 2 pedaços do Pergaminho do Farol. Você tem ${S.farol} de 200.`)}${parte('semana', 'Da semana')}${parte('album', 'Do álbum')}</div>`);
}
const lojaSaldo = () => `<div class="saldo"><span class="moeda">${ic('cristal')}${emDev(S) ? '∞' : milhar(S.cristal)} cristais</span><span class="moeda">${ic('energia')}${enTxt()}</span></div>`;
function verLoja(k) {
  const L1 = k && LOJA[k];
  if (L1 && L1.escolha) return folha(`<div class="corpo"><h2>${L1.n}</h2>${lojaSaldo()}<p>Escolha qual. Custa ${milhar(L1.custo.cristal)} cristais.</p>${L1.escolha()[0] in EL ? `<div class="lin">${L1.escolha().map(e => `<button class="bt" data-a="compra ${k} ${e}"><span class="${e}">${ic(e)}</span> ${EL[e]}</button>`).join('')}</div>` : `<div class="grade">${L1.escolha().map(id => carta(id, { a: `compra ${k} ${id}`, sub: `${S.pecas[id] || 0} de ${custoPecas(id)} peças` })).join('')}</div>`}<div class="lin"><button class="bt oco" data-a="loja">Voltar</button></div></div>`);
  const ate = (8 - agoraPremios().getDay()) % 7 || 7, seg = `volta segunda-feira${ate > 1 ? `, em ${ate} dias` : ', amanhã'}`;
  const linha = ([k, x]) => { const r = lojaRestam(S, k), c = x.custo.cristal, cheio = x.pr.t === 'farol' && !emDev(S) && S.farol + x.pr.n > FAROL_MAX, pode = r && S.cristal >= c && !cheio;
    return `<div class="missao of"><span class="medalha">${icPremio(x.pr)}</span><div><b>${x.n}</b>${x.d ? `<p>${x.d}</p>` : ''}<small>${cheio ? 'Você já tem os 200 pedaços: use antes de comprar.' : `${r ? `${r > 1 ? 'Restam' : 'Resta'} ${r} de ${x.max}` : 'Esgotado'} ${x.dia ? 'hoje' : 'nesta semana'}.${r ? '' : x.dia ? ' Volta à meia-noite.' : ` V${seg.slice(1)}.`}${r && S.cristal < c ? ` Faltam ${milhar(c - S.cristal)} cristais.` : ''}`}</small></div><button class="bt" data-a="${x.escolha ? 'loja' : 'compra'} ${k}" ${pode ? '' : 'disabled'} aria-label="Comprar ${x.n} por ${c} cristais${x.antes ? `, antes ${x.antes}` : ''}">${x.antes ? `<s>${milhar(x.antes)}</s> ` : ''}${ic('cristal')} ${milhar(c)}</button></div>`; };
  const parte = g => Object.entries(LOJA).filter(([, x]) => x.g === g).map(linha).join('');
  folha(`<div class="corpo"><h2>Loja</h2>${abasLoja('loja')}${lojaSaldo()}<p>Tudo se compra com cristais ganhos jogando. A energia renova à meia-noite; o resto ${seg}.</p>
  ${dobroHtml()}<h3>Energia</h3>${parte('energia')}<h3>Treino e runas</h3>${parte('treino')}<h3>Ofertas da semana</h3>${ofertasSemana(S).map(o => linha([o.k, o])).join('')}<h3>Pergaminhos e Lumestre</h3>${parte('perg')}<h3>Peças de feras</h3>${parte('peca')}</div>`);
}
/* ---- folhas e opções ---- */
function folha(h) { const d = $('#folha'), a = $('#aviso'), t0 = d.open && (d.querySelector('h2') || {}).textContent; fechaVitrine(); delete d.dataset.f; if (d.contains(a)) document.body.append(a); d.innerHTML = `<button class="fechar" data-a="fecha" aria-label="Fechar">×</button>` + h; pausaCasa(true); if (!d.open) d.showModal(); if ((d.querySelector('h2') || {}).textContent !== t0) d.scrollTop = 0; /* folha nova começa do alto */ if (volta1) poeAviso(); else a.classList.remove('on'); const q = $('#certeza'); if (q.open) { q.close(); q.showModal(); } }
/* fechou: o que mudou na folha (runa, habilidade, equipe) aparece logo na tela de baixo. O evento "close" pode atrasar,
   então fecha() também chama; quem fecha para abrir outra coisa (luta, cena, folha) passa na frente */
let porFechar = false, aoFechar = null;
function fecha() { const d = $('#folha'); if (d.open) { porFechar = true; d.close(); setTimeout(fechou); } if ($('#aviso').classList.contains('on')) poeAviso(); }
function fechou() {
  if (!porFechar || $('#folha').open) return; porFechar = false; if ($('#aviso').classList.contains('on')) poeAviso(); fechaVitrine(); if (L || C || subida) return; pausaCasa(false);
  const f = aoFechar; aoFechar = null; if (f) f(); if (tela === 'invocar' || $('#folha').open) return;
  /* a fera 3D da casa só recarrega se for outra; o foco volta ao mesmo botão */
  const a = document.activeElement && document.activeElement.dataset.a; desenha(); if (!a || document.activeElement !== document.body) return;
  const b = [...document.querySelectorAll('#tela [data-a],#nav [data-a],#bolsa [data-a]')].find(b => b.dataset.a === a); if (b) b.focus({ preventScroll: true });
}
$('#folha').addEventListener('close', fechou);
$('#folha').addEventListener('cancel', () => { porFechar = true; });
/* voltar do aparelho: fecha o que está por cima, pergunta antes de largar a luta e só sai do jogo no segundo toque, na tela inicial */
const marcaVolta = () => { try { if (!history.state || history.state.farol !== 1) history.pushState({ farol: 1 }, ''); } catch { } };
function voltar() {
  const q = $('#certeza'); if (q.vai) { q.vai(false); return true; }
  if ($('#luta .det')) { lDetF(); return true; } if ($('#folha').open) { fecha(); return true; }
  if (C) { $('#raio').classList.contains('bancada') ? ACC.cVai('sai') : ACC.cTudo(); return true; }
  if (L) { AC.lSai(); return true; } if (tela !== 'farol') { AC.ir('farol'); return true; } return false;
}
addEventListener('popstate', () => { if (history.state && history.state.farol === 1) return; if (voltar()) marcaVolta(); else avisa('Toque em voltar mais uma vez para sair do jogo'); });
for (const n of ['pointerdown', 'keydown']) document.addEventListener(n, marcaVolta, true);
function opcoes(apaga) {
  folha(`<div class="corpo"><h2>Opções</h2><p>${S.teste ? 'Você está no modo de teste. Nada daqui vai para o seu progresso.' : nuvemOk ? 'Seu progresso é salvo sozinho na sua conta. Dá para continuar em outro aparelho.' : 'Seu progresso é salvo sozinho neste navegador.'}</p>
  <div class="bloco opc"><div><h3>Som</h3><p class="fraco">Toques, golpes, prêmios e o mar ao fundo.</p></div><button class="bt" role="switch" aria-checked="${!!(globalThis.SOM && SOM.ligado())}" data-a="som">${globalThis.SOM && SOM.ligado() ? 'Ligado' : 'Desligado'}</button></div>
  ${DICAS.off || Object.keys(DICAS).length ? '<div class="lin"><button class="bt oco" data-a="dicasDeNovo">Mostrar as dicas de novo</button></div>' : ''}
  <div class="bloco"><h3>Cópia do progresso</h3><p>Guarde uma cópia em texto e use em outro navegador, ou se algo der errado.</p><div class="lin"><button class="bt" data-a="copiaP">Fazer cópia</button><button class="bt oco" data-a="restauraP">Usar uma cópia</button></div></div>
  <div class="bloco"><h3>Vantagem de elemento</h3><p>Água vence fogo, fogo vence vento, vento vence água. Luz e escuridão são fortes uma contra a outra.</p></div>
  <div class="lin">${apaga ? `<p style="flex:1 1 100%"><b>Apagar tudo e começar do zero?</b> Feras, runas e progresso somem para sempre.</p><button class="bt luz" data-a="opcoes">Não, voltar</button><button class="bt perigo" data-a="zera">Apagar tudo</button>` : `<button class="bt oco" data-a="opcoes 1">Recomeçar do zero</button>`}</div>
  ${souDono && !S.teste ? `<div class="bloco opc"><div><h3>Modo desenvolvedor</h3><p class="fraco">Só na sua conta. Recursos sem fim, com o seu saldo real guardado.</p></div><button class="bt" data-a="dev">${emDev(S) ? 'Ligado' : 'Desligado'}</button></div>` : ''}
  <details ${S.teste ? 'open' : ''}><summary>Para quem testa o jogo</summary><div class="bloco"><h3>Modo de teste</h3><p>As 75 feras, repetidas, material de evolução, moedas de sobra e tudo aberto, em um progresso separado. Nada passa de um jogo para o outro.</p><div class="lin"><button class="bt" data-a="${S.teste ? 'saiTeste' : 'teste'}">${S.teste ? 'Voltar ao meu jogo' : 'Entrar no modo de teste'}</button>${S.teste ? '<button class="bt oco" data-a="encheTeste">Ganhar runas e pedras</button>' : ''}</div></div></details>
  <div class="cred fraco"><b>Créditos</b><span>Cenários: artistas do Pixabay, sob a Licença de Conteúdo do Pixabay.</span></div></div>`);
}
/* ---- cópia do progresso, em texto. A página não pode baixar arquivo: copia, e na volta aceita texto colado ou arquivo ---- */
function copiaP() {
  folha(`<div class="corpo"><h2>Cópia do progresso</h2><p>${S.teste ? 'Esta é a cópia do modo de teste.' : 'Copie o texto e guarde em um lugar seu, como uma nota ou um e-mail para você.'}</p><textarea id="copiaT" class="copiaT" readonly aria-label="Texto da cópia"></textarea><div class="lin"><button class="bt luz" data-a="copiaVai">Copiar</button><button class="bt oco" data-a="opcoes">Voltar</button></div></div>`);
  $('#copiaT').value = JSON.stringify(paraSalvar(S));
}
function restauraP() {
  folha(`<div class="corpo"><h2>Usar uma cópia</h2><p>Cole o texto da cópia, ou escolha o arquivo onde você guardou. ${S.teste ? 'Aqui só entra cópia do modo de teste.' : ''}</p><textarea id="copiaT" class="copiaT" aria-label="Cole aqui o texto da cópia" placeholder="Cole aqui"></textarea><input id="copiaA" type="file" accept=".json,.txt,application/json,text/plain" aria-label="Escolher arquivo"><div class="lin"><button class="bt luz" data-a="restauraVai">Usar esta cópia</button><button class="bt oco" data-a="opcoes">Voltar</button></div></div>`);
  $('#copiaA').onchange = async e => { const a = e.target.files[0]; if (a && a.size < 5e6) $('#copiaT').value = await a.text(); };
}
async function copiaVai() {
  const t = $('#copiaT'); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch { } }
  avisa(ok ? 'Copiado. Agora cole em um lugar seguro' : 'O navegador não deixou copiar sozinho. O texto está selecionado: use Copiar do aparelho');
}
async function restauraVai() {
  let o = null; try { o = JSON.parse($('#copiaT').value.trim()); } catch { }
  const n = o && typeof o === 'object' && (o.v === 1 && S.teste ? null : le(o, !!S.teste));
  if (!n) return avisa(o && !!o.teste !== !!S.teste ? (o.teste ? 'Esta cópia é do modo de teste. Entre nele para usar' : 'Esta cópia é do jogo normal. Saia do modo de teste para usar') : 'Este texto não é uma cópia válida. Nada mudou');
  if (!await certeza({ t: 'Trocar o seu progresso?', d: `<p>A cópia tem ${n.feras.length} feras, ${n.runas.length} runas e ${n.mapa.normal} de 24 fases do mapa.</p><p>O progresso de agora tem ${S.feras.length} feras, ${S.runas.length} runas e ${S.mapa.normal} de 24 fases, e será substituído.</p>`, sim: 'Trocar', nao: 'Ficar como está' })) return;
  n.n = Math.max(n.n, S.n) + 1; n.u = S.u; S = n; salva(); fecha(); tela = 'farol'; fechaCasa(); desenha(true); avisa('Progresso da cópia no lugar');
}
/* ---- modo de teste: repor e luta de demonstração ---- */
function painelTeste() {
  if (!S.teste) return;
  folha(`<div class="corpo"><h2>Modo de teste</h2><p>Progresso separado: nada daqui vai para o jogo normal, nem o contrário.</p>
  <div class="dests"><button class="destB" data-a="demo"><span class="medalha">${ic('poder')}</span><span><b>Luta de demonstração do dragão</b><strong>Quatro dragões contra feras variadas</strong><small>Sem prêmio e sem gastar nada.</small></span></button>
  <button class="destB" data-a="repoe"><span class="medalha">${ic('material')}</span><span><b>Repor feras e materiais</b><strong>As 75 feras, repetidas, material e moedas</strong><small>Só completa o que falta. Não tira nada.</small></span></button>
  <button class="destB" data-a="saiTeste"><span class="medalha">${ic('soltar')}</span><span><b>Sair para o jogo normal</b><strong>Começa do zero ou continua de onde parou</strong><small>O modo de teste fica guardado.</small></span></button></div></div>`);
}
/* mostra os dragões contra feras de famílias e elementos diferentes. Usa o motor de sempre e não entrega nada */
const DEMO = { time: ['fogo', 'agua', 'vento', 'escuridao'].map(e => 'nv_dragao_' + e), ondas: [['nv_campeao_vento', 'nv_samurai_agua', 'nv_fada_luz'], ['nv_anubis_escuridao', 'nv_valquiria_fogo', 'nv_rainha_agua', 'nv_cavaleiro_vento']] };
async function lutaDemo() {
  if (L || C || !S.teste) return; fecha(); pausaCasa(true);
  const time = DEMO.time.map(id => S.feras.filter(f => f.id === id).reduce((a, b) => !a || poder(b) > poder(a) ? b : a, null)).filter(Boolean); if (!time.length) { pausaCasa(false); return avisa('Faltam dragões. Use Repor feras e materiais.'); }
  const lv = Math.max(...time.map(f => f.lv)), ini = id => ({ id, lv, desp: 0, hab: [1, 1], vidaX: 1, atkX: .55 });
  await abreLuta({ nome: 'Demonstração do dragão', cena: 'fogo', auto: false, vel: S.op.vel, op(a, v) { S.op.vel = v; salva(); }, time: time.map(f => criaUnidade(0, f, S)), ondas: DEMO.ondas.map(o => o.map(id => criaUnidade(1, ini(id), ini(id)))),
    saiu() { pausaCasa(false); }, fim(r) { folha(`<div class="placar ${r.venceu ? 'vit' : 'der'}"><h2>${r.venceu ? 'Vitória' : 'Derrota'}</h2><p>Luta de demonstração, em ${r.turnos} turnos. Não dá prêmio e não muda o seu progresso.</p><div class="lin"><button class="bt luz" data-a="demo">Lutar de novo</button><button class="bt oco" data-a="fecha">Fechar</button></div></div>`); } });
  if (!L && !$('#folha').open) pausaCasa(false);
}
/* ---- modo desenvolvedor (regras em dev.js) ---- */
function verDev() {
  const on = emDev(S), r = on ? saldoReal(S) : S, pg = Object.values(r.perg).reduce((a, b) => a + b, 0);
  folha(`<div class="corpo"><h2>Modo desenvolvedor</h2><p>${on ? 'Ligado. Energia, moedas, pergaminhos, Lumestre, peças e compras da loja não acabam.' : 'Desligado. Você está jogando com o seu saldo real.'} Só a sua conta tem este modo.</p>
  <div class="bloco"><h3>${on ? 'Seu saldo real, guardado' : 'Seu saldo real'}</h3><p>${milhar(r.cent)} centelhas, ${milhar(r.cristal)} cristais, ${milhar(r.essencia)} essências, ${milhar(r.lumestre)} Lumestre, ${milhar(energia(r))} de energia, ${pg} ${pg === 1 ? 'pergaminho' : 'pergaminhos'} e ${r.farol} de 200 pedaços do Farol.</p>${on ? '<p class="fraco">O que você ganha jogando também entra aqui. O que você compra, não. As feras, runas e pedras que conseguir neste modo ficam na sua coleção.</p>' : ''}</div>
  <div class="lin"><button class="bt luz" data-a="testaCh">Testar as chances</button>${on ? '<button class="bt" data-a="maisRunas">Ganhar 30 runas</button><button class="bt" data-a="maisPedras">Ganhar 30 pedras</button>' : ''}<button class="bt ${on ? 'oco' : ''}" data-a="devTroca">${on ? 'Desligar e voltar ao saldo real' : 'Ligar'}</button></div></div>`);
}
function verTestaCh(k = 'mistico', n) {
  if (!souDono) return; const t = +n ? testaChances(k, +n) : null;
  folha(`<div class="corpo"><h2>Testar as chances</h2><p>Usa o mesmo sorteio das invocações. Nada entra na sua coleção e nenhum pergaminho é gasto.</p>
  <div class="lin">${Object.keys(PERGAMINHOS).map(x => `<button class="bt ${x === k ? 'luz' : 'oco'}" aria-pressed="${x === k}" data-a="testaCh ${x}">${PERG_CURTO[x] || PERG[x][0]}</button>`).join('')}</div>
  <h3>${PERGAMINHOS[k].n}</h3><div class="lin">${[100, 1000, 10000].map(q => `<button class="bt" data-a="testaCh ${k} ${q}">Sortear ${milhar(q)}</button>`).join('')}</div>
  ${t ? `<table class="dif chan"><thead><tr><th>${milhar(t.vezes)} sorteios</th><td>Chance</td><td>Saíram</td><td>Normal</td></tr></thead><tbody>${t.linhas.map(x => `<tr><th>${estrelas(x.e)}</th><td>${pct(x.p)}</td><td>${milhar(x.saiu)}<br><small>${pct(x.saiu / t.livres)}</small></td><td>${milhar(x.de)} a ${milhar(x.ate)}</td></tr>`).join('')}</tbody></table>${t.garantidas ? `<p>Mais ${milhar(t.garantidas)} de 5 estrelas ${t.garantidas > 1 ? 'vieram' : 'veio'} pela garantia de ${PERGAMINHOS[k].garante} pergaminhos, fora da conta acima.</p>` : ''}<p class="fraco">Cada linha cai na faixa normal em cerca de 95 de cada 100 testes. Sair um pouco dela, de vez em quando, também é sorte.</p>` : ''}
  <div class="lin"><button class="bt oco" data-a="dev">Voltar</button></div></div>`);
}
function mudaTime(i) { const r = trocaTime(S, i); if (!r) return avisa('A equipe já tem quatro feras. Tire uma antes.'); salva(); }

/* ---------- ações ---------- */
const AC = {
  ...ACD, ...ACF, ...ACE, ...ACL, ...ACC, fecha, lab, labMais, labVs, labVai, labPoe, copiaP, copiaVai, restauraP, restauraVai, historico, maisPasses() { const p = compraPasses(S); if (!p) return; salva(); desenha(); avisa(`Agora você tem ${p.restam} passes`); }, preparo, lider: trocaLider, lutar, repete, sombra, chances, invocar, farolP, missoes: verMissoes, loja: verLoja, energia: verEnergia, opcoes,
  desfaz() { const f = volta1; if (f) avisa(f()); }, som() { if (globalThis.SOM) { SOM.liga(!SOM.ligado()); som('premio'); } opcoes(); },
  moeda(k) { if (emDev(S)) return avisa('Sem fim no modo desenvolvedor'); avisa({ cent: `Centelhas: ${milhar(S.cent)}. Melhoram runas, armas e relíquias.`, cristal: `Cristais: ${milhar(S.cristal)}. Compram na loja.`, essencia: `Essências: ${milhar(S.essencia)}. Despertam feras.` }[k]); },
  mais(k) { limite[k] += 120; k === 'banco' ? preparo(naFila) : k === 'encaixe' ? encaixe(...escolhe1) : k === 'mat' ? ficha(evo.i, 'evo') : desenha(); },
  arruma(id) { const n = bolsaCheia(S, id); fecha(); filtro.t = n === 'pedras' ? 'pedras' : n && n !== 'runas' ? 'artes' : 'runas'; tela = 'runas'; desenha(true); if (filtro.t !== 'pedras' && fracas(S, filtro.t).length) verFracas(); },
  entra(n, s) { if (+s) trocaTime(S, +s); if (!trocaTime(S, +n)) return; salva(); fecha(); desenha(); avisa(`${FERAS[acha(n).id].n} entrou na equipe`); },
  sobe: sobeAndares, paraSobe, premiosE: premiosEscada, dicasDeNovo() { DICAS = {}; guardaDicas(); fecha(); avisa('As dicas voltam na próxima luta'); }, fechado(k) { avisa(`${LIBERA[k].n}: ${LIBERA[k].d}`); }, pgEsc(k) { pgSel = k; tInvocar.fixo = 1; desenha(); const b = document.querySelector('#tela [data-a="pgEsc ' + k + '"]'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }, vagaLivre() { const b = $('#folha .bancoF'); const f = $('#folha'), v = $('#folha .vagasT'); if (b) f.scrollTo({ top: f.scrollTop + b.getBoundingClientRect().top - f.getBoundingClientRect().top - (v ? v.offsetHeight : 0) - 8, behavior: 'smooth' }); },
  ir(t) { fecha(); tela = t; desenha(true); },
  aba(k) { fecha(); tela = 'mapa'; aba = k; desenha(true); }, dif(k) { dif = k; desenha(); }, difE(k) { difE = k; desenha(true); }, filF(k) { filF = k || ''; desenha(); },
  poeV(i) { i = +i; const k = vagas.indexOf(i); if (k >= 0) vagas[k] = 0; else { const l = vagas.findIndex(n => !acha(n)); if (l < 0) return avisa('As vagas estão cheias. Toque em uma para esvaziar.'); vagas[l] = i; } preparo(naFila); },
  tiraV(k) { vagas[+k] = 0; preparo(naFila); }, limpaV() { vagas = vagas.map(() => 0); preparo(naFila); },
  /* depois da luta: abre a fase com o time que acabou de lutar */
  trocaTime(id) { const t = [...S.time]; fecha(); preparo(id); if (noPreparo(id)) { vagas = vagas.map((_, k) => t[k] || 0); preparo(id); } },
  vencidos() { vencidos = !vencidos; desenha(); },
  async chegada() {
    pausaCasa(true); const fs = S.feras.map(f => ({ t: 'fera', k: f.id, n: 1 })); await cenaPremios(fs);
    const ps = pegaBoasVindas(S); salva(); if (ps) folha(`<div class="corpo"><h2>Presente de chegada</h2><div class="ganhos">${ganhosHtml(ps)}</div><p>Os pergaminhos estão na tela Invocar.</p><div class="lin"><button class="bt luz" data-a="ir invocar">Invocar agora</button></div></div>`); pausaCasa(false); desenha();
  },
  async junta(id) { if (semVaga()) return; const r = juntaPecas(S, id); if (!r) return; salva(); fecha(); await cenaPremios([r]); desenha(); },
  async usaF(id) { if (semVaga()) return; const r = usaFarol(S, id); if (!r) return; salva(); fecha(); await cenaInvoca('farol', [{ id, nova: r.novo }]); desenha(); },
  async pega(id) { const ps = pegaMissao(S, id); if (!ps) return; salva(); fecha(); desenha(); await cenaPremios(ps); verMissoes(); avisa('Recebido: ' + ps.map(premioTxt).join(', ')); },
  async compra(k, x) { const y = $('#folha').scrollTop, ps = compra(S, k, x); if (!ps) return; salva(); fecha(); desenha(); if (ps[0].t !== 'energia' && ps[0].t !== 'xpdobro') await cenaPremios(ps); verLoja(); $('#folha').scrollTop = y; avisa('Comprado: ' + ps.map(premioTxt).join(', ')); },
  dev: verDev, testaCh: verTestaCh,
  devTroca() { if (!souDono || S.teste || L || C) return; if (emDev(S)) devDesliga(S); else devLiga(S); salva(); fecha(); desenha(true); avisa(emDev(S) ? 'Modo desenvolvedor ligado' : 'De volta ao saldo real'); },
  maisRunas() { if (!emDev(S)) return; let n = 0; for (; n < 30 && S.runas.length < BOLSA.runas; n++) S.runas.push({ ...geraRuna({ e: 6, r: 2 + n % 3, s: 1 + n % 6 }), i: S.seq++, on: 0 }); salva(); fecha(); tela = 'runas'; desenha(true); avisa(n ? `Chegaram ${n} runas` : 'A bolsa de runas está cheia'); },
  teste() { if (S.teste || L || C) return; envia(); S = doTeste(); guardaModo('teste'); salva(); fecha(); tela = 'farol'; desenha(true); avisa('Modo de teste: as 75 feras e recursos de sobra'); },
  saiTeste() { if (!S.teste || L || C) return; S = doNormal() || novoRegistro(); S.u = meuId || S.u; guardaModo('normal'); salva(); fecha(); tela = 'farol'; desenha(true); puxa(); avisa('Este é o jogo normal. O modo de teste ficou guardado.'); },
  painelTeste, demo: lutaDemo,
  repoe() { const r = repoeTeste(S); if (!r) return; salva(); fecha(); desenha(); avisa(r.feras ? `Entraram ${r.feras} feras. Moedas, runas e pedras completas.` : 'Nada faltava: feras e materiais completos.'); },
  fortes() { if (!noPreparo(naFila)) return; const l = [...S.feras].sort((a, b) => poder(b) - poder(a)); vagas = vagas.map((_, i) => l[i] ? l[i].i : 0); preparo(naFila); },
  maisPedras() { if (!emDev(S)) return; let n = 0; for (; n < 30 && S.pedras.length < BOLSA.pedras; n++) S.pedras.push({ ...geraPedra({ r: 2 + n % 3 }), i: S.seq++ }); if (!n) return avisa('A bolsa de pedras está cheia. Use algumas antes.'); salva(); fecha(); tela = 'runas'; filtro = { t: 'pedras', s: 0, k: '' }; desenha(true); avisa(`Grinds e gemas na bolsa: ${n}. Use na bancada de uma runa +12`); },
  encheTeste() { if (!S.teste) return; for (let i = 0; i < 30 && S.runas.length < BOLSA.runas; i++) S.runas.push({ ...geraRuna({ e: 6, r: 2 + i % 3, s: 1 + i % 6 }), i: S.seq++, on: 0 }); for (let i = 0; i < 6 && S.artes.length < BOLSA.artes; i++) S.artes.push({ ...geraArte({ e: 6, r: 2 + i % 3, t: i % 2 ? 'arma' : 'reliquia' }), i: S.seq++, on: 0 }); for (let i = 0; i < 30 && S.pedras.length < BOLSA.pedras; i++) S.pedras.push({ ...geraPedra({ r: 2 + i % 3 }), i: S.seq++ }); salva(); fecha(); tela = 'runas'; desenha(true); avisa('Runas, armas e pedras na bolsa'); },
  zera() { const n = S.n, t = S.teste, d = S.dev; S = t ? registroTeste() : novoRegistro(); S.n = n; S.u = meuId; if (d && !d.on && !t) S.dev = d; salva(); fecha(); tela = 'farol'; fechaCasa(); desenha(true); avisa('Tudo pronto para recomeçar'); }
};
/* clique duplo não gasta nem luta duas vezes: a mesma ação, seguida, espera meio segundo */
const UMA_VEZ = new Set(['labVai', 'labPoe', 'maisPasses', 'restauraVai', 'compra', 'invocar', 'lutar', 'repete', 'sobe', 'pega', 'junta', 'usaF', 'desperta', 'ensina', 'tiraV', 'poeV', 'evoluiVai', 'evoEsc', 'ensinaVai', 'destino', 'alvo', 'compraT', 'trocaVai', 'soltaVai', 'treinaVai', 'vendeFracas', 'guardaTodas', 'trava', 'repoe', 'demo', 'teste', 'saiTeste']); let ultA = '', ultT = 0;
/* com luta ou cena aberta, a tela de trás não recebe foco nem tecla */
const inerte = () => { for (const q of ['#topo', '#nav', '#tela']) { const e = $(q); if (e) e.inert = !$('#luta').hidden || !$('#raio').hidden; } };
for (const q of ['#luta', '#raio']) new MutationObserver(inerte).observe($(q), { attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.repeat) return;
  if (e.key === 'Escape' && C) { e.preventDefault(); voltar(); }
  else if (/^[123]$/.test(e.key) && L && L.resolve && !$('#luta .det')) lGolpe(+e.key - 1);
});
document.addEventListener('click', e => {
  if (e.isTrusted && performance.now() < travaAte) return;
  const b = e.target.closest('[data-a]');
  if (b && UMA_VEZ.has(b.dataset.a.split(' ')[0])) { const t = performance.now(), p = b.dataset.a.split(' '), k = p[0].startsWith('ensina') ? p.slice(0, 3).join(' ') : b.dataset.a; if (k === ultA && t - ultT < 600) return; ultA = k; ultT = t; }   // o botão de ensinar se redesenha com o nível novo: compara só fera e habilidade
  if (b && !b.disabled) { const [a, ...r] = b.dataset.a.split(' '); if (AC[a]) { if (a !== 'som') som('toque', b.classList.contains('luz')); AC[a](...r); } }
  else if (e.target === $('#folha')) fecha();
});
document.addEventListener('change', e => { const m = e.target.dataset.m; if (m) { filtro[m] = m === 's' ? +e.target.value : e.target.value; desenha(); } });

if (S.teste) salva();
desenha(true);
palco.then(fazRetratos).catch(() => { });
ligaNuvem();
/* a página fechou no meio de uma invocação: as feras já estão guardadas, falta contar quem veio */
try { const l = (JSON.parse(localStorage.getItem(CHAVES.chegou)) || []).filter(id => FERAS[id]); localStorage.removeItem(CHAVES.chegou); if (l.length) setTimeout(() => { if (!L && !C) folha(`<div class="corpo"><h2>Quem chegou</h2><p>A página fechou durante a invocação. Ninguém se perdeu:</p><div class="escolha">${l.map(id => carta(id)).join('')}</div><div class="lin"><button class="bt luz" data-a="ir feras">Ver minhas feras</button></div></div>`); }, 1500); } catch { }
