/* mais-habilidades: ajustes de habilidade por monstro, por cima de bestiario.js. Só dados: nenhuma regra nova.
   O texto da ficha sai de FAB_HAB (bestiario.js), a partir destes números. Nome, alvo, número de golpes e visual não mudam.
   Dá também FERAS[id].funcao: 'Dano', 'Lutador', 'Velocidade', 'Suporte', 'Tanque' ou 'Atrapalhar'. papel (atributos) continua igual. */
(() => {
  /* troca só os campos dados; null apaga o campo. ef: [nome, chance, turnos, em quem] */
  const muda = (id, q, x) => {
    const H = HABS['nv_' + id], { n, fx, d, up, anim, forte, ef, ...o } = H['h' + q];
    const novo = { ...o, ef: ef.map(e => [e.k, e.ch, e.t, e.em]), ...x };
    for (const k in novo) if (novo[k] === null) delete novo[k];
    H['h' + q] = FAB_HAB.hab(n, fx, novo, q - 1);
  };
  const passiva = (id, g, o) => { HABS['nv_' + id].p = FAB_HAB.pas(HABS['nv_' + id].p.n, g, o); };

  /* ---- fogo em todos: eram sete iguais ---- */
  muda('fada_fogo', 2, { barra: .25 });
  muda('samurai_fogo', 2, { ignora: .25 });
  passiva('samurai_fogo', 'sempre', { mod: { atk: .2 }, se: { vida: '>0.5' } });
  muda('anubis_fogo', 2, { drena: .2 });
  muda('ancestral_fogo', 2, { ef: [['queima', .5], ['marca', .35]] });
  muda('dragao_fogo', 2, { m: 1.4 });
  muda('dragao_fogo', 3, { m: 1.7, bonus: { se: 'queima', m: .6 } });
  muda('campeao_fogo', 2, { bonus: { se: 'queima', m: .5 } });
  muda('campeao_fogo', 3, { m: 3.1 });
  muda('arcanjo_fogo', 3, { m: 3.3, bonus: { se: 'queima', m: .6 } });
  passiva('ninja_fogo', 'aoAtacar', { ch: .35, para: 'alvo', ef: [['queima']] });

  /* ---- congelar todos: eram quatro iguais ---- */
  muda('campeao_agua', 2, { barra: -.2 });
  muda('arcanjo_agua', 2, { bonus: { se: 'lento', m: .35 } });

  /* ---- tanques ---- */
  muda('dragao_agua', 2, { esc: { hp: .045 } });
  muda('dragao_agua', 3, { esc: { hp: .045 }, ef: [['provoca', .65, 1]] });
  muda('dragao_escuridao', 2, { esc: { hp: .04 } });
  muda('dragao_escuridao', 3, { esc: { hp: .04 } });
  muda('ancestral_luz', 2, { ef: [['fraco', .6], ['escudo', 1, 2, 'time']] });
  muda('valquiria_agua', 2, { barra: -.2, ef: [['provoca', .65, 1], ['regenera', 1, 2, 'si']] });
  passiva('valquiria_agua', 'aoSerAtacado', { ch: .4, ef: [['defesa']] });
  muda('panda_agua', 2, { ef: [['provoca', .5, 1], ['escudo', 1, 2, 'si']] });

  /* ---- velocidade e atrapalhar ---- */
  muda('campeao_vento', 2, { m: 1.95, ef: [['quebra', .6]] });
  muda('campeao_vento', 3, { m: 1.5 });
  muda('anubis_vento', 2, { m: .95, ef: [['quebra', .5]] });
  muda('anubis_vento', 3, { m: .9, ef: [['atordoa', .35, 1], ['marca', .5]] });
  passiva('panda_vento', 'aoSerAtacado', { ch: .35, barra: .2 });
  muda('bruxinha_escuridao', 1, { ef: [['semcura', .35], ['veneno', .3, 3]] });
  muda('bruxinha_escuridao', 2, { m: .85, ef: [['veneno', .65, 3], ['fraco', .5]] });

  /* ---- suportes ---- */
  muda('samurai_luz', 2, { cura: null, barra: .15, ef: [['ataque', 1, 2, 'time']] });
  muda('samurai_luz', 3, { cd: 6, barra: null, revive: .3 });
  Object.assign(FERAS.nv_samurai_luz, { hp: 650, atk: 94, def: 56, spd: 102 });
  passiva('lampiao_luz', 'sempre', { para: 'time', mod: { crit: .08 } });
  muda('lampiao_luz', 2, { cura: .13 });
  muda('arcanjo_luz', 2, { cura: .15, revive: .25 });
  passiva('dancarina_agua', 'aoAtacar', { para: 'time', cura: .03 });
  passiva('ancestral_vento', 'turno', { para: 'time', barra: .05 });
  muda('fada_luz', 2, { cura: .15, ef: [['escudo', 1, 2, 'time'], ['regenera', 1, 2, 'time']] });

  /* função na luta, na ordem água, vento, fogo, luz, escuridão */
  const F = { D: 'Dano', L: 'Lutador', V: 'Velocidade', S: 'Suporte', T: 'Tanque', A: 'Atrapalhar' };
  const FUNCAO = { campeao: 'AVLSL', dragao: 'TVDAT', cavaleiro: 'TVLSA', lampiao: 'ASDSA', fada: 'SSVSA', bruxinha: 'SADSA', panda: 'TALST', ninja: 'AVDDA', samurai: 'TVDSL', anubis: 'TALSA', dancarina: 'SVDSA', arcanjo: 'ADLSL', ancestral: 'ASDTL', valquiria: 'TVDSA', rainha: 'SADSA' };
  for (const fam in FUNCAO) ['agua', 'vento', 'fogo', 'luz', 'escuridao'].forEach((el, i) => { const f = FERAS[`nv_${fam}_${el}`]; if (f) f.funcao = F[FUNCAO[fam][i]]; });
})();
