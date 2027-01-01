/* Farol das Feras: runas, artefatos e pedras. Funções puras: devolvem cópia nova e não alteram a entrada.
   RUNA  { i, k, s:1..6, e:1..6, r:0..4, n:0..15, m:[atr, valor], x:[atr, valor]|null, sub:[{ a, v, g, j }], on }
   ARTE  { i, t:'arma'|'reliquia', r, e, n, m:[atr, valor], sub:[{ a, v }], on }
   PEDRA { i, t:'grind'|'gema', k:conjunto, a:atributo, r }
   Percentuais são fração: .12 = 12%. */

/* n: nome; pct: 1 se é percentual; max: principal no máximo (6 estrelas, +15); sub: [menor, maior] de cada sorteio;
   em runa o sorteio dá número inteiro, com a mesma chance para cada valor. Velocidade e percentuais valem igual em qualquer estrela; vida, ataque e
   defesa sem % seguem as estrelas (o valor aqui é o de 6 estrelas). Para mudar a sorte dos secundários, basta mexer nesta coluna.
   grind e gema: valor da pedra lendária (sem grind = grind não existe para o atributo). curto: nome para telas pequenas */
const ATRS = {
  'hp':    { n: 'vida',            curto: 'VIDA', pct: 0, max: 800, sub: [140, 200], grind: 220, gema: 280 },
  'atk':   { n: 'ataque',          curto: 'ATQ',  pct: 0, max: 110, sub: [18, 26],   grind: 28,  gema: 36 },
  'def':   { n: 'defesa',          curto: 'DEF',  pct: 0, max: 45,  sub: [7, 10],    grind: 12,  gema: 14 },
  'hp%':   { n: 'vida',            curto: 'VIDA', pct: 1, max: .42, sub: [.07, .1], grind: .09, gema: .13 },
  'atk%':  { n: 'ataque',          curto: 'ATQ',  pct: 1, max: .42, sub: [.07, .1], grind: .09, gema: .13 },
  'def%':  { n: 'defesa',          curto: 'DEF',  pct: 1, max: .42, sub: [.07, .1], grind: .09, gema: .13 },
  'spd':   { n: 'velocidade',      curto: 'VEL',  pct: 0, max: 30,  sub: [4, 5],     grind: 5,   gema: 7 },
  'crit':  { n: 'chance de crítico', curto: 'CRÍT', pct: 1, max: .36, sub: [.07, .1], gema: .13 },
  'critd': { n: 'dano crítico',    curto: 'D.CRÍT', pct: 1, max: .5, sub: [.07, .1], gema: .13 },
  'prec':  { n: 'precisão',        curto: 'PREC', pct: 1, max: .5,  sub: [.07, .1], gema: .13 },
  'res':   { n: 'resistência',     curto: 'RES',  pct: 1, max: .5,  sub: [.07, .1], gema: .13 },
  /* só em conjuntos */
  'spd%':  { n: 'velocidade',      curto: 'VEL',  pct: 1 },
  /* só em armas e relíquias */
  'dano1': { n: 'dano da 1ª habilidade', curto: 'DANO 1ª', pct: 1, arte: 1, sub: [.04, .07] },
  'dano2': { n: 'dano da 2ª e da 3ª habilidade', curto: 'DANO 2ª e 3ª', pct: 1, arte: 1, sub: [.04, .07] },
  'dreno': { n: 'dano vira vida',  curto: 'DRENO', pct: 1, arte: 1, sub: [.02, .04] },
  'cura':  { n: 'cura feita',      curto: 'CURA', pct: 1, arte: 1, sub: [.04, .07] },
  'chefe': { n: 'dano em chefes',  curto: 'CHEFE', pct: 1, arte: 1, sub: [.04, .07] },
  'vs_fogo':      { n: 'dano contra fogo',      curto: 'x FOGO', pct: 1, arte: 1, sub: [.05, .08] },
  'vs_agua':      { n: 'dano contra água',      curto: 'x ÁGUA', pct: 1, arte: 1, sub: [.05, .08] },
  'vs_vento':     { n: 'dano contra vento',     curto: 'x VENTO', pct: 1, arte: 1, sub: [.05, .08] },
  'vs_luz':       { n: 'dano contra luz',       curto: 'x LUZ', pct: 1, arte: 1, sub: [.05, .08] },
  'vs_escuridao': { n: 'dano contra escuridão', curto: 'x ESCUR.', pct: 1, arte: 1, sub: [.05, .08] },
  'menos_fogo':      { n: 'dano recebido de fogo',      curto: '- FOGO', pct: 1, arte: 1, menos: 1, sub: [.04, .07] },
  'menos_agua':      { n: 'dano recebido de água',      curto: '- ÁGUA', pct: 1, arte: 1, menos: 1, sub: [.04, .07] },
  'menos_vento':     { n: 'dano recebido de vento',     curto: '- VENTO', pct: 1, arte: 1, menos: 1, sub: [.04, .07] },
  'menos_luz':       { n: 'dano recebido de luz',       curto: '- LUZ', pct: 1, arte: 1, menos: 1, sub: [.04, .07] },
  'menos_escuridao': { n: 'dano recebido de escuridão', curto: '- ESCUR.', pct: 1, arte: 1, menos: 1, sub: [.04, .07] }
};

