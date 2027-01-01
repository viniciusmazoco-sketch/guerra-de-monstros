/* visual-masmorra: painel das masmorras e da Escada, preparação da luta, vitória e derrota.
   Só tela: toda conta, prêmio e energia vem das funções de premios.js, combate.js, equip.js e fera.js.
   Troca tMasm, tRapida, tEscada, preparo, fimLuta e placar; embrulha desenha, guardaLuta e lutar. CSS com prefixo mm. */
(() => {
  const MM = { sel: '', fil: '', ver: 0, res: 0, hab: 0, info: 0, fim: null, item: 0, t0: 0, foto: '', salta: 0 };
  const num = t => +String(t).replace(/\D/g, '') || 0;

  /* ================= peças ================= */
  /* moldura de bronze com cantoneiras: desenho nosso, em 9 partes */
  const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const moldura = (a, b, c, gema) => uri(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
  <path fill="none" stroke="#07090f" stroke-width="9" d="M16 5H104L115 16V104L104 115H16L5 104V16Z"/><path fill="none" stroke="url(#g)" stroke-width="5" d="M16 5H104L115 16V104L104 115H16L5 104V16Z"/><path fill="none" stroke="#fff3d0" stroke-opacity=".55" stroke-width="1" d="M16 3.500H104L116.500 16"/><path fill="none" stroke="${c}" stroke-opacity=".8" stroke-width="1.500" d="M20 11H100L109 20V100L100 109H20L11 100V20Z"/>
  ${[0, 90, 180, 270].map(r => `<g transform="rotate(${r} 60 60)"><path fill="url(#g)" stroke="#07090f" stroke-width="1.500" d="M2 34V14L14 2H34L29 9H19L9 19V29Z"/><path fill="${gema}" stroke="#07090f" stroke-width="1.200" d="M15 9.500L20.500 15L15 20.500L9.500 15Z"/><path fill="#fff" fill-opacity=".6" d="M15 11L18 14L12 14Z"/></g>`).join('')}</svg>`);
  const LUTA_ICO = '<svg class="mmX" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 2l5.500 1.300 7.700 7.700-2.700 2.700L4 6zM22 2l-5.500 1.300L6.800 13l2.700 2.700L20 6zM4.500 12.500l7 7-1.700 1.700-2.300-1.900-3 3L2.200 20l2.900-3-2-2.800zM19.500 12.500l-7 7 1.700 1.700 2.300-1.900 3 3L21.800 20l-2.900-3 2-2.800z"/></svg>';
  const COROA_L = '<svg class="mmX" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6l5.500 4L12 3l4.500 7L22 6l-2 11H4zM4 19h16v2.500H4z"/></svg>';
  const estre = (n, d) => `<span class="mmEst ${d ? 'd' : ''}" aria-hidden="true">${ic('estrela').repeat(n)}</span>`;
  /* quadro de um monstro. o: { lv, est, desp, c, a, p, lid, attr } */
  const quadro = (id, o = {}) => { const b = FERAS[id], t = o.a ? 'button' : 'span'; return `<${t} class="mmQ e${b.e} ${o.c || ''}" ${o.a ? `data-a="${o.a}"` : ''} ${o.i ? `data-mi="${o.i}"` : ''} ${o.p !== undefined ? `aria-pressed="${!!o.p}"` : ''} ${o.rot ? `aria-label="${o.rot}"` : ''}><span class="mmQi">${retrato(id)}</span>${estre(o.est || b.e, o.desp)}<i class="mmEl ${b.el}">${ic(b.el)}</i>${o.lv ? `<b class="mmLv">${o.lv}</b>` : ''}${o.mais || ''}</${t}>`; };
  const daFera = (f, o = {}) => quadro(f.id, { lv: f.lv, est: estDe(f), desp: f.desp, i: f.i, rot: `${FERAS[f.id].n}, nível ${f.lv}`, ...o });
  /* custo de verdade da luta, também no modo de teste (lá não é cobrado) */
  const custo = id => { const f = FASES[id]; return f.modo === 'rapida' ? `${ic('farol')}<b>1 passe</b>` : `${ic('energia')}<b>${custoEnergia({ teste: 0 }, id)}</b>`; };

  /* ================= painel de duas colunas ================= */
  const painel = (o) => `<div class="mmFundo"><img src="img/bg_${o.cena}.jpg" alt=""></div><div class="mmP" data-k="${o.k}"><div class="mmTopo"><nav class="mmAb" aria-label="Lugares"><button data-a="aba masm" aria-pressed="${o.ab === 'masm'}">${ic('masm')}<span>Masmorras</span></button><button data-a="aba escada" aria-pressed="${o.ab === 'escada'}">${ic('escada')}<span>Escada</span></button></nav><h1 class="mmTit">${o.tit}</h1><button class="mmFx" data-a="aba mapa" aria-label="Voltar ao mapa">×</button></div>
  <div class="mmDuas"><div class="mmE">${o.esq}</div><div class="mmD">${o.dir}</div></div></div>`;

  /* uma linha da lista: andar, chefe e botão */
  function linha(id, o = {}) {
    const f = FASES[id], tr = faltaFase(S, id), ok = venceu(S, id), quem = o.quem || f.chefe || f.ondas[f.ondas.length - 1].reduce((a, b) => FERAS[b.id].e > FERAS[a.id].e ? b : a).id;
    return `<div class="mmL ${o.c || ''} ${ok ? 'ok' : ''} ${tr ? 'tr' : ''} ${o.agora ? 'mmAgora' : ''}">${quadro(quem, { lv: f.nv })}<div class="mmLt"><b>${o.n}</b>${o.tag ? `<em class="mmTag">${o.tag}</em>` : ''}<small class="${ok ? 'mmOk' : ''}">${ok ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 20L2 12.500 5 9.500l4.500 4.500L19 4l3 3z"/></svg>${o.ok || 'Vencido'}` : tr ? `${ic('cadeado')} Fechado` : o.sub || 'Ainda não vencido'}</small>${o.pr ? `<span class="mmPr">${o.pr}</span>` : ''}</div>
    <button class="mmB ${tr ? 'off' : ''}" data-a="preparo ${id}" aria-label="${tr ? 'Fechado' : 'Batalha'}, ${o.n}"><span>${custo(id)}</span>Batalha</button></div>`;
  }
  const cartao = (k, m, sel) => {
    const rap = k === 'rapida', tr = abre(S, k), n = rap ? passes(S).restam : S.masm[k] || 0, tot = rap ? 0 : m.fases.length, quem = rap ? 'nv_samurai_luz' : FASES[m.fases[m.fases.length - 1]].chefe;
    return `<button class="mmC ${tr ? 'tr' : ''}" style="--im:url('img/bg_${m.cena}.jpg')" data-a="mmSel ${k}" aria-pressed="${sel === k}">${retrato(quem)}<span class="mmCt"><b>${m.n}</b><small>${tr ? `${ic('cadeado')} Fechada` : rap ? `${ic('farol')} ${S.teste ? 'Sem limite' : `${n} ${n === 1 ? 'passe' : 'passes'}`}` : `${ic(DA2[k])} ${Math.min(n, tot)}/${tot}`}</small></span></button>`;
  };
  const DA2 = { essencia: 'essencia', runas: 'runas', artes: 'arma', pedras: 'gema', fenda: 'grind' }, ORDEM = ['runas', 'essencia', 'artes', 'pedras', 'fenda'];
  const esquerda = sel => ORDEM.map(k => cartao(k, MASMORRAS[k], sel)).join('') + cartao('rapida', RAPIDA, sel);
  const fechada = (m, tr) => `<div class="mmSob"><p>${m.t}</p><p>${m.da ? `Rende: <b>${m.da}</b>` : ''}</p></div><div class="mmTrava">${ic('cadeado')}<b>Ainda fechada</b><p>${tr}</p><button class="mmB largo" data-a="aba mapa">Ir para o mapa</button></div>`;

  tMasm = function () {
    if (!MM.sel || !MASMORRAS[MM.sel]) MM.sel = abre(S, 'runas') ? 'runas' : ORDEM.find(k => !abre(S, k) && (S.masm[k] || 0) < MASMORRAS[k].fases.length) || 'runas';
    const k = MM.sel, m = MASMORRAS[k], tr = abre(S, k), n = S.masm[k] || 0, ch = FASES[m.fases[m.fases.length - 1]].chefe;
    const dir = tr ? fechada(m, tr) : `<div class="mmSob"><p>${m.t}</p><p>${ic(DA2[k])} Rende: <b>${m.da}</b>. Chefe: <b>${FERAS[ch].n}</b>.</p></div>` + m.fases.map((id, i) => { const ab = FASES[id].abismo, titulo = (FASES[id].ondas.flat().find(e => e.chefe) || {}).titulo; return linha(id, { n: ab ? 'Abismo' : `Andar ${i + 1}`, c: ab ? 'abis' : '', agora: i === Math.min(n, m.fases.length - 1), tag: ab ? 'O mais difícil' : '', sub: ab && titulo ? titulo[0].toUpperCase() + titulo.slice(1) : '' }); }).join('');
    return painel({ k: 'masm-' + k, ab: 'masm', cena: m.cena, tit: m.n, esq: esquerda(k), dir });
  };
  tRapida = function () {
    const tr = abre(S, 'rapida'), p = passes(S), time = S.time.map(acha).filter(Boolean), nv = time.length ? Math.round(time.reduce((a, f) => a + f.lv, 0) / time.length) : 1;
    const dir = tr ? fechada(RAPIDA, tr) : `<div class="mmSob mmPs"><div><b>${S.teste ? 'Sem limite no modo de teste' : `${p.restam} de ${p.total} passes hoje`}</b><small>Renova em ${relogioVivo(+agoraPremios() + ateVirar())}. O passe só sai se você vencer.</small>${dobroHtml()}</div><div class="mmPb">${S.teste ? '' : `<button class="mmB sec" data-a="maisPasses" ${p.comprou || S.cristal < RAPIDA.preco ? 'disabled' : ''}>${p.comprou ? 'Já comprou hoje' : `Mais ${RAPIDA.pacote} ${ic('cristal')} ${RAPIDA.preco}`}</button>`}<button class="mmB sec" data-a="loja">XP em Dobro</button></div></div>`
      + RAPIDA.grupos.map((g, i) => { const t2 = i && abre(S, i > 1 ? 'rapidaF' : 'rapidaM'); return `<h2 class="mmGr">${g.n}${t2 ? ` <small>${ic('cadeado')} ${t2}</small>` : ''}</h2>` + g.fases.map(k => { const id = RAPIDA.fases[k], f = FASES[id]; return linha(id, { n: f.n, quem: f.ondas[1][0].id, sub: `Indicado: nível ${f.nv}. <i class="${nv >= f.nv - 2 ? 'sobe1' : 'desce1'}">Sua equipe: ${nv}</i>`, pr: `<span>+${milhar(f.premio.xp * (xpDobro(S) ? 2 : 1))} de XP para cada um</span>` }); }).join(''); }).join('');
    return painel({ k: 'rapida', ab: 'masm', cena: RAPIDA.cena, tit: RAPIDA.n, esq: esquerda('rapida'), dir });
  };
  tEscada = function () {
    const tr = abre(S, 'escada'), trD = abre(S, 'escadaDificil'), n = S.torre[difE] || 0, l = ESCADA[difE];
    const lado = (k, nome, quem, t) => `<button class="mmC ${t ? 'tr' : ''}" style="--im:url('img/bg_${k === 'facil' ? 'farol' : 'topo'}.jpg')" data-a="${t ? 'fechado ' + (k === 'facil' ? 'escada' : 'escadaDificil') : 'difE ' + k}" aria-pressed="${difE === k}">${retrato(quem)}<span class="mmCt"><b>${nome}</b><small>${t ? `${ic('cadeado')} Fechada` : `${ic('escada')} ${S.torre[k] || 0}/100`}</small></span></button>`;
    const a = (Math.floor(n / 10) + 1) * 10, gp = n < 100 && FASES[l[a - 1]].premio.primeira[0], qt = Math.min(SOBE_MAX, 100 - n);
    const esq = lado('facil', 'Escada fácil', 'nv_arcanjo_luz', tr) + lado('dificil', 'Escada difícil', 'nv_cavaleiro_escuridao', trD) + (tr ? '' : `${gp ? `<button class="mmGp" data-a="premiosE"><i>${icPremio(gp)}</i><span><small>Prêmio do andar ${a}</small><b>${maiusc(premioTxt(gp))}</b></span></button>` : ''}${n < 100 ? `<button class="mmB fogo" data-a="sobe ${difE}"><span>${ic('energia')}<b>até ${custoEnergia({ teste: 0 }, l[n]) * qt}</b></span>Subir ${qt > 1 ? qt + ' andares' : 'o último'}</button>` : ''}`);
    const pr = q => `<span title="${premioTxt(q)}">${icPremio(q)}${q.n > 1 ? milhar(q.n) : ''}</span>`;
    const dir = tr ? fechada(ESCADA, tr) : `<div class="mmSob"><p>${n < 100 ? `Você venceu ${n} de 100 andares neste mês.` : 'Você chegou ao topo neste mês.'} Um chefe espera a cada 10. Recomeça no dia 1, com os prêmios de volta.</p></div>` + l.map((id, i) => { const f = FASES[id], ult = f.ondas[f.ondas.length - 1], quem = f.chefe || ult.reduce((a, b) => FERAS[b.id].e > FERAS[a.id].e ? b : a).id; return linha(id, { n: `Andar ${i + 1}`, quem, c: f.chefe ? 'chf' : '', tag: f.chefe ? 'Chefe' : '', agora: i === Math.min(n, 99), ok: 'Vencido neste mês', sub: f.chefe ? FERAS[quem].n : i === n ? 'Você está aqui' : 'Ainda não vencido', pr: i < n ? '' : f.premio.primeira.map(pr).join('') }); }).join('');
    return painel({ k: 'escada-' + difE, ab: 'escada', cena: 'topo', tit: ESCADA.n || 'Escada', esq, dir });
  };
  /* a lista começa no andar da vez e fica onde está quando a tela se redesenha */
  const desenha0 = desenha; let chave = '';
  desenha = function (sobe) {
    const q = s => document.querySelector('#tela ' + s), a = q('.mmP'), y = a && !sobe ? [q('.mmD').scrollTop, q('.mmE').scrollTop, q('.mmE').scrollLeft] : null, k0 = a && a.dataset.k;
    desenha0(sobe); const b = q('.mmP'); document.body.classList.toggle('mmOn', !!b);
    if (b) {
      const d = q('.mmD'), e = q('.mmE'), ag = d.querySelector('.mmAgora'), s = e.querySelector('[aria-pressed=true]');
      if (y) { e.scrollTop = y[1]; e.scrollLeft = y[2]; }
      if (y && k0 === b.dataset.k) d.scrollTop = y[0]; else if (ag) { const r = ag.getBoundingClientRect(), t = d.getBoundingClientRect(); d.scrollTop += r.top - t.top - Math.max(0, (t.height - r.height) / 2); }
      if (s && k0 !== b.dataset.k) { const r = s.getBoundingClientRect(), t = e.getBoundingClientRect(); if (r.top < t.top || r.bottom > t.bottom) e.scrollTop += r.top - t.top - 8; if (r.left < t.left || r.right > t.right) e.scrollLeft += r.left - t.left - 8; }
    }
    if ($('#folha').open && $('#folha .mmFim') && MM.fim) pintaFim();
  };

  /* ================= preparação da luta ================= */
  const painelFera = f => {
    const b = FERAS[f.id], h = HABS[f.id], a = atributos(f, S), rs = runasDe(f.i), as = artesDe(f.i), pos = [[50, 13], [84, 32], [84, 70], [50, 88], [16, 70], [16, 32]];
    const hs = [['h1', 0], ['h2', 1], ['h3', 2]].filter(([k]) => h[k]).map(([k, n]) => { const x = habNivel(f.id, n, f.hab[n]); return { n: x.n, d: x.d, fx: h[k].fx, t: `${f.hab[n]}/${h[k].up.length}`, r: x.cd ? `Recarga: ${Math.max(2, x.cd - (f.desp ? 1 : 0))} turnos` : 'Sem recarga' }; });
    hs.push({ n: h.p.n, d: h.p.d, fx: 'raio', t: 'Passiva', r: 'Age sozinha' }); if (h.lider) hs.push({ n: 'Habilidade de líder', d: h.lider.d, fx: 'bencao', t: 'Líder', r: 'Vale quando é a primeira do time' });
    const s = hs[Math.min(MM.hab, hs.length - 1)], no = vagas.includes(f.i);
    return `<div class="mmVeu" data-a="mmResF"></div><section class="mmRes" role="dialog" aria-label="Resumo de ${b.n}"><button class="mmFx" data-a="mmResF" aria-label="Fechar resumo">×</button><h2><small>Nível ${f.lv}</small> ${nomeF(f)}</h2><div class="mmR1"><div class="mmRa"><div class="mmRc">${daFera(f, { i: 0 })}<div>${estrelas(estDe(f))}<span class="${b.el}">${ic(b.el)} ${EL[b.el]}</span><span>${PAPEL[b.papel]}</span><span>${ic('poder')} ${milhar(poder(f))}</span></div></div><dl>${LINHAS.map(([k, n, p]) => `<div><dt>${n === 'Chance de crítico' ? 'Crítico' : n}</dt><dd>${val(a.base[k], p)}${a.bonus[k] ? ` <em class="${a.bonus[k] > 0 ? 'sobe1' : 'desce1'}">${a.bonus[k] > 0 ? '+' : ''}${val(a.bonus[k], p)}</em>` : ''}</dd></div>`).join('')}</dl></div>
    <div class="mmRb"><div class="mmRr"><div class="mmRoda"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 13L84 32V70L50 88L16 70V32ZM50 13V88M84 32L16 70M84 70L16 32"/></svg>${pos.map(([x, y], k) => { const r = rs.find(r => r.s === k + 1); return `<span style="left:${x}%;top:${y}%">${r ? runaIcone(r) : `<span class="runa vazia">${k + 1}</span>`}</span>`; }).join('')}</div><div class="mmRt">${['arma', 'reliquia'].map(t => { const x = as.find(x => x.t === t); return x ? arteIcone(x) : `<span class="runa vazia">${ic(t)}</span>`; }).join('')}</div><div class="mmRj">${a.conjuntos.filter(c => c.vezes).map(c => `<span>${c.n}</span>`).join('') || '<span class="n">Sem conjunto</span>'}</div></div>
    <div class="mmRs">${hs.map((x, i) => `<button data-a="mmHab ${i}" class="${b.el}" aria-pressed="${s === x}" aria-label="${x.n}">${skIcone(x.fx)}<small>${x.t}</small></button>`).join('')}</div><div class="mmRd"><b>${s.n}</b> <small>${s.r}</small><p>${s.d}</p></div></div></div>
    <div class="mmRp"><button class="mmB sec" data-a="ficha ${f.i} status">Ficha completa</button><button class="mmB" data-a="poeV ${f.i}">${no ? 'Tirar do time' : 'Pôr no time'}</button></div></section>`;
  };
  function estrategia(f, id, d) {
    const ch = f.ondas.flat().find(e => e.chefe), feito = venceu(S, id);
    const pr = feito ? [`<span>${ic('cent')} ${milhar(f.premio.cent)}</span>`, `<span>${milhar(f.premio.xp * (xpDobro(S) ? 2 : 1))} de XP</span>`, ...[...new Set(f.premio.sorte.map(p => p.t))].map(t => ({ runa: ['runas', 'Runas'], arte: ['arma', 'Armas e relíquias'], pedra: ['grind', 'Grinds e gemas'], peca: ['feras', 'Peças do chefe'], perg: ['perg', 'Pergaminho'], essencia: ['essencia', 'Essências'], lumestre: ['lumestre', 'Lumestre'], recomeco: ['recomeco', 'Pedra do Recomeço'] }[t])).filter(Boolean).map(([i, n]) => `<span>${ic(i)} ${n}</span>`)].join('') : ganhosHtml(f.premio.primeira);
    return `<div class="mmVeu" data-a="mmInfo"></div><section class="mmRes mmInfo" role="dialog" aria-label="Estratégia"><button class="mmFx" data-a="mmInfo" aria-label="Fechar">×</button><h2>Estratégia</h2><div class="mmR1"><div>
    ${ch ? `<h3>${FERAS[ch.id].n}${ch.titulo ? `, ${ch.titulo}` : ''}</h3>${(ch.pas || []).map(q => `<p><b>${q.n}.</b> ${q.d}</p>`).join('')}${ch.golpe ? `<p class="mmGol"><b>Golpe anunciado: ${ch.golpe.n}.</b> ${ch.golpe.d}</p>` : ''}` : `<h3>Os inimigos</h3><p>${f.t || `${f.ondas.length} ondas de inimigos.`}</p>`}
    <p>Muitos inimigos de <b class="${d.forte}">${ic(d.forte)} ${EL[d.forte].toLowerCase()}</b>. Leve feras de <b class="${d.bate}">${ic(d.bate)} ${EL[d.bate].toLowerCase()}</b>: elas batem mais forte.</p>
    ${f.sub === 'fenda' ? '<p><b>Frente e trás.</b> Golpe em um alvo só pega quem está atrás depois que as duas da frente caírem. Golpe em todos pega todo mundo. Ponha as mais resistentes na frente.</p>' : ''}${d.pares.length ? `<h3>Combinam entre si</h3>${d.pares.slice(0, 3).map(q => `<p>${q.t}</p>`).join('')}` : ''}</div>
    <div>${f.modo === 'rapida' ? `<h3>XP para cada um</h3><div class="mmGan">${d.time.map(x => `<span>${FERAS[x.id].n}: ${x.lv >= nvMax(x) ? 'no máximo' : '+' + milhar(xpNaFase(S, f, x.lv))}</span>`).join('')}</div><p>Perder ou sair não gasta passe e não dá XP.</p>` : `<h3>${feito ? 'Pode render' : 'Prêmio da primeira vitória'}</h3><div class="mmGan">${pr}</div>${feito ? '' : `<p>E o de toda vitória: ${milhar(f.premio.cent)} centelhas, ${milhar(f.premio.xp)} de XP e o que cair.</p>`}${feito && f.modo === 'escada' ? '<p>Treino: o prêmio da primeira vitória deste andar você já recebeu neste mês.</p>' : ''}${feito && f.premio.sorte.some(s => s.limite) ? `<p>${sorteDoDia(S).texto}</p>` : ''}`}${dobroHtml()}${quedaHtml(f)}</div></div></section>`;
  }
  preparo = function (id) {
    const f = FASES[id]; if (!f) return; const tr = faltaFase(S, id); if (tr) return avisa(tr);
    const mesmo1 = noPreparo(id), y = mesmo1 && $('#folha .mmG') ? $('#folha .mmG').scrollTop : 0, yr = mesmo1 && $('#folha .mmRes') ? $('#folha .mmR1').scrollTop : 0;
    if (!mesmo1) { vagas = timeDe(S, id).t; MM.res = MM.info = MM.ver = 0; } naFila = id;
    const time = vagas.map(acha).filter(Boolean), ids = time.map(x => x.id), todos = [...S.feras].sort((a, b) => poder(b) - poder(a)), fora = todos.filter(x => !MM.fil || FERAS[x.id].el === MM.fil), feito = venceu(S, id);
    const ini = [...new Map(f.ondas.flat().map(e => [e.id, e])).values()], ult = f.ondas[f.ondas.length - 1], ch = f.ondas.flat().find(e => e.chefe) || ult.reduce((a, b) => FERAS[b.id].e > FERAS[a.id].e ? b : a), cia = ini.filter(e => e.id !== ch.id).slice(-3);
    const meu = time.reduce((a, x) => a + poder(x), 0), dele = Math.max(...f.ondas.map(o => o.reduce((a, e) => a + poderDe(criaUnidade(1, e, e)), 0))), kk = meu + dele ? Math.max(.08, Math.min(.92, meu / (meu + dele))) : .5;
    const els = {}; ini.forEach(e => { const el = FERAS[e.id].el; els[el] = (els[el] || 0) + 1; }); const forte = Object.keys(els).sort((a, b) => els[b] - els[a])[0], bate = Object.keys(EL).find(e => relacao(e, forte) > 0), pares = combina(ids);
    const fracos = time.filter(x => x.lv < f.nv * .6 && f.nv - x.lv > 4), cheia = bolsaCheia(S, id), lid = time[0], fen = f.sub === 'fenda', rap = f.modo === 'rapida';
    const casa1 = x => time.length && time.length < vagas.length && !ids.includes(x.id) && combina([...ids, x.id]).some(q => q.forte && (q.a === x.id || q.b === x.id));
    const vaga = (n, i) => { const x = acha(n); return x ? daFera(x, { a: MM.ver ? `mmRes ${x.i}` : `tiraV ${i}`, c: 'vg', rot: `${MM.ver ? 'Ver' : 'Tirar'} ${FERAS[x.id].n}`, mais: x === lid ? `<em class="mmLid">${COROA_L}Líder</em>` : '' }) : `<button class="mmQ vazio" data-a="vagaLivre" aria-label="Vaga livre"><i>+</i></button>`; };
    /* na Fenda a ordem que vale é a do time sem as vagas vazias: as duas primeiras ficam na frente */
    const nova = time.length, posF = n => { const x = acha(n); return x ? time.indexOf(x) < 2 : null; }, fr = [], tras = []; if (fen) { vagas.forEach((n, i) => { const p = posF(n); if (p === true) fr.push(vaga(n, i)); else if (p === false) tras.push(vaga(n, i)); }); vagas.forEach((n, i) => { if (!acha(n)) (fr.length < 2 ? fr : tras).push(vaga(n, i)); }); }
    const aviso = cheia ? `<p class="mmAv"><span><b>Bolsa de ${cheia} cheia.</b> O que cair vira centelhas.</span><button class="mmB sec" data-a="arruma ${id}">Abrir espaço</button></p>` : fracos.length ? `<p class="mmAv"><span><b>${fracos.length > 1 ? `${fracos.length} monstros fracos` : FERAS[fracos[0].id].n + ' está fraca'}</b> para o nível ${f.nv}.</span><button class="mmB sec" data-a="fortes">Usar os mais fortes</button></p>` : '';
    folha(`<div class="prep mmPrep mmFull" style="--im:url('img/bg_${CENA_IMG[f.cena] || f.cena}.jpg')"><header class="mmBar"><h2>${f.modo === 'mapa' ? f.k + 1 + '. ' : f.modo === 'escada' ? 'Escada, ' : ''}${f.n}</h2></header>
    <section class="mmCampo"><div class="mmLin"><p>${lid ? `<b>Líder:</b> ${HABS[lid.id].lider ? HABS[lid.id].lider.d : `${FERAS[lid.id].n} não tem habilidade de líder.`}` : '<b>Escolha até 4 monstros</b> na lista de baixo.'}</p><button class="mmB sec" data-a="mmInfo">Estratégia</button></div>
      <div class="mmVs"><div class="mmTime ${fen ? 'fen' : ''}">${fen ? `<div class="mmFt"><small>Atrás</small><div>${tras.join('')}</div></div><div class="mmFt fr"><small>Frente</small><div>${fr.join('')}</div></div>` : vagas.map(vaga).join('')}</div>
      <div class="mmV" aria-hidden="true"><svg viewBox="0 0 120 120"><path class="r" d="M60 0L66 42L92 10L76 49L118 38L82 60L118 82L76 71L92 110L66 78L60 120L54 78L28 110L44 71L2 82L38 60L2 38L44 49L28 10L54 42Z"/></svg><b>VS</b></div>
      <div class="mmIni"><div class="mmCia">${cia.map(e => quadro(e.id, { lv: e.lv })).join('')}</div>${quadro(ch.id, { lv: ch.lv, c: 'chefao', a: 'mmInfo', rot: `${FERAS[ch.id].n}, ver estratégia` })}</div></div>
      <div class="mmPod"><span class="${meu >= dele ? 'sobe1' : 'desce1'}">${ic('poder')} ${milhar(meu)}</span><i style="--k:${kk}"></i><span>${milhar(dele)} ${ic('poder')}</span></div>${aviso}
      <div class="mmAc"><button class="mmB sec ico" data-a="lider" ${time.length > 1 ? '' : 'disabled'} aria-label="Trocar o líder">${COROA_L}</button><button class="mmB sec ico" data-a="limpaV" ${time.length ? '' : 'disabled'} aria-label="Tirar todos do time">${ic('recomeco')}</button></div></section>
    <section class="mmBanco bancoF"><div class="mmFil" role="group" aria-label="Filtro"><button data-a="mmFil" aria-pressed="${!MM.fil}">Todos</button>${Object.keys(EL).map(e => `<button class="${e}" data-a="mmFil ${e}" aria-pressed="${MM.fil === e}" aria-label="${EL[e]}">${ic(e)}</button>`).join('')}</div>
      <div class="mmG">${fora.slice(0, limite.banco).map(x => { const no = vagas.includes(x.i); return daFera(x, { a: MM.ver ? `mmRes ${x.i}` : `poeV ${x.i}`, p: no, c: no ? 'no' : '', mais: no ? '<svg class="mmCk" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 20L2 12.500 5 9.500l4.500 4.500L19 4l3 3z"/></svg>' : relacao(FERAS[x.id].el, forte) > 0 ? '<em class="mmSe" title="Vantagem de elemento">▲</em>' : casa1(x) ? '<em class="mmSe c" title="Combina com o time">●</em>' : '' }); }).join('') || `<p class="mmNada">Nenhum monstro de ${(EL[MM.fil] || '').toLowerCase()} ainda.</p>`}${maisBt('banco', fora.length)}</div></section>
    <div class="mmVai"><button class="mmB sec ver" data-a="mmVer" aria-pressed="${!!MM.ver}">${ic('olho')} ${MM.ver ? 'Toque em um' : 'Resumo'}</button>${podeRepetir(S, id) ? `<button class="mmB sec" data-a="repete ${id}">Repetir ${REPETE_MAX}x</button>` : ''}<button class="mmB fogo" data-a="lutar ${id}" ${time.length ? '' : 'disabled'}><span>${custo(id)}</span>${time.length ? 'Iniciar batalha' : 'Escolha um monstro'}</button><button class="mmB canc" data-a="fecha">Cancelar</button></div>
    ${MM.res && acha(MM.res) ? painelFera(acha(MM.res)) : ''}${MM.info ? estrategia(f, id, { forte, bate, pares, time }) : ''}</div>`);
    $('#folha').dataset.tipo = 'mm'; $('#folha').scrollTop = 0; const g = $('#folha .mmG'); if (g) g.scrollTop = y; const r = $('#folha .mmR1'); if (r) r.scrollTop = yr;
    dica('equipe', 'Toque em um monstro da lista para pôr no time, ou em uma vaga para tirar. Segure o dedo em um monstro para ver o resumo.', $('#folha .mmPrep'));
  };
  /* toque longo: resumo do monstro. O clique que vem depois do toque longo não conta */
  let seg = 0, px = 0, py = 0;
  const solta = () => { clearTimeout(seg); seg = 0; };
  document.addEventListener('pointerdown', e => { MM.salta = 0; const b = e.target.closest && e.target.closest('.mmPrep [data-mi]'); if (!b || !+b.dataset.mi || e.button) return; px = e.clientX; py = e.clientY; solta(); seg = setTimeout(() => { seg = 0; MM.salta = 1; AC.mmRes(b.dataset.mi); if (navigator.vibrate) try { navigator.vibrate(15); } catch { } }, 430); }, true);
  document.addEventListener('pointermove', e => { if (seg && Math.hypot(e.clientX - px, e.clientY - py) > 10) solta(); }, true);
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, solta, true);
  document.addEventListener('click', e => { if (MM.salta) { MM.salta = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.mmPrep [data-mi]')) e.preventDefault(); });

  /* ================= fim da luta ================= */
  const TEMPOS = 'mm-tempos-';   // melhor tempo por fase: só enfeite, fora do progresso salvo
  const leTempos = () => { try { return JSON.parse(localStorage.getItem(TEMPOS + (S.teste ? 't' : 'n'))) || {}; } catch { return {}; } };
  const min = ms => { const s = ms / 1000; return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };
  const lutar0 = lutar;
  lutar = function (id) {
    MM.t0 = 0; const p = lutar0(id), t = setInterval(() => { if (!L) { if (!MM.t0 && performance.now() - ini > 15000) clearInterval(t); return; } if (!$('#luta .espera')) { MM.t0 = performance.now(); clearInterval(t); } }, 120), ini = performance.now(); return p;
  };
  const guarda0 = guardaLuta;
  guardaLuta = function (id, r) {
    if (MM.t0) r.tempo = performance.now() - MM.t0;
    /* a última imagem da arena vira o fundo da vitória */
    try { const ar = L && L.ar; if (ar) { ar.r.render(ar.s, ar.cam); const o = ar.r.domElement, c = document.createElement('canvas'), k = Math.min(1, 1280 / o.width); c.width = o.width * k; c.height = o.height * k; c.getContext('2d').drawImage(o, 0, 0, c.width, c.height); MM.foto = c.toDataURL('image/jpeg', .72); } } catch { MM.foto = ''; }
    if (r.venceu && r.tempo) { const t = leTempos(); r.recorde = t[id] && r.tempo < t[id]; r.melhor = Math.min(t[id] || 1e12, r.tempo); t[id] = Math.round(r.melhor); try { localStorage.setItem(TEMPOS + (S.teste ? 't' : 'n'), JSON.stringify(t)); } catch { } }
    return guarda0(id, r);
  };
  fimLuta = async function (id, r, { nova, ps }) {
    travaToque(300); const f = FASES[id]; desenha();
    const gr = ps.filter(p => p.t === 'fera'); if (r.venceu && gr.length) await cenaPremios(gr);
    if (nova && id === 'normal-24') folha(`<div class="corpo"><h2>O farol acendeu</h2>${HISTORIA_FIM.map(t => `<p>${t}</p>`).join('')}<div class="lin"><button class="bt luz" data-a="fecha">Continuar</button></div></div>`), await new Promise(ok => aoFechar = ok);
    placar(f, id, r, ps);
  };
  const ehItem = p => p.item && ['runa', 'arte', 'pedra'].includes(p.t) && !p.vendida;
  const nomeItem = p => p.t === 'runa' ? `Runa ${CONJUNTOS[p.item.k].n}` : p.t === 'arte' ? (p.item.t === 'arma' ? 'Arma' : 'Relíquia') : `${p.item.t === 'grind' ? 'Grind' : 'Gema'} de ${CONJUNTOS[p.item.k].n}`;
  const iconeItem = p => p.t === 'runa' ? runaIcone(p.item) : p.t === 'arte' ? arteIcone(p.item) : `<span class="runa arte" style="--r:${RAR[p.item.r][1]}">${ic(p.item.t === 'grind' ? 'grind' : 'gema')}</span>`;
  const aindaTem = p => p.t === 'pedra' ? S.pedras.some(x => x.i === p.item.i) : !!achaItem(p.item.i);
  const atual = p => p.t === 'pedra' ? p : { ...p, item: achaItem(p.item.i) || p.item };
  placar = function (f, id, r, ps) {
    MM.fim = { f, id, r, ps, novo: 1 }; const its = ps.filter(ehItem);
    MM.fila = r.feitas || !r.venceu ? [] : its.map(p => p.item.i); MM.item = 0; if (r.feitas) MM.foto = ''; if (r.venceu) som('premio'); pintaFim();
    if (MM.fila.length) { const e = MM.fim; setTimeout(() => { if (MM.fim === e && $('#folha .mmFim') && !MM.item) { MM.item = MM.fila.shift(); pintaFim(); } }, 1100); }
  };
  function janelaItem(p) {
    p = atual(p); const x = p.item, c = x.k && CONJUNTOS[x.k], eq = p.t !== 'pedra', mais = MM.fila.length;
    return `<div class="mmVeu"></div><section class="mmIt" style="--r:${RAR[x.r][1]}" role="dialog" aria-label="${nomeItem(p)}"><h3>${nomeItem(p)}${x.s ? ` <small>encaixe ${x.s}</small>` : ''}${x.n ? ` +${x.n}` : ''}</h3><div class="mmIa"><span class="mmIc">${iconeItem(p)}</span><div><b>${eq ? textoAtr(...x.m) : pedraTxt(x)}</b>${x.x ? `<small>${textoAtr(...x.x)}</small>` : ''}${x.e ? estrelas(x.e) : ''}</div><div class="mmIr"><em>${RAR[x.r][0]}</em>${eq ? `<small>Nota ${nota(x)}</small>` : ''}</div></div>
    ${eq ? `<ul>${x.sub.map(s => `<li>${textoAtr(s.a, s.v + (s.g || 0))}</li>`).join('') || '<li class="n">Ganha atributos em +3, +6, +9 e +12</li>'}</ul>` : `<p>${x.t === 'grind' ? 'Aumenta um atributo de uma runa +12 deste conjunto.' : 'Troca um atributo de uma runa deste conjunto.'}</p>`}${c && p.t === 'runa' ? `<p class="mmIj"><b>${c.pede} peças:</b> ${c.d}</p>` : ''}
    <div class="mmIb">${eq ? `<button class="mmB sec" data-a="mmVende ${x.i}">Vender<span>${ic('cent')}<b>${milhar(vende(x))}</b></span></button><button class="mmB sec" data-a="mmForja ${x.i}">Melhorar</button>` : ''}<button class="mmB" data-a="mmGuarda">Guardar${mais ? `<small>mais ${mais}</small>` : ''}</button></div></section>`;
  }
  function pintaFim() {
    const { f, id, r, ps, novo } = MM.fim, n = r.feitas, v = r.venceu, xs = ps.filter(p => p.t === 'xp'), us = (r.us || []).filter(u => !u.lado), dano = r.dano || {}, tot = us.reduce((a, u) => a + (dano[u.k] || 0), 0);
    const rap = f.modo === 'rapida', prox = rap ? null : f.modo === 'mapa' ? proximaFase(S) : (f.modo === 'masmorra' ? MASMORRAS[f.sub].fases : ESCADA[f.sub])[f.k + 1], segue = v && prox && prox !== id && !faltaFase(S, prox), resta = consolosHoje(S);
    const der = v ? '' : `${dicaDerrota(f)} ${rap ? 'Seu passe continua guardado.' : 'A derrota não gasta energia.'} ${rap ? '' : resta ? `Hoje, perder ainda dá algum XP mais ${resta} ${resta > 1 ? 'vezes' : 'vez'}.` : 'Por hoje, perder não dá mais XP.'}`;
    const its = ps.filter(ehItem), resto = ps.filter(p => !ehItem(p)), sel = MM.item && its.find(p => p.item.i === MM.item);
    const mo = somaPremios(resto.filter(p => p.t !== 'xp' && !p.vendida)), vend = resto.filter(p => p.vendida), vt = vend.reduce((a, p) => a + p.vendida, 0);
    const nomeP = p => p.t === 'cent' || p.t === 'cristal' || p.t === 'essencia' || p.t === 'lumestre' ? milhar(p.n) : premioTxt(p);
    const ganhou = `${mo.map(p => `<span class="mmM" title="${premioTxt(p)}">${icPremio(p)}<b>${nomeP(p)}</b></span>`).join('')}${vt ? `<span class="mmM">${ic('cent')}<b>${milhar(vt)}</b><small>bolsa cheia</small></span>` : ''}${its.map(p => { const q = atual(p), tem = aindaTem(p); return `<button class="mmG1 ${tem ? '' : 'foi'}" ${tem ? `data-a="mmItem ${p.item.i}"` : 'disabled'} aria-label="${nomeItem(p)}${tem ? ', abrir' : ', vendida'}">${iconeItem(q)}${tem ? '' : '<small>Vendida</small>'}</button>`; }).join('')}`;
    folha(`<div class="mmFim mmFull ${v ? 'vic' : 'der'} ${novo ? 'novo' : ''}" style="--im:url('${MM.foto || `img/bg_${CENA_IMG[f.cena] || f.cena}.jpg`}')"><div class="mmFf ${MM.foto ? '' : 'pint'}"></div>
    ${r.tempo ? `<p class="mmTp"><span>Tempo <b>${min(r.tempo)}</b></span>${r.melhor ? `<span class="${r.recorde ? 'rec' : ''}">${r.recorde ? 'Novo recorde' : 'Melhor'} <b>${min(r.melhor)}</b></span>` : ''}</p>` : ''}
    <header class="mmLet"><svg class="mmAsa" viewBox="0 0 400 90" aria-hidden="true"><path d="M150 46C110 20 60 14 4 22C30 30 44 36 54 44C38 42 28 43 18 46C42 52 58 58 70 66C60 66 52 68 46 72C84 80 124 74 152 60ZM250 46C290 20 340 14 396 22C370 30 356 36 346 44C362 42 372 43 382 46C358 52 342 58 330 66C340 66 348 68 354 72C316 80 276 74 248 60Z"/></svg><h2 data-t="${n ? `${r.vitorias} de ${n}` : v ? 'Vitória' : 'Derrota'}">${n ? `${r.vitorias} de ${n}` : v ? 'Vitória' : 'Derrota'}</h2><p>${f.modo === 'escada' ? 'Escada, ' : ''}${f.n}${n ? `. ${n > 1 ? 'Lutas repetidas' : 'Luta repetida'}` : r.turnos ? `, ${r.turnos} turnos` : ''}</p></header>
    <div class="mmMeio">${v ? '' : `<p class="mmDer">${der}</p>${n ? '' : carrasco(r)}`}${n && r.texto ? `<p class="mmDer">${r.texto}</p>` : ''}${ganhou ? `<section class="mmFx1"><h3>Recompensa</h3><div>${ganhou}</div></section>` : ''}
    <div class="mmXp">${xs.map(x => { const q = acha(x.k), u = us.find(u => u.i === x.k), d = u ? dano[u.k] || 0 : 0; if (!q) return ''; const sb = x.item.para - x.item.de; return `<div>${daFera(q, { i: 0 })}<div><b>${FERAS[q.id].n}</b><div class="mmBx ${x.item.cheio ? 'ch' : ''}"><i style="--w:${x.item.cheio ? 1 : Math.min(1, q.xp / xpPara(q.lv))}"></i></div><small>${x.item.cheio ? 'Nível máximo' : sb > 0 ? `<em>Subiu ${sb} ${sb > 1 ? 'níveis' : 'nível'}</em>` : x.n ? `+${milhar(x.n)} XP` : 'Sem XP'}${tot && d ? `<span>${Math.round(d / tot * 100)}% do dano</span>` : ''}</small></div></div>`; }).join('')}</div>${v && !sel ? novidade(ps.filter(p => !p.item || p.t === 'pedra' || aindaTem(p))) : ''}</div>
    <footer class="mmPe">${segue ? `<button class="mmB" data-a="preparo ${prox}">Próxima luta</button>` : ''}${faltaFase(S, id) ? '' : `<button class="mmB fogo" data-a="lutar ${id}"><span>${custo(id)}</span>${v ? 'Repetir' : 'Tentar de novo'}</button><button class="mmB sec" data-a="trocaTime ${id}">Trocar o time</button>`}${v ? '' : '<button class="mmB sec" data-a="ir feras">Melhorar monstros</button>'}<button class="mmB canc" data-a="fecha">Continuar</button></footer>
    ${sel ? janelaItem(sel) : ''}</div>`);
    MM.fim.novo = 0; $('#folha').dataset.tipo = 'mm'; $('#folha').scrollTop = 0;
  }
  const passaItem = () => { MM.item = MM.fila.shift() || 0; if (MM.fim) pintaFim(); };

  Object.assign(AC, { preparo: id => preparo(id), lutar: id => lutar(id),
    mmSel(k) { if (k === 'rapida') aba = 'rapida'; else { aba = 'masm'; MM.sel = k; } desenha(); },
    mmFil(k) { MM.fil = k || ''; preparo(naFila); const g = $('#folha .mmG'); if (g) g.scrollTop = 0; },
    mmVer() { MM.ver = !MM.ver; preparo(naFila); }, mmRes(i) { MM.res = +i; MM.hab = 0; MM.ver = 0; MM.info = 0; preparo(naFila); }, mmResF() { MM.res = 0; preparo(naFila); }, mmHab(k) { MM.hab = +k; preparo(naFila); },
    mmInfo() { MM.info = !MM.info; MM.res = 0; preparo(naFila); },
    vagaLivre() { const b = $('#folha .mmG'); if (b) b.animate([{ boxShadow: '0 0 0 3px #ffcf72' }, { boxShadow: '0 0 0 3px #ffcf7200' }], 900); },
    poeV: (a => i => { const cheio = vagas.every(acha) && !vagas.includes(+i); if (!cheio) MM.res = 0; a(i); })(AC.poeV),
    mmItem(i) { MM.item = +i; pintaFim(); }, mmGuarda: passaItem,
    async mmVende(i) { const e = MM.fim; if (await vendeItem(+i) !== false && MM.fim === e && $('#folha .mmFim')) passaItem(); },
    async mmForja(i) { const e = MM.fim; await forja(+i); if (MM.fim !== e || L || C) return; if (!achaItem(+i)) MM.item = MM.fila.shift() || 0; pintaFim(); }
  });
  UMA_VEZ.add('mmVende'); UMA_VEZ.add('mmForja');

  /* ================= estilo ================= */
  const css = document.createElement('style'); css.id = 'mm-css'; css.textContent = `
:root{--mmF:${moldura('#ffe2a8', '#c98b45', '#6b3a1c', '#e2533a')};--mmF2:${moldura('#dfe9f5', '#7f92ab', '#39465c', '#58c6d8')};--mmF3:${moldura('#ffc9b0', '#c9483a', '#5c1420', '#ffd06a')};
--mmT:clamp(15px,min(calc(1.05vw + 6px),calc(1.6vh + 9px)),27px)}
.mmP,.mmFull{font-size:var(--mmT);color:#f6efe2;line-height:1.2}
.mmP *,.mmFull *{box-sizing:border-box}.mmP button,.mmFull button{font:inherit;color:inherit;cursor:pointer}
.mmP p,.mmFull p,.mmP h1,.mmP h2,.mmFull h2,.mmFull h3{margin:0}
.mmP small,.mmFull small{font-size:max(12px,.8em)}
.mmX,.mmP svg.i,.mmFull svg.i{width:1.15em;height:1.15em;fill:currentColor;vertical-align:-.2em}
/* botões: placa dourada, aço e brasa */
.mmB{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:.05em;min-height:max(44px,2.8em);padding:.25em .9em;border:0;font-weight:800!important;line-height:1.05!important;text-align:center;color:#33180a!important;text-shadow:0 1px 0 #fff3cf99;
background:linear-gradient(#fff2c9,#f3cd7e 12%,#dba34d 52%,#b9762f 54%,#d99a48);border-radius:.45em;box-shadow:0 0 0 2px #2a1408,inset 0 0 0 1.5px #ffe9b6,inset 0 -3px 5px #6b3a1c88,0 4px 8px #0009;transition:filter .12s,transform .08s}
.mmB svg.i{fill:#6b2c08!important}.mmB.fogo svg.i{fill:#ffef9e!important;filter:drop-shadow(0 1px 1px #5c1408)}.mmB.sec svg.i{fill:#ffdf9f!important}.mmB[aria-pressed=true] svg.i{fill:#04222b!important}
.mmB span{display:inline-flex;align-items:center;gap:.15em}.mmB span b{font-size:1.12em}
.mmB:hover:not(:disabled){filter:brightness(1.09)}.mmB:active:not(:disabled){transform:translateY(2px);filter:brightness(.92)}
.mmB.sec{color:#f3ead9!important;text-shadow:0 1px 2px #000;background:linear-gradient(#5f6f8c,#3d4a63 50%,#2b3548 52%,#38445c);box-shadow:0 0 0 2px #0a0d15,inset 0 0 0 1.5px #a9bad4aa,inset 0 -3px 5px #0006,0 3px 7px #0008}
.mmB.fogo{color:#fff6e2!important;text-shadow:0 2px 2px #5c1408,0 0 6px #5c1408;background:linear-gradient(#ffb35a,#f0732c 48%,#c8431b 52%,#dd5c22);box-shadow:0 0 0 2px #2d0a05,inset 0 0 0 1.5px #ffd9a0,inset 0 -4px 7px #7c1c0c88,0 4px 14px #e25b1e66}
.mmB.canc{color:#f3ead9!important;text-shadow:0 1px 2px #000;background:linear-gradient(#4a4354,#322c3c 50%,#241f2d 52%,#302a3a);box-shadow:0 0 0 2px #0b0910,inset 0 0 0 1.500px #8e8399aa,0 3px 7px #0008}
.mmB.off{filter:grayscale(.9) brightness(.6)}.mmB:disabled{filter:grayscale(.9) brightness(.62);cursor:default}
.mmB[aria-pressed=true]{background:linear-gradient(#8fe3ea,#2f9fb2 52%,#1f7c90);color:#04222b!important;text-shadow:none}
/* quadro de monstro */
.mmQ{--b1:#d9e2ee;--b2:#5e6f86;position:relative;display:inline-block;flex:none;width:3.5em;height:3.5em;padding:0;border:0;background:#0b0f18;border-radius:.42em;box-shadow:0 0 0 2px #07090f,0 3px 7px #000a;text-align:left}
.mmQ.e4{--b1:#ffe6a3;--b2:#b57a2c}.mmQ.e5{--b1:#e7c5ff;--b2:#8146c9}
.mmQi{position:absolute;inset:0;border-radius:inherit;overflow:hidden}.mmQi img{width:100%;height:100%;object-fit:cover;object-position:50% 14%;display:block}
.mmQ::after{content:'';position:absolute;inset:0;border-radius:inherit;padding:.15em;background:linear-gradient(155deg,var(--b1),var(--b2) 55%,var(--b1));-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);pointer-events:none}
.mmQi::after{content:'';position:absolute;inset:0;background:linear-gradient(#05070fb0,#0000 28%,#0000 62%,#05070fc9)}
.mmEst{position:absolute;left:0;right:0;top:.08em;z-index:2;display:flex;justify-content:center;color:#ffd24a;filter:drop-shadow(0 1px 0 #3a1c00) drop-shadow(0 0 1px #000)}.mmEst svg.i{width:.72em!important;height:.72em!important;margin:0 -.045em}.mmEst.d{color:#ff8fd0}
.mmLv{position:absolute;right:.3em;bottom:.18em;z-index:2;font-weight:800;font-size:max(13px,.92em);line-height:1;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 2px #000}
.mmEl{position:absolute;left:.16em;bottom:.16em;z-index:2;width:1.25em;height:1.25em;border-radius:50%;background:#070a12e8;box-shadow:0 0 0 1px currentColor;display:grid;place-items:center}.mmEl svg.i{width:.82em!important;height:.82em!important}
/* ---- painel ---- */
#tela:has(.mmP){overflow:hidden}#tela:has(.mmP)>.fixo,#tela:has(.mmP)>.acao{display:none}
.mmFundo{position:absolute;inset:0;overflow:hidden;background:#0a0d15}.mmFundo img{width:100%;height:100%;object-fit:cover;filter:blur(3px) brightness(.55) saturate(1.1);transform:scale(1.04)}.mmFundo::after{content:'';position:absolute;inset:0;background:radial-gradient(#0000 30%,#05070fcc)}
.mmP{position:absolute;inset:.5em .6em .55em;max-width:64em;max-height:44em;margin:auto;display:flex;flex-direction:column;padding:.75em .8em .8em;border:20px solid #0000;border-image:var(--mmF) 40 fill/26px;padding:0;background:linear-gradient(#2b3144,#1a1e2c 30%,#12151f) padding-box;border-radius:14px;box-shadow:0 14px 40px #000c;animation:mmAbre .25s both}
.mmP{background-clip:padding-box;border-image-slice:40}.mmP::before{content:'';position:absolute;inset:-14px;z-index:-1;background:linear-gradient(#333a50,#1d2231 26%,#131722);border-radius:12px;box-shadow:inset 0 0 60px #0009}
@keyframes mmAbre{from{opacity:0;transform:scale(.97)}}
.mmTopo{display:flex;align-items:center;gap:.6em;margin:-8px -2px .45em;padding-bottom:.4em;border-bottom:2px solid #07090f;box-shadow:0 1px 0 #c98b4566;min-height:44px}
.mmAb{display:flex;gap:.35em;flex:1 1 0}.mmAb button{display:flex;align-items:center;gap:.35em;min-height:44px;padding:.1em .75em;border:0;border-radius:.4em;background:#0c0f18;box-shadow:inset 0 0 0 1.5px #4c566c;font-weight:800;color:#a9b3c6}.mmAb [aria-pressed=true]{background:linear-gradient(#6d4526,#43260f);color:#ffe7b8;box-shadow:inset 0 0 0 1.5px #e0a65a,0 0 10px #e0a65a44}
.mmTit{flex:none;position:relative;font:800 1.35em/1 var(--tit);color:#ffedc9;text-shadow:0 2px 3px #000;padding:.42em 1.5em;background:linear-gradient(90deg,#0000,#7a3326 18%,#9b4430 50%,#7a3326 82%,#0000);text-align:center;white-space:nowrap}
.mmTit::before,.mmTit::after{content:'';position:absolute;left:8%;right:8%;height:2px;background:linear-gradient(90deg,#0000,#ffd68f,#0000)}.mmTit::before{top:0}.mmTit::after{bottom:0}
.mmTopo::after{content:'';flex:1 1 0;order:2}.mmTopo .mmFx{order:3;margin-left:calc(-44px - .6em)}
.mmFx{flex:none;width:44px;height:44px;border:0;border-radius:.45em;background:linear-gradient(#e0654a,#9c2a20);box-shadow:0 0 0 2px #1c0705,inset 0 0 0 1.5px #ffc2a0;font:800 26px/1 var(--txt)!important;color:#fff!important;text-shadow:0 2px 2px #5c1408}
.mmDuas{flex:1;min-height:0;display:grid;grid-template-columns:minmax(200px,16.5em) minmax(0,1fr);gap:.7em}
.mmE,.mmD{min-height:0;overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#c98b45 #0c0f18;overscroll-behavior:contain}
.mmE{display:flex;flex-direction:column;gap:.5em;padding:3px 14px 3px 3px}
.mmD{display:flex;flex-direction:column;gap:.42em;background:#0a0d15b8;border-radius:.5em;box-shadow:inset 0 0 0 1.5px #07090f,inset 0 3px 12px #000;padding:.45em}
.mmC{position:relative;flex:none;height:max(58px,4em);border:0;padding:0;border-radius:.5em;text-align:right;background:linear-gradient(90deg,#0b0f1a33,#0b0f1acc 70%),var(--im) 50% 40%/cover;box-shadow:0 0 0 2px #07090f,inset 0 0 0 2px #8a93a8,inset 0 0 18px #000a;isolation:isolate}
.mmC>img{position:absolute;left:3px;top:3px;height:calc(100% - 6px);width:56%;object-fit:cover;object-position:50% 20%;border-radius:.35em 0 0 .35em;z-index:0;-webkit-mask:linear-gradient(90deg,#000 45%,#0000);mask:linear-gradient(90deg,#000 45%,#0000)}
.mmCt{position:absolute;inset:0 .6em 0 38%;display:flex;flex-direction:column;justify-content:center;gap:.2em;z-index:1}.mmCt b{font-size:1.08em;line-height:1.02;text-shadow:0 1px 3px #000,0 0 6px #000,0 0 2px #000}.mmCt small{color:#ffd894;font-weight:800;text-shadow:0 1px 2px #000}
.mmC:not([aria-pressed=true]){filter:saturate(.75) brightness(.78)}.mmC:hover{filter:none!important}.mmC.tr{filter:grayscale(.9) brightness(.55)!important}
.mmC[aria-pressed=true]{overflow:visible;box-shadow:0 0 0 2px #07090f,inset 0 0 0 3px #ffcf72,0 0 16px #ffb54aaa}
.mmC[aria-pressed=true]::after{content:'';position:absolute;right:-12px;top:50%;margin-top:-11px;border:11px solid #0000;border-left:12px solid #ffcf72;border-right:0;filter:drop-shadow(0 0 3px #000)}
.mmSob{flex:none;padding:.25em .5em .35em;color:#c8d0df;font-size:.95em}.mmSob b{color:#ffe3ad}.mmSob p+p{margin-top:.2em}
.mmL{position:relative;flex:none;display:flex;align-items:center;gap:.7em;padding:.38em .5em .38em .45em;border-radius:.5em;background:linear-gradient(#454e68,#343b51 50%,#2a3043);box-shadow:0 0 0 1.5px #07090f,inset 0 1px 0 #a4b2d066,inset 0 0 0 1.5px #59647f66}
.mmL .mmQ{font-size:.95em}.mmLt{flex:1;min-width:0;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:.1em .5em}.mmLt>b{font-size:1.16em;text-shadow:0 1px 2px #000;grid-column:1}.mmLt>small,.mmLt>.mmPr{grid-column:1/-1}
.mmLt>small{color:#b6c0d4;font-weight:700}.mmLt .mmOk{color:#ffcf4d;font-weight:800;font-style:italic;font-size:max(13px,.92em);text-shadow:0 1px 1px #4a2500}.mmOk svg{width:1em;height:1em;fill:#8be05f;margin-right:.3em;vertical-align:-.12em}
.mmTag{justify-self:start;font-style:normal;font-weight:800;font-size:max(12px,.74em);padding:.15em .6em;border-radius:1em;background:#ffce63;color:#3c1606}
.mmPr{display:flex;flex-wrap:wrap;gap:.15em .7em;font-size:max(12px,.82em);font-weight:700;color:#ffe5b4}.mmPr svg.i{color:#ffcf72;margin-right:.15em}
.mmL .mmB{flex:none;min-width:5.6em}.mmL.tr{filter:saturate(.35) brightness(.72)}
.mmL.mmAgora{box-shadow:0 0 0 1.5px #07090f,inset 0 0 0 2px #ffcf72,0 0 12px #ffb54a66}.mmL.mmAgora .mmB{animation:mmPul 1.8s ease-in-out infinite}@keyframes mmPul{50%{filter:brightness(1.14)}}
.mmL.abis,.mmL.chf{background:radial-gradient(ellipse 60% 130% at 12% 50%,#ff6a3c55,#0000),linear-gradient(#8a2c33,#5d1826 50%,#3f0f1e);padding-block:.6em;margin:.35em .1em;border:0;box-shadow:0 0 0 1.5px #07090f,inset 0 0 0 2px #e89a5a,inset 0 0 0 5px #2b0a14,0 0 14px #c9483a66}
.mmL.abis .mmQ,.mmL.chf .mmQ{font-size:1.1em}.mmL.abis .mmQi img{filter:hue-rotate(-20deg) saturate(1.3) contrast(1.1)}.mmL.abis .mmQ{--b1:#ffc9b0;--b2:#a1262c}.mmL.abis .mmLt>small:not(.mmOk),.mmL.chf .mmLt>small:not(.mmOk){color:#ffd9c2}
.mmGr{flex:none;font:800 1.1em/1.1 var(--tit);color:#ffdf9f;padding:.45em .4em .1em}.mmGr small{font:700 .78em/1.1 var(--txt);color:#c8d0df}
.mmPs{display:flex;gap:.6em;align-items:center;justify-content:space-between}.mmPs>div:first-child{display:grid;gap:.15em}.mmPb{display:flex;gap:.4em}
.mmTrava{margin:auto;display:grid;justify-items:center;gap:.5em;text-align:center;padding:1em}.mmTrava>svg.i{width:3em;height:3em;color:#9aa6bd}.mmTrava b{font-size:1.3em}
.mmGp{flex:none;display:flex;align-items:center;gap:.6em;text-align:left;border:0;min-height:52px;border-radius:.5em;padding:.3em .6em;background:linear-gradient(#3a4056,#20263a);box-shadow:0 0 0 2px #07090f,inset 0 0 0 1.5px #c98b45aa}.mmGp i{flex:none;width:2.1em;height:2.1em;border-radius:50%;display:grid;place-items:center;background:radial-gradient(#fff2c9,#e8a53d 70%);color:#4a2308}.mmGp i svg.i{width:1.4em;height:1.4em}.mmGp span{display:grid}.mmGp small{color:#c8d0df}
.mmE>.mmB{flex:none}
/* ---- folha de tela inteira ---- */
#folha:has(>.mmFull){width:100vw;max-width:none;height:100dvh;max-height:none;border-radius:0;box-shadow:none;background:#0b0d15;overflow:hidden;-webkit-mask:none;mask:none;padding:0}
#folha:has(>.mmFull)>.fechar{position:absolute;float:none;top:max(4px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));margin:0;z-index:8;width:44px;height:44px;border-radius:8px;background:linear-gradient(#e0654a,#9c2a20);box-shadow:0 0 0 2px #1c0705,inset 0 0 0 1.5px #ffc2a0;font:800 26px/1 var(--txt);color:#fff}
body[data-modo=teste] #folha:has(>.mmFull)::before{top:12px;left:12px;right:auto;transform:none}#folha:has(>.mmFim)>.fechar{display:none}
.mmFull{position:absolute;inset:0;overflow:hidden;padding:0 max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}
.prep.mmPrep{display:grid;align-items:stretch;justify-items:stretch;align-content:stretch;grid-template:auto minmax(0,1.1fr) minmax(0,1fr)/minmax(0,1fr) max(178px,13em);gap:.5em .7em;background:linear-gradient(#0b0d15d9,#0b0d15c0 40%,#0b0d15f2),var(--im) 50% 40%/cover}
.mmBar{grid-column:1/-1;margin:0 -10px;min-height:52px;display:grid;place-items:center;background:linear-gradient(#9b4430,#6a2820 60%,#47181a);box-shadow:inset 0 -2px 0 #e8b268,inset 0 -5px 0 #2b0e10,0 3px 10px #000a;padding:0 60px}
.mmBar h2{font:800 1.4em/1 var(--tit)!important;color:#ffedc9;text-shadow:0 2px 3px #3a0a06;text-align:center}
body[data-modo=teste] .mmBar{padding-inline:118px}
.mmCampo{grid-column:1/-1;position:relative;display:flex;flex-direction:column;min-height:0;padding:.1em .3em;border:18px solid #0000;border-image:var(--mmF) 40 fill/24px;isolation:isolate}
.mmCampo::before{content:'';position:absolute;inset:-12px;z-index:-1;border-radius:10px;background:radial-gradient(ellipse 46% 90% at 82% 55%,#b8302855,#0000),radial-gradient(ellipse 50% 90% at 20% 55%,#2f7fae55,#0000),linear-gradient(#262c3dee,#141824f2)}
.mmLin{display:flex;align-items:flex-start;gap:.6em;justify-content:space-between;margin-top:-8px}.mmLin p{color:#ffcf72;font-weight:700;flex:1;min-width:0;padding-top:.3em}.mmLin p b{color:#fff}.mmLin .mmB{min-height:44px;margin:-2px 0 -12px}
.mmVs{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.5fr) auto minmax(0,1fr);align-items:center;gap:.5em}
.mmTime{display:flex;gap:.6em;justify-content:center;align-items:center}.mmTime .mmQ{font-size:1.28em}.mmQ.vazio{background:#0b0f1899;box-shadow:inset 0 0 0 2px #6d7a95,0 0 0 2px #07090f;display:inline-grid;place-items:center}.mmQ.vazio::after{display:none}.mmQ.vazio i{font:800 1.8em/1 var(--txt);color:#8fa0bd}
.mmLid{position:absolute;left:50%;top:-1.05em;transform:translateX(-50%);z-index:3;display:flex;gap:.25em;align-items:center;font:800 max(12px,.62em)/1 var(--txt);color:#33180a;background:linear-gradient(#ffe7a8,#e0a03e);padding:.25em .55em;border-radius:1em;box-shadow:0 0 0 1.5px #2a1408;white-space:nowrap}.mmLid svg{fill:currentColor}
.mmTime.fen{gap:1em}.mmFt{display:grid;gap:.25em;justify-items:center;padding:.25em .55em .45em;border-radius:.5em;background:#0b0f1877;box-shadow:inset 0 0 0 1.5px #5b6a86}.mmFt.fr{box-shadow:inset 0 0 0 2px #e8a04a;background:#5d2a1266}.mmFt small{font-weight:800;color:#c8d0df}.mmFt.fr small{color:#ffcf72}.mmFt>div{display:flex;gap:.45em}.mmFt .mmQ{font-size:1.1em}
.mmTime.fen .mmLid{left:-.5em;top:-.5em;transform:none;font-size:0;padding:4px;border-radius:50%}.mmTime.fen .mmLid svg{width:15px;height:15px}
.mmV{position:relative;width:5em;height:5em;display:grid;place-items:center}.mmV svg{position:absolute;inset:-12%;width:124%;height:124%;filter:drop-shadow(0 0 8px #ff8a2c)}.mmV .r{fill:#ffb84a55}.mmV b{position:relative;font:800 2.5em/1 var(--tit);font-style:italic;color:#ffe9a8;text-shadow:0 2px 0 #a34a12,0 4px 6px #000,0 0 14px #ff9a2e}
.mmIni{display:flex;align-items:center;justify-content:center;gap:.5em}.mmCia{display:flex;flex-direction:column;gap:.3em}.mmCia .mmQ{font-size:.72em}.mmCia .mmEst{display:none}.chefao{font-size:1.75em!important;--b1:#ffc9b0!important;--b2:#b8302c!important;box-shadow:0 0 0 2px #07090f,0 0 22px #ff5a2caa!important}.chefao .mmEst,.chefao .mmLv,.chefao .mmEl{font-size:.6em}
.mmPod span{white-space:nowrap}.mmPod{display:flex;align-items:center;gap:.6em;font-weight:800;justify-content:center;margin:.1em 3em -.55em 0;padding-left:3em}.mmPod i{flex:0 1 22em;height:.5em;border-radius:1em;background:linear-gradient(90deg,#49b6e8 calc(var(--k)*100%),#d8432f calc(var(--k)*100%));box-shadow:0 0 0 2px #07090f,inset 0 1px 0 #fff6}
.mmAc{position:absolute;right:-6px;bottom:-8px;display:flex;gap:.35em}.mmB.ico{width:44px;min-height:44px;padding:0}.mmB.ico svg{width:22px!important;height:22px!important;fill:currentColor}.mmAc{left:-6px;right:auto;flex-direction:column}
.mmAv{position:absolute;right:-4px;bottom:-8px;display:flex;align-items:center;gap:.5em;padding:.2em .2em .2em .7em;border-radius:.5em;background:#4a1616ee;box-shadow:inset 0 0 0 1.5px #e87a5a;font-size:.9em;z-index:3}.mmAv b{color:#ffcf9a}
.mmBanco{min-height:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:.4em;padding:4px;border-radius:.6em;background:#0f131ef2;box-shadow:0 0 0 2px #07090f,inset 0 0 0 2px #c98b45aa,inset 0 4px 14px #000}
.mmFil{display:grid;grid-template-columns:repeat(2,44px);grid-auto-rows:minmax(0,1fr);gap:3px}.mmFil button{min-height:0;height:100%;max-height:58px;border:0;border-radius:.4em;background:linear-gradient(#3a4358,#232938);box-shadow:inset 0 0 0 1.5px #59647f;padding:0;font-weight:800;font-size:13px}.mmFil svg.i{width:22px;height:22px}.mmFil [aria-pressed=true]{background:linear-gradient(#ffe7a8,#d99a3e);color:#33180a!important;box-shadow:0 0 0 1.5px #2a1408,0 0 10px #ffb54a88}
.mmG{min-height:0;overflow:hidden auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(3.5em,1fr));justify-items:center;align-content:start;gap:.5em .3em;padding:.25em .2em;scrollbar-width:thin;scrollbar-color:#c98b45 #0c0f18;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;border-radius:.4em;overscroll-behavior:contain}.mmG .lin{grid-column:1/-1}.mmNada{grid-column:1/-1;padding:1em;color:#c8d0df}
.mmQ.no .mmQi{filter:brightness(.38)}.mmCk{position:absolute;inset:22%;width:56%;height:56%;fill:#8be05f;z-index:3;filter:drop-shadow(0 2px 2px #000)}
.mmSe{position:absolute;right:-.25em;top:-.2em;z-index:3;width:1.3em;height:1.3em;border-radius:50%;background:#1d5c22;color:#a9f58a;font:800 .72em/1.3 var(--txt);text-align:center;box-shadow:0 0 0 1.5px #a9f58a;font-size:max(11px,.68em)}.mmSe.c{background:#124a5c;color:#8fe3ea;box-shadow:0 0 0 1.5px #8fe3ea}
.mmVai{min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(44px,1fr) minmax(50px,1.7fr) minmax(44px,1fr);gap:6px}.mmVai .mmB{min-height:0;height:100%;font-size:1em;grid-column:span 2;padding-block:0}.mmVai .fogo{font-size:1.22em}.mmVai .canc{font-size:1.1em}.mmVai .ver{flex-direction:row;gap:.35em}.mmVai:has([data-a^=repete]) .sec{grid-column:span 1;font-size:.88em;padding-inline:.2em}
.mmPrep>.dica{position:absolute!important;left:12px;bottom:12px;width:min(520px,calc(100% - 24px));z-index:7;margin:0}
/* resumo do monstro e estratégia */
.mmVeu{position:absolute;inset:0;z-index:9;background:#04060cb8;animation:mmSob .18s both}@keyframes mmSob{from{opacity:0}}
.mmRes{position:absolute;z-index:10;inset:0;margin:auto;width:min(calc(100% - 20px),46em);height:fit-content;max-height:calc(100% - 16px);display:flex;flex-direction:column;border:18px solid #0000;border-image:var(--mmF) 40 fill/24px}
.mmRes{background:linear-gradient(#54232a,#2c1420 46%,#1b0f18);background-origin:border-box;border-radius:20px;box-shadow:0 20px 50px #000}
.mmRes>.mmFx{position:absolute;right:-10px;top:-10px;z-index:2}.mmRes>h2{font:800 1.3em/1.1 var(--tit)!important;color:#ffe3ad;text-align:center;padding:0 44px .4em;text-shadow:0 2px 3px #000}.mmRes>h2 small{color:#ffb978;font:800 .8em/1 var(--txt)}
.mmR1{min-height:0;overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#c98b45 #1f0d14;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:.7em}.mmRa{background:#0d1018d9;border-radius:.5em;padding:.5em .65em;box-shadow:inset 0 0 0 1.5px #7a4a3a}
.mmRc{display:flex;gap:.7em;align-items:center;margin-bottom:.4em}.mmRc>div{display:flex;flex-wrap:wrap;gap:.1em .7em;font-weight:700}.mmRc .est{width:100%}
.mmRa dl{margin:0;display:grid;gap:.1em}.mmRa dl div{display:flex;justify-content:space-between;gap:.5em;border-top:1px solid #ffffff14;padding-top:.1em}.mmRa dt{color:#c8d0df}.mmRa dd{margin:0;font-weight:800;white-space:nowrap}.mmRa dd em{font-style:normal;color:#9df07a}.mmRa dd em.desce1{color:#ff9a86}
.mmRb{display:flex;flex-direction:column;gap:.4em;min-width:0}.mmRr{display:flex;align-items:center;justify-content:center;gap:.7em}.mmRoda{margin-top:.55em;position:relative;width:8.6em;height:8.4em;flex:none}.mmRoda>svg{position:absolute;inset:0;width:100%;height:100%;fill:#0d101899;stroke:#c98b45;stroke-width:1.2}.mmRoda>span{position:absolute;transform:translate(-50%,-50%)}.mmRoda .runa{width:2.45em;height:2.45em}.mmRr .runa.vazia{font-size:1em;background:#150d16}.mmRoda .runa.vazia{width:2.1em;height:2.1em}.mmRt{display:grid;gap:.45em}.mmRt .runa{width:2.5em;height:2.5em;padding:.4em}.mmRt .runa.vazia{padding:0}.mmRj{display:grid;gap:.25em;font-weight:800;font-size:.85em}.mmRj span{padding:.2em .6em;border-radius:1em;background:#0d1018;box-shadow:inset 0 0 0 1px #9df07a88;color:#bff5a4}.mmRj .n{color:#c8d0df;box-shadow:none}
.mmRr .runa svg.i{width:100%!important;height:100%!important}.mmRr .runa.vazia svg.i{width:55%!important;height:55%!important}
.mmRs{display:flex;gap:.4em;justify-content:center}.mmRs button{position:relative;width:3.1em;height:3.1em;min-width:44px;min-height:44px;border:0;border-radius:.45em;padding:.35em;background:linear-gradient(145deg,color-mix(in srgb,currentColor 75%,#fff),currentColor 45%,color-mix(in srgb,currentColor 45%,#000));box-shadow:0 0 0 2px #07090f,inset 0 0 0 1.5px #fff8}.mmRs svg{width:100%;height:76%;fill:#fff;filter:drop-shadow(0 1px 2px #000)}.mmRs small{position:absolute;left:0;right:0;bottom:1px;text-align:center;font-weight:800;font-size:11px!important;color:#fff;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 2px #000}.mmRs [aria-pressed=true]{box-shadow:0 0 0 2px #07090f,0 0 0 4px #ffcf72,0 0 12px #ffb54a}
.mmRs .fogo,.mmFil .fogo{color:#ff6b35!important}.mmRs .agua,.mmFil .agua{color:#4ba6ff!important}.mmRs .vento,.mmFil .vento{color:#6fce58!important}.mmRs .luz,.mmFil .luz{color:#f2c53a!important}.mmRs .escuridao,.mmFil .escuridao{color:#b583ff!important}.mmInfo svg.ef{display:inline-block;width:1.3em;height:1.3em;padding:2px;vertical-align:-.3em;margin:0 .15em}
.mmRd{background:#0d1018d9;border-radius:.5em;padding:.4em .6em;min-height:4.6em;font-size:.95em}.mmRd b{color:#ffe3ad}.mmRd small{color:#c8d0df;font-weight:700}.mmRp{display:flex;gap:.6em;justify-content:center;margin-top:.5em}.mmRp .mmB{min-width:10em}
.mmInfo .mmR1>div{display:grid;gap:.5em;align-content:start;background:#0d1018d9;border-radius:.5em;padding:.6em .75em}.mmInfo h3{font:800 1.1em/1.1 var(--tit);color:#ffdf9f}.mmGol{padding:.45em .6em;border-radius:.4em;background:#6a201a;box-shadow:inset 0 0 0 1.5px #e87a5a}.mmGan{display:flex;flex-wrap:wrap;gap:.35em}.mmGan>span{display:inline-flex;align-items:center;gap:.35em;padding:.3em .6em;border-radius:.4em;background:#2b3245;font-weight:700}.mmGan .runa{width:34px;height:34px}.mmGan .runa svg.i{width:100%;height:100%}
/* ---- vitória e derrota ---- */
.mmFim{display:flex;flex-direction:column;align-items:center;gap:.35em;padding-top:max(6px,env(safe-area-inset-top));text-align:center}
.mmFf{position:absolute;inset:-2%;z-index:-1;background:var(--im) 50%/cover;filter:brightness(.36) saturate(.85)}.mmFim{isolation:isolate}.mmFf.pint{filter:blur(3px) brightness(.45)}.mmFim.der .mmFf{filter:brightness(.34) saturate(.3)}
.mmFim::before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse 60% 44% at 50% 12%,#ffb64a44,#0000),linear-gradient(#05070f33,#05070fb8 34%,#05070fb8 78%,#05070f66)}.mmFim.der::before{background:linear-gradient(#05070f55,#05070fcc)}
.mmTp{position:absolute;right:max(14px,env(safe-area-inset-right));top:10px;display:grid;gap:.1em;text-align:right;font-weight:700;color:#d6dcea;text-shadow:0 1px 3px #000;z-index:2}.mmTp b{color:#fff;font-size:1.1em;font-variant-numeric:tabular-nums}.mmTp .rec,.mmTp .rec b{color:#ffd24a}
.mmLet{position:relative;flex:none;padding:.1em 3em}.mmLet h2{position:relative;font:800 clamp(44px,3.5em,100px)/.95 var(--tit)!important;letter-spacing:.02em;color:#0000!important;background:linear-gradient(#fffbe2 12%,#ffe07a 40%,#f0a026 56%,#a9560f 60%,#ffd468 88%);-webkit-background-clip:text;background-clip:text;text-shadow:none;filter:drop-shadow(0 2px 0 #5a2506) drop-shadow(0 0 1px #2b0f00) drop-shadow(0 4px 8px #000)}
.mmFim.der .mmLet h2{background-image:linear-gradient(#f2f6ff 12%,#b9c6dc 42%,#6d7d9a 56%,#47546d 60%,#aab9d2 88%);filter:drop-shadow(0 2px 0 #1a2233) drop-shadow(0 4px 8px #000)}
.mmAsa{position:absolute;left:50%;top:50%;height:6.4em;width:min(28em,96vw);transform:translate(-50%,-54%);fill:#e9a43a;opacity:.95;filter:drop-shadow(0 2px 0 #5a2506) drop-shadow(0 4px 8px #000)}.mmFim.der .mmAsa{fill:#55637c;filter:none}.mmLet>p{font-weight:700;font-size:1.05em;text-shadow:0 2px 3px #000;position:relative}
.mmMeio{flex:1;min-height:0;width:100%;overflow:hidden auto;display:flex;flex-direction:column;align-items:center;gap:.5em;scrollbar-width:thin;scrollbar-color:#c98b45 #0000;justify-content:safe center}
.mmFx1{flex:none;width:calc(100% + 24px);margin:0 -12px;padding:.25em 0 .1em}.mmFx1 h3{font:800 1.15em/1.1 var(--tit);color:#ffe3ad;margin-bottom:.3em}.mmFx1 h3::before,.mmFx1 h3::after{content:'◆';font-size:.5em;color:#e9a43a;vertical-align:.35em;margin:0 1em}
.mmFx1>div{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.35em 1.5em;padding:.45em 12%;min-height:3.6em;background:linear-gradient(90deg,#0000,#7a4a1ccc 22%,#9b5f22cc 50%,#7a4a1ccc 78%,#0000);box-shadow:none;border-block:2px solid;border-image:linear-gradient(90deg,#0000,#ffd68f,#0000) 1}.mmFim.der .mmFx1>div{background:linear-gradient(90deg,#0000,#2b3448cc 30% 70%,#0000)}
.mmM{display:inline-flex;align-items:center;gap:.4em;font-weight:800;text-shadow:0 2px 3px #000}.mmM b{font-size:1.25em}.mmM:has(.i-perg,.i-feras,.i-farol,.i-recomeco) b{font-size:1em}.mmM svg.i{width:1.9em;height:1.9em;color:#ffd894;filter:drop-shadow(0 2px 2px #000a)}
.mmG1{position:relative;border:0;background:none;padding:0;width:max(46px,3.1em);height:max(46px,3.1em)}.mmG1 .runa{width:100%;height:100%;filter:drop-shadow(0 0 7px var(--r))}.mmG1 .runa svg.i{width:100%;height:100%}.mmG1.foi{opacity:.45;filter:grayscale(1)}.mmG1 small{position:absolute;left:-.4em;right:-.4em;bottom:-.1em;font-weight:800;text-shadow:0 0 3px #000}
.mmXp{flex:none;display:grid;grid-template-columns:repeat(4,auto);justify-content:center;gap:.45em 1.2em}.mmXp>div{display:flex;align-items:center;gap:.55em;text-align:left;width:11.6em}.mmXp .mmQ{font-size:.95em}.mmXp>div>div{flex:1;min-width:0;display:grid;gap:.2em}.mmXp b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mmXp .mmQ b{overflow:visible}.mmXp small{display:flex;flex-wrap:wrap;gap:0 .5em;font-weight:800;color:#ffe3ad;line-height:1.1}.mmXp small em{font-style:normal;color:#9df07a}.mmXp small span{color:#b6c0d4;font-weight:700}
.mmBx{height:.62em;border-radius:1em;background:#0a0d15;box-shadow:0 0 0 1.5px #c9b489;overflow:hidden}.mmBx i{display:block;height:100%;width:calc(var(--w)*100%);background:linear-gradient(#c9ffb0,#54c43a 50%,#2f8f22);border-radius:inherit}.mmBx.ch i{background:linear-gradient(#fff0b8,#e9a43a 50%,#b9762f)}
.mmDer{max-width:46em;font-weight:600;padding:0 1em}.mmFim .algoz{background:#0d1018c9;border-radius:.5em;padding:.4em .8em .4em .4em;box-shadow:inset 0 0 0 1.5px #a33c30;max-width:38em}.mmFim .bloco{background:#0d1018d9;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.2em .8em;padding:.4em .9em;border-radius:.5em;margin:0;max-width:96%}.mmFim .bloco h3{font-size:1.05em}.mmFim .bloco .bt{min-height:44px;font-size:1em}
.mmPe{flex:none;display:flex;flex-wrap:wrap;gap:.6em;justify-content:center}.mmPe .mmB{min-width:9em;font-size:1.05em}
.mmIt{position:absolute;z-index:10;inset:0;margin:auto;width:min(calc(100% - 20px),25em);height:fit-content;max-height:calc(100% - 12px);overflow:hidden auto;text-align:left;border:18px solid #0000;border-image:var(--mmF) 40 fill/24px;border-radius:20px;background:radial-gradient(ellipse 60% 50% at 20% 18%,color-mix(in srgb,var(--r) 38%,#0000),#0000),linear-gradient(#2e3447,#171b28 60%,#10131d);background-origin:border-box;box-shadow:0 20px 60px #000,0 0 40px color-mix(in srgb,var(--r) 45%,#0000);animation:mmPop .32s cubic-bezier(.2,1.5,.5,1) both}@keyframes mmPop{from{opacity:0;transform:scale(.8)}}
.mmIt h3{font:800 1.3em/1.1 var(--tit);text-align:center;color:#ffe3ad;margin-bottom:.35em}.mmIt h3 small{font:700 .7em/1 var(--txt);color:#c8d0df}.mmIa{display:flex;align-items:center;gap:.8em}.mmIc .runa{width:4.1em;height:4.1em;filter:drop-shadow(0 0 10px var(--r))}.mmIc .runa svg.i{width:100%;height:100%}.mmIa>div:nth-child(2){flex:1;display:grid;gap:.15em}.mmIa b{font-size:1.25em}.mmIc b{font-size:13px}.mmIr{display:grid;gap:.25em;text-align:center}.mmIr em{font-style:normal;font-weight:800;padding:.25em .8em;border-radius:.35em;background:color-mix(in srgb,var(--r) 62%,#1a0d08);text-shadow:0 1px 2px #000}.mmIr small{color:#c8d0df;font-weight:700}
.mmIt ul{list-style:none;margin:.5em 0 0;padding:.45em .7em;border-radius:.4em;background:#0a0d15b8;display:grid;grid-template-columns:1fr 1fr;gap:.15em .8em;font-weight:700}.mmIt ul .n{grid-column:1/-1;color:#c8d0df;font-weight:500}.mmIt p{margin-top:.45em}.mmIj{color:#9df07a}.mmIb{display:flex;gap:.5em;margin-top:.6em}.mmIb .mmB{flex:1 1 0;padding-inline:.3em}
/* entrada: o letreiro bate, a faixa abre, os monstros sobem */
.novo .mmLet h2{animation:mmBate .5s cubic-bezier(.2,1.4,.4,1) both}.novo .mmAsa{animation:mmAsa .6s .18s cubic-bezier(.2,1.3,.4,1) both}.novo .mmFx1>div{animation:mmFaixa .4s .35s both}.novo .mmXp>div{animation:mmSobe .35s .55s both}.novo .mmXp>div:nth-child(2){animation-delay:.63s}.novo .mmXp>div:nth-child(3){animation-delay:.71s}.novo .mmXp>div:nth-child(4){animation-delay:.79s}.novo .mmBx i{animation:mmEnche .8s .8s both}
@keyframes mmBate{from{opacity:0;transform:scale(2.2)}}@keyframes mmAsa{from{opacity:0;transform:translate(-50%,-54%) scaleX(.2)}}@keyframes mmFaixa{from{opacity:0;clip-path:inset(0 50%)}to{clip-path:inset(0)}}@keyframes mmSobe{from{opacity:0;transform:translateY(16px)}}@keyframes mmEnche{from{width:0}}
/* ---- tela alta: tudo cresce junto ---- */
@media (min-height:560px) and (min-width:761px){.mmTime{gap:.9em}.mmTime .mmQ{font-size:min(2em,4.1vh)}.mmTime .mmLid{font-size:.5em}.mmFt .mmQ{font-size:min(1.6em,3.5vh)}.chefao{font-size:min(2.9em,6.2vh)!important}.chefao .mmEst,.chefao .mmLv,.chefao .mmEl{font-size:.42em}.mmCia .mmQ{font-size:min(1.05em,2vh)}.mmV{width:7em;height:7em}.mmV b{font-size:3.6em}.mmFil{grid-template-columns:repeat(2,max(44px,2.6em))}.mmFil button{font-size:max(13px,.72em);max-height:none}.mmFil svg.i{width:1.3em;height:1.3em}.mmFil button:not(:first-child){font-size:1em}.mmG .mmQ{font-size:1.08em}.mmG{grid-template-columns:repeat(auto-fill,minmax(3.9em,1fr))}.mmRs small{font-size:.58em!important}.mmB.ico{width:max(44px,2.2em);min-height:max(44px,2.2em)}.mmB.ico svg{width:1.3em!important;height:1.3em!important}
.mmFim{gap:1em;padding-top:2.4em;padding-bottom:1.6em}.mmLet h2{font-size:clamp(60px,5em,150px)!important}.mmAsa{height:8.6em;width:38em}.mmMeio{gap:1.3em}.mmFx1{font-size:1.12em}.mmXp{font-size:1.1em}.mmTp{top:1em;right:1.4em}.mmIt{font-size:1.12em}}
/* ---- em pé ---- */
@media (max-width:760px) and (orientation:portrait){
.mmP{inset:4px 6px 6px}.mmTopo{flex-wrap:wrap;gap:.3em}.mmTit{order:4;width:100%;padding:.35em .4em;font-size:1.25em}.mmTopo::after{display:none}.mmTopo .mmFx{margin-left:auto}.mmAb{flex:1}.mmAb button{flex:1;justify-content:center;padding-inline:.3em}
.mmDuas{grid-template:auto minmax(0,1fr)/minmax(0,1fr)}.mmE{flex-direction:row;overflow:auto hidden;padding:3px 3px 12px;scrollbar-width:none}.mmC{width:178px;height:66px}.mmC[aria-pressed=true]::after{right:50%;top:auto;bottom:-12px;margin:0 -11px 0 0;border:11px solid #0000;border-top:12px solid #ffcf72;border-bottom:0}
.mmP[data-k^=escada] .mmE{flex-wrap:wrap}.mmP[data-k^=escada] .mmC{flex:1 1 40%;width:auto}.mmP[data-k^=escada] .mmGp{flex:1 1 50%}.mmPs{flex-wrap:wrap}
.mmL{gap:.5em}.mmL .mmB{min-width:5em;padding-inline:.5em}
.prep.mmPrep{grid-template:auto auto minmax(0,1fr) auto/minmax(0,1fr);gap:8px}.mmBar h2{font-size:1.15em!important}body[data-modo=teste] #folha:has(>.mmPrep)::before{top:58px;left:50%;transform:translateX(-50%);z-index:9;font-size:12px;padding:3px 9px}body[data-modo=teste] .mmBar{padding-inline:56px}
.mmCampo{padding-bottom:6px}.mmLin p{font-size:.95em}.mmVs{grid-template:auto auto auto/1fr;gap:.35em;padding-top:12px;justify-items:center}.mmIni{order:-2;flex-direction:row-reverse}.mmCia{flex-direction:row}.mmV{order:-1;width:3.1em;height:3.1em;margin:-.3em 0}.mmV b{font-size:1.7em}.mmTime .mmQ{font-size:1.16em}.mmTime.fen{flex-direction:column-reverse;gap:.35em}.mmFt{grid-template-columns:3.6em auto;align-items:center;padding-bottom:.6em}
.mmPod{margin:1.3em 0 0;padding:0;font-size:.95em}.mmAc{position:static;flex-direction:row;justify-content:center;margin:.5em 0 -4px}.mmAv{position:static;margin-top:.5em}
.mmBanco{grid-template:auto minmax(0,1fr)/1fr}.mmFil{grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:44px}
.mmVai{grid-template:44px 56px/repeat(6,minmax(0,1fr))}.mmVai .ver{grid-column:span 6}.mmVai:has([data-a^=repete]) .sec{grid-column:span 3;font-size:1em}.mmVai .fogo{grid-column:span 4;order:2}.mmVai .canc{grid-column:span 2;order:3}
.mmR1{grid-template-columns:minmax(0,1fr)}.mmRp .mmB{min-width:0;flex:1}
.mmFim{padding-top:54px;gap:.8em}.mmTp{left:0;right:0;top:20px;display:flex;justify-content:center;gap:1.2em}body[data-modo=teste] #folha:has(>.mmFim)::before{display:none}.mmLet{padding-inline:0}.mmLet h2{font-size:58px!important}.mmAsa{width:100vw}.mmFx1>div{padding-inline:8px}.mmXp{grid-template-columns:1fr 1fr;gap:.8em .7em}.mmXp>div{width:auto}.mmMeio{gap:1em}.mmPe{width:100%}.mmPe .mmB{flex:1 1 44%;min-width:0;min-height:50px}}
@media (max-height:520px) and (orientation:landscape){.chefao{font-size:1.5em!important}.mmVs{padding-top:8px}.mmCia .mmQ:nth-child(3){display:none}.mmRes{border-width:13px}.mmRes>h2{padding-bottom:.25em}.mmRoda{width:7.4em;height:7.2em}.mmRoda .runa{width:2.2em;height:2.2em}.mmRc{margin-bottom:.15em}.mmRc .mmQ{font-size:.85em}.mmRa{padding:.35em .6em;line-height:1.1}.mmRd{min-height:3.6em;line-height:1.12}.mmRb{gap:.3em}.mmRp{margin-top:.35em}.mmP[data-k^=escada] .mmC{height:50px}.mmP[data-k^=escada] .mmGp{min-height:46px}.mmP[data-k^=escada] .mmE{gap:7px}.mmBar{min-height:46px}#folha:has(>.mmFull)>.fechar{top:1px}.mmTit{font-size:1.25em}.prep.mmPrep{gap:6px 10px}.mmLin{margin-top:-12px}.mmFil button{max-height:none}.mmAb button{padding-inline:.6em}}
@media (prefers-reduced-motion:reduce){.mmP,.mmFull *,.mmP *{animation:none!important}}`;
  document.head.append(css);
})();
