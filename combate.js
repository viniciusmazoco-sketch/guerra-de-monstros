/* Farol das Feras: atributos, dano e motor de batalha. Nada aqui mexe na tela.
   Usa FERAS e HABS (bestiario.js) e somaEquip (equip.js).

   Uso na tela:
     const b = { us: [...aliados, ...inimigos] };
     mostra(comeca(b));                       // auras, escudos e passivas de início (sem isto, saem no 1º inicio)
     const u = proximo(b), i = inicio(b, u);  // i.ev e i.perde
     if (!i.perde) mostra(agir(b, u, s, alvo));
     mostra(fim(b, u));
     proximaOnda(b, novosInimigos);           // quando a onda cair; o que as passivas fizerem sai no próximo inicio
   b.rnd (opcional): função de sorteio, para repetir uma luta igual. */

/* bom: 1 ajuda, 0 atrapalha. peso: quanto a IA valoriza. */
const EFEITOS = {
  ataque:    { n: 'Ataque alto', bom: 1, peso: 16, d: '+35% de ataque.' },
  defesa:    { n: 'Defesa alta', bom: 1, peso: 12, d: '+50% de defesa.' },
  pressa:    { n: 'Rápido', bom: 1, peso: 14, d: '+30% de velocidade.' },
  escudo:    { n: 'Escudo', bom: 1, peso: 12, d: 'Absorve dano antes da vida.' },
  regenera:  { n: 'Regenerando', bom: 1, peso: 11, d: 'Cura 8% da vida por turno.' },
  imune:     { n: 'Imune', bom: 1, peso: 10, d: 'Não recebe efeitos ruins.' },
  queima:    { n: 'Queimando', bom: 0, peso: 11, d: 'Perde 6% da vida por turno (2% em chefes).' },
  veneno:    { n: 'Envenenado', bom: 0, peso: 9, d: 'Perde 3% da vida por turno a cada dose, até 4 doses (1% por dose em chefes). Dose nova soma e renova o tempo.' },
  quebra:    { n: 'Defesa quebrada', bom: 0, peso: 15, d: '-50% de defesa.' },
  fraco:     { n: 'Ataque fraco', bom: 0, peso: 13, d: '-35% de ataque.' },
  lento:     { n: 'Lento', bom: 0, peso: 12, d: '-30% de velocidade.' },
  gelo:      { n: 'Congelado', bom: 0, peso: 24, d: 'Perde a vez.' },
  atordoa:   { n: 'Atordoado', bom: 0, peso: 24, d: 'Perde a vez.' },
  sono:      { n: 'Dormindo', bom: 0, peso: 19, d: 'Perde a vez. Acorda se levar um golpe.' },
  semcura:   { n: 'Sem cura', bom: 0, peso: 7, d: 'Não pode ser curado.' },
  marca:     { n: 'Marcado', bom: 0, peso: 13, d: 'Recebe 25% a mais de dano.' },
  invencivel: { n: 'Invencível', bom: 1, peso: 20, d: 'Não perde vida.' },
  casca:     { n: 'Casca', bom: 1, peso: 0, d: 'Cada golpe quebra uma camada e tira só 20% do dano. Habilidade de vários golpes quebra mais depressa.' },
  esquece:   { n: 'Esquecido', bom: 0, peso: 13, d: 'As passivas dele não funcionam.' },
  provoca:   { n: 'Provocado', bom: 0, peso: 15, d: 'No próximo turno só pode atacar quem o provocou, e só com a habilidade 1.' }
};

/* boneco de treino das prévias de dano: fera média de 4 estrelas no nível 40, elemento neutro */
const ALVO_PADRAO = { n: 'Boneco de treino', el: 'neutro', hp: 3500, def: 140, marca: false, chefe: false, esp: {} };
const NIVEL_MAX = 40;