/* mod: atributos. ef: efeito especial lido por combate.js, com força v (soma quando o conjunto se repete) */
const CONJUNTOS = {
  garra:     { n: 'Garra',        pede: 4, mod: { 'atk%': .3 },  d: '+30% de ataque.' },
  ventania:  { n: 'Ventania',     pede: 4, mod: { 'spd%': .22 }, d: '+22% de velocidade.' },
  trovoada:  { n: 'Trovoada',     pede: 4, mod: { critd: .4 },   d: '+40% de dano crítico.' },
  mare:      { n: 'Maré Cheia',   pede: 4, ef: 'dreno', v: .25,  d: '25% do dano causado vira vida.' },
  eco:       { n: 'Eco',          pede: 4, ef: 'extra', v: .22,  d: '22% de chance de jogar outro turno em seguida. Pode emendar mais de um, cada vez mais difícil.' },
  relampago: { n: 'Relâmpago',    pede: 4, ef: 'atordoa', v: .22, d: '22% de chance de atordoar por 1 turno quem você atacar. O alvo ainda pode resistir. Não funciona em chefes nem em golpe de raspão.' },
  coracao:   { n: 'Coração',      pede: 2, mod: { 'hp%': .16 },  d: '+16% de vida.' },
  rochedo:   { n: 'Rochedo',      pede: 2, mod: { 'def%': .18 }, d: '+18% de defesa.' },
  olhovivo:  { n: 'Olho Vivo',    pede: 2, mod: { crit: .12 },   d: '+12% de chance de crítico.' },
  mira:      { n: 'Mira',         pede: 2, mod: { prec: .2 },    d: '+20% de precisão.' },
  calmaria:  { n: 'Calmaria',     pede: 2, mod: { res: .2 },     d: '+20% de resistência.' },
  concha:    { n: 'Concha',       pede: 2, ef: 'escudo', v: .15, d: 'Começa a batalha com escudo de 15% da vida por 3 turnos.' },
  espinho:   { n: 'Espinho',      pede: 2, ef: 'contra', v: .16, d: '16% de chance de contra-atacar ao ser atacado, com 70% do ataque. Quem está sem ação não contra-ataca.' },
  aurora:    { n: 'Aurora',       pede: 2, ef: 'imune', v: 1,    d: 'Começa a batalha imune a efeitos ruins por 1 turno.' }
};

const RARIDADES = ['Comum', 'Mágica', 'Rara', 'Heroica', 'Lendária'];
const NIVEL_MAX_ITEM = 15;

