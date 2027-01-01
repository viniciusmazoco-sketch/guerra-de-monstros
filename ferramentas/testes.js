/* Farol das Feras: testes da mecânica. Não é carregado pelo jogo; quem roda é teste-dano.html.
   testaRegras()  -> { ok, falhas:[texto] }   cada efeito, gatilho, campo, conjunto e função de equip.js
   testaLutas(n)  -> { lutas, falhas:[texto] } lutas aleatórias conferindo eventos contra o estado
   testaDados()   -> [texto]                   erros nos dados de HABS
   medeMelhorias()-> [{ id, linhas:[{ passo, atk, hp, h1, h2, porTurno, turnos, vitoria, ganho }] }]
   medePoder(n)   -> { 3:[{ id, v }], 4:[...], 5:[...] } vitórias de cada fera em equipes da mesma raridade */

/* sorteio com semente: mesma sequência sempre */
function semente(a) {
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function testaRegras() {
  const falhas = [];
  let ok = 0;
  const certo = (nome, x) => { if (x) ok++; else falhas.push(nome); };
  const perto = (nome, a, b, tol = .02) => certo(`${nome}: ${a} deveria ser perto de ${b}`, Math.abs(a - b) <= Math.abs(b) * tol + 1e-9);

  /* feras de laboratório */
  const nomes = [];
  const lab = (nome, { p, h1, h2, ...f } = {}) => {
    const id = 'lab_' + nome;
    nomes.push(id);
    FERAS[id] = { n: nome, el: 'fogo', e: 4, papel: 'ataque', hp: 1000, atk: 100, def: 50, spd: 100, ...f };
    HABS[id] = { p: p || { n: 'Nada', g: 'sempre' }, h1: { n: 'h1', alvo: 'um', m: 1, cd: 0, ...h1 }, h2: { n: 'h2', alvo: 'um', m: 2, cd: 3, ...h2 } };
    return id;
  };
  const u = (lado, id, x) => criaUnidade(lado, { id, lv: 1 }, x);
  const meio = () => .5;                       // nunca crítico; variação 1; resiste só se res > .5
  const luta = (meus, eles, rnd = meio) => ({ us: [...meus, ...eles], rnd });
  const vez = (b, q, s, alvo) => { const i = inicio(b, q), ev = [...i.ev]; if (!i.perde) ev.push(...agir(b, q, s, alvo)); ev.push(...fim(b, q)); return ev; };
  const dano = ev => ev.filter(e => e.t === 'dano').reduce((s, e) => s + e.v, 0);
  const tipos = ev => ev.map(e => e.t);

  try {
    const base = lab('base'), saco = lab('saco', { hp: 100000 });

    /* barra de turno */
    {
      const rapido = lab('rapido', { spd: 200 }), a = u(0, base), r = u(1, rapido), a2 = u(0, base), b = luta([a, a2], [r]);
      const f = fila(b, 8), g = b.us.map(x => x.g).join(), r8 = [];
      certo('fila não altera a batalha', b.us.map(x => x.g).join() === g && !b.n);
      for (let i = 0; i < 8; i++) { r8.push(proximo(b)); fim(b, r8[i]); }
      certo('fila prevê proximo', f.every((x, i) => x === r8[i]));
      certo('dobro de velocidade age o dobro', r8.filter(x => x === r).length === 4);
      certo('empate estável', r8.indexOf(a) < r8.indexOf(a2));
    }
    /* fórmula */
    {
      const a = u(0, base), d = u(1, saco), b = luta([a], [d]), v = dano(vez(b, a, 0, d));
      perto('fórmula', v, 100 * 1.75 * 100 / 150, .01);
      const conta = o => calculaDano({ at: { atk: 100, critd: .5, el: 'fogo', esp: o.ea }, alvo: { def: 50, el: o.el || 'fogo', marca: o.marca, chefe: o.chefe, esp: o.ed }, hab: { m: 1, ignora: o.ig, up: [{ dano: .1 }] }, nivel: o.nv, qual: o.q, crit: o.crit });
      const z = conta({}), vale = (nome, o, x) => perto(nome, conta(o) / z, x, .001);
      vale('vantagem', { el: 'vento' }, 1.35); vale('desvantagem', { el: 'agua' }, .84);
      vale('crítico', { crit: true }, 1.5); vale('marca', { marca: true }, 1.25);
      vale('ignora', { ig: 1 }, 1.5); vale('nível da habilidade', { nv: 1 }, 1.1);
      vale('dano1', { q: 0, ea: { dano1: .2, dano2: .9 } }, 1.2); vale('dano2', { q: 1, ea: { dano1: .9, dano2: .2 } }, 1.2);
      vale('contra elemento', { ea: { vs_fogo: .3 } }, 1.3); vale('menos dano', { ed: { menos_fogo: .3 } }, .7);
      vale('dano em chefe', { chefe: 1, ea: { chefe: .3 } }, 1.3);
      certo('relação', relacao('agua', 'fogo') === 1 && relacao('fogo', 'agua') === -1 && relacao('luz', 'escuridao') === 1 && relacao('escuridao', 'luz') === 1 && relacao('fogo', 'luz') === 0);
      const pv = previaDano({ id: base, lv: 1, hab: [0, 0] }, {}, { ...ALVO_PADRAO, el: 'fogo', def: 50 });
      perto('prévia igual à luta', pv[0].normal, v, .011); perto('prévia média', pv[0].medio, v * 1.075, .011);
    }
    /* efeitos de atributo */
    for (const [k, atr, x] of [['ataque', 'atk', 1.35], ['fraco', 'atk', .65], ['defesa', 'def', 1.5], ['quebra', 'def', .5], ['pressa', 'spd', 1.3], ['lento', 'spd', .7]]) {
      const id = lab('ef_' + k, { h1: { ef: [{ k, t: 2 }] } }), a = u(0, id), d = u(1, saco), b = luta([a], [d]), antes = valor(b, d, atr);
      vez(b, a, 0, d);
      perto('efeito ' + k, valor(b, d, atr) / antes, x, .001);
      vez(b, d, 0, a); certo(k + ' dura 2 turnos do dono (1)', tem(d, k));
      vez(b, d, 0, a); certo(k + ' dura 2 turnos do dono (2)', !tem(d, k));
    }
    {
      const a = u(0, lab('si', { h1: { ef: [{ k: 'ataque', t: 1, em: 'si' }] } })), d = u(1, saco), b = luta([a], [d]);
      vez(b, a, 0, d); certo('efeito em si não gasta no próprio turno', tem(a, 'ataque'));
      a.h = [HABS[base].h1, HABS[base].h2];
      vez(b, a, 0, d); certo('efeito em si acaba no turno seguinte', !tem(a, 'ataque'));
    }
    {
      const a = u(0, lab('queima', { h1: { ef: [{ k: 'queima', t: 2 }] } })), d = u(1, saco), c = u(1, saco, { chefe: 1 }), b = luta([a], [d, c]);
      vez(b, a, 0, d); vez(b, a, 0, c);
      perto('queima 6%', dano(inicio(b, d).ev), d.max * .06, .001); perto('queima chefe 2%', dano(inicio(b, c).ev), c.max * .02, .001);
    }
    for (const k of ['gelo', 'atordoa']) {
      const a = u(0, lab('ef_' + k, { h1: { ef: [{ k, t: 1 }] } })), d = u(1, saco), c = u(1, saco, { chefe: 1 }), b = luta([a], [d, c]);
      vez(b, a, 0, d);
      const i = inicio(b, d); fim(b, d);
      certo(k + ' perde a vez', i.perde && i.ev.some(e => e.t === 'perde' && e.k === k) && !tem(d, k) && !inicio(b, d).perde);
      certo(k + ' não pega em chefe', tipos(vez(b, a, 0, c)).includes('resiste') && !tem(c, k));
    }
    {
      const med = lab('med', { h2: { alvo: 'time', m: 0, cura: .2 } }), a = u(0, med), f = u(0, base), b = luta([a, f], [u(1, saco)]);
      f.hp = 500; f.st.push({ k: 'semcura', t: 3 }); a.hp = 950;
      vez(b, a, 1, a); certo('semcura', f.hp === 500); certo('cura não passa do máximo', a.hp === a.max);
      f.st = [{ k: 'regenera', t: 3 }]; inicio(b, f); certo('regenera 8%', f.hp === 580);
      certo('recarga', a.cd[1] === 3); certo('recarga impede', agir(b, a, 1, a)[0].s === 0);
    }
    {
      const a = u(0, lab('esc', { h1: { alvo: 'aliado', m: 0, ef: [{ k: 'escudo', t: 2 }] } })), f = u(0, base), d = u(1, saco), b = luta([a, f], [d]);
      const ev = vez(b, a, 0, f); certo('escudo 15%', f.escudo === 150 && tipos(ev).includes('escudo'));
      vez(b, d, 0, f); certo('escudo antes da vida', f.hp === f.max && f.escudo < 150 && f.escudo > 0);
      vez(b, d, 0, f); certo('escudo quebra', f.escudo === 0 && !tem(f, 'escudo') && f.hp < f.max);
    }
    {
      const a = u(0, lab('ruim', { h1: { ef: [{ k: 'fraco', t: 2 }] } })), d = u(1, saco), b = luta([a], [d]);
      d.st.push({ k: 'imune', t: 5 });
      certo('imune bloqueia', tipos(vez(b, a, 0, d)).includes('resiste') && !tem(d, 'fraco'));
    }
    {
      const id = lab('chance', { h1: { ef: [{ k: 'fraco', t: 2 }] } });
      const conta = (res, prec) => {
        let n = 0; const a = u(0, id), d = u(1, saco), b = luta([a], [d], semente(7)); a.prec = prec; d.res = res;
        for (let i = 0; i < 3000; i++) { d.st = []; d.hp = d.max; if (tipos(agir(b, a, 0, d)).includes('resiste')) n++; }
        return n / 3000;
      };
      perto('resistência 40%', conta(.4, 0), .4, .08); perto('piso 15%', conta(0, .5), .15, .15); perto('teto 85%', conta(2, 0), .85, .04);
    }
    /* campos das habilidades */
    {
      const a = u(0, lab('golpes', { h1: { m: .5, golpes: 3 } })), d = u(1, saco), b = luta([a], [d]);
      certo('golpes', vez(b, a, 0, d).filter(e => e.t === 'dano').map(e => e.golpe).join() === '0,1,2');
      const t = u(0, lab('todos', { h1: { alvo: 'todos' } })), d2 = u(1, saco), b2 = luta([t], [d, d2]); d.hp = d.max;
      vez(b2, t, 0, d); certo('todos', d.hp < d.max && d2.hp < d2.max);
      const v = u(0, lab('drena', { h1: { drena: .5 } })), b3 = luta([v], [d]); v.hp = 100;
      const e3 = vez(b3, v, 0, d); certo('drena', v.hp === 100 + Math.round(dano(e3) * .5));
      const g = u(0, lab('bonus', { h1: { bonus: { se: 'marca', m: 1 }, barra: -.3, tira: 1 } })), b4 = luta([g], [d]);
      d.g = 80; d.st = [{ k: 'ataque', t: 3 }, { k: 'marca', t: 9 }];
      const e4 = vez(b4, g, 0, d); perto('bonus com marca', dano(e4), 116.7 * 2 * 1.25, .02); certo('barra do alvo', Math.abs(d.g - 50) < 1e-6); certo('tira', !tem(d, 'ataque') && tem(d, 'marca'));
    }
    {
      const s = u(0, lab('revive', { h2: { alvo: 'time', m: 0, revive: .4, limpa: 1, barra: .2, ef: [{ k: 'pressa', t: 2 }] } })), m = u(0, base), f = u(0, base), b = luta([s, m, f], [u(1, saco)]);
      certo('sem caído, time todo é alvo', alvosValidos(b, s, 1).length === 3);
      m.hp = 0; f.st = [{ k: 'lento', t: 3 }, { k: 'fraco', t: 3 }];
      const ev = vez(b, s, 1, m);
      certo('revive', m.hp === 400 && tipos(ev).includes('volta')); certo('limpa 1', f.st.filter(e => !EFEITOS[e.k].bom).length === 1);
      certo('barra do time', Math.abs(f.g - 20) < 1e-6); certo('efeito no time', tem(f, 'pressa') && tem(m, 'pressa') && tem(s, 'pressa'));
      const x = u(0, lab('soRevive', { h2: { alvo: 'aliado', m: 0, revive: .3 } })), b2 = luta([x, f], [u(1, saco)]);
      certo('só revive, sem caído, cai para h1', !alvosValidos(b2, x, 1).length && agir(b2, x, 1, f)[0].s === 0);
      f.hp = 0; const e = escolhe(b2, x); certo('IA revive caído', e.s === 1 && e.alvo === f);
    }
    /* passivas */
    const pas = (nome, p, x) => lab('p_' + nome, { p: { n: nome, ...p }, ...x });
    {
      const z = u(0, pas('mod', { g: 'sempre', para: 'si', mod: { hp: .2, atk: .1, crit: .15, res: .2 } }));
      certo('sempre si', z.max === 1200 && z.atk === 110 && z.crit === .3 && z.res === .35);
      const y = u(0, pas('aura', { g: 'sempre', para: 'time', mod: { hp: .1, spd: .2, critd: .3 } })), f = u(0, base), b = luta([y, f], [u(1, saco)]);
      comeca(b); certo('aura', f.max === 1100 && f.hp === 1100 && Math.abs(valor(b, f, 'spd') - 120) < 1e-6 && Math.abs(valor(b, f, 'critd') - .8) < 1e-6);
      y.hp = 0; certo('aura some com o dono', valor(b, f, 'spd') === 100);
      const w = u(0, pas('se', { g: 'sempre', para: 'si', se: { vida: '<0.5' }, mod: { atk: .5 } })), b2 = luta([w], [u(1, saco)]);
      certo('se vida (cheia)', valor(b2, w, 'atk') === 100); w.hp = 400; certo('se vida (baixa)', valor(b2, w, 'atk') === 150);
    }
    {
      const idI = pas('inicio', { g: 'inicio', para: 'time', escudo: .2, barra: .3 });
      const a = u(0, idI), f = u(0, base), i = u(0, pas('inimigos', { g: 'inicio', para: 'inimigos', ef: [{ k: 'lento', t: 2 }] })), d = u(1, saco), b = luta([a, f, i], [d]);
      const ev = comeca(b); certo('inicio', f.escudo === 200 && f.g === 30 && tem(d, 'lento') && tipos(ev).includes('passiva') && !comeca(b).length);
      const b2 = luta([u(0, base), u(0, idI)], [u(1, saco)]), q = proximo(b2); certo('sem comeca, eventos saem no 1º inicio', inicio(b2, q).ev.some(e => e.t === 'passiva'));
    }
    {
      const a = u(0, pas('aoAtacar', { g: 'aoAtacar', para: 'alvo', ef: [{ k: 'marca', t: 2 }] })), d = u(1, saco), b = luta([a], [d]);
      vez(b, a, 0, d); certo('aoAtacar', tem(d, 'marca'));
      const n = u(0, pas('nunca', { g: 'aoAtacar', para: 'si', ch: .3, ef: [{ k: 'ataque', t: 2 }] })), b2 = luta([n], [d]); vez(b2, n, 0, d); certo('ch da passiva', !tem(n, 'ataque'));
    }
    {
      const id = pas('contra', { g: 'aoSerAtacado', para: 'si', contra: 1 }), c = u(1, id), c2 = u(0, id), b = luta([c2], [c]), ev = vez(b, c2, 0, c);
      certo('contra uma vez só', ev.filter(e => e.t === 'contra').length === 1 && c2.hp < c2.max);
      const at = u(1, pas('atacante', { g: 'aoSerAtacado', para: 'atacante', ef: [{ k: 'atordoa', t: 1 }] })), a = u(0, base), b2 = luta([a], [at]);
      vez(b2, a, 0, at); certo('atordoa no atacante vale para o próximo turno', inicio(b2, a).perde);
    }
    {
      const frag = lab('fragil', { hp: 10, p: { n: 'x', g: 'aoCair', para: 'time', cura: .1 } }), a = u(0, pas('aoMatar', { g: 'aoMatar', para: 'si', barra: .5 })), d = u(1, frag), am = u(1, pas('aliadoCai', { g: 'aliadoCai', para: 'si', ef: [{ k: 'ataque', t: 2 }] })), b = luta([a], [d, am]);
      am.hp = 500; vez(b, a, 0, d);
      certo('aoMatar', a.g === 50); certo('aoCair', am.hp === 600); certo('aliadoCai', tem(am, 'ataque')); certo('caído não age', !d.st.length && d.hp === 0 && !agir(b, d, 0, a).length);
      const r = u(1, pas('renasce', { g: 'aoCair', para: 'si', cura: .3 }, { hp: 60 })), b2 = luta([a], [r]);
      vez(b2, a, 0, r); certo('renasce', r.hp === 18); vez(b2, a, 0, r); certo('renasce só uma vez', r.hp === 0);
    }
    {
      const a = u(0, pas('turno', { g: 'turno', para: 'si', cura: .05 })), b = luta([a], [u(1, saco)]); a.hp = 500; inicio(b, a); certo('turno', a.hp === 550);
    }
    /* ondas */
    {
      const a = u(0, base), b = luta([a], [u(1, base)]); comeca(b); a.hp = 321; a.cd = 2; a.st = [{ k: 'queima', t: 2 }];
      proximaOnda(b, [u(1, saco)]); certo('proximaOnda mantém aliados', a.hp === 321 && a.cd === 2 && tem(a, 'queima') && b.us.length === 2 && b.us[1].id === saco);
    }
    /* conjuntos: atributos e efeitos especiais */
    {
      const S = k => ({ runas: [1, 2, 3, 4, 5, 6].slice(0, CONJUNTOS[k].pede).map(s => ({ i: s, k, s, e: 1, r: 0, n: 0, m: ['hp', 0], x: null, sub: [], on: 1 })), artes: [] });
      const com = k => criaUnidade(0, { i: 1, id: base, lv: 1 }, S(k)), d = () => u(1, saco);
      const nu = atributos({ id: base, lv: 1 }, {}).total;
      for (const k in CONJUNTOS) {
        const c = CONJUNTOS[k], a = com(k);
        if (!c.mod) { certo('conjunto ' + k + ' ligado', a.esp[c.ef] === c.v); continue; }
        const [m] = Object.keys(c.mod), at = m.replace('%', '');
        perto('conjunto ' + k, a[at === 'hp' ? 'max' : at], m.includes('%') ? nu[at] * (1 + c.mod[m]) : nu[at] + c.mod[m], .01);
      }
      let a = com('mare'), b = luta([a], [d()]); a.hp = 100; const e1 = vez(b, a, 0, b.us[1]); certo('Maré Cheia drena', a.hp === 100 + Math.round(dano(e1) * .25));
      a = com('concha'); b = luta([a], [d()]); comeca(b); certo('Concha', a.escudo === 150);
      a = com('aurora'); b = luta([a], [d()]); comeca(b); certo('Aurora', tem(a, 'imune'));
      a = com('relampago'); b = luta([a], [d()]);
      const seq = [.5, .5, .1, .9]; let n = 0; b.rnd = () => seq[n++ % 4];     // crítico não, variação média, conjunto sim, resistir não
      vez(b, a, 0, b.us[1]); certo('Relâmpago', tem(b.us[1], 'atordoa'));
      a = com('espinho'); b = luta([a], [d()], () => .1); certo('Espinho', tipos(vez(b, b.us[1], 0, a)).includes('contra'));
      a = com('eco'); b = luta([a], [d()], () => .1); const q = proximo(b); inicio(b, q); agir(b, q, 0, b.us[1]); const f1 = fim(b, q);
      certo('Eco', q === a && f1.some(e => e.t === 'extra') && fila(b, 1)[0] === a && proximo(b) === a); inicio(b, a); agir(b, a, 0, b.us[1]); fim(b, a); certo('Eco emenda só com sorte bem menor', !b.extra);
      const cur = lab('cur', { h2: { alvo: 'time', m: 0, cura: .1 } }), h = criaUnidade(0, { i: 1, id: cur, lv: 1 }, { runas: [], artes: [{ i: 9, t: 'arma', r: 0, e: 1, n: 0, m: ['hp', 0], sub: [{ a: 'cura', v: .5 }], on: 1 }] });
      b = luta([h], [d()]); h.hp = 500; vez(b, h, 1, h); certo('cura feita', h.hp === 650);
    }
    /* níveis da habilidade */
    {
      const id = lab('up', { h2: { m: 1, cd: 4, cura: .1, ef: [{ k: 'fraco', t: 2, ch: .5 }], up: [{ dano: .1 }, { ch: .1 }, { cd: -1 }, { cura: .08 }] } });
      const h = habNivel(id, 1, 4); certo('habNivel', h.m === 1.1 && h.ef[0].ch === .6 && h.cd === 3 && h.cura === .108 && HABS[id].h2.m === 1 && habNivel(id, 'h2', 4).cd === 3 && habNivel(id, 'h1', 0).n === 'h1');
      certo('habProxima', habProxima(id, 1, 0).texto.includes('10%') && habProxima(id, 1, 4) === null && habMax(id, 1) === 4);
      certo('despertar tira 1 de recarga', cdDe(criaUnidade(0, { id, lv: 1, desp: 1 }, {})) === 3);
    }
    /* equip.js */
    {
      const rnd = semente(11), txt = JSON.stringify;
      let grinds = 0;
      for (let n = 0; n < 600; n++) {
        const r = n % 5, x = geraRuna({ r, i: n + 1 }, rnd), antes = txt(x);
        let y = x, quebra = 0;
        for (let i = 0; i < 15; i++) { const pv = previaMelhora(y), z = melhora(y, rnd); if (!z.ok || z.custo !== pv.custo || z.item.m[1] !== pv.depois || z.item.m[1] < y.m[1]) quebra++; y = z.item; }
        const subs = [y.m[0], ...(y.x ? [y.x[0]] : []), ...y.sub.map(s => s.a)];
        if (quebra || txt(x) !== antes || x.sub.length !== r || y.sub.length !== 4 || y.n !== 15 || melhora(y).ok || new Set(subs).size !== subs.length || !(nota(y) >= nota(x)) || nota(y) > 100 || !(vende(y) > vende(x))) { falhas.push('runa ' + antes); break; }
        const art = geraArte({ r, n: 15 }, rnd);
        if (art.sub.length !== 4 || art.sub.some(s => !ATRS[s.a].arte)) { falhas.push('arte ' + txt(art)); break; }
        y.sub.forEach((s, i) => {
          const g = { i: 1, t: 'grind', k: y.k, a: s.a, r: 2 }, ALTO = () => .9999, w = aplicaPedra(y, g, i, ALTO);
          if (!ATRS[s.a].grind) { if (w) falhas.push('grind aceito em ' + s.a); return; }
          grinds++;
          const melhor = { ...g, r: 4 }, w2 = w && aplicaPedra(w, melhor, i, ALTO);
          if (!w || w.sub[i].g !== valorPedra(g) || y.sub[i].g || aplicaPedra(w, g, i) || aplicaPedra(x, g, i) || !w2 || w2.sub[i].g !== valorPedra(melhor)) falhas.push('grind em ' + s.a);
        });
        const livre = Object.keys(ATRS).find(a => ATRS[a].gema && !subs.includes(a) && podePedra(y, { t: 'gema', k: y.k, a, r: 4 }, 1).ok), ge = { i: 2, t: 'gema', k: y.k, a: livre, r: 4 }, v = aplicaPedra(y, ge, 1, () => .9999);
        if (!v || v.sub[1].a !== livre || v.sub[1].v !== valorPedra(ge) || !v.sub[1].j || podePedra(v, ge, 2).ok || podePedra(v, { ...ge, k: Object.keys(CONJUNTOS).find(c => c !== y.k) }, 1).ok) { falhas.push('gema'); break; }
        const p = geraPedra({}, rnd); if (p.t === 'grind' ? !ATRS[p.a].grind : !ATRS[p.a].gema) falhas.push('pedra impossível ' + txt(p));
        ok += 5;
      }
      certo('grinds testados', grinds > 500);
      certo('todo atributo de runa aparece como secundário', new Set(Array.from({ length: 400 }, () => geraRuna({ r: 4 }, rnd).sub.map(s => s.a)).flat()).size === 11);
      certo('texto', textoAtr('atk%', .125) === '+12,5% de ataque' && textoAtr('spd', 5) === '+5 de velocidade' && textoAtr('menos_fogo', .05) === '-5% de dano recebido de fogo');
      const S = { runas: [geraRuna({ s: 1, r: 4, n: 15, e: 6 }, rnd)], artes: [] }, f = { i: 3, id: base, lv: 10 }; S.runas[0].on = 4;
      certo('runa de outra fera não conta', txt(atributos(f, S).bonus) === txt(atributos(f, {}).bonus)); S.runas[0].on = 3; certo('runa conta', atributos(f, S).bonus.atk >= ATRS.atk.max);
    }
  } catch (e) { falhas.push('ERRO ' + e.stack); }
  for (const id of nomes) { delete FERAS[id]; delete HABS[id]; }
  return { ok, falhas };
}

/* ---------- lutas aleatórias: os eventos, repetidos à parte, têm de dar o estado do motor ---------- */
function testaLutas(n = 3000, rnd = semente(1)) {
  const ids = Object.keys(FERAS), falhas = [], um = xs => xs[Math.floor(rnd() * xs.length)];
  let maior = 0, turnos = 0;
  const monta = lado => Array.from({ length: 1 + Math.floor(rnd() * 4) }, (_, i) => {
    const id = um(ids), f = { i: i + 1, id, lv: 1 + Math.floor(rnd() * 40), desp: rnd() < .5 ? 1 : 0, hab: [0, 1].map(q => Math.floor(rnd() * (habMax(id, q) + 1))) };
    const runas = rnd() < .5 ? [] : [1, 2, 3, 4, 5, 6].map(s => ({ ...geraRuna({ s, conjuntos: [um(Object.keys(CONJUNTOS)), 'eco', 'espinho'], n: Math.floor(rnd() * 16) }, rnd), on: i + 1 }));
    const artes = rnd() < .5 ? [] : ['arma', 'reliquia'].map(t => ({ ...geraArte({ t, n: 9 }, rnd), on: i + 1 }));
    return criaUnidade(lado, f, { runas, artes, chefe: lado && rnd() < .15, vidaX: lado && rnd() < .1 ? 3 : 1 });
  });
  for (let l = 0; l < n && falhas.length < 8; l++) {
    const b = { us: [...monta(0), ...monta(1)], rnd }, ondas = Math.floor(rnd() * 3), sombra = new Map();
    let onda = 0, t = 0;
    const falha = x => falhas.push(`luta ${l}, turno ${t}: ${x}`);
    /* unidade nova: vida cheia; escudos e efeitos de início chegam por evento */
    const nova = u => sombra.set(u.k, { hp: u.max, escudo: 0, st: new Set() });
    const aplica = ev => {
      for (const e of ev) {
        const s = e.u && sombra.get(e.u.k);
        if (!s) { falha('evento sem unidade ' + e.t); continue; }
        if (s.hp <= 0 && !['cai', 'volta', 'passiva'].includes(e.t) && !(e.t === 'contra')) falha(e.t + ' em quem caiu');
        if (e.t === 'dano') { const d = s.hp + s.escudo - e.hp - e.escudo; if (!(e.v >= 1 || e.nada) || d > e.v || (e.hp > 0 && d !== e.v)) falha('conta do dano'); s.hp = e.hp; s.escudo = e.escudo; }
        if (e.t === 'cura') { if (s.hp + e.v !== e.hp) falha('conta da cura'); s.hp = e.hp; }
        if (e.t === 'efeito') s.st.add(e.k);
        if (e.t === 'escudo') s.escudo = e.v;
        if (e.t === 'tira') { if (!s.st.delete(e.k)) falha('tirou o que não tinha: ' + e.k); if (e.k === 'escudo') s.escudo = 0; }
        if (e.t === 'cai') { if (s.hp !== 0) falha('caiu com vida'); s.st.clear(); s.escudo = 0; }
        if (e.t === 'volta') { if (s.hp !== 0) falha('voltou sem ter caído'); s.hp = e.hp; }
        if (e.t === 'acao' && !e.alvos.length) falha('ação sem alvo');
        for (const k of ['v', 'hp', 'n']) if (typeof e[k] === 'number' && !isFinite(e[k])) falha('número ruim em ' + e.t);
      }
    };
    const confere = () => { for (const u of b.us) {
      const s = sombra.get(u.k);
      if (!(u.hp >= 0 && u.hp <= u.max) || !(u.g >= 0 && u.g <= 100) || !u.cd.every(c => c >= 0) || !(u.escudo >= 0)) falha('fora da faixa: ' + u.id);
      if (s.hp !== u.hp || s.escudo !== u.escudo || [...s.st].sort().join() !== u.st.map(x => x.k).sort().join()) falha('eventos diferentes do estado em ' + u.id);
      if (tem(u, 'escudo') !== u.escudo > 0) falha('escudo sem efeito em ' + u.id);
    } };
    const ini = comeca(b); b.us.forEach(nova); aplica(ini); confere();
    for (;;) {
      if (++t > 400) { falha('passou de 400 turnos'); break; }
      const previsto = fila(b, 1)[0], u = proximo(b);
      if (previsto !== u) falha('fila errou');
      if (u.hp <= 0) falha('caído na vez');
      const i = inicio(b, u); aplica(i.ev);
      if (!i.perde) {
        const e = escolhe(b, u);
        if (!alvosValidos(b, u, e.s).includes(e.alvo)) falha('IA escolheu alvo inválido');
        const ev = agir(b, u, e.s, e.alvo);
        if (!ev.length || ev[0].s !== e.s) falha('agir trocou a habilidade');
        aplica(ev);
      }
      aplica(fim(b, u)); confere();
      if (falhas.length > 8 || !vivos(b, 0).length) break;
      if (!vivos(b, 1).length) { if (onda++ >= ondas) break; const us = monta(1); proximaOnda(b, us); us.forEach(nova); }
    }
    maior = Math.max(maior, t); turnos += t;
  }
  return { lutas: n, falhas, maior, media: +(turnos / n).toFixed(1) };
}

/* ---------- dados de HABS ---------- */
function testaDados() {
  const r = [], ALVOS = ['um', 'todos', 'aliado', 'time', 'si'];
  const GATILHOS = ['sempre', 'inicio', 'aoAtacar', 'aoSerAtacado', 'aoMatar', 'aoCair', 'turno', 'aliadoCai', 'aoLevarCritico', 'aoReceberRuim'];
  const CAMPOS = ['n', 'd', 'alvo', 'm', 'golpes', 'cd', 'ef', 'cura', 'drena', 'barra', 'ignora', 'limpa', 'tira', 'revive', 'bonus', 'esc', 'fx', 'anim', 'forte', 'up'];
  const CAMPOS_P = ['n', 'd', 'g', 'ch', 'para', 'mod', 'ef', 'cura', 'barra', 'escudo', 'contra', 'se', 't', 'tira', 'imuneA'];
  for (const id in FERAS) {
    const H = HABS[id], ruim = x => r.push(id + ': ' + x);
    if (!H || !H.p || !H.h1 || !H.h2) { ruim('falta habilidade'); continue; }
    for (const q of [0, 1]) {
      const h = q ? H.h2 : H.h1, nome = 'h' + (q + 1) + ' ', ataque = h.alvo === 'um' || h.alvo === 'todos';
      if (!ALVOS.includes(h.alvo)) ruim(nome + 'alvo ' + h.alvo);
      for (const k in h) if (!CAMPOS.includes(k)) ruim(nome + 'campo desconhecido ' + k);
      if (!ataque && h.m) ruim(nome + 'tem m mas mira aliados');
      if (q && !(h.cd >= 2)) ruim('h2 sem recarga');
      for (const e of h.ef || []) {
        if (!EFEITOS[e.k]) { ruim(nome + 'efeito ' + e.k); continue; }
        if (!!EFEITOS[e.k].bom === (ataque && (e.em || 'alvo') === 'alvo')) ruim(nome + e.k + ' vai para o lado errado');
      }
      if (!(h.up || []).length) ruim(nome + 'sem up');
      (h.up || []).forEach((p, n) => {
        const a = habNivel(id, q, n), b = habNivel(id, q, n + 1);
        if (JSON.stringify(a) === JSON.stringify(b)) ruim(nome + 'degrau ' + (n + 1) + ' sem efeito ' + JSON.stringify(p));
        else for (const k of ['m', 'cura', 'drena']) if (p[k === 'm' ? 'dano' : 'cura'] && a[k] && b[k] / a[k] < 1.03) ruim(nome + 'degrau ' + (n + 1) + ' rende menos de 3% em ' + k);
        if (q && p.cd && a.cd <= 3) ruim(nome + 'degrau ' + (n + 1) + ' de recarga não muda nada depois de despertar');
      });
    }
    for (const p of [].concat(H.p)) {
      const noInimigo = ['alvo', 'atacante', 'inimigos'].includes(p.para);
      if (!GATILHOS.includes(p.g)) ruim('gatilho ' + p.g);
      for (const k in p) if (!CAMPOS_P.includes(k)) ruim('passiva com campo ' + k);
      if (!!p.mod !== (p.g === 'sempre')) ruim('mod e sempre têm de andar juntos');
      if (['alvo', 'atacante'].includes(p.para) && ['inicio', 'turno', 'sempre'].includes(p.g)) ruim('passiva mira ' + p.para + ' em ' + p.g);
      for (const e of p.ef || []) if (!EFEITOS[e.k] || !!EFEITOS[e.k].bom === noInimigo) ruim('passiva: ' + e.k + ' não existe ou vai para o lado errado');
    }
  }
  return r;
}

/* ---------- quanto cada melhoria rende ---------- */
/* Garra (4) + Olho Vivo (2), heroicas de 6 estrelas */
function runasDeTeste(on, rnd) {
  const m = { 2: 'atk%', 4: 'critd', 6: 'atk%' };
  return [1, 2, 3, 4, 5, 6].map(s => ({ ...geraRuna({ i: s, k: s < 5 ? 'garra' : 'olhovivo', s, e: 6, r: 3, m: m[s], x: 0 }, rnd), on }));
}
function medeMelhorias(ids = ['nv_cavaleiro_fogo', 'nv_ninja_fogo'], lutas = 200) {
  const PREF = ['atk%', 'crit', 'critd', 'atk', 'spd', 'hp%', 'hp', 'def%', 'def', 'prec', 'res'];
  return ids.map(id => {
    const rnd = semente(5), f0 = { i: 1, id, lv: 40, desp: 1 };
    const zero = runasDeTeste(1, rnd);
    let cheias = zero;
    for (let i = 0; i < 15; i++) cheias = cheias.map(r => melhora(r, rnd).item);
    /* grind heroico em todo secundário que aceita; gema heroica no pior secundário de cada runa */
    const lapida = r => r.sub.reduce((x, s, i) => aplicaPedra(x, { t: 'grind', k: r.k, a: s.a, r: 3 }, i) || x, r);
    const engasta = r => {
      const pior = r.sub.map((s, i) => [PREF.indexOf(s.a), i]).sort((a, b) => b[0] - a[0])[0];
      const a = PREF.find(p => podePedra(r, { t: 'gema', k: r.k, a: p, r: 3 }, pior[1]).ok);
      return PREF.indexOf(a) < pior[0] ? lapida(aplicaPedra(r, { t: 'gema', k: r.k, a, r: 3 }, pior[1])) : r;
    };
    const artes = ['arma', 'reliquia'].map((t, i) => ({ ...geraArte({ i: 50 + i, t, e: 6, r: 3, n: 15, m: t === 'arma' ? 'atk%' : 'hp%' }, rnd), on: 1 }));
    const lap = cheias.map(lapida), gem = lap.map(engasta), top = [habMax(id, 0), habMax(id, 1)];
    const passos = [
      ['sem runa', [], [], [0, 0]], ['6 runas +0', zero, [], [0, 0]], ['6 runas +15', cheias, [], [0, 0]], ['com grind', lap, [], [0, 0]],
      ['com gema', gem, [], [0, 0]], ['1ª habilidade no máximo', gem, [], [top[0], 0]], ['2ª habilidade no máximo', gem, [], top], ['arma e relíquia +15', gem, artes, top]
    ];
    /* fase de medir: duas ondas de duas feras de defesa do mesmo elemento, que quase não batem */
    const alvoId = Object.keys(FERAS).find(x => FERAS[x].el === FERAS[id].el && FERAS[x].papel === 'defesa') || 'nv_cavaleiro_luz';
    const onda = [1, 2].map(() => ({ id: alvoId, lv: 40, vidaX: 1.2, atkX: .06 }));
    let antes = null;
    return { id, linhas: passos.map(([passo, runas, arts, hab]) => {
      const f = { ...f0, hab }, S = { runas, artes: arts }, a = atributos(f, S).total, d = previaDano(f, S), s = simula([f], [onda, onda], S, lutas, semente(9));
      const cd = Math.max(2, habNivel(id, 1, hab[1]).cd - 1), porTurno = (d[0].medio * cd + d[1].medio) / (cd + 1);   // recarga cd = cd turnos de espera
      const ganho = antes ? +(100 * (porTurno / antes - 1)).toFixed(1) : 0;
      antes = porTurno;
      return { passo, atk: a.atk, hp: a.hp, h1: d[0].medio, h2: d[1].medio, porTurno: Math.round(porTurno), turnos: s.turnos, vitoria: s.vitoria, ganho };
    }) };
  });
}

/* ---------- poder relativo ---------- */
/* cada fera com três companheiras sorteadas da mesma raridade contra quatro sorteadas, nível 40 sem runa */
function medePoder(n = 400, rnd = semente(3)) {
  const r = {}, f = id => ({ id, lv: 40, desp: 1, hab: [0, 0] });
  for (const e of [3, 4, 5]) {
    const ids = Object.keys(FERAS).filter(x => FERAS[x].e === e);
    const outras = (q, fora) => { const xs = ids.filter(x => x !== fora), s = []; while (s.length < q) s.push(xs.splice(Math.floor(rnd() * xs.length), 1)[0]); return s; };
    r[e] = ids.map(id => {
      let v = 0;
      for (let i = 0; i < n; i++) {
        const meu = [id, ...outras(3, id)].map(f), dele = outras(4, id).map(f);
        /* metade das lutas do outro lado, para o empate de velocidade não favorecer ninguém */
        if (i % 2 ? simulaLuta(meu, [dele], {}, rnd).venceu : !simulaLuta(dele, [meu], {}, rnd).venceu) v++;
      }
      return { id, papel: FERAS[id].papel, v: +(100 * v / n).toFixed(1) };
    }).sort((a, b) => b.v - a.v);
  }
  return r;
}