const {
  atributos, poderDe, calculaDano, previaDano, habNivel, habProxima, habMax, habNiveis, criaUnidade, relacao, comeca, proximo, fila,
  inicio, agir, fim, escolhe, alvosValidos, proximaOnda, simulaLuta, simula, vivos, tem, valor, cdDe, provocadoPor, previsao
} = (() => {
  const VENCE = { agua: 'fogo', fogo: 'vento', vento: 'agua', luz: 'escuridao', escuridao: 'luz' };
  const PERDE_VEZ = ['gelo', 'atordoa', 'sono'];
  const RASPAO = .35, FORCA_RASPAO = .7;   // em desvantagem de elemento: golpe de raspão não tem crítico, tira 30% menos e não passa efeito ruim
  const EMENDA = .45;          // cada turno extra seguido tem 45% da chance do anterior
  const CANSA = 120;           // a partir deste turno todo dano cresce e a cura encolhe, para a luta acabar
  const TURNOS_ESCUDO = 3;     // duração do escudo dado por passiva ou conjunto
  const DOSES = 4;             // máximo de doses de veneno na mesma fera
  const LIMITE = 400;
  const RESERVA = 6;           // quanto a terceira precisa render a mais, em "por cento de vida", para o automático gastar
  const RITMO = 1.75;          // peso geral do dano: maior = lutas mais curtas e atacantes mais fortes perante curandeiros

  const limita = (v, a, z) => Math.max(a, Math.min(z, v));
  const lista = x => !x ? [] : Array.isArray(x) ? x : [x];
  const sorteio = b => (b.rnd || Math.random)();
  const sorte = (b, ch) => ch === undefined || sorteio(b) < ch;
  const perdeVez = u => u.st.some(s => PERDE_VEZ.includes(s.k));
  /* casca só sai com golpes: não é tirada nem roubada */
  const tiravel = u => u.st.find(s => EFEITOS[s.k].bom && s.k !== 'casca');
  const ehAtaque = h => h.alvo === 'um' || h.alvo === 'todos';

  const relacao = (a, d) => VENCE[a] === d ? 1 : VENCE[d] === a ? -1 : 0;
  const tem = (u, k) => u.st.some(s => s.k === k);
  /* quem está provocando u agora, ou null */
  const provocadoPor = u => { const s = u.st.find(x => x.k === 'provoca'); return s && s.por && s.por.hp > 0 ? s.por : null; };
  const vivos = (b, lado) => b.us.filter(u => u.lado === lado && u.hp > 0);
  const cdDe = (u, s = 1) => Math.max(2, u.h[s].cd - (u.desp ? 1 : 0));

  /* ---------- habilidades com nível ---------- */
  /* qual: 0 ou 'h1', 1 ou 'h2', 2 ou 'h3' (só feras de 4 e 5 estrelas). nivel: quantos degraus de up já aplicados (0 = como nasceu) */
  const habBase = (id, qual) => HABS[id][['h1', 'h2', 'h3'][qual] || qual];
  const habQuais = id => HABS[id].h3 ? [0, 1, 2] : [0, 1];
  /* níveis das habilidades no tamanho certo da fera: registro antigo, com 2 números, ganha o terceiro em 0 */
  const habNiveis = (id, hab) => habQuais(id).map(q => hab && hab[q] || 0);
  const habMax = (id, qual) => ((habBase(id, qual) || {}).up || []).length;
  const milesimo = v => Math.round(v * 1000) / 1000;

  function habNivel(id, qual, nivel) {
    const base = habBase(id, qual), up = (base.up || []).slice(0, nivel || 0);
    if (!up.length) return base;
    const s = { dano: 0, ch: 0, cd: 0, cura: 0, barra: 0 };
    for (const p of up) for (const k in p) s[k] = (s[k] || 0) + p[k];
    const h = { ...base };
    if (h.m) h.m = milesimo(h.m * (1 + s.dano));
    if (h.bonus) h.bonus = { ...h.bonus, m: milesimo(h.bonus.m * (1 + s.dano)) };
    for (const k of ['cura', 'drena', 'revive']) if (h[k]) h[k] = milesimo(h[k] * (1 + s.cura));
    if (s.ch) h.ef = lista(h.ef).map(e => e.ch === undefined ? e : { ...e, ch: Math.min(1, milesimo(e.ch + s.ch)) });
    if (s.barra && h.barra) h.barra = milesimo(h.barra + s.barra);
    if (s.cd && h.cd) h.cd = Math.max(2, h.cd + s.cd);
    if (id.startsWith('nv_') && globalThis.textoHab) h.d = globalThis.textoHab(h);   // o texto acompanha o nível
    return h;
  }
  /* próximo degrau, para mostrar antes de gastar; null no nível máximo */
  function habProxima(id, qual, nivel) {
    const p = (habBase(id, qual).up || [])[nivel || 0];
    if (!p) return null;
    const pc = v => '+' + Math.round(v * 100) + '%', t = [];
    if (p.dano) t.push(pc(p.dano) + ' de dano');
    if (p.ch) t.push(pc(p.ch) + ' de chance do efeito');
    if (p.cura) t.push(pc(p.cura) + ' de cura');
    if (p.barra) t.push(pc(p.barra) + ' da barra de turno');
    if (p.cd) t.push(p.cd + ' turno de recarga');
    return { texto: t.join(' e '), antes: habNivel(id, qual, nivel || 0), depois: habNivel(id, qual, (nivel || 0) + 1) };
  }

  /* ---------- atributos: único cálculo ---------- */
  /* f: { i, id, lv, desp }. S: registro do jogador (usa o que está em f.i) ou, para inimigo, { vidaX, atkX, defX, chefe } */
  function atributos(f, S) {
    const fera = FERAS[f.id], x = S || {}, lv = f.lv - 1, p = HABS[f.id].p;
    const cresce = (1 + .09 * lv) * (f.desp ? 1.2 : 1);
    const base = {
      hp: Math.round(fera.hp * cresce * (x.vidaX || 1)),
      atk: Math.round(fera.atk * cresce * (x.atkX || 1)),
      def: Math.round(fera.def * (1 + .03 * lv) * (f.desp ? 1.15 : 1) * (x.defX || 1)),
      spd: fera.spd + (f.desp ? 6 : 0),
      crit: .15, critd: .5, prec: 0, res: x.chefe ? .4 : .15
    };
    const meus = xs => f.i ? (xs || []).filter(r => r.on === f.i) : [];
    const mod = {};
    if (p && p.g === 'sempre' && p.mod && (p.para || 'si') === 'si' && !p.se)
      for (const k in p.mod) mod[['hp', 'atk', 'def', 'spd'].includes(k) ? k + '%' : k] = p.mod[k];
    return { base, ...somaEquip(base, meus(x.runas), meus(x.artes), mod) };
  }
  const poderDe = a => Math.round(a.hp / 8 + a.atk * (1 + a.crit * a.critd) + a.def + a.spd / 2 + 50 * (a.prec + a.res));

  /* ---------- dano: única fórmula ---------- */
  /* o bônus de dano da 2ª habilidade vale também para a 3ª.
     at: { atk, critd, el, esp }. alvo: { def, el, marca, chefe, esp }. hab: habilidade.
     nivel: degraus de hab.up a aplicar (0 se hab já veio de habNivel). qual: 0, 1, 2 ou null (contra-ataque).
     rel: 1, 0, -1 (calculado se faltar). m: troca a força do golpe. varia: sorte do golpe, .94 a 1.06.
     Devolve o dano de UM golpe, sem arredondar. */
  function calculaDano({ at, alvo, hab, nivel = 0, qual = null, crit = false, rel, m, varia = 1 }) {
    const r = rel === undefined ? relacao(at.el, alvo.el) : rel;
    const ea = at.esp || {}, ed = alvo.esp || {};
    let forca = m === undefined ? hab.m || 0 : m;
    if (nivel) forca *= 1 + (hab.up || []).slice(0, nivel).reduce((s, p) => s + (p.dano || 0), 0);
    const def = alvo.def * (1 - (hab && hab.ignora || 0));
    const extra = 1 + (qual === 0 ? ea.dano1 || 0 : qual > 0 ? ea.dano2 || 0 : 0) + (ea['vs_' + alvo.el] || 0) + (alvo.chefe ? ea.chefe || 0 : 0);
    /* esc: a habilidade também soma parte da vida máxima, da defesa ou da velocidade de quem bate */
    const esc = hab && hab.esc && m !== 0 ? (hab.esc.hp || 0) * (at.max || 0) + (hab.esc.def || 0) * (at.def || 0) + (hab.esc.spd || 0) * (at.spd || 0) : 0;
    return (at.atk * forca + esc * (hab && hab.m ? forca / hab.m : 1)) * RITMO * 100 / (100 + def) * (r > 0 ? 1.35 : r < 0 ? .84 : 1) * (crit ? 1 + at.critd : 1) *
      (alvo.marca ? 1.25 : 1) * (1 - Math.min(.5, alvo.menos || 0)) * extra * Math.max(.3, 1 - (ed['menos_' + at.el] || 0)) * varia;
  }
  /* dano total de cada habilidade (todos os golpes, em um alvo): [{ h, normal, critico, medio }] */
  function previaDano(f, S, alvoPadrao = ALVO_PADRAO) {
    const a = atributos(f, S), at = { atk: a.total.atk, max: a.total.hp, def: a.total.def, spd: a.total.spd, critd: a.total.critd, el: FERAS[f.id].el, esp: a.especiais };
    const rel = relacao(at.el, alvoPadrao.el), chance = Math.min(1, a.total.crit + (rel > 0 ? .15 : 0));
    return habQuais(f.id).map(qual => {
      const h = habNivel(f.id, qual, (f.hab || [])[qual]);
      const d = crit => !ehAtaque(h) ? 0 : calculaDano({ at, alvo: alvoPadrao, hab: h, qual, crit, rel }) * (h.golpes || 1);
      const normal = d(false), critico = d(true);
      return { h, normal: Math.round(normal), critico: Math.round(critico), medio: Math.round(normal + (critico - normal) * chance) };
    });
  }

  let _u = 0;
  function criaUnidade(lado, f, S) {
    const x = S || {}, a = atributos(f, x), t = a.total, hab = habNiveis(f.id, f.hab);
    return {
      k: ++_u, lado, i: f.i || 0, id: f.id, el: FERAS[f.id].el, lv: f.lv, est: f.est || FERAS[f.id].e, desp: !!f.desp, hab, chefe: !!x.chefe,
      max: t.hp, hp: t.hp, atk: t.atk, def: t.def, spd: t.spd, crit: t.crit, critd: t.critd, prec: t.prec, res: t.res,
      base: a.base, lid: HABS[f.id].lider || null, escudo: 0, g: 0, cd: hab.map(() => 0), st: [], esp: a.especiais, pas: [...lista(HABS[f.id].p), ...lista(x.pas)],
      golpe: x.golpe || null, calma: 0, carga: null, tonto: 0,   // golpe anunciado do chefe (ver doChefe)
      linha: x.linha || 0, titulo: x.titulo || '', tam: x.tam || 1,     // chefe de masmorra: título e tamanho para a tela, e a passiva extra acima
      h: hab.map((n, q) => habNivel(f.id, q, n))   // cd: quantos turnos faltam para cada uma
    };
  }

  /* condição da passiva: { vida: '<0.5' } ou { vida: '>0.5' } */
  function vale(u, p) {
    if (!p.se || p.se.vida === undefined) return true;
    const t = String(p.se.vida), n = parseFloat(t.replace(/[<>=]/g, '')), v = u.hp / u.max;
    return t[0] === '>' ? (t[1] === '=' ? v >= n : v > n) : (t[1] === '=' ? v <= n : v < n);
  }

  /* atributo do momento na luta: soma auras vivas, condições e efeitos */
  function valor(b, u, k) {
    let mod = 0, fixo = 0;   // fixo: a passiva "sempre" já somada por atributos(); esquecida, sai da conta
    if (tem(u, 'esquece')) for (const p of u.pas) if (p.g === 'sempre' && p.mod && p.mod[k] && p === HABS[u.id].p && (p.para || 'si') === 'si' && !p.se) fixo += p.mod[k];
    for (const x of b.us) {
      if (x.lado !== u.lado || x.hp <= 0 || tem(x, 'esquece')) continue;
      for (const p of x.pas) {
        if (p.g !== 'sempre' || !p.mod || !p.mod[k]) continue;
        if ((p.para === 'time' || (x === u && (p.se || p !== HABS[x.id].p))) && vale(x, p)) mod += p.mod[k];
      }
    }
    if (k === 'menos') return mod;
    if (k === 'crit' || k === 'critd' || k === 'prec' || k === 'res') return u[k] + mod - fixo;
    let v = (u[k] - (u.base[k] || 0) * fixo) * Math.max(.1, 1 + mod);
    if (k === 'atk') v *= (tem(u, 'ataque') ? 1.35 : 1) * (tem(u, 'fraco') ? .65 : 1);
    if (k === 'def') v *= (tem(u, 'defesa') ? 1.5 : 1) * (tem(u, 'quebra') ? .5 : 1);
    if (k === 'spd') v *= (tem(u, 'pressa') ? 1.3 : 1) * (tem(u, 'lento') ? .7 : 1);
    return v;
  }
  const cansaco = b => 1 + Math.max(0, (b.n || 0) - CANSA) * .03;

  /* ---------- mudanças de estado (sempre com evento) ---------- */
  function tiraEfeito(u, k, ev) {
    u.st = u.st.filter(s => s.k !== k);
    if (k === 'escudo') u.escudo = 0;
    ev.push({ t: 'tira', u, k });
  }
  const chanceResistir = (b, de, u) => limita(valor(b, u, 'res') - valor(b, de, 'prec'), .15, .85);
  const resiste = (b, de, u) => de.lado !== u.lado && sorteio(b) < chanceResistir(b, de, u);

  /* passiva que torna a fera imune a certos efeitos: imuneA: ['gelo'] */
  const naoPega = (u, k) => !tem(u, 'esquece') && u.pas.some(p => p.imuneA && p.imuneA.includes(k));
  function poe(b, de, u, e, ev) {
    if (u.hp <= 0 || !EFEITOS[e.k]) return;
    const n = e.t || 2;
    if (!EFEITOS[e.k].bom && (tem(u, 'imune') || (u.chefe && PERDE_VEZ.includes(e.k)) || naoPega(u, e.k) || resiste(b, de, u))) {
      ev.push({ t: 'resiste', u, chefe: !!(u.chefe && PERDE_VEZ.includes(e.k)) }); gasta(b, u, 'efeitos', 1, ev); return;   // resistido também conta para interromper
    }
    if (e.k === 'escudo') daEscudo(b, u, .15, n, ev);
    else {
      marcaEfeito(b, u, e.k, n, ev);
      if (e.k === 'provoca') u.st.find(s => s.k === 'provoca').por = de;   // a última provocação vale
      if (!EFEITOS[e.k].bom && de.lado !== u.lado) dispara(b, u, 'aoReceberRuim', de, ev);
    }
  }
  function marcaEfeito(b, u, k, n, ev) {
    let s = u.st.find(x => x.k === k);
    if (!s) u.st.push(s = { k, t: 0 });
    const renova = n >= s.t;
    s.t = Math.max(s.t, n);
    if (k === 'veneno') s.doses = Math.min(DOSES, (s.doses || 0) + 1);
    if (k === 'casca') s.doses = n;
    if (b.vez === u && renova) s.novo = 1;    // ganho no próprio turno: não gasta neste turno; um mais curto que o atual não estica
    ev.push({ t: 'efeito', u, k, n: s.t, ...(s.doses ? { doses: s.doses } : {}) });
    if (!EFEITOS[k].bom) gasta(b, u, 'efeitos', 1, ev);
  }
  function daEscudo(b, u, fracao, n, ev) {
    if (u.hp <= 0) return;
    u.escudo = Math.max(u.escudo, Math.round(u.max * fracao));
    marcaEfeito(b, u, 'escudo', n, ev);
    ev.push({ t: 'escudo', u, v: u.escudo });
  }
  const curaFeita = u => 1 + (u.esp.cura || 0);

  function cura(b, u, v, ev) {
    if (u.hp <= 0 || tem(u, 'semcura')) return;
    v = Math.min(u.max - u.hp, Math.round(v / cansaco(b)));
    if (v <= 0) return;
    u.hp += v;
    ev.push({ t: 'cura', u, v, hp: u.hp });
  }
  function mexeBarra(b, de, u, v, ev) {
    if (u.hp <= 0 || !v) return;
    if (v < 0 && resiste(b, de, u)) { ev.push({ t: 'resiste', u }); return; }
    u.g = limita(u.g + v * 100, 0, 100);
    ev.push({ t: 'barra', u, v });
  }
  function volta(b, u, fracao, ev) {
    u.hp = limita(Math.round(u.max * fracao), 1, u.max);
    u.st = []; u.escudo = 0; u.g = 0; u.cd = u.cd.map((c, s) => s ? Math.max(c, 1) : 0);
    ev.push({ t: 'volta', u, hp: u.hp });
  }

  /* devolve quanto o alvo perdeu de verdade (escudo + vida) */
  function fere(b, de, u, v, ev, extra) {
    if (u.hp <= 0) return 0;
    v = Math.max(1, Math.round(v * cansaco(b)));
    if (tem(u, 'invencivel')) { ev.push({ t: 'dano', u, v: 0, hp: u.hp, escudo: u.escudo, crit: false, r: 0, de, golpe: 0, ...extra, nada: 1 }); return 0; }
    const casca = de && u.st.find(s => s.k === 'casca');
    if (de && tem(u, 'sono')) tiraEfeito(u, 'sono', ev);
    if (casca) { v = Math.max(1, Math.round(v * .2)); if (--casca.doses <= 0) tiraEfeito(u, 'casca', ev); }
    const noEscudo = Math.min(u.escudo, v), naVida = Math.min(u.hp, v - noEscudo);
    u.escudo -= noEscudo; u.hp -= naVida;
    ev.push({ t: 'dano', u, v, hp: u.hp, escudo: u.escudo, crit: false, r: 0, de, golpe: 0, ...extra });
    if (u.hp <= 0) cai(b, de, u, ev);
    else {
      if (noEscudo && !u.escudo) tiraEfeito(u, 'escudo', ev);
      gasta(b, u, 'dano', noEscudo + naVida, ev); if (de) gasta(b, u, 'golpes', 1, ev);
    }
    return noEscudo + naVida;
  }
  function cai(b, de, u, ev) {
    const mudo = tem(u, 'esquece');
    u.hp = 0; u.st = []; u.escudo = 0; u.g = 0; u.carga = null; u.tonto = 0; u.quedas = (u.quedas || 0) + 1;
    ev.push({ t: 'cai', u });
    for (const x of b.us) if (x.st.some(s => s.k === 'provoca' && s.por === u)) tiraEfeito(x, 'provoca', ev);
    if (!mudo) dispara(b, u, 'aoCair', de, ev);   // esquecido: não renasce
    if (u.hp <= 0) for (const a of vivos(b, u.lado)) if (a !== u) dispara(b, a, 'aliadoCai', de, ev);
    if (de && de.lado !== u.lado && de.hp > 0) dispara(b, de, 'aoMatar', u, ev);
  }

  /* ---------- golpe anunciado: o chefe avisa em uma vez e solta na seguinte ----------
     golpe: { n, tipo, falta, alvo, cura, h, aviso, d }. tipo diz como responder antes da próxima vez dele:
     'dano' (tirar falta da vida), 'golpes' (acertar falta golpes), 'efeitos' (pôr falta efeitos ruins) interrompem;
     'protege' não interrompe: quem tem um efeito bom leva metade. Interrompido, ele fica marcado e perde a vez. */
  function gasta(b, u, tipo, n, ev) {
    const c = u.carga; if (!c || u.golpe.tipo !== tipo) return;
    c.falta -= n; if (c.falta > 0) return;
    u.carga = null; u.tonto = 1; u.calma = 1;
    ev.push({ t: 'quebrou', u, n: u.golpe.n });
    marcaEfeito(b, u, 'marca', 2, ev);
  }
  const protegido = d => d.st.some(s => EFEITOS[s.k].bom);
  /* null: vez comum */
  function doChefe(b, u) {
    const g = u.golpe;
    if (!u.carga) {
      if (u.calma-- > 0) return null;
      const n = g.tipo === 'dano' ? Math.round(u.max * g.falta) : g.falta || 0;
      u.carga = { falta: n, total: n };
      return { aviso: { t: 'anuncia', u, n: g.n } };   // avisar não gasta a vez
    }
    u.carga = null; u.calma = 1;
    const por = provocadoPor(u), rivais = vivos(b, 1 - u.lado);
    const alvos = por ? [por] : g.alvo === 'um' ? [rivais.reduce((x, y) => valor(b, y, 'atk') > valor(b, x, 'atk') ? y : x)] : rivais;
    const ev = [{ t: 'acao', u, h: g.h, s: 1, golpe: 1, alvos: [...alvos] }];
    for (const d of alvos) if (u.hp > 0) golpeia(b, u, d, g.h, null, g.h.m * (g.tipo === 'protege' && protegido(d) ? .5 : 1), ev, { golpe: 0 });
    if (g.cura) for (const x of vivos(b, u.lado)) cura(b, x, x.max * g.cura, ev);
    reage(b, u, alvos, ev);
    return { ev };
  }

  const comoAtacante = (b, u) => ({ atk: valor(b, u, 'atk'), max: u.max, def: valor(b, u, 'def'), spd: valor(b, u, 'spd'), critd: valor(b, u, 'critd'), el: u.el, esp: u.esp });
  const comoAlvo = (b, d) => ({ def: valor(b, d, 'def'), el: d.el, marca: tem(d, 'marca'), menos: valor(b, d, 'menos'), chefe: d.chefe, esp: d.esp });
  const forcaDe = (h, d) => h.m + (h.bonus && tem(d, h.bonus.se) ? h.bonus.m : 0);
  const chanceCrit = (b, u, r) => r < 0 ? limita(valor(b, u, 'crit'), 0, 1) - .15 : limita(valor(b, u, 'crit') + (r > 0 ? .15 : 0), 0, 1);   // em desvantagem, até quem tem 100% erra o crítico

  function golpeia(b, u, d, hab, qual, m, ev, extra) {
    const rel = relacao(u.el, d.el), raspa = rel < 0 && sorteio(b) < RASPAO, crit = !raspa && sorteio(b) < chanceCrit(b, u, rel);
    d.raspado = raspa;
    const v = calculaDano({ at: comoAtacante(b, u), alvo: comoAlvo(b, d), hab, qual, crit, rel, m, varia: (.94 + sorteio(b) * .12) * (raspa ? FORCA_RASPAO : 1) });
    if (crit) d.levouCrit = 1;
    return fere(b, u, d, v, ev, { crit, r: rel, ...(raspa ? { raspa: 1 } : {}), ...extra });
  }

  /* o que a habilidade s de u tira de d, sem crítico: { v: médio, mata: cai até no golpe mais fraco }; null se não causa dano */
  function previsao(b, u, s, d) {
    const h = u.h[s]; if (!ehAtaque(h) || !(h.m > 0) || d.lado === u.lado || d.hp <= 0) return null;
    const conta = x => calculaDano({ at: comoAtacante(b, u), alvo: comoAlvo(b, x), hab: h, qual: s, m: forcaDe(h, x) }) * (h.golpes || 1) * cansaco(b) * (tem(x, 'invencivel') ? 0 : tem(x, 'casca') ? .2 : 1), v = conta(d);
    /* golpe em todos: se alguém pode cair antes de d e a queda dispara uma passiva (cura, escudo, enfraquecer), não dá para garantir */
    let certo = true;
    if (h.alvo === 'todos') {
      const rs = vivos(b, d.lado), antes = rs.slice(0, rs.indexOf(d)).filter(x => conta(x) * 1.06 * (1 + valor(b, u, 'critd')) >= x.hp + x.escudo);
      /* quem se cura batendo pode perder, no meio do golpe, o bônus que só vale com pouca vida */
      const oscila = rs[0] !== d && ((h.drena || 0) + (u.esp.dreno || 0)) > 0 && u.pas.some(p => p.g === 'sempre' && p.se);
      certo = !oscila && !antes.some(x => x.pas.some(p => p.g === 'aoCair') || rs.some(y => y !== x && y.pas.some(p => p.g === 'aliadoCai')));
    }
    return { v: Math.round(v), mata: certo && v * .94 * (relacao(u.el, d.el) < 0 ? FORCA_RASPAO : 1) >= d.hp + d.escudo };
  }

  /* ---------- passivas ---------- */
  /* outro: alvo atingido, atacante ou quem derrubou, conforme o gatilho.
     Só contra-ataque causa dano em passiva, e ele não dispara aoAtacar nem aoSerAtacado: sem laço. */
  function dispara(b, u, g, outro, ev) {
    if (tem(u, 'esquece')) return;
    for (const p of u.pas) if (p.g === g) ativa(b, u, p, outro, ev);
  }
  function ativa(b, u, p, outro, ev) {
    const caiu = p.g === 'aoCair';
    if ((u.hp <= 0) !== caiu || !vale(u, p) || !sorte(b, p.ch)) return;
    const e2 = [], para = p.para || 'si', renasce = caiu && para === 'si';

    if (renasce) {                         // renascer: uma vez por batalha
      if (!p.cura || u.renasceu) return;
      u.renasceu = true;
      volta(b, u, p.cura, e2);
    }
    let alvos = para === 'si' ? [u] : para === 'time' ? vivos(b, u.lado) : para === 'inimigos' ? vivos(b, 1 - u.lado) : [outro];
    alvos = alvos.filter(a => a && a.hp > 0);
    for (const a of alvos) {
      if (p.cura && !renasce) cura(b, a, a.max * p.cura * curaFeita(u), e2);
      for (let i = 0; i < (p.tira || 0); i++) { const x = a.lado !== u.lado && tiravel(a); if (x) tiraEfeito(a, x.k, e2); }
      if (p.escudo) daEscudo(b, a, p.escudo, p.t || TURNOS_ESCUDO, e2);
      for (const e of lista(p.ef)) if (!(p.g === 'aoAtacar' && a.raspado && !EFEITOS[e.k].bom) && sorte(b, e.ch)) poe(b, u, a, e, e2);
      if (p.barra) mexeBarra(b, u, a, p.barra, e2);
    }
    if (p.contra) contraAtaca(b, u, outro, p.contra, e2);
    if (e2.length) ev.push({ t: 'passiva', u, n: p.n }, ...e2);
  }
  function contraAtaca(b, u, outro, m, ev) {
    if (!outro || outro.hp <= 0 || outro.lado === u.lado || perdeVez(u)) return;   // congelado ou atordoado não revida
    ev.push({ t: 'contra', u, alvo: outro });
    const v = golpeia(b, u, outro, null, null, m, ev); if (v && u.esp.dreno) cura(b, u, v * u.esp.dreno, ev); outro.levouCrit = 0;
  }

  /* ---------- começo da batalha e ondas ---------- */
  function prepara(b) {
    const novos = b.us.filter(u => !u.pronto), ev = [];
    if (!novos.length) return ev;
    /* líder: a primeira fera do time do jogador. Vale a batalha toda, mesmo se ela cair. Inimigos não têm líder */
    if (b.us.some(u => u.linha) && !b.frente) { b.frente = 1; b.us.filter(u => u.lado === 0).forEach((u, i) => u.tras = i > 1); }
    if (!b.lider) { const l = b.us.find(u => u.lado === 0); if (l) { b.lider = l; if (l.lid) ev.push({ t: 'lider', u: l }); } }
    const lid = b.lider && b.lider.lid;
    for (const u of novos) {
      if (lid && u.lado === 0 && (!lid.so || lid.so === u.el)) {
        if (lid.a === 'hp') { const m = Math.round(u.base.hp * lid.v); if (u.hp > 0) u.hp += m; u.max += m; }
        else u[lid.a] += ['atk', 'def', 'spd'].includes(lid.a) ? Math.round(u.base[lid.a] * lid.v) : lid.v;
      }
      let mod = 0;
      for (const x of b.us) if (x.lado === u.lado) for (const p of x.pas)
        if (p.g === 'sempre' && p.para === 'time' && p.mod && p.mod.hp) mod += p.mod.hp;
      if (mod) {
        const parte = u.hp / u.max;
        u.max = Math.max(1, Math.round(u.max * (1 + mod)));
        u.hp = u.hp > 0 ? limita(Math.round(u.max * parte), 1, u.max) : 0;
      }
      u.pronto = true;
    }
    for (const u of novos) if (u.hp > 0) {
      if (u.esp.escudo) daEscudo(b, u, u.esp.escudo, TURNOS_ESCUDO, ev);
      if (u.esp.imune) marcaEfeito(b, u, 'imune', Math.round(u.esp.imune), ev);
    }
    for (const u of novos) if (u.hp > 0) dispara(b, u, 'inicio', null, ev);
    return ev;
  }
  const comeca = b => prepara(b);

  /* troca os inimigos; aliados mantêm vida, efeitos, recargas e barra. Os eventos de início saem no próximo inicio */
  function proximaOnda(b, unidades) {
    b.us = [...b.us.filter(u => u.lado === 0), ...unidades];
    b.onda = (b.onda || 1) + 1;
    b.pend = [...(b.pend || []), ...prepara(b)];
  }

  /* ---------- barra de turno ---------- */
  /* xs: [{ g, s }]. Enche as barras até a primeira completar; empate fica com o mais rápido e, se iguais, com quem vem antes na lista */
  function avanca(xs) {
    let falta = Infinity, quem = null;
    for (const x of xs) {
      const f = Math.max(0, (100 - x.g) / x.s);
      if (f < falta - 1e-9 || (f < falta + 1e-9 && x.s > quem.s + 1e-9)) { falta = f; quem = x; }
    }
    for (const x of xs) x.g = Math.min(100, x.g + falta * x.s);
    quem.g = 0;
    return quem;
  }
  const corrida = b => b.us.filter(u => u.hp > 0).map(u => ({ u, g: u.g, s: valor(b, u, 'spd') }));

  function proximo(b) {
    const pend = prepara(b);
    if (pend.length) b.pend = [...(b.pend || []), ...pend];
    b.n = (b.n || 0) + 1;
    b.agiu = false;
    const e = b.extra;
    b.extra = null;
    b.eExtra = !!(e && e.hp > 0); b.emenda = b.eExtra ? (b.emenda || 0) + 1 : 0;
    if (b.eExtra) return b.vez = e;
    const xs = corrida(b);
    if (!xs.length) return null;
    const x = avanca(xs);
    for (const y of xs) y.u.g = y.g;
    return b.vez = x.u;
  }
  /* ordem prevista dos próximos turnos; não altera a batalha */
  function fila(b, n) {
    const xs = corrida(b), r = b.extra && b.extra.hp > 0 && n > 0 ? [b.extra] : [];
    while (xs.length && r.length < n) r.push(avanca(xs).u);
    return r;
  }

  /* ---------- turno ---------- */
  function inicio(b, u) {
    const ev = b.pend || [];
    b.pend = null; b.vez = u;
    if (u.hp > 0 && tem(u, 'queima')) fere(b, null, u, u.max * (u.chefe ? .02 : .06), ev, { por: 'queima' });
    const vv = u.hp > 0 && u.st.find(s => s.k === 'veneno');
    if (vv) fere(b, null, u, u.max * (u.chefe ? .01 : .03) * vv.doses, ev, { por: 'veneno' });
    if (u.hp > 0 && tem(u, 'regenera')) cura(b, u, u.max * .08, ev);
    if (u.hp > 0) dispara(b, u, 'turno', null, ev);
    if (u.hp > 0 && u.tonto) { u.tonto = 0; ev.push({ t: 'perde', u, k: 'atordoa', tonto: 1 }); return { ev, perde: true }; }
    const preso = u.hp > 0 && PERDE_VEZ.find(k => tem(u, k));
    if (preso) ev.push({ t: 'perde', u, k: preso });
    return { ev, perde: u.hp <= 0 || !!preso };
  }
  function fim(b, u) {
    const ev = [];
    b.vez = null;
    if (u.hp <= 0) return ev;
    u.cd = u.cd.map(c => Math.max(0, c - 1));
    for (const s of [...u.st]) {
      if (s.k === 'casca') continue;   // só acaba com golpes
      if (s.novo) s.novo = 0;
      else if (--s.t <= 0) tiraEfeito(u, s.k, ev);
    }
    if (u.esp.extra && b.agiu && sorteio(b) < u.esp.extra * EMENDA ** (b.emenda || 0)) {   // pode emendar, cada vez mais difícil
      b.extra = u;
      ev.push({ t: 'extra', u });
    }
    return ev;
  }

  const ajudaVivo = h => !!(h.cura || h.limpa || h.barra || lista(h.ef).length);

  function alvosValidos(b, u, s) {
    const h = u.h[s], por = provocadoPor(u);
    if (por) return s ? [] : [por];
    if (ehAtaque(h)) { const l = vivos(b, 1 - u.lado), f = h.alvo === 'um' && l.filter(x => !x.tras); return f && f.length ? f : l; }   // na Fenda, quem está atrás só vira alvo de golpe em um quando a frente cai
    const caidos = h.revive ? b.us.filter(x => x.lado === u.lado && x.hp <= 0) : [];
    const bons = ajudaVivo(h) ? (h.alvo === 'si' ? [u] : vivos(b, u.lado)) : [];
    return [...bons, ...caidos];
  }

  function agir(b, u, s, alvo) {
    if (u.hp <= 0) return [];
    const ch = u.golpe && doChefe(b, u);
    if (ch && ch.ev) { b.agiu = true; return ch.ev; }
    if (!u.h[s] || u.cd[s] || (s && !alvosValidos(b, u, s).length)) s = 0;
    const h = u.h[s], validos = alvosValidos(b, u, s);
    if (!validos.length) return [];
    if (s) u.cd[s] = cdDe(u, s) + 1;       // o fim deste turno já desconta 1
    if (!validos.includes(alvo)) alvo = validos[0];
    b.agiu = true;

    let alvos;
    if (ehAtaque(h)) alvos = h.alvo === 'um' ? [alvo] : validos;
    else if (h.alvo === 'aliado') alvos = [alvo];
    else {
      const caido = alvo.hp <= 0 ? alvo : maisForte(validos.filter(x => x.hp <= 0));
      alvos = [...validos.filter(x => x.hp > 0), ...(caido ? [caido] : [])];
    }
    const ev = [...(ch ? [ch.aviso] : []), { t: 'acao', u, h, s, alvos: [...alvos] }];
    if (ehAtaque(h)) ataca(b, u, h, s, alvos, ev); else ajuda(b, u, h, alvos, ev);
    return ev;
  }
  const maisForte = us => us.reduce((a, c) => !a || c.atk + c.max / 8 > a.atk + a.max / 8 ? c : a, null);

  function ataca(b, u, h, qual, alvos, ev) {
    const atingidos = [], fora = new Set();   // fora: caiu neste ataque; se renasceu, o ataque já acabou para ele
    for (const x of b.us) x.raspado = false;
    for (const d of alvos) {
      if (u.hp <= 0) break;
      if (d.hp <= 0) continue;
      if (h.m > 0) {
        atingidos.push(d);
        const m = forcaDe(h, d);
        let total = 0; const quedas = d.quedas;
        for (let g = 0; g < (h.golpes || 1) && d.quedas === quedas && u.hp > 0; g++) total += golpeia(b, u, d, h, qual, m, ev, { golpe: g });
        const dreno = (h.drena || 0) + (u.esp.dreno || 0);
        if (dreno && total) cura(b, u, total * dreno, ev);
        if (d.quedas !== quedas) { fora.add(d); continue; }
      }
      if (u.hp <= 0 || d.hp <= 0) continue;
      for (let i = 0; i < (h.tira || 0); i++) {
        const x = tiravel(d);
        if (x) tiraEfeito(d, x.k, ev);
      }
      /* rouba: n: leva o efeito bom com os turnos que restavam (e a sobra do escudo). Cada um pode ser resistido */
      for (let i = 0; i < (h.rouba || 0); i++) {
        const x = tiravel(d); if (!x) break;
        if (resiste(b, u, d)) { ev.push({ t: 'resiste', u: d }); break; }
        const resto = d.escudo; tiraEfeito(d, x.k, ev); marcaEfeito(b, u, x.k, x.t, ev);
        if (x.k === 'escudo') { u.escudo = Math.max(u.escudo, resto); ev.push({ t: 'escudo', u, v: u.escudo }); }
      }
      if (!(h.m > 0 && d.raspado)) for (const e of lista(h.ef)) if ((e.em || 'alvo') === 'alvo' && sorte(b, e.ch)) poe(b, u, d, e, ev);
      if (h.barra < 0) mexeBarra(b, u, d, h.barra, ev);
    }
    if (u.hp > 0) {
      if (h.barra > 0) mexeBarra(b, u, u, h.barra, ev);
      if (h.cura) cura(b, u, u.max * h.cura * curaFeita(u), ev);
      if (h.limpa) limpa(u, h.limpa, ev);
      efeitosExtras(b, u, h, ev);
    }
    if (!atingidos.length) return;
    if (!tem(u, 'esquece')) for (const p of u.pas) if (p.g === 'aoAtacar') {
      if (p.para === 'alvo' || p.contra) for (const d of atingidos) { if (d.hp > 0 && !fora.has(d)) ativa(b, u, p, d, ev); }
      else ativa(b, u, p, atingidos[0], ev);
    }
    if (u.esp.atordoa) for (const d of atingidos)
      if (u.hp > 0 && d.hp > 0 && !d.chefe && !d.raspado && !fora.has(d) && sorteio(b) < u.esp.atordoa) poe(b, u, d, { k: 'atordoa', t: 1 }, ev);
    reage(b, u, atingidos.filter(d => !fora.has(d)), ev);
  }
  /* respostas de quem levou o golpe */
  function reage(b, u, atingidos, ev) {
    for (const d of atingidos) {
      const critico = d.levouCrit; d.levouCrit = 0;
      if (d.hp <= 0) continue;
      const antes = ev.length;
      dispara(b, d, 'aoSerAtacado', u, ev);
      if (critico) dispara(b, d, 'aoLevarCritico', u, ev);
      const respondeu = ev.slice(antes).some(e => e.t === 'contra');   // no máximo um contra-ataque por golpe sofrido
      if (d.esp.contra && !PERDE_VEZ.some(k => tem(d, k)) && !respondeu && u.hp > 0 && d.hp > 0 && sorteio(b) < d.esp.contra)
        contraAtaca(b, d, u, .7, ev);
    }
  }

  function ajuda(b, u, h, alvos, ev) {
    for (const a of alvos) {
      if (a.hp <= 0) { if (h.revive) volta(b, a, h.revive, ev); else continue; }
      if (h.limpa) limpa(a, h.limpa, ev);
      if (h.cura) cura(b, a, a.max * h.cura * curaFeita(u), ev);
      for (const e of lista(h.ef)) if ((e.em || 'alvo') === 'alvo' && sorte(b, e.ch)) poe(b, u, a, e, ev);
      if (h.barra) mexeBarra(b, u, a, h.barra, ev);
    }
    efeitosExtras(b, u, h, ev);
  }
  function limpa(u, n, ev) {
    for (let i = 0; i < n; i++) {
      const x = u.st.find(e => !EFEITOS[e.k].bom);
      if (x) tiraEfeito(u, x.k, ev);
    }
  }
  /* efeitos que vão para quem age ou para o time dele */
  function efeitosExtras(b, u, h, ev) {
    for (const e of lista(h.ef)) {
      if (e.em === 'si' && sorte(b, e.ch)) poe(b, u, u, e, ev);
      if (e.em === 'time' && sorte(b, e.ch)) for (const a of vivos(b, u.lado)) poe(b, u, a, e, ev);
    }
  }

  /* ---------- escolha automática (inimigos e modo automático) ---------- */
  /* notas em "por cento de vida": 10 = tirar ou devolver 10% da vida de alguém */
  function notaEfeito(b, u, e, a) {
    const f = EFEITOS[e.k], ch = e.ch === undefined ? 1 : e.ch, atual = a.st.find(s => s.k === e.k);
    if (atual && atual.t > 1 && !(atual.doses < DOSES)) return 0;
    const meu = a.lado === u.lado;
    if (f.bom) return (meu && !protegido(a) && b.us.some(x => x.lado !== u.lado && x.carga && x.golpe.tipo === 'protege') ? 14 : 0) + (meu ? 1 : -1) * ch * f.peso * (e.k === 'regenera' && a.hp > a.max * .85 ? .3 : 1);
    if (meu) return -ch * f.peso;
    if (tem(a, 'imune') || naoPega(a, e.k) || (a.chefe && PERDE_VEZ.includes(e.k)) || (e.k === 'esquece' && !a.pas.length)) return 0;
    if ((PERDE_VEZ.includes(e.k) || e.k === 'provoca') && perdeVez(a)) return 0;   // já vai perder a vez
    return ch * (1 - chanceResistir(b, u, a)) * (e.k === 'quebra' ? pesoQuebra(b, a) : f.peso) * (a.chefe ? 1.3 : 1);
  }
  /* quanto o dano cresce em a com a defesa quebrada: quem tem mais defesa perde mais */
  const ganhoQuebra = (b, a) => { const d = valor(b, a, 'def'); return (100 + d) / (100 + d / 2) - 1; };
  const pesoQuebra = (b, a) => EFEITOS.quebra.peso * limita(ganhoQuebra(b, a) / .33, .5, 1.6) * (.4 + .6 * a.hp / a.max);
  /* quebrar antes do golpe forte: soma o que outra habilidade, pronta na próxima vez, ganha com a defesa quebrada */
  function notaPreparo(b, u, s, d) {
    const q = lista(u.h[s].ef).find(e => e.k === 'quebra' && (e.em || 'alvo') === 'alvo');
    if (!q || q.t < 2 || tem(d, 'quebra') || tem(d, 'imune')) return 0;
    let forte = 0;
    for (let o = 1; o < u.h.length; o++) if (o !== s && u.cd[o] <= 1) { const p = previsao(b, u, o, d); if (p) forte = Math.max(forte, p.v); }
    return forte && d.hp > forte * .5 ? (q.ch === undefined ? 1 : q.ch) * (1 - chanceResistir(b, u, d)) * ganhoQuebra(b, d) * Math.min(forte, d.hp) / d.max * 100 * (d.chefe ? 2 : 1) : 0;
  }
  function notaCura(b, u, a, v) {
    if (tem(a, 'semcura') || a.hp <= 0) return 0;
    const falta = 1 - a.hp / a.max;
    return Math.min(falta, v / a.max) * 100 * (falta > .6 ? 1.6 : falta > .35 ? 1.2 : .7 * Math.min(1, .3 + .7 * falta * a.max / v));   // pouca falta: a cura que sobraria desconta
  }
  function notaAtaque(b, u, h, qual, d) {
    let n = 0, cai = false;
    const casca = d.st.find(e => e.k === 'casca'), golpes = h.golpes || 1, raspa = h.m > 0 && relacao(u.el, d.el) < 0;
    if (h.m > 0) {
      const rel = relacao(u.el, d.el), m = forcaDe(h, d), at = comoAtacante(b, u);
      const v = calculaDano({ at, alvo: comoAlvo(b, d), hab: h, qual, rel, m }) * (h.golpes || 1) * (1 + chanceCrit(b, u, rel) * at.critd) * (tem(d, 'invencivel') ? 0 : 1)
        * (raspa ? 1 - RASPAO * (1 - FORCA_RASPAO) : 1) * (casca ? 1 - .8 * Math.min(casca.doses, golpes) / golpes : 1);
      const real = Math.min(v, d.hp + d.escudo);
      n += real / d.max * 100 * (d.chefe ? 2 : 1) + (1 - d.hp / d.max) * 12 + rel * 4;
      cai = v * .95 >= d.hp + d.escudo;
      if (cai) n += 35;
      if (h.drena || u.esp.dreno) n += notaCura(b, u, u, real * ((h.drena || 0) + (u.esp.dreno || 0)));
    }
    if (cai) return n;   // quem vai cair não precisa de efeito, e acordar não importa
    n += Math.min((h.tira || 0) + (h.rouba || 0), d.st.filter(e => EFEITOS[e.k].bom && e.k !== 'casca').length) * (h.rouba ? 16 : 11);
    if (h.barra < 0) n += Math.min(-h.barra * 100, d.g) * .3;
    for (const e of lista(h.ef)) if ((e.em || 'alvo') === 'alvo') { const v = notaEfeito(b, u, e, d) * (raspa ? 1 - RASPAO : 1); n += v + (v > 0 && d.carga && d.golpe.tipo === 'efeitos' ? 14 : 0); }
    if (h.m > 0 && tem(d, 'sono')) n -= EFEITOS.sono.peso + 3;   // bater acorda: perde-se a vez que ele ia perder
    if (casca && h.m > 0) n += Math.min(casca.doses, golpes) * 9;   // vários golpes quebram a casca
    if (d.carga && h.m > 0) n += d.golpe.tipo === 'golpes' ? 7 * (h.golpes || 1) : d.golpe.tipo === 'dano' ? 14 : 0;   // o automático também tenta interromper
    return n;
  }
  function notaAjuda(b, u, h, a) {
    if (a.hp <= 0) return h.revive ? 70 + h.revive * 40 : 0;
    let n = Math.min(h.limpa || 0, a.st.filter(e => !EFEITOS[e.k].bom).length) * 11;
    if (h.cura) n += notaCura(b, u, a, a.max * h.cura * curaFeita(u));
    if (h.barra > 0) n += Math.min(h.barra * 100, 100 - a.g) * .3;
    for (const e of lista(h.ef)) if ((e.em || 'alvo') === 'alvo') n += notaEfeito(b, u, e, a);
    return n;
  }
  function notaExtras(b, u, h) {
    let n = 0;
    for (const e of lista(h.ef)) {
      if (e.em === 'si') n += notaEfeito(b, u, e, u);
      if (e.em === 'time') for (const a of vivos(b, u.lado)) n += notaEfeito(b, u, e, a);
    }
    if (ehAtaque(h)) {
      if (h.cura) n += notaCura(b, u, u, u.max * h.cura);
      if (h.barra > 0) n += h.barra * 30;
    }
    return n;
  }
  function escolhe(b, u) {
    let melhor = null;
    /* a terceira demora a voltar: só sai se render mais que as outras por uma folga (RESERVA) */
    for (const s of [1, 0, 2]) {
      if (!u.h[s] || u.cd[s]) continue;
      const h = u.h[s], validos = alvosValidos(b, u, s);
      if (!validos.length) continue;
      const notas = validos.map(a => ehAtaque(h) ? notaAtaque(b, u, h, s, a) + notaPreparo(b, u, s, a) : notaAjuda(b, u, h, a));
      let i = 0;
      for (let j = 1; j < notas.length; j++) if (notas[j] > notas[i]) i = j;
      /* só um caído volta por vez: os outros não contam, e volta o mais forte */
      if (h.revive) { const forte = maisForte(validos.filter(x => x.hp <= 0)); validos.forEach((x, j) => { if (x.hp <= 0 && x !== forte) notas[j] = 0; }); if (forte) i = validos.indexOf(forte); }
      const nota = (s === 2 ? -RESERVA : 0) + notaExtras(b, u, h) + (h.alvo === 'um' || h.alvo === 'aliado' ? notas[i] : notas.reduce((x, y) => x + y, 0));
      if (!melhor || nota > melhor.nota) melhor = { s, alvo: validos[i], nota };
    }
    return melhor ? { s: melhor.s, alvo: melhor.alvo } : { s: 0, alvo: null };
  }

  /* ---------- luta sem tela ---------- */
  /* time: feras f ou números i de S.feras. ondas: [[{ id, lv, desp, hab, vidaX, atkX, defX, chefe }]].
     dano: total causado pelo time. vida: fração da vida do time no fim. */
  function simulaLuta(time, ondas, S, rnd) {
    const feras = time.map(t => typeof t === 'object' ? t : S.feras.find(f => f.i === t)).filter(Boolean);
    const inimigos = n => ondas[n].map(e => criaUnidade(1, e, e));
    const b = { us: [...feras.map(f => criaUnidade(0, f, S)), ...inimigos(0)], rnd };
    let onda = 0, turnos = 0, dano = 0, venceu = false;
    const conta = ev => { for (const e of ev) if (e.t === 'dano' && e.u.lado === 1) dano += e.v; };
    while (turnos < LIMITE) {
      turnos++;
      const u = proximo(b), i = inicio(b, u);
      conta(i.ev);
      if (!i.perde) { const e = escolhe(b, u); conta(agir(b, u, e.s, e.alvo)); }
      fim(b, u);
      if (!vivos(b, 0).length) break;
      if (!vivos(b, 1).length) {
        if (++onda >= ondas.length) { venceu = true; break; }
        proximaOnda(b, inimigos(onda));
      }
    }
    const meus = b.us.filter(u => u.lado === 0);
    return { venceu, turnos, dano, onda: Math.min(onda + 1, ondas.length), vida: meus.reduce((x, u) => x + u.hp / u.max, 0) / meus.length };
  }
  /* média de n lutas: { vitoria %, turnos, vida % nas vitórias, dano } */
  function simula(time, ondas, S, n = 200, rnd) {
    let v = 0, t = 0, vida = 0, d = 0;
    for (let i = 0; i < n; i++) {
      const r = simulaLuta(time, ondas, S, rnd);
      t += r.turnos; d += r.dano;
      if (r.venceu) { v++; vida += r.vida; }
    }
    return { vitoria: +(100 * v / n).toFixed(1), turnos: +(t / n).toFixed(1), vida: v ? +(100 * vida / v).toFixed(1) : 0, dano: Math.round(d / n) };
  }

  return { atributos, poderDe, calculaDano, previaDano, habNivel, habProxima, habMax, habNiveis, criaUnidade, relacao, comeca, proximo, fila,
    inicio, agir, fim, escolhe, alvosValidos, proximaOnda, simulaLuta, simula, vivos, tem, valor, cdDe, provocadoPor, previsao };
})();