const {
  geraRuna, geraArte, geraPedra, melhora, tentaMelhora, chanceMelhora, custoMelhora, previaMelhora, aplicaPedra, podePedra, valorPedra, faixaPedra,
  chancesSub, podeReavaliar, reavalia, somaEquip, nota, vende, textoAtr
} = (() => {
  const PCT = ['hp%', 'atk%', 'def%'];
  const PRINCIPAL = { 1: ['atk'], 2: ['spd', ...PCT], 3: ['def'], 4: ['crit', 'critd', ...PCT], 5: ['hp'], 6: ['prec', 'res', ...PCT] };
  const PRINCIPAL_ARTE = { arma: ['atk', 'atk%'], reliquia: ['hp', 'hp%', 'def%'] };
  const SUB_RUNA = Object.keys(ATRS).filter(a => ATRS[a].gema);
  const SUB_GRIND = SUB_RUNA.filter(a => ATRS[a].grind);
  const SUB_ARTE = Object.keys(ATRS).filter(a => ATRS[a].arte);
  /* chance de cada secundário em runa: o peso dividido pela soma dos que ainda podem sair. Os fixos saem mais; velocidade e crítico, menos */
  const PESO_SUB = { hp: 12, atk: 12, def: 12, 'hp%': 10, 'atk%': 10, 'def%': 10, spd: 8, crit: 8, critd: 8, prec: 10, res: 10 };
  /* o encaixe 1 (ataque) não sorteia defesa, e o 3 (defesa) não sorteia ataque. Runa antiga que já tem continua como está */
  const FORA_SUB = { 1: ['def', 'def%'], 3: ['atk', 'atk%'] };
  /* sorte de cada passo de melhoria, de +0 a +14. O custo dos passos com risco é menor na mesma medida: na média, chegar ao +15 custa igual */
  const SORTE_NIVEL = [1, 1, 1, 1, 1, 1, .9, .85, .8, .75, .7, .65, .6, .55, .5];
  const ESTRELA = [0, .45, .54, .64, .75, .87, 1];        // força do item por estrelas
  const FORCA_PEDRA = [.4, .52, .65, .82, 1];             // força da pedra por raridade
  const PESO_RARO = [40, 32, 18, 8, 2];
  const MARCOS = [3, 6, 9, 12];
  const FATOR_ARTE = .5;                                  // principal da arte vale metade do da runa

  const copia = o => JSON.parse(JSON.stringify(o));
  const arruma = (a, v) => ATRS[a].pct ? Math.max(.01, Math.round(v * 100) / 100) : Math.max(1, Math.round(v));
  const milesimo = v => Math.round(v * 1000) / 1000;
  const um = (xs, rnd) => xs[Math.floor(rnd() * xs.length)];
  const porPeso = (xs, rnd) => { let x = rnd() * xs.reduce((s, a) => s + PESO_SUB[a], 0); for (const a of xs) if ((x -= PESO_SUB[a]) < 0) return a; return xs[xs.length - 1]; };
  const subsLivres = runa => SUB_RUNA.filter(a => !usados(runa).includes(a) && !(FORA_SUB[runa.s] || []).includes(a));

  function sorteiaRaro(pesos, rnd) {
    let x = rnd() * pesos.reduce((a, c) => a + c, 0);
    for (let r = 0; r < pesos.length; r++) if ((x -= pesos[r]) < 0) return r;
    return 0;
  }

  const ehArte = item => !!item.t;
  function valorPrincipal(item, n) {
    const a = item.m[0], max = ATRS[a].max * ESTRELA[item.e] * (ehArte(item) ? FATOR_ARTE : 1);
    const v = max * (n >= NIVEL_MAX_ITEM ? 1 : .2 + .048 * n);   // o +15 salta de 87% para 100%
    return ATRS[a].pct ? milesimo(v) : Math.max(1, Math.round(v));
  }
  const sorteiaSub = (a, e, rnd) => {
    const [x, y] = ATRS[a].sub, A = ATRS[a];
    if (!A.arte) { const k = A.pct ? 100 : a === 'spd' ? 1 : ESTRELA[e], p = Math.round(x * k), q = Math.round(y * k), v = p + Math.floor(rnd() * (q - p + 1)); return A.pct ? v / 100 : Math.max(1, v); }
    return arruma(a, (x + (y - x) * rnd()) * ESTRELA[e]);
  };
  const usados = item => [item.m[0], ...(item.x ? [item.x[0]] : []), ...item.sub.map(s => s.a)];
  function novoSub(item, rnd) {
    const ja = usados(item), a = ehArte(item) ? um(SUB_ARTE.filter(x => !ja.includes(x)), rnd) : porPeso(subsLivres(item), rnd);
    const v = sorteiaSub(a, item.e, rnd);
    return ehArte(item) ? { a, v } : { a, v, g: 0 };
  }
  function nasce(item, n, rnd) {
    item.m[1] = valorPrincipal(item, 0);
    while (item.sub.length < item.r) item.sub.push(novoSub(item, rnd));
    for (let i = 0; i < (n || 0); i++) item = melhora(item, rnd).item;
    return item;
  }

  /* op: tudo opcional. { i, k ou conjuntos:[..], s, e, r ou pesos:[5 pesos], n, m:atributo do principal, x:0 sem inato } */
  function geraRuna(op = {}, rnd = Math.random) {
    const s = op.s || 1 + Math.floor(rnd() * 6);
    const runa = {
      i: op.i || 0, k: op.k || um(op.conjuntos || Object.keys(CONJUNTOS), rnd), s, e: op.e || 1 + Math.floor(rnd() * 6),
      r: op.r !== undefined ? op.r : sorteiaRaro(op.pesos || PESO_RARO, rnd), n: 0,
      m: [PRINCIPAL[s].includes(op.m) ? op.m : um(PRINCIPAL[s], rnd), 0], x: null, sub: [], on: 0
    };
    if (op.x !== 0 && rnd() < .25) {
      const a = porPeso(subsLivres(runa), rnd);
      runa.x = [a, sorteiaSub(a, runa.e, rnd)];
    }
    return nasce(runa, op.n, rnd);
  }
  /* op: { i, t, e, r ou pesos, n, m } */
  function geraArte(op = {}, rnd = Math.random) {
    const t = op.t || um(['arma', 'reliquia'], rnd);
    const arte = {
      i: op.i || 0, t, r: op.r !== undefined ? op.r : sorteiaRaro(op.pesos || PESO_RARO, rnd), e: op.e || 1 + Math.floor(rnd() * 6), n: 0,
      m: [PRINCIPAL_ARTE[t].includes(op.m) ? op.m : um(PRINCIPAL_ARTE[t], rnd), 0], sub: [], on: 0
    };
    return nasce(arte, op.n, rnd);
  }
  /* op: { i, t, k ou conjuntos, a, r ou pesos } */
  function geraPedra(op = {}, rnd = Math.random) {
    const t = op.t || (op.a && !ATRS[op.a].grind ? 'gema' : um(['grind', 'gema'], rnd)), pode = t === 'grind' ? SUB_GRIND : SUB_RUNA;
    return { i: op.i || 0, t, k: op.k || um(op.conjuntos || Object.keys(CONJUNTOS), rnd),
      a: pode.includes(op.a) ? op.a : um(pode, rnd), r: op.r !== undefined ? op.r : sorteiaRaro(op.pesos || PESO_RARO, rnd) };
  }

  /* ---------- melhoria; custo em centelhas ---------- */
  const chanceMelhora = item => item.n >= NIVEL_MAX_ITEM ? 0 : SORTE_NIVEL[item.n];
  function custoMelhora(item) {
    if (item.n >= NIVEL_MAX_ITEM) return 0;
    return Math.round(item.e * (6 + item.n * 3) * (1 + .1 * item.r) * SORTE_NIVEL[item.n] / 5) * 5;
  }
  /* no marco, runa com menos de 4 secundários ganha um novo e, com 4, melhora um deles. Em armas e relíquias, os que nasceram com a
     raridade melhoram antes de surgir um novo */
  const marcoGanha = (item, n) => item.sub.length < 4 && (!ehArte(item) || MARCOS.indexOf(n) >= item.r);

  function melhora(item, rnd = Math.random) {
    if (item.n >= NIVEL_MAX_ITEM) return { ok: false, item: copia(item), custo: 0, ganhou: null };
    const novo = copia(item), custo = custoMelhora(item);
    let ganhou = null;
    novo.n++;
    novo.m[1] = valorPrincipal(novo, novo.n);
    if (MARCOS.includes(novo.n)) {
      if (marcoGanha(novo, novo.n) || !novo.sub.length) {
        const s = novoSub(novo, rnd);
        novo.sub.push(s);
        ganhou = { tipo: 'novo', a: s.a, v: s.v };
      } else {
        const s = um(novo.sub, rnd), v = sorteiaSub(s.a, novo.e, rnd);
        s.v = ATRS[s.a].pct ? milesimo(s.v + v) : s.v + v;
        ganhou = { tipo: 'melhora', a: s.a, v };
      }
    }
    return { ok: true, item: novo, custo, ganhou };
  }
  /* a tentativa do jogador: pode falhar. Falhou: gasta as centelhas, e a peça fica como estava, sem perder nível.
     melhora() sobe com certeza e serve para gerar peça já melhorada */
  function tentaMelhora(item, rnd = Math.random) {
    if (item.n < NIVEL_MAX_ITEM && rnd() >= chanceMelhora(item)) return { ok: true, falhou: true, item: copia(item), custo: custoMelhora(item), ganhou: null };
    return melhora(item, rnd);
  }
  /* { custo, n, antes, depois, marco } ou null no nível máximo; antes/depois: valor do principal */
  function previaMelhora(item) {
    if (item.n >= NIVEL_MAX_ITEM) return null;
    const n = item.n + 1;
    return { custo: custoMelhora(item), chance: chanceMelhora(item), n, a: item.m[0], antes: item.m[1], depois: valorPrincipal(item, n),
      marco: n === NIVEL_MAX_ITEM ? 'O atributo principal dá um salto.' : !MARCOS.includes(n) ? '' :
        marcoGanha(item, n) || !item.sub.length ? 'Ganha um atributo secundário novo.' : 'Melhora um dos atributos secundários.' };
  }

  /* para a tela: a chance de cada secundário novo nesta runa, do jeito que ela está: [{ a, p, de, ate }] */
  function chancesSub(runa) {
    const l = subsLivres(runa), t = l.reduce((s, a) => s + PESO_SUB[a], 0);
    return l.map(a => ({ a, p: PESO_SUB[a] / t, de: ATRS[a].pct || a === 'spd' ? ATRS[a].sub[0] : Math.max(1, Math.round(ATRS[a].sub[0] * ESTRELA[runa.e])), ate: ATRS[a].pct || a === 'spd' ? ATRS[a].sub[1] : Math.max(1, Math.round(ATRS[a].sub[1] * ESTRELA[runa.e])) }));
  }

  /* ---------- reavaliar: sorteia de novo todos os secundários e todos os aumentos ---------- */
  /* ficam: encaixe, conjunto, estrelas, raridade, nível, principal e o atributo de nascença. Saem: secundários, grinds e gema */
  const podeReavaliar = runa => !runa.s ? 'Só runas podem ser reavaliadas.' : runa.n < 12 ? 'A runa precisa estar em +12.' : runa.tr ? 'A runa está protegida.' : '';
  function reavalia(runa, rnd = Math.random) {
    if (podeReavaliar(runa)) return null;
    const nova = copia(runa); nova.sub = [];
    while (nova.sub.length < nova.r) nova.sub.push(novoSub(nova, rnd));
    for (const n of MARCOS) if (n <= nova.n) {
      if (nova.sub.length < 4) nova.sub.push(novoSub(nova, rnd));
      else { const s = um(nova.sub, rnd), v = sorteiaSub(s.a, nova.e, rnd); s.v = ATRS[s.a].pct ? milesimo(s.v + v) : s.v + v; }
    }
    return nova;
  }

  /* ---------- pedras ---------- */
  /* a pedra sorteia o valor na hora de usar, entre o menor e o maior da raridade dela. valorPedra: o maior */
  const faixaPedra = p => { const z = valorPedra(p); return [arruma(p.a, z * .7), z]; };
  function sorteiaPedra(p, rnd) {
    const [x, y] = faixaPedra(p), k = ATRS[p.a].pct ? 100 : 1, a = Math.round(x * k), z = Math.round(y * k);
    return (a + Math.floor(rnd() * (z - a + 1))) / k;
  }
  function valorPedra(p) {
    return arruma(p.a, ATRS[p.a][p.t] * FORCA_PEDRA[p.r]);
  }
  /* { ok, motivo }. indice: posição do secundário */
  function podePedra(runa, p, indice) {
    const nao = motivo => ({ ok: false, motivo }), s = runa.sub[indice];
    if (runa.k !== p.k) return nao('A pedra é do conjunto ' + CONJUNTOS[p.k].n + '.');
    if (!s) return nao('Escolha um atributo secundário.');
    if (p.t === 'grind') {
      if (!ATRS[p.a].grind) return nao('Este atributo não aceita grind.');
      if (runa.n < 12) return nao('A runa precisa estar em +12.');
      if (s.a !== p.a) return nao('Esta pedra só serve para ' + ATRS[p.a].n + (ATRS[p.a].pct ? ' em %.' : '.'));
      if ((s.g || 0) >= valorPedra(p)) return nao('O reforço atual já é igual ou melhor.');
    } else {
      const outra = runa.sub.findIndex(x => x.j);
      if (outra >= 0 && outra !== indice) return nao('Esta runa já tem uma gema em outro atributo.');
      if ([runa.m[0], ...(runa.x ? [runa.x[0]] : []), ...runa.sub.filter((_, i) => i !== indice).map(x => x.a)].includes(p.a))
        return nao('A runa já tem esse atributo.');
      if ((FORA_SUB[runa.s] || []).includes(p.a)) return nao('O encaixe ' + runa.s + ' não aceita ' + ATRS[p.a].n + '.');
      if (s.a === p.a && s.v + (s.g || 0) >= valorPedra(p)) return nao('O valor atual já é igual ou melhor.');
    }
    return { ok: true, motivo: '' };
  }
  /* devolve a runa nova, ou null se a pedra não serve */
  function aplicaPedra(runa, p, indice, rnd = Math.random) {
    if (!podePedra(runa, p, indice).ok) return null;
    const nova = copia(runa), v = sorteiaPedra(p, rnd), s = nova.sub[indice];
    /* grind nunca piora o que já havia. A gema guarda o que saiu (h), do mais novo para o mais velho, e pode ser trocada por outra gema */
    if (p.t === 'grind') s.g = Math.max(s.g || 0, v);
    else nova.sub[indice] = { a: p.a, v, g: 0, j: 1, h: [[s.a, s.v], ...(s.h || [])].slice(0, 4) };
    return nova;
  }

  /* ---------- soma ---------- */
  /* base: { hp, atk, def, spd, crit, critd, prec, res }. mod: frações extras (passiva), nas mesmas chaves de ATRS.
     especiais: { dreno, extra, contra, escudo, imune, atordoa, dano1, dano2, cura, chefe, vs_*, menos_* } */
  function somaEquip(base, runas, artes, mod) {
    const soma = {}, especiais = {}, conta = {};
    const por = (a, v) => {
      const onde = ATRS[a] && !ATRS[a].arte ? soma : especiais;
      onde[a] = milesimo((onde[a] || 0) + v);
    };
    for (const r of runas || []) {
      por(...r.m);
      if (r.x) por(...r.x);
      for (const s of r.sub) por(s.a, s.v + (s.g || 0));
      conta[r.k] = (conta[r.k] || 0) + 1;
    }
    for (const x of artes || []) { por(...x.m); for (const s of x.sub) por(s.a, s.v); }
    const conjuntos = Object.keys(conta).filter(k => CONJUNTOS[k]).map(k => {
      const c = CONJUNTOS[k], vezes = Math.floor(conta[k] / c.pede);
      if (vezes) {
        for (const a in c.mod || {}) por(a, c.mod[a] * vezes);
        if (c.ef) especiais[c.ef] = milesimo((especiais[c.ef] || 0) + c.v * vezes);
      }
      return { k, n: c.n, d: c.d, tem: conta[k], pede: c.pede, vezes };
    });
    for (const a in mod || {}) por(a, mod[a]);

    const total = {}, bonus = {};
    for (const a of ['hp', 'atk', 'def', 'spd']) {
      total[a] = Math.max(1, Math.round(base[a] * (1 + (soma[a + '%'] || 0)) + (soma[a] || 0)));
      bonus[a] = total[a] - base[a];
    }
    for (const a of ['crit', 'critd', 'prec', 'res']) {
      total[a] = milesimo(base[a] + (soma[a] || 0));
      if (a !== 'critd') total[a] = Math.min(1, total[a]);
      bonus[a] = milesimo(total[a] - base[a]);
    }
    return { total, bonus, conjuntos, especiais };
  }

  /* ---------- outros ---------- */
  /* 0 a 100: 35% pelo principal e estrelas, 65% pelos secundários (8 sorteios máximos = 100) */
  function nota(item) {
    const max = ATRS[item.m[0]].max * (ehArte(item) ? FATOR_ARTE : 1);
    let s = item.x ? item.x[1] / ATRS[item.x[0]].sub[1] : 0;
    for (const x of item.sub) s += (x.v + (x.g || 0)) / ATRS[x.a].sub[1];
    return Math.min(100, Math.round(35 * item.m[1] / max + 65 * Math.min(1, s / 8)));
  }
  const vende = item => {
    let gasto = 0;
    for (let n = 0; n < item.n; n++) gasto += custoMelhora({ ...item, n });
    return Math.round((item.e * 8 * (1 + item.r * .6) + gasto * .4) / 5) * 5;
  };
  function textoAtr(a, v) {
    const x = ATRS[a], num = x.pct ? String(Math.round(v * 1000) / 10).replace('.', ',') + '%' : String(Math.round(v));
    return (x.menos ? '-' : '+') + num + ' de ' + x.n.replace('dano vira vida', 'dreno de vida');
  }

  return { geraRuna, geraArte, geraPedra, melhora, tentaMelhora, chanceMelhora, custoMelhora, previaMelhora, aplicaPedra, podePedra, valorPedra, faixaPedra,
    chancesSub, podeReavaliar, reavalia,
    somaEquip, nota, vende, textoAtr };
})();
