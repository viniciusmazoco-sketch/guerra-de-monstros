/* Farol das Feras: progresso e recompensas. Nada aqui mexe na tela.
   As funções recebem o registro S, alteram S e devolvem o que aconteceu. Quando algo não pode ser feito
   (falta recurso, está fechado, não existe), devolvem null e S fica como estava.
   Prêmios saem sempre numa lista: [{ t, k, n, item }], com t: 'cent', 'cristal', 'essencia', 'lumestre',
   'perg', 'farol', 'peca', 'runa', 'arte', 'pedra', 'fera' ou 'xp'. */

const DESPERTA_NV = 15, TIME_MAX = 4, FAROL_MAX = 200, FAROL_TETO = 999;   // custam 200 pedaços; o que passar disso fica guardado
const BOLSA = { feras: 500, runas: 400, artes: 150, pedras: 200 };
const REPETE_MAX = 10;
const CHAVES = { v1: 'farol-das-feras-1', normal: 'farol-das-feras-2', teste: 'farol-das-feras-2-teste' };

/* relógio trocável, para os testes */
let agoraPremios = () => new Date();

/* ---------- ajudas ---------- */
const pzTem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const pzInt = (a, b, rnd) => a + Math.floor(rnd() * (b - a + 1));
const pzUm = (lista, rnd) => lista[Math.floor(rnd() * lista.length)];
const pzNum = (x, a, b) => typeof x === 'number' && x === x ? Math.min(b, Math.max(a, Math.floor(x))) : a;
/* sorteia uma posição de uma lista de pesos */
const pzPeso = (pesos, rnd) => {
  let x = rnd() * pesos.reduce((a, p) => a + p, 0);
  for (let i = 0; i < pesos.length; i++) if (pesos[i] && (x -= pesos[i]) < 0) return i;
  return pesos.reduce((a, p, i) => p ? i : a, 0);
};
const feraDe = (S, i) => S.feras.find(f => f.i === +i) || null;

/* ---------- pergaminhos ---------- */
/* fatias: { e: estrelas, els: elementos, p: chance em % }. Vale para o sorteio e para a tela. */
const TRIO = ['fogo', 'agua', 'vento'], PAR = ['luz', 'escuridao'];
const PERGAMINHOS = {
  mistico: { n: 'Pergaminho místico', d: 'Chama feras de fogo, água ou vento.', garante: 40,
    fatias: [{ e: 3, els: TRIO, p: 79 }, { e: 4, els: TRIO, p: 15 }, { e: 5, els: TRIO, p: 6 }] },
  fogo: { n: 'Pergaminho de fogo', d: 'Só chama feras de fogo. Segure pela ponta.',
    fatias: [{ e: 3, els: ['fogo'], p: 79 }, { e: 4, els: ['fogo'], p: 15 }, { e: 5, els: ['fogo'], p: 6 }] },
  agua: { n: 'Pergaminho de água', d: 'Só chama feras de água. A tinta não borra, ninguém sabe por quê.',
    fatias: [{ e: 3, els: ['agua'], p: 79 }, { e: 4, els: ['agua'], p: 15 }, { e: 5, els: ['agua'], p: 6 }] },
  vento: { n: 'Pergaminho de vento', d: 'Só chama feras de vento. Ponha uma pedra em cima.',
    fatias: [{ e: 3, els: ['vento'], p: 79 }, { e: 4, els: ['vento'], p: 15 }, { e: 5, els: ['vento'], p: 6 }] },
  luzesc: { n: 'Pergaminho de luz e escuridão', d: 'Chama feras de luz ou de escuridão.', garante: 60,
    fatias: [{ e: 3, els: PAR, p: 82 }, { e: 4, els: PAR, p: 15 }, { e: 5, els: PAR, p: 3 }] },
  total: { n: 'Pergaminho de todos os elementos', d: 'Só feras de 4 ou 5 estrelas, dos cinco elementos.',
    fatias: [{ e: 4, els: TRIO, p: 72 }, { e: 4, els: PAR, p: 18 }, { e: 5, els: TRIO, p: 7.5 }, { e: 5, els: PAR, p: 2.5 }] },
  estrelado: { n: 'Pergaminho estrelado', d: 'Presente de chegada: fera de 4 estrelas ou mais, com certeza.',
    fatias: [{ e: 4, els: TRIO, p: 90 }, { e: 5, els: TRIO, p: 10 }] }
};
/* peças para montar uma fera escolhida */
const custoPecas = id => !pzTem(FERAS, id) ? null : FERAS[id].e === 5 ? (PAR.includes(FERAS[id].el) ? 600 : 300) : FERAS[id].e === 4 ? 100 : 40;
const pzFeras = (e, els) => Object.keys(FERAS).filter(id => FERAS[id].e === e && els.includes(FERAS[id].el));

/* para a tela: uma linha por estrela e elemento, com a chance de cada fera. As linhas somam 100. */
function chancesDe(tipo) {
  if (!pzTem(PERGAMINHOS, tipo)) return [];
  const linhas = [];
  for (const f of PERGAMINHOS[tipo].fatias) {
    const total = pzFeras(f.e, f.els).length;
    for (const el of f.els) {
      const ids = pzFeras(f.e, [el]), cada = f.p / total;
      linhas.push({ e: f.e, el, p: cada * ids.length, feras: ids.map(id => ({ id, p: cada })) });
    }
  }
  return linhas;
}
/* em até quantos pergaminhos vem o 5 estrelas certo (1 = é o próximo). null = tipo sem garantia */
const faltaGarantia = (S, tipo) => pzTem(S.gar, tipo) ? PERGAMINHOS[tipo].garante - S.gar[tipo] : null;

/* junta uma cópia nova à lista. Cópia repetida é só mais uma fera para usar */
function pzNovaFera(S, id, garantido) {
  const novo = !S.feras.some(f => f.id === id), item = pzFera(S.seq++, id);
  S.feras.push(item);
  if (S.time.length < TIME_MAX && novo) { S.time.push(item.i); S.timesU = {}; }
  return { t: 'fera', k: id, n: 1, item, e: FERAS[id].e, novo, garantido: !!garantido };
}
/* histórico: as últimas invocações com pergaminho, da mais nova para a mais velha. Só para mostrar */
const HIST_MAX = 100;
const pzCabeFera = S => S.feras.length < BOLSA.feras;
function invoca(S, tipo, rnd = Math.random) {
  if (!pzTem(PERGAMINHOS, tipo) || !pzCabeFera(S) || (!S.teste && !(S.perg[tipo] > 0))) return null;
  const P = PERGAMINHOS[tipo], certo = !!P.garante && S.gar[tipo] >= P.garante - 1;
  const fs = P.fatias.filter(f => !certo || f.e === 5), f = fs[pzPeso(fs.map(f => f.p), rnd)];
  if (!S.teste) S.perg[tipo]--;
  if (P.garante) S.gar[tipo] = f.e === 5 ? 0 : S.gar[tipo] + 1;
  conta(S, 'invoca');
  const x = pzUm(pzFeras(f.e, f.els), rnd);
  S.hist.unshift({ k: tipo, id: x, g: certo ? 1 : 0, t: +agoraPremios() }); S.hist.length = Math.min(S.hist.length, HIST_MAX);
  return pzNovaFera(S, x, certo);
}
/* junta as peças de uma fera */
function juntaPecas(S, id) {
  const c = custoPecas(id);
  if (!c || !pzCabeFera(S) || (S.pecas[id] || 0) < c) return null;
  S.pecas[id] -= c;
  if (!S.pecas[id]) delete S.pecas[id];
  conta(S, 'invoca');
  return pzNovaFera(S, id, true);
}
/* 200 pedaços do Pergaminho do Farol: o jogador escolhe um 5 estrelas de fogo, água ou vento */
const escolhasFarol = () => pzFeras(5, TRIO);
function usaFarol(S, id) {
  if (S.farol < FAROL_MAX || !pzCabeFera(S) || !escolhasFarol().includes(id)) return null;
  S.farol -= FAROL_MAX;
  conta(S, 'invoca');
  return pzNovaFera(S, id, true);
}

/* ---------- nível, despertar, habilidade e equipe ---------- */
/* f.est: estrelas de agora, de 1 a 6. Nasce igual às estrelas da espécie (FERAS[id].e, que não muda e vale para preço, peças e pontos).
   A estrela só aumenta o nível máximo: cada uma abre 5 níveis, e cada nível dá +9% da vida e do ataque iniciais e +3% da defesa. Não há
   bônus à parte, então quem já tinha a fera luta com os mesmos números de antes.
   f.leg = 1: fera que já estava desperta antes da evolução por estrelas. Ela já podia chegar ao nível 40 e continua podendo: sobe de
   estrela sozinha, sem gastar material, quando passa do nível máximo da estrela. Fera nova não tem isso. */
const NV_ESTRELA = [0, 15, 20, 25, 30, 35, 40], EST_MAX = 6;
const estDe = f => f.est || FERAS[f.id].e;
const estPara = lv => Math.max(1, NV_ESTRELA.findIndex(n => n >= lv));   // menos estrelas que comportam este nível
const nvMax = f => f.leg ? NV_ESTRELA[EST_MAX] : NV_ESTRELA[estDe(f)];
/* fera nova, em um lugar só */
const pzFera = (i, id, o = {}) => ({ i, id, lv: 1, xp: 0, desp: 0, hab: habNiveis(id), est: FERAS[id].e, trava: 0, ...o });
const pzLegado = f => { if (!f.leg) return; f.est = Math.max(estDe(f), estPara(f.lv)); if (f.est >= EST_MAX) delete f.leg; };
const xpPara = lv => Math.round(25 + lv * 13 + lv * lv * 1.7);
const custoDesperta = id => ({ 3: 20, 4: 35, 5: 60 })[FERAS[id].e];
/* fera bem abaixo do nível da fase aprende mais depressa: até 6 vezes */
const pzAlcanca = (lv, nv) => lv < nv - 3 ? Math.min(6, 2 + (nv - lv - 4) / 2) : 1;
function ganhaXp(S, i, xp) {
  const f = feraDe(S, i), de = f.lv, teto = nvMax(f);
  xp = Math.max(0, Math.round(xp)); f.xp += xp;
  while (f.lv < teto && f.xp >= xpPara(f.lv)) { f.xp -= xpPara(f.lv); f.lv++; }
  if (f.lv >= teto) f.xp = 0;
  pzLegado(f);
  return { t: 'xp', k: f.i, n: xp, item: { id: f.id, de, para: f.lv, cheio: f.lv >= teto } };
}
function desperta(S, i) {
  const f = feraDe(S, i), c = f && custoDesperta(f.id);
  if (!f || f.desp || f.lv < DESPERTA_NV || S.essencia < c) return null;
  S.essencia -= c; f.desp = 1;
  return { fera: f, custo: c };
}
/* cada melhoria de habilidade gasta 1 Lumestre (sobeHab) ou 1 fera da mesma família, de qualquer elemento (sobeHabFera).
   O jogador escolhe a habilidade. qual: 0 = primeira, 1 = segunda, 2 = terceira (só 4 e 5 estrelas).
   de (opcional, recomendado): o nível que a tela mostrava. Se já mudou, devolve null: clique duplo não gasta dois */
const somaHab = f => f.hab.reduce((a, n) => a + n, 0);
const totalHab = id => habNiveis(id).reduce((a, _, q) => a + habMax(id, q), 0);   // quantas melhorias até o full skill, do zero
const lumestresPara = f => totalHab(f.id) - somaHab(f);                           // quantas faltam
const pzPodeHab = (f, qual, de) => !!f && [0, 1, 2].includes(qual) && f.hab[qual] < habMax(f.id, qual) && (de === undefined || f.hab[qual] === +de);
const pzSobeHab = (f, qual) => { f.hab[qual]++; return { fera: f, qual, nivel: f.hab[qual], max: habMax(f.id, qual), falta: lumestresPara(f) }; };
function sobeHab(S, i, qual, de) {
  const f = feraDe(S, i);
  if (S.lumestre < 1 || !pzPodeHab(f, qual, de)) return null;
  S.lumestre--;
  return pzSobeHab(f, qual);
}

/* ---------- trava, material e confirmação ---------- */
/* liga ou desliga a trava (v: 1 ou 0; sem v, inverte). Fera travada não sai de jeito nenhum: nem material, skill up, treino, troca ou soltar */
function travaFera(S, i, v) {
  const f = feraDe(S, i); if (!f) return null;
  f.trava = (v === undefined ? !f.trava : v) ? 1 : 0;
  return { fera: f, trava: f.trava };
}
const equipada = (S, f) => [...S.runas, ...S.artes].some(x => x.on === f.i);
/* por que esta fera não pode ser gasta: '' se pode. veste = false ignora runas e equipamento, que ao soltar voltam para a bolsa */
const motivoFica = (S, f, veste = true) => f.trava ? 'Está travada.' : S.time.includes(f.i) ? 'Está na equipe.' : veste && equipada(S, f) ? 'Está usando runa ou equipamento.' : '';
/* o que perguntar antes de gastar: { vezes: 0, 1 ou 2, motivos }. Nativa de 5 estrelas ou de luz e escuridão: duas vezes */
function cuidadosCom(f) {
  const b = FERAS[f.id], motivos = [], duas = b.e >= 5 || PAR.includes(b.el);
  if (b.e >= 5) motivos.push('Fera de 5 estrelas de nascença.');
  if (PAR.includes(b.el)) motivos.push(b.el === 'luz' ? 'Fera de luz.' : 'Fera de escuridão.');
  if (f.desp) motivos.push('Já despertou.');
  if (somaHab(f)) motivos.push('Tem habilidade treinada.');
  return { vezes: duas ? 2 : motivos.length ? 1 : 0, motivos };
}
/* null se já confirmou o bastante; senão { confirmar: [{ i, id, motivos }], etapa: 1 ou 2, vezes }. confirmou: quantas vezes o jogador já disse sim */
function pzPergunta(fs, confirmou) {
  const l = fs.map(f => ({ f, ...cuidadosCom(f) })), vezes = Math.max(0, ...l.map(x => x.vezes)), ja = pzNum(confirmou, 0, 2);
  return ja >= vezes ? null : { confirmar: l.filter(x => x.vezes > ja).map(({ f, motivos }) => ({ i: f.i, id: f.id, motivos })), etapa: ja + 1, vezes };
}
const pzTira = (S, fs) => { S.feras = S.feras.filter(x => !fs.includes(x)); };

/* skill up com fera: x é o número da fera que vai embora. Devolve null, a pergunta de pzPergunta (nada mudou ainda) ou o mesmo que sobeHab, com usada */
const servePara = (f, x) => x !== f && FERAS[x.id].fam === FERAS[f.id].fam;
function sobeHabFera(S, i, qual, x, confirmou = 0, de) {
  const f = feraDe(S, i), g = feraDe(S, x);
  if (!f || !g || !servePara(f, g) || motivoFica(S, g) || !pzPodeHab(f, qual, de)) return null;
  const p = pzPergunta([g], confirmou); if (p) return p;
  pzTira(S, [g]);
  return { ...pzSobeHab(f, qual), usada: g };
}
/* feras da mesma família, livres primeiro: [{ fera, ok, motivo, vezes, motivos }] */
const pzLista1 = (S, l) => l.map(g => { const motivo = motivoFica(S, g); return { fera: g, ok: !motivo, motivo, ...cuidadosCom(g) }; }).sort((a, b) => b.ok - a.ok || a.vezes - b.vezes || a.fera.lv - b.fera.lv);
const feras4Skill = (S, i) => { const f = feraDe(S, i); return f ? pzLista1(S, S.feras.filter(g => servePara(f, g))) : []; };

/* ---------- evolução por estrelas ---------- */
/* de N para N+1 estrelas: nível máximo e N feras de N estrelas. O nível fica; só o teto sobe */
const motivoEvolui = f => estDe(f) >= EST_MAX ? 'Já tem 6 estrelas.' : f.leg ? 'Sobe de estrela sozinha, sem material, ao passar do nível ' + NV_ESTRELA[estDe(f)] + '.' : f.lv < nvMax(f) ? 'Precisa chegar ao nível ' + nvMax(f) + '.' : '';
const materiais = (S, i) => { const f = feraDe(S, i); return f && estDe(f) < EST_MAX ? pzLista1(S, S.feras.filter(g => g !== f && estDe(g) === estDe(f))) : []; };
/* para a tela: null se a fera não existe. { fera, de, para, nvDe, nvPara, precisa, materiais, livres, pronta, motivo, agora, depois }
   agora e depois: atributos totais hoje e no novo nível máximo. Com 6 estrelas, para = de e precisa = 0 */
function previaEvolui(S, i) {
  const f = feraDe(S, i); if (!f) return null;
  const de = estDe(f), para = Math.min(EST_MAX, de + 1), precisa = de < EST_MAX ? de : 0, l = materiais(S, i), livres = l.filter(x => x.ok).length;
  const motivo = motivoEvolui(f) || (livres < precisa ? `${precisa - livres > 1 ? 'Faltam' : 'Falta'} ${precisa - livres} de ${precisa} feras de ${de} ${de > 1 ? 'estrelas' : 'estrela'}.` : '');
  return { fera: f, de, para, nvDe: NV_ESTRELA[de], nvPara: NV_ESTRELA[para], precisa, materiais: l, livres, pronta: !motivo, motivo,
    agora: atributos(f, S).total, depois: atributos({ ...f, lv: NV_ESTRELA[para] }, S).total };
}
/* quais: os números das feras usadas, exatamente N e sem repetir. Devolve null, a pergunta (nada mudou ainda) ou { fera, de, para, nvMax, usadas } */
function evolui(S, i, quais, confirmou = 0) {
  const f = feraDe(S, i), l = [].concat(quais).map(Number); if (!f || motivoEvolui(f)) return null;
  const de = estDe(f), fs = l.map(x => feraDe(S, x));
  if (l.length !== de || new Set(l).size !== de || fs.some(g => !g || g === f || estDe(g) !== de || motivoFica(S, g))) return null;
  const p = pzPergunta(fs, confirmou); if (p) return p;
  pzTira(S, fs); f.est = de + 1; f.xp = 0;
  return { fera: f, de, para: f.est, nvMax: nvMax(f), usadas: fs };
}
/* põe ou tira da equipe. Devolve a equipe, ou null se já está cheia */
function trocaTime(S, i) {
  const f = feraDe(S, i);
  if (!f) return null;
  if (S.time.includes(f.i)) S.time = S.time.filter(x => x !== f.i);
  else if (S.time.length < TIME_MAX) S.time.push(f.i);
  else return null;
  S.timesU = {};
  return S.time;
}
/* soltar uma fera dá essências. Se for repetida (fica outra igual), dá também um quarto das peças de uma fera que você ainda
   não tem, de mesmas estrelas e elemento: a que estiver mais perto de ficar pronta. Sem nenhuma faltando, as essências triplicam.
   Quem está na equipe não sai; o equipamento volta para a bolsa. Se houver uma travada no pedido, nada sai */
const valeFera = f => ({ 3: 2, 4: 8, 5: 40 })[FERAS[f.id].e] + (f.desp ? Math.floor(custoDesperta(f.id) / 2) : 0);
const ehRepetida = (S, f) => S.feras.some(x => x !== f && x.id === f.id);
/* o que soltar esta fera rende: { essencia, peca: { k, n } ou null, repetida, texto } */
function valeSoltar(S, f) {
  const b = FERAS[f.id], repetida = ehRepetida(S, f);
  let essencia = valeFera(f), peca = null;
  if (repetida) {
    const alvo = pzFeras(b.e, [b.el]).filter(id => !S.feras.some(x => x.id === id) && (S.pecas[id] || 0) < custoPecas(id)).sort((x, y) => (S.pecas[y] || 0) - (S.pecas[x] || 0))[0];
    if (alvo) peca = { k: alvo, n: custoPecas(alvo) / 4 }; else essencia *= 3;
  }
  return { essencia, peca, repetida, texto: peca ? `Repetida: vira ${essencia} essências e ${peca.n} peças de ${FERAS[peca.k].n}, que você ainda não tem.`
    : repetida ? `Repetida: vira ${essencia} essências, o triplo, porque você já tem todas as feras deste elemento e destas estrelas.` : `Vira ${essencia} essências. Você não tem outra igual.` };
}
/* Loja de Troca: pontos por fera, pelas estrelas de nascença. Fogo, água e vento dão Pontos de Maré (S.mare); luz e escuridão, de Eclipse
   (S.eclipse). A troca é trocaPontos(S, quais, confirmou), mais abaixo */
const PONTOS_FERA = { 3: 1, 4: 10, 5: 100 };
const pontosDe = f => ({ moeda: PAR.includes(FERAS[f.id].el) ? 'eclipse' : 'mare', n: PONTOS_FERA[FERAS[f.id].e] });
/* o que dá para fazer com esta fera agora. null se não existe. { fera, repetida, vezes, motivos, destinos: [{ k, n, ok, motivo, ... }] }
   k: 'guardar' | 'skill' (alvos: números das feras que ela pode ensinar) | 'material' (alvos: feras de mesmas estrelas já no nível máximo)
   | 'pontos' (moeda, pontos) | 'soltar' (rende: valeSoltar). vezes e motivos: a confirmação que ela pede ao sair (ver cuidadosCom) */
function destinos(S, i) {
  const f = feraDe(S, i); if (!f) return null;
  const so = S.feras.length < 2 ? 'É a sua única fera.' : '', preso = motivoFica(S, f), solta = motivoFica(S, f, false) || so, est = estDe(f);
  const irmas = S.feras.filter(g => servePara(g, f)), ensina = irmas.filter(g => lumestresPara(g) > 0).map(g => g.i);
  const evoluem = S.feras.filter(g => g !== f && estDe(g) === est && !motivoEvolui(g)).map(g => g.i);
  const d = (k, n, motivo, o = {}) => ({ k, n, ok: !motivo, motivo, ...o });
  return { fera: f, repetida: ehRepetida(S, f), ...cuidadosCom(f), destinos: [
    d('guardar', 'Guardar', ''),
    d('skill', 'Skill up', preso || (!irmas.length ? 'Você não tem outra fera desta família.' : !ensina.length ? 'As outras desta família já têm todas as habilidades no máximo.' : ''), { alvos: ensina }),
    d('material', 'Material', preso || (est >= EST_MAX ? 'Fera de 6 estrelas não serve de material.' : !evoluem.length ? `Nenhuma outra fera de ${est} ${est > 1 ? 'estrelas' : 'estrela'} está no nível máximo.` : ''), { alvos: est < EST_MAX ? evoluem : [] }),
    d('pontos', 'Trocar por pontos', preso || so || (typeof globalThis.trocaPontos === 'function' ? '' : 'A Loja de Troca ainda não abriu.'), { moeda: pontosDe(f).moeda, pontos: pontosDe(f).n }),
    d('soltar', 'Soltar', solta, { rende: valeSoltar(S, f) })
  ] };
}
/* as cópias que dá para soltar sem pena: fica sempre a melhor de cada fera, e nunca entra aqui quem está na equipe, travada, despertou,
   evoluiu, aprendeu, usa equipamento ou passou do nível 9. Devolve números i, para soltaFeras(S, repetidas(S)) */
function repetidas(S) {
  const usa = new Set([...S.runas, ...S.artes].map(x => x.on)), vale = f => (S.time.includes(f.i) ? 1e6 : 0) + f.desp * 1e5 + Math.max(0, estDe(f) - FERAS[f.id].e) * 5e4 + somaHab(f) * 1e4 + (usa.has(f.i) ? 5e3 : 0) + f.lv * 10, por = {};
  for (const f of S.feras) (por[f.id] = por[f.id] || []).push(f);
  return Object.values(por).flatMap(l => l.sort((a, b) => vale(b) - vale(a)).slice(1)).filter(f => vale(f) < 100 && !f.trava).map(f => f.i);
}
/* treino: repetidas viram experiência para outra fera. É um atalho, nunca uma exigência: lutar também leva ao nível máximo */
const xpTreino = f => { let n = { 3: 150, 4: 400, 5: 1200 }[FERAS[f.id].e] + f.xp; for (let l = 1; l < f.lv; l++) n += xpPara(l); return n; };
const faltaTeto = f => { let n = -f.xp; for (let l = f.lv; l < nvMax(f); l++) n += xpPara(l); return Math.max(0, n); };
/* quem pode virar treino de f: repetida, fora da equipe, sem ser a única da espécie */
function treina(S, i, quais) {
  const f = feraDe(S, i), s = new Set([].concat(quais).map(Number)); s.delete(+i);
  const vao = S.feras.filter(x => s.has(x.i) && !S.time.includes(x.i));
  if (!f || !vao.length || f.lv >= nvMax(f) || vao.some(x => x.trava)) return null;
  for (const id of new Set(vao.map(x => x.id))) if (!S.feras.some(x => x.id === id && !vao.includes(x))) return null;
  const xp = vao.reduce((a, x) => a + xpTreino(x), 0), is = new Set(vao.map(x => x.i));
  for (const x of [...S.runas, ...S.artes]) if (is.has(x.on)) x.on = 0;
  S.feras = S.feras.filter(x => !is.has(x.i));
  return { ...ganhaXp(S, i, xp), usadas: vao.length };
}
/* devolve a lista de prêmios, ou null se ninguém podia sair */
function soltaFeras(S, quais) {
  const s = new Set([].concat(quais).map(Number)), vao = S.feras.filter(f => s.has(f.i) && !S.time.includes(f.i)), r = [];
  if (!vao.length || vao.length >= S.feras.length || vao.some(f => f.trava)) return null;
  for (const f of vao) {
    const v = valeSoltar(S, f);
    for (const x of [...S.runas, ...S.artes]) if (x.on === f.i) x.on = 0;
    S.feras = S.feras.filter(x => x !== f);
    r.push(entrega(S, pzE(v.essencia))); if (v.peca) r.push(entrega(S, { t: 'peca', ...v.peca }));
  }
  return somaPremios(r);
}

/* ---------- equipamento que sobra ---------- */
/* fraca: null, ou o motivo em uma frase. Só é fraca a peça livre, sem melhoria e abaixo de Heroica que perde em tudo (estrelas, raridade,
   nota no +15 e poder no mesmo nível) para a que CADA fera da equipe usa naquele lugar. Se há lugar vazio na equipe, ela só é fraca
   quando já existem peças livres melhores para todos os lugares vazios */
const pzNo15 = x => { const y = { ...x, m: [...x.m] }; if (x.n < NIVEL_MAX_ITEM) y.m[1] = previaMelhora({ ...x, n: NIVEL_MAX_ITEM - 1 }).depois; return nota(y); };
const pzPerde = (x, y) => x.e <= y.e && x.r <= y.r && pzNo15(x) < pzNo15(y);
function motivoFraca(S, x) {
  if (!x || x.on || x.n || x.r > 2 || x.tr) return null;
  const l = x.t ? 'artes' : 'runas', mesmo = y => x.t ? y.t === x.t : y.s === x.s, onde = x.t ? (x.t === 'arma' ? 'arma' : 'relíquia') : 'encaixe ' + x.s;
  const usadas = S[l].filter(y => mesmo(y) && S.time.includes(y.on)), vazios = TIME_MAX - usadas.length;
  for (const y of usadas) {
    if (!pzPerde(x, y)) return null;
    const f = feraDe(S, y.on), igual = { ...x, n: y.n, on: f.i, m: [x.m[0], y.n ? previaMelhora({ ...x, n: y.n - 1 }).depois : x.m[1]] };
    if (poderDe(atributos(f, { ...S, [l]: S[l].map(z => z === y ? igual : z) }).total) >= poderDe(atributos(f, S).total)) return null;
  }
  if (vazios && S[l].filter(y => !y.on && y !== x && mesmo(y) && pzPerde(x, y)).length < vazios) return null;
  return vazios ? `Você tem ${vazios > 1 ? vazios + ' peças melhores livres' : 'uma peça melhor livre'} para ${vazios > 1 ? 'os lugares vazios' : 'o lugar vazio'} (${onde}).` : `Toda a equipe já usa algo melhor (${onde}).`;
}
/* lista 'runas' ou 'artes' -> [{ item, motivo }] */
const fracas = (S, lista = 'runas') => S[lista].map(item => ({ item, motivo: motivoFraca(S, item) })).filter(x => x.motivo);
/* vende por número i (só o que está livre) e devolve { n, cent, itens }, ou null. O recibo serve para desfazer enquanto a página não recarrega */
function vendeItens(S, quais) {
  const s = new Set([].concat(quais).map(Number)), itens = [...S.runas, ...S.artes].filter(x => s.has(x.i) && !x.on && !x.tr);
  if (!itens.length) return null;
  const cent = itens.reduce((a, x) => a + vende(x), 0);
  S.runas = S.runas.filter(x => !itens.includes(x)); S.artes = S.artes.filter(x => !itens.includes(x)); S.cent += cent; somaReal(S, 'cent', '', cent);
  return { n: itens.length, cent, itens };
}
/* true se desfez. false: já desfeita, centelhas gastas ou bolsa sem espaço */
function desfazVenda(S, v) {
  if (!v || !v.itens || v.feita || S.cent < v.cent) return false;
  const ru = v.itens.filter(x => !x.t), ar = v.itens.filter(x => x.t);
  if (S.runas.length + ru.length > BOLSA.runas || S.artes.length + ar.length > BOLSA.artes) return false;
  S.cent -= v.cent; somaReal(S, 'cent', '', -v.cent); S.runas.push(...ru); S.artes.push(...ar); v.feita = true;
  return true;
}

/* ---------- times salvos ---------- */
/* vagas por modo de batalha. S.times: { fase: [números i] }, o último time que venceu ali. S.timesU: { modo: [números i] }, o último usado.
   Mexer na equipe fora da tela de batalha apaga S.timesU, e a próxima luta nova começa com a equipe atual */
const VAGAS = { mapa: 4, masmorra: 4, escada: 4, rapida: 4 }, vagasMax = () => Math.max(...Object.values(VAGAS));
/* o time que a tela da fase mostra: { t: uma posição por vaga (0 = vazia), daqui: 1 se venceu nesta fase }. Fera que não existe mais deixa a vaga vazia */
function timeDe(S, x) {
  const f = faseDe(x), n = VAGAS[f.modo], arruma = l => { const t = (l || []).slice(0, n).map(i => feraDe(S, i) ? i : 0); while (t.length < n) t.push(0); return t; };
  const meu = arruma(S.times[f.id]); if (meu.some(Boolean)) return { t: meu, daqui: 1 };
  const ult = arruma(S.timesU[f.modo]); return { t: ult.some(Boolean) ? ult : arruma(S.time), daqui: 0 };
}

/* ---------- mapa ---------- */
/* o: ondas, com '*' no chefe; cada nome é família_elemento de bestiario.js. t: uma linha de história */
const ILHAS = [
  { id: 'mar', n: 'Enseada Submersa', cena: 'mar', perg: 'agua', t: 'A cidade afundou na noite em que o farol apagou. As feras de lá ainda esperam um sinal.', fases: [
    { n: 'Praia dos Náufragos', t: 'Pegadas molhadas saem do mar. Nenhuma volta.', o: ['bruxinha_agua panda_agua', 'fada_agua bruxinha_agua panda_agua'] },
    { n: 'Corais Partidos', t: 'Alguém passou por aqui carregando uma coisa muito quente.', o: ['ninja_agua panda_agua', 'panda_agua bruxinha_agua ninja_agua'] },
    { n: 'Rua Alagada', t: 'As placas ainda apontam o caminho. Os peixes obedecem.', o: ['fada_agua ninja_agua', 'panda_agua fada_agua bruxinha_agua'] },
    { n: 'Praça do Sino', t: 'O sino toca debaixo da água para avisar que está tudo escuro.', o: ['fada_escuridao panda_agua ninja_agua', 'anubis_agua fada_agua bruxinha_agua'] },
    { n: 'Jardim de Anêmonas', t: 'Uma fada guarda o jardim. Diz que viu um clarão subir a serra.', o: ['bruxinha_agua lampiao_agua panda_agua', 'campeao_agua ninja_agua fada_agua'] },
    { n: 'Fenda do Abissauro', t: 'Abissauro abraçou a cidade para ela não afundar mais. Não vai soltar sem luta.', o: ['panda_agua ninja_agua fada_agua', 'samurai_agua panda_agua', 'panda_agua dragao_agua* ninja_agua'] }
  ] },
  { id: 'mata', n: 'Mata do Orvalho', cena: 'mata', perg: 'vento', t: 'Sem a luz do farol, a mata cresceu por cima dos caminhos.', fases: [
    { n: 'Trilha Fechada', t: 'O caminho mudou de ideia durante a noite.', o: ['panda_vento ninja_vento', 'fada_vento panda_vento ninja_vento'] },
    { n: 'Ponte de Cipó', t: 'Aguenta uma fera por vez. Eles vieram em três.', o: ['bruxinha_vento ninja_vento', 'panda_vento bruxinha_vento fada_vento'] },
    { n: 'Passo de Pedra', t: 'As pedras do passo têm olhos. E opinião.', o: ['fada_fogo panda_vento fada_vento', 'samurai_vento panda_vento ninja_vento'] },
    { n: 'Lago Parado', t: 'O lago não reflete nada desde aquela noite.', o: ['panda_vento anubis_agua bruxinha_vento', 'dancarina_vento ninja_vento panda_vento'] },
    { n: 'Clareira Dourada', t: 'Aqui ainda sobrou um restinho de luz. Todos brigam por ela.', o: ['fada_luz panda_vento fada_vento', 'anubis_vento samurai_vento ninja_vento'] },
    { n: 'Trono do Verdugal', t: 'Verdugal se declarou rei porque ninguém mais enxergava a coroa.', o: ['panda_vento fada_vento ninja_vento', 'campeao_vento panda_vento bruxinha_vento', 'bruxinha_vento cavaleiro_vento* dancarina_vento'] }
  ] },
  { id: 'serra', n: 'Serra da Fornalha', cena: 'fogo', perg: 'fogo', t: 'A fumaça sobe em linha reta. Alguém está alimentando este fogo.', fases: [
    { n: 'Subida das Cinzas', t: 'Cinza fresca. A chama passou por aqui há pouco.', o: ['bruxinha_fogo fada_fogo', 'ninja_fogo fada_fogo bruxinha_fogo'] },
    { n: 'Rio de Lava', t: 'Dá para atravessar pulando. Quase sempre.', o: ['fada_fogo panda_fogo ninja_fogo', 'dancarina_fogo fada_fogo bruxinha_fogo'] },
    { n: 'Mina Acesa', t: 'Os mineiros foram embora e deixaram o fogo tomando conta.', o: ['fada_escuridao bruxinha_fogo fada_fogo', 'campeao_fogo ninja_fogo panda_fogo'] },
    { n: 'Ponte Rachada', t: 'A ponte estala. O guardião do outro lado também.', o: ['ninja_fogo fada_fogo bruxinha_fogo', 'lampiao_fogo panda_fogo fada_fogo'] },
    { n: 'Boca do Vulcão', t: 'De noite dá para ver: alguém guarda uma chama azulada lá no alto.', o: ['samurai_fogo ninja_fogo bruxinha_fogo', 'dancarina_fogo campeao_fogo panda_fogo'] },
    { n: 'Cova do Magmório', t: 'Magmório prometeu a um amigo não deixar ninguém passar.', o: ['bruxinha_fogo fada_fogo panda_fogo', 'lampiao_fogo dancarina_fogo panda_fogo', 'samurai_fogo dragao_fogo* campeao_fogo'] }
  ] },
  { id: 'topo', n: 'Topo do Farol', cena: 'topo', perg: 'luzesc', t: 'A chama roubada está aqui em cima. E quem a roubou também.', fases: [
    { n: 'Porta Arrombada', t: 'A porta foi aberta por dentro. Ele nunca saiu daqui.', o: ['bruxinha_escuridao panda_escuridao', 'panda_escuridao fada_escuridao bruxinha_escuridao'] },
    { n: 'Escada em Caracol', t: 'São 199 degraus. Em cada um, uma vela apagada.', o: ['bruxinha_escuridao fada_escuridao ninja_luz', 'dancarina_escuridao ninja_escuridao fada_escuridao'] },
    { n: 'Quarto dos Faroleiros', t: 'Na parede, riscos contam as noites sem dormir.', o: ['bruxinha_luz panda_luz fada_luz', 'anubis_escuridao bruxinha_escuridao panda_luz'] },
    { n: 'Sala dos Espelhos', t: 'Os espelhos estão cobertos com panos. A luz devia incomodar alguém.', o: ['lampiao_luz ninja_luz bruxinha_luz', 'campeao_escuridao samurai_luz panda_luz'] },
    { n: 'Varanda do Vento', t: 'Dá para ouvir um choro baixinho do outro lado da porta.', o: ['lampiao_escuridao panda_escuridao ninja_escuridao', 'dancarina_escuridao dancarina_luz anubis_luz'] },
    { n: 'A Chama Roubada', t: 'Fornalgor segura a chama com as duas mãos. Está tremendo.', o: ['panda_escuridao fada_escuridao bruxinha_escuridao', 'lampiao_escuridao anubis_escuridao dancarina_escuridao', 'anubis_escuridao cavaleiro_fogo* campeao_escuridao'] }
  ] }
];
const HISTORIA_FIM = [
  'Fornalgor cai sentado, ainda abraçado à chama.',
  '"Eu só não queria ficar no escuro", ele diz. "Aí fiquei com a luz, e o escuro foi para todo mundo."',
  'Vocês põem a chama de volta juntos. O farol acende, e as ilhas respondem uma por uma.',
  'Fornalgor pergunta se pode ficar perto da lâmpada. Pode. Ele agora luta ao seu lado.'
];

/* nível dos inimigos e força por ordem de fase. A força foi conferida com simulaLuta() do motor */
const pzRampa = (n, a, b) => Array.from({ length: n }, (_, k) => Math.round(a + (b - a) * k / (n - 1)));
const NIVEIS = {
  normal: [1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
  dificil: pzRampa(24, 26, 40), masm: [3, 10, 18, 25, 29, 32, 35, 37, 39, 40],
  abismo: Array(11).fill(40), fenda: [26, 32, 38, 40, 40], rapida: [6, 12, 18, 22, 26, 30, 34, 38, 40],
  tfacil: [...pzRampa(60, 2, 40), ...Array(40).fill(40)], tdificil: [...pzRampa(40, 24, 40), ...Array(60).fill(40)]
};
/* força por fase no mapa; nos outros caminhos, pontos ao longo do trajeto, com linha reta entre eles */
const FORCA = {
  normal: [.95, 1.2, 1.5, 1.2, 1.2, .92, 2.55, 2.4, 1.95, 1.9, 1.65, .96, 3.1, 2.55, 2.5, 2.6, 2.22, 1.45, 4.7, 4.6, 4.5, 3.77, 3.89, 1.26],
  dificil: [4.4, 4.6, 4.7, 4.1, 4.4, 2.9, 6.4, 6.6, 5.2, 5.6, 5.4, 3.75, 7.2, 6.8, 6.7, 6.6, 6.4, 3.8, 8.4, 7.8, 8, 6.7, 7.6, 2.75],
  masm: [1, 2.6, 4.4, 5.6, 5.8, 6, 6.2, 6.4, 6.7, 7], abismo: [9, 9], fenda: [6, 6], rapida: [1, 1],
  tfacil: [1, 2.6, 4.4, 5.8, 5, 4.6, 5, 5.6, 6, 6.2, 6.2],
  /* um valor por andar, achado com ajustaEscada() de simula-jornada.js: cada grupo de inimigos rende diferente, então o número oscila,
     mas a força que a equipe precisa sobe sem degraus (0,7 no andar 1, 1,75 no 35, 2,7 no 65, 4 no 100; chefes 10% acima) */
  tdificil: [
    4.4, 6.4, 3.4, 5.9, 4.7, 4.5, 3.8, 4.8, 3.9, 3.3, 4.1, 4.8, 6.7, 3.6, 5.2, 5.3, 4.6, 4.1, 5.2, 4.5, 4.5, 3.4, 5.5, 6.5, 4,
    5.6, 4.6, 6.2, 5.2, 3.1, 4.2, 4.9, 3.9, 6.4, 7.9, 4.4, 8, 4.5, 7.3, 4.3, 5.5, 4.9, 5.9, 4.6, 6.9, 4.8, 7.3, 9.5, 5.5, 6.2,
    7.1, 6.9, 6.1, 7.1, 6.3, 7.4, 6, 9.3, 11.8, 5.5, 10.7, 8.6, 8.6, 9.1, 8.6, 7.6, 9.1, 7.1, 10.6, 11.2, 7.8, 12.4, 8.2, 12.9, 10.9,
    10.5, 9, 10.5, 8.2, 7.4, 16.5, 12.5, 16.9, 9.2, 15.1, 12.6, 11.7, 10.6, 11.9, 9.8, 12.2, 9.9, 14.5, 19.4, 10.9, 17.2, 14.1, 14.3, 12, 13.5]
};
/* fase com chefe já é mais dura (mais ondas ou mais vida): a força geral dela é menor */
const ALIVIO_CHEFE = { normal: 1, dificil: 1, masm: 1, tfacil: .75, tdificil: 1, abismo: 1, fenda: 1, rapida: 1 };
/* a força vai inteira para o ataque e só em parte (PARTE_VIDA) para a vida: fase difícil é perigosa, não demorada */
const VIDA_BASE = .6, CHEFE_VIDA = 1.3, CHEFE_ATAQUE = 1.1, PARTE_VIDA = .15;
/* parte da força sai do ataque e vai para a vida: um inimigo mais forte aguenta mais, e não derruba uma fera com um golpe só */
const PESO_ATAQUE = .8, PESO_VIDA = .2;
/* Escada fácil e masmorras: força de cada fase, achada com ajustaFacil() de simula-jornada.js para a exigência subir por igual */
const FORCA_FASE = {
  essencia: [1.91, 1.51, 1.9, 2.53, 3.33, 2.89, 3.57, 4.19, 5.26, 6.38],
  runas: [1.56, 1.59, 1.91, 2.42, 2.89, 2.63, 3.14, 3.98, 4.67, 5.44],
  artes: [1.48, 1.5, 2.01, 2.52, 3.39, 3.34, 4.22, 5.35, 6.17, 7.56],
  pedras: [2.03, 1.58, 2.02, 2.66, 3.43, 2.1, 2.55, 3.45, 4.26, 4.52],
  facil: [2.66, 3.45, 1.8, 1.61, 1.41, 2.46, 1.66, 2.06, 1.48, 2.03, 1.56, 2.48, 3.22, 1.82, 2.74, 2.27, 2.46, 2.32, 2.7, 1.86, 2.72, 2.19, 3.22, 3.95, 2.29,
    3.98, 2.7, 3.75, 2.84, 2.3, 2.96, 3.57, 2.66, 3.95, 5.21, 3.12, 5.35, 4.92, 7.62, 3.51, 5.67, 4.71, 5.92, 3.85, 5.63, 4.19, 5.3, 5.97, 3.75, 3.42,
    5, 5.21, 4.56, 5.08, 4.44, 5.77, 4.56, 6.33, 6.83, 3.62, 7.12, 5.92, 6.07, 5.92, 5.97, 5.17, 6.38, 5.21, 7.12, 7.18, 5.49, 7.75, 5.67, 8.02, 7.06,
    7.06, 5.92, 7.12, 5.53, 4.55, 8.87, 8.29, 9.25, 6.38, 9.49, 7.62, 7.82, 6.72, 8.22, 5.45, 8.15, 6.28, 9.41, 10.24, 6.95, 10.68, 8.5, 8.87, 7.37, 7.75]
};
/* os secundários das runas ficaram mais fortes: sobem junto os inimigos de quem já joga com runas boas. O mapa normal e os primeiros
   andares não mudam. Medido com equipesEscada(): devolveria a dificuldade de antes entre 1,1 e 1,4; fica perto de 1,2 para não
   castigar quem ainda usa runas antigas */
const SOBE_RUNAS = { abismo: () => 1, fenda: () => 1, rapida: () => 1, normal: () => 1, dificil: () => 1.18, masm: k => k < 2 ? 1 : k < 3 ? 1.1 : 1.2, tfacil: k => Math.min(1.2, Math.max(1, 1 + (k - 20) * .02)), tdificil: k => 1.1 + Math.min(.1, k / 300) };
const pzForca = (g, k) => {
  const p = FORCA[g], x = k / (NIVEIS[g].length - 1) * (p.length - 1), a = Math.min(p.length - 2, Math.floor(x));
  return (p[a] + (p[a + 1] - p[a]) * (x - a)) * SOBE_RUNAS[g](k);
};
/* 'fada_agua dragao_agua*' -> [{ id, lv, desp, hab, vidaX, atkX, chefe }], o formato de simulaLuta e criaUnidade(1, x, x) */
/* boss: o que o chefe tem de especial, se tiver: { t título, tam tamanho extra na cena, hab níveis das habilidades, pas passiva a mais } */
/* passo: na Escada os inimigos despertam um de cada vez, a cada `passo` níveis depois do 25, e não todos no mesmo andar */
const pzOnda = (txt, nv, x, boss, passo = 0) => txt.split(' ').map((p, i) => {
  const chefe = p.endsWith('*'), B = chefe && boss || {}, ordem = chefe ? 0 : i + 1;
  return { id: 'nv_' + (chefe ? p.slice(0, -1) : p), lv: nv, desp: nv > 25 + passo * ordem ? 1 : 0, hab: B.hab || [0, 0], vidaX: +(VIDA_BASE * (1 + (x - 1) * PARTE_VIDA) * Math.max(1, x) ** PESO_VIDA * (chefe ? CHEFE_VIDA : 1)).toFixed(2),
    atkX: +((x > 1 ? x ** PESO_ATAQUE : x) * (chefe ? CHEFE_ATAQUE : 1)).toFixed(2), chefe: chefe ? 1 : 0, ...(B.t ? { titulo: B.t, tam: B.tam, pas: [].concat(B.pas), golpe: B.golpe } : {}) };
});

/* ---------- prêmios das fases ---------- */
/* descrição de um prêmio: { t, k, n } fixo, ou com sorteio: n [mín, máx], ch chance, e e r pesos de estrelas e raridade */
const pzP = (k, n = 1) => ({ t: 'perg', k, n });
const pzC = n => ({ t: 'cent', k: '', n });
const pzE = n => ({ t: 'essencia', k: '', n });
const pzK = n => ({ t: 'cristal', k: '', n });
const pzF = n => ({ t: 'farol', k: '', n });
const pzL = n => ({ t: 'lumestre', k: '', n });
const pzR = n => ({ t: 'recomeco', k: '', n });   // Pedra do Recomeço: sorteia de novo os secundários de uma runa +12
/* pesos por nível da fase: estrelas de 1 a 6 e raridade de 0 a 4 */
const pzEstrelas = nv => nv < 8 ? [50, 40, 10, 0, 0, 0] : nv < 16 ? [0, 45, 45, 10, 0, 0] : nv < 24 ? [0, 0, 45, 45, 10, 0] : nv < 32 ? [0, 0, 0, 50, 42, 8] : nv < 38 ? [0, 0, 0, 15, 60, 25] : [0, 0, 0, 0, 55, 45];
const pzRaro = nv => nv < 8 ? [40, 45, 14, 1, 0] : nv < 16 ? [20, 45, 28, 7, 0] : nv < 24 ? [8, 36, 38, 16, 2] : nv < 32 ? [0, 25, 42, 26, 7] : [0, 10, 40, 36, 14];
const pzPeca = (t, nv, ch) => ({ t, k: '', n: 1, ch, e: pzEstrelas(nv), r: pzRaro(nv) });

const FASES = {};
function pzFase(g, k, id, base, o, cent, sorte, primeira) {
  const nv = NIVEIS[g][k], forca = base.forca || Math.min((FORCA_FASE[base.sub] || [])[g === 'tfacil' || g === 'masm' ? k : -1] || 99, pzForca(g, k) * (o.some(w => w.includes('*')) ? ALIVIO_CHEFE[g] : 1) * (base.peso || 1)), ondas = o.map(w => pzOnda(w, nv, forca, base.boss, base.passo)), chefe = ondas.flat().find(u => u.chefe);
  /* as primeiras lutas são curtas */
  const curta = g === 'normal' && k < 6 ? .5 + k * .07 : (g === 'tfacil' || g === 'masm') && nv < 6 ? .65 : 1;
  for (const e of ondas.flat()) e.vidaX = +(e.vidaX * curta).toFixed(2);
  if (chefe) sorte.push({ t: 'peca', k: chefe.id, n: 1, ch: PAR.includes(FERAS[chefe.id].el) && FERAS[chefe.id].e === 5 ? (g === 'masm' ? .2 : .1) : .3, limite: 1 });
  FASES[id] = { id, modo: base.modo, sub: base.sub, k, nv, n: base.n, t: base.t || '', cena: base.cena, chefe: chefe ? chefe.id : null, ondas,
    premio: { cent, xp: Math.round((40 + nv * 12) * (base.xpX || 1)), sorte, primeira }, ...(base.abismo ? { abismo: 1 } : {}) };
  return id;
}
ILHAS.forEach((il, a) => {
  for (const dif of ['normal', 'dificil']) {
    const D = dif === 'dificil';
    il[dif] = il.fases.map((f, b) => {
      const k = a * 6 + b, nv = NIVEIS[dif][k], chefe = 'nv_' + (f.o.join(' ').match(/(\w+)\*/) || [])[1];
      const extra = [
        [{ t: 'runa', e: D ? 5 : 2 + (a >> 1), r: D ? 3 : 2 }], [pzP('mistico')], [D || il.perg !== 'luzesc' ? pzP(D ? 'mistico' : il.perg) : pzP('luzesc')],
        [pzL(1)], [pzP('mistico'), { t: 'arte', e: D ? 5 : 3, r: D ? 3 : 2 }],
        [pzP('mistico', 2), { t: 'peca', k: chefe, n: D ? 20 : 10 }, { t: 'runa', e: D ? 6 : 4, r: 3 }]
      ][b].slice();
      if (b === 5) extra.push(pzF(5));
      if (D && b === 5) extra.push(pzP(a % 2 ? 'total' : 'luzesc'));
      if (k === 23) extra.push(D ? { t: 'arte', e: 6, r: 4 } : { t: 'fera', k: 'nv_cavaleiro_fogo' });
      return pzFase(dif, k, dif + '-' + (k + 1), { modo: 'mapa', sub: dif, n: f.n, t: f.t, cena: il.cena }, f.o, Math.round(40 + nv * 7),
        [{ ...pzE(1 + (nv >> 3)), ch: .5 }, pzPeca('runa', nv, .45), pzPeca('arte', nv, .06), { t: 'perg', k: 'elemental', n: 1, ch: .015, limite: 1 }],
        [pzC(80 + nv * 12), pzK(D ? 40 : 20), pzE(3 + (nv >> 2)), ...extra]);
    });
  }
});

/* masmorras: 10 andares cada. A cada queda certa, uma chance a mais.
   o: ondas dos andares 1 a 5 e, depois, dos andares 6 a 10. boss: o dono da masmorra, que não é chefe em nenhum outro lugar.
   t: título nos andares 1 a 5 e nos 6 a 10; pas: passiva só dele ali, somada à da fera; peso: acerto de força medido com forcaPrecisa() */
/* golpe anunciado: o chefe avisa em uma vez e solta na próxima. A regra está em doChefe(), em combate.js */
const pzGolpe = (n, tipo, falta, h, aviso, d, o = {}) => ({ n, tipo, falta, aviso, d, ...o, h: { n, cd: 0, golpes: 1, ef: [], anim: 'Atk2', forte: 1, alvo: 'todos', ...h, d } });
const MASMORRAS = {
  essencia: { n: 'Poço das Essências', cena: 'mata', t: 'O fundo brilha. Leve um balde. O brilho tem asas e não gosta de baldes.', da: 'Essência e, às vezes, um Lumestre',
    o: ['panda_agua bruxinha_vento fada_luz', 'ninja_vento dragao_luz* fada_agua', 'dancarina_agua campeao_vento lampiao_agua', 'samurai_vento dragao_luz* anubis_luz'],
    boss: { t: ['o Brilho do Fundo', 'o Sol do Fundo do Poço'], pas: { n: 'Fonte que Brilha', g: 'turno', para: 'time', cura: .02, d: 'No começo do próprio turno, cura cada um da equipe em 2% da vida.' },
      golpe: pzGolpe('Clarão do Fundo', 'dano', .25, { m: 1.6, fx: 'explosao' }, 'Tire 25% da vida dele antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 160% do ataque e cura a equipe dele em 12% da vida. Tire 25% da vida dele antes disso para interromper.', { cura: .12 }) }, peso: [1.4, .74] },
  runas: { n: 'Gruta dos Ecos', cena: 'mar', t: 'As paredes guardam runas. É só pedir com jeito, ou com força.', da: 'Runas',
    o: ['ninja_agua panda_vento bruxinha_fogo', 'panda_agua cavaleiro_agua* ninja_vento', 'anubis_agua lampiao_escuridao campeao_agua', 'samurai_agua cavaleiro_agua* anubis_vento'],
    boss: { t: ['o Guardião dos Ecos', 'a Voz da Gruta'], pas: { n: 'O Eco Responde', g: 'aoSerAtacado', ch: .25, para: 'atacante', contra: .5, d: 'Depois de levar dano de um ataque, tem 25% de chance: contra-ataca com 50% do ataque.' },
      golpe: pzGolpe('Eco Inteiro', 'golpes', 2, { m: 1.6, fx: 'onda' }, 'Acerte 2 golpes nele antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 160% do ataque. Acerte 2 golpes nele antes disso para interromper. Habilidade de vários golpes conta cada um.') }, peso: [.79, .8] },
  artes: { n: 'Forja Naufragada', cena: 'fogo', t: 'A forja afundou acesa e nunca aceitou apagar. O ferreiro também não.', da: 'Armas e relíquias',
    o: ['panda_fogo ninja_fogo panda_escuridao', 'bruxinha_fogo cavaleiro_luz* panda_fogo', 'samurai_fogo anubis_fogo campeao_fogo', 'campeao_fogo cavaleiro_luz* anubis_fogo'],
    boss: { t: ['o Aço em Branco', 'a Bigorna que Voa'], pas: { n: 'Têmpera', g: 'turno', para: 'si', se: { vida: '<0.5' }, ef: [{ k: 'ataque', t: 2, ch: 1, em: 'si' }], d: 'No começo do próprio turno, se a vida estiver abaixo de 50%, aumenta em 35% o próprio ataque por 2 turnos.' },
      golpe: pzGolpe('Queda da Bigorna', 'efeitos', 1, { m: 3.4, fx: 'investida', alvo: 'um' }, 'Jogue 1 efeito ruim nele, mesmo que ele resista.', 'Avisa em uma vez e solta na próxima: ataca quem tem mais ataque, com 340% do ataque. Jogue 1 efeito ruim nele antes disso para interromper: vale mesmo se ele resistir.', { alvo: 'um' }) }, peso: [1.06, 1.1] },
  pedras: { n: 'Pedreira da Lua', cena: 'topo', t: 'Quem lima pedra de noite não ouve reclamação. Só um bater de asas.', da: 'Pedras de grind e gemas',
    o: ['bruxinha_escuridao ninja_luz panda_escuridao', 'fada_escuridao arcanjo_escuridao* panda_luz', 'anubis_escuridao samurai_luz lampiao_escuridao', 'dancarina_escuridao arcanjo_escuridao* samurai_escuridao'],
    boss: { t: ['o Lado Escuro da Lua', 'o Eclipse Inteiro'], pas: { n: 'Lua Nova', g: 'aliadoCai', para: 'si', barra: .3, escudo: .1, t: 2, d: 'Quando um aliado cai, ganha 30% da barra de turno e um escudo de 10% da vida por 2 turnos.' },
      golpe: pzGolpe('Eclipse', 'protege', 0, { m: 2.4, fx: 'explosao' }, 'Quem tiver um efeito bom leva metade.', 'Avisa em uma vez e solta na próxima: ataca todos com 240% do ataque. Não dá para interromper, mas quem tiver escudo ou outro efeito bom leva metade.') }, peso: [1.25, 1.02] }
};
for (const m in MASMORRAS) {
  const M = MASMORRAS[m];
  M.fases = NIVEIS.masm.map((nv, k) => {
    const alto = k >= 5, sorte = [], ultimo = k === 9;
    if (m === 'essencia') sorte.push({ ...pzE([3 + k, 5 + Math.floor(k * 1.6)]), ch: 1 }, { ...pzL(1), ch: .02 + k * .002, limite: 1 });
    else {
      sorte.push({ ...pzE(1 + (k >> 2)), ch: .4 });
      if (m === 'runas') sorte.push(pzPeca('runa', nv, 1), pzPeca('runa', nv, .05 + k * .02));
      if (m === 'artes') sorte.push(pzPeca('arte', nv, .75), pzPeca('runa', nv, .25));
      if (m === 'pedras') { sorte.push({ ...pzPeca('pedra', nv, .8) }, pzPeca('pedra', nv, .05 + k * .02)); if (k >= 4) sorte.push({ ...pzR(1), ch: .03 + k * .01 }); }
    }
    const primeira = [pzC(100 + nv * 14), pzK(30)];
    if (k % 3 === 1) primeira.push(pzP('mistico'));
    if (k === 4 || ultimo) primeira.push(pzL(1), pzF(3));
    if (m === 'runas' || m === 'artes') primeira.push({ t: m === 'runas' ? 'runa' : 'arte', e: Math.min(6, 3 + (k >> 1)), r: ultimo ? 4 : 3 });
    if (m === 'pedras' && k % 2) primeira.push({ t: 'pedra', e: 6, r: 3 });
    if (m === 'pedras' && k > 3) primeira.push(pzR(1));
    return pzFase('masm', k, m + '-' + (k + 1), { modo: 'masmorra', sub: m, n: M.n + ', andar ' + (k + 1), cena: M.cena, peso: M.peso[+alto],
      boss: { t: M.boss.t[+alto], tam: alto ? 1.2 : 1.1, hab: alto ? [2, 2] : [0, 0], pas: M.boss.pas, golpe: M.boss.golpe } },
      [M.o[alto ? 1 : 0], M.o[alto ? 3 : 2]], Math.round(30 + nv * 5), sorte, primeira);
  });
}

/* Abismo: o andar 11 de cada masmorra, para equipes prontas. O chefe ganha uma segunda passiva, que pede outra resposta:
   Poço: cada ataque sofrido adianta a vez dele (poucos golpes fortes). Gruta: casca que só golpes quebram (vários golpes).
   Forja: tira efeitos bons da equipe e o golpe anunciado cresce com a vida dele (limpar e defender). Pedreira: apaga passivas e atrasa.
   forca: achada com forcaPrecisa() de simula-jornada.js */
const ABISMO = {
  essencia: { t: 'o Poço sem Fundo', forca: 5.6, o: ['dancarina_agua lampiao_agua campeao_luz', 'lampiao_luz dragao_luz* lampiao_agua'],
    pas: { n: 'Paciência Curta', g: 'aoSerAtacado', para: 'si', barra: .12, d: 'Cada vez que é atacado, ganha 12% da barra de turno. Poucos ataques fortes são melhores que muitos fracos.' } },
  runas: { t: 'o Eco de Todos os Ecos', forca: 9, o: ['samurai_agua anubis_vento lampiao_escuridao', 'campeao_agua cavaleiro_agua* dancarina_escuridao'],
    pas: { n: 'Casca de Eco', g: 'turno', para: 'si', se: { vida: '>0.3' }, ch: .5, ef: [{ k: 'casca', t: 5, ch: 1, em: 'si' }], d: 'No começo do próprio turno, enquanto a vida estiver acima de 30%, tem 50% de chance de criar uma casca de 5 camadas. Com ela, só sofre 20% do dano, e cada golpe quebra uma camada.' } },
  artes: { t: 'a Forja que Respira', forca: 7.6, o: ['samurai_fogo campeao_fogo dancarina_fogo', 'anubis_fogo cavaleiro_luz* lampiao_fogo'],
    pas: { n: 'Ferrugem', g: 'turno', para: 'inimigos', tira: 1, d: 'No começo do próprio turno, tira 1 efeito bom de cada inimigo.' },
    golpe: pzGolpe('Sopro da Fornalha', 'efeitos', 3, { m: 1.1, esc: { hp: .025 }, fx: 'explosao' }, 'Jogue 3 efeitos ruins nele, mesmo que ele resista.', 'Avisa em uma vez e solta na próxima: ataca todos com 110% do ataque mais 2,5% da vida máxima dele. Jogue 3 efeitos ruins nele antes disso para interromper: vale mesmo se ele resistir.') },
  pedras: { t: 'o Lado que Ninguém Viu', forca: 4.6, o: ['anubis_escuridao samurai_escuridao lampiao_escuridao', 'dancarina_escuridao arcanjo_escuridao* campeao_escuridao'],
    pas: { n: 'Maré Morta', g: 'turno', para: 'inimigos', ef: [{ k: 'lento', t: 1, ch: .5, em: 'alvo' }, { k: 'esquece', t: 1, ch: .35, em: 'alvo' }], d: 'No começo do próprio turno, tenta deixar cada inimigo lento (50% de chance) e fazer esquecer a passiva (35%) por 1 turno.' } }
};
for (const m in ABISMO) {
  const M = MASMORRAS[m], X = ABISMO[m], ouro = t => ({ t, k: '', n: 1, ch: 1, e: [0, 0, 0, 0, 35, 65], r: [0, 0, 32, 46, 22] });
  const cai = { essencia: [{ ...pzE([18, 26]), ch: 1 }, { ...pzL(1), ch: .08, limite: 1 }], runas: [ouro('runa'), { ...ouro('runa'), ch: .3 }], artes: [ouro('arte'), { ...ouro('runa'), ch: .3 }], pedras: [ouro('pedra'), { ...ouro('pedra'), ch: .3 }] }[m];
  M.fases.push(pzFase('abismo', 10, m + '-11', { modo: 'masmorra', sub: m, n: M.n + ', Abismo', t: 'Depois do último andar tem mais um. Ninguém pôs na placa.', cena: M.cena, forca: X.forca, abismo: 1,
    boss: { t: X.t, tam: 1.3, hab: [3, 3], pas: [M.boss.pas, X.pas], golpe: X.golpe || M.boss.golpe } }, X.o, 400, [...cai, { ...pzR(1), ch: m === 'pedras' ? .35 : .15 }],
    [pzC(3000), pzK(200), pzR(3), pzP('total'), pzL(1), { t: { essencia: 'runa', runas: 'runa', artes: 'arte', pedras: 'pedra' }[m], e: 6, r: 4 }]));
}

/* Fenda da Tormenta: a raid. As duas primeiras feras do time ficam na frente e as outras atrás (u.tras, em prepara() de combate.js):
   golpe em um alvo só acerta quem está atrás depois que a frente cai. A tormenta joga efeitos ruins o tempo todo. Rende pedras */
MASMORRAS.fenda = { n: 'Fenda da Tormenta', cena: 'mar', t: 'O mar abriu ao meio e algo ficou olhando de dentro. Duas na frente, duas atrás, e ninguém solta a corda.', da: 'Pedras de grind e gemas de 6 estrelas',
  o: ['samurai_agua anubis_escuridao campeao_agua', 'lampiao_agua valquiria_escuridao* dancarina_escuridao'],
  boss: { t: ['a Asa da Tormenta', 'o Olho da Tormenta'], pas: { n: 'Tormenta sem Fim', g: 'turno', para: 'inimigos', ef: [{ k: 'semcura', t: 1, ch: .3, em: 'alvo' }, { k: 'fraco', t: 1, ch: .3, em: 'alvo' }, { k: 'lento', t: 1, ch: .3, em: 'alvo' }], d: 'No começo do próprio turno, tenta impedir a cura, enfraquecer e deixar lento cada inimigo por 1 turno (30% de chance para cada efeito).' },
    golpe: pzGolpe('Rasgo na Fenda', 'dano', .12, { m: 1.9, esc: { hp: .01 }, fx: 'explosao' }, 'Tire 12% da vida dele antes da próxima vez.', 'Avisa em uma vez e solta na próxima: ataca todos com 190% do ataque mais 1% da vida máxima dele. Tire 12% da vida dele antes disso para interromper.') } };
MASMORRAS.fenda.fases = NIVEIS.fenda.map((nv, k) => {
  const M = MASMORRAS.fenda, r = [[0, 40, 42, 16, 2], [0, 20, 50, 25, 5], [0, 0, 55, 36, 9], [0, 0, 42, 44, 14], [0, 0, 28, 48, 24]][k], pedra = ch => ({ t: 'pedra', k: '', n: 1, ch, e: [0, 0, 0, 0, 0, 1], r });
  const id = pzFase('fenda', k, 'fenda-' + (k + 1), { modo: 'masmorra', sub: 'fenda', n: M.n + ', andar ' + (k + 1), t: 'Duas na frente, duas atrás.', cena: M.cena, forca: [4, 5, 5.6, 6.4, 7.4][k],
    boss: { t: M.boss.t[+(k > 2)], tam: 1.3, hab: k > 2 ? [3, 3] : [1, 1], pas: M.boss.pas, golpe: M.boss.golpe } }, M.o, 200 + k * 60, [pedra(1), pedra(.35 + k * .1), { ...pzR(1), ch: .08 + k * .04 }],
    [pzC(800 + k * 500), pzK(60 + k * 30), pzR(1 + (k >> 1)), { t: 'pedra', e: 6, r: k > 2 ? 4 : 3 }]);
  for (const e of FASES[id].ondas.flat()) e.linha = 1;
  return id;
});

/* Evolução Rápida: 9 lutas de treino, três por dificuldade. Um passe por vitória, 5,5 vezes a experiência de uma fase do mesmo nível
   e só centelhas de prêmio. Aqui não vale o bônus de fera atrasada (pzAlcanca). O passe só sai na vitória, em drops() */
const RAPIDA = { n: 'Evolução Rápida', cena: 'farol', t: 'Os antigos faroleiros treinavam aqui antes de cada tempestade. A corda ainda aguenta.', xpX: 5.5, gratis: 4, pacote: 5, preco: 100, grupos: [
  { n: 'Equipe iniciante', fases: [0, 1, 2] }, { n: 'Equipe média', fases: [3, 4, 5] }, { n: 'Equipe forte', fases: [6, 7, 8] }], fases: [] };
[['Pátio da Corda', 'panda_agua bruxinha_vento', 'panda_fogo ninja_agua fada_vento'], ['Roda de Baldes', 'ninja_vento panda_fogo', 'bruxinha_agua panda_vento ninja_fogo'], ['Escada Molhada', 'fada_fogo panda_agua ninja_vento', 'samurai_agua ninja_fogo panda_vento'],
  ['Mastro Torto', 'panda_luz ninja_agua bruxinha_fogo', 'campeao_vento panda_fogo dancarina_agua'], ['Sino de Bronze', 'samurai_vento panda_agua ninja_fogo', 'anubis_fogo campeao_agua dancarina_vento'], ['Doca de Pedra', 'anubis_agua lampiao_fogo ninja_vento', 'samurai_fogo anubis_vento campeao_agua'],
  ['Vigia da Neblina', 'campeao_agua samurai_vento dancarina_fogo', 'anubis_escuridao lampiao_agua campeao_vento'], ['Lente Rachada', 'lampiao_luz anubis_fogo samurai_agua', 'cavaleiro_vento campeao_fogo dancarina_agua'], ['Última Lanterna', 'samurai_luz campeao_escuridao anubis_vento', 'valquiria_fogo ancestral_agua dancarina_luz']]
  .forEach(([n, ...o], k) => RAPIDA.fases.push(pzFase('rapida', k, 'rapida-' + (k + 1), { modo: 'rapida', sub: 'rapida', n, t: RAPIDA.t, cena: RAPIDA.cena, xpX: RAPIDA.xpX, forca: [2.2, 4.4, 4.4, 4.6, 3.9, 4.9, 4.3, 6.9, 5.2][k] }, o, Math.round(40 + NIVEIS.rapida[k] * 7), [], [])));
/* passes de hoje: { restam, total, comprou }. Tudo mora em S.dia, que recomeça na virada das missões e não acumula */
const passes = S => { viraDia(S); const d = S.dia.feito, total = RAPIDA.gratis + (d.passe ? RAPIDA.pacote : 0); return { restam: Math.max(0, total - (d.rapida || 0)), total, comprou: !!d.passe }; };
/* null se não dá: já comprou hoje ou faltam cristais */
function compraPasses(S) {
  if (passes(S).comprou || S.cristal < RAPIDA.preco) return null;
  S.cristal -= RAPIDA.preco; S.dia.feito.passe = 1;
  return passes(S);
}
/* milissegundos até a virada do dia */
const ateVirar = () => { const d = agoraPremios(); return +new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - +d; };
/* XP em Dobro: S.xpd = hora em que acaba. Outro igual soma tempo, nunca efeito */
const XPD_TETO = 30 * 864e5, xpDobro = S => Math.max(0, S.xpd - +agoraPremios());
/* experiência de uma fera em uma vitória nesta fase, com tudo contado */
const xpNaFase = (S, x, lv) => { const f = faseDe(x); return Math.round(f.premio.xp * (f.modo === 'rapida' ? 1 : pzAlcanca(lv, f.nv)) * (xpDobro(S) ? 2 : 1)); };

/* Escada do Farol: 100 andares, fácil e difícil. O progresso recomeça a cada mês, e os prêmios também */
const ESCADA = { n: 'Escada do Farol', cena: 'topo', t: 'Cem andares dentro de um farol de vinte metros. O arquiteto se empolgou.', facil: [], dificil: [] };
{
  /* os chefes da Escada são as feras de 5 estrelas que não aparecem em outra fase: 10 na fácil e outras 10 na difícil */
  const chefes = { facil: 'rainha_agua dragao_vento ancestral_fogo arcanjo_agua valquiria_vento rainha_fogo arcanjo_luz dragao_escuridao ancestral_escuridao valquiria_luz'.split(' '),
    dificil: 'ancestral_agua rainha_vento arcanjo_fogo valquiria_agua ancestral_vento valquiria_fogo rainha_luz cavaleiro_escuridao rainha_escuridao ancestral_luz'.split(' ') };
  const guarda = ['fada_agua dancarina_agua', 'ninja_vento lampiao_vento', 'samurai_fogo anubis_fogo', 'fada_agua lampiao_agua', 'samurai_vento anubis_vento', 'lampiao_fogo dancarina_fogo', 'panda_luz campeao_luz', 'anubis_escuridao samurai_escuridao', 'dancarina_escuridao campeao_escuridao', 'lampiao_luz samurai_luz'];
  const base = [
    ['bruxinha_agua ninja_agua panda_agua', 'campeao_agua fada_agua bruxinha_agua'], ['fada_vento panda_vento bruxinha_vento', 'anubis_vento ninja_vento panda_vento'],
    ['bruxinha_fogo fada_fogo panda_fogo', 'dancarina_fogo panda_fogo fada_fogo'], ['bruxinha_escuridao panda_escuridao fada_escuridao', 'dancarina_escuridao ninja_escuridao fada_escuridao'],
    ['fada_luz panda_luz ninja_luz', 'lampiao_luz ninja_luz bruxinha_luz'], ['ninja_fogo ninja_agua bruxinha_vento', 'lampiao_fogo anubis_vento lampiao_agua'],
    ['fada_agua panda_vento bruxinha_fogo', 'samurai_agua dancarina_vento dancarina_fogo'], ['fada_escuridao ninja_luz bruxinha_escuridao', 'dancarina_luz anubis_escuridao lampiao_escuridao'],
    ['panda_fogo fada_agua ninja_vento', 'campeao_fogo anubis_agua samurai_vento']
  ];
  /* só na fácil (a difícil já tem um valor por andar em FORCA): acerto de força por grupo e por chefe, medido com simulaLuta(): sem ele, um andar muito fácil ficava ao lado de um travado */
  const pesoBase = [1.09, .95, .95, 1.28, 1.44, .77, .82, 1.02, .84],
    pesoChefe = [1.43, 1.03, .92, .95, 1.05, .93, 1.48, 1.1, 1.12, 1.3];
  /* o prêmio grande de cada 10 andares, um diferente do outro. Na difícil vale mais */
  const grande = D => [
    [{ t: 'energia', k: '', n: D ? 100 : 50 }], [pzE(D ? 40 : 20)], [pzP('mistico', D ? 3 : 2)],
    [{ t: 'runa', e: D ? 6 : 5, r: D ? 4 : 3 }], [pzP('mistico', D ? 4 : 2)], [{ t: 'arte', e: 6, r: D ? 4 : 3 }, pzE(D ? 40 : 20)],
    [pzL(D ? 2 : 1)], [pzK(D ? 900 : 300)], [pzP('luzesc', D ? 3 : 1)], [pzP('total', D ? 2 : 1)]
  ];
  for (const dif of ['facil', 'dificil']) for (let k = 0; k < 100; k++) {
    const D = dif === 'dificil', a = k + 1, g = 't' + dif, nv = NIVEIS[g][k], c = a % 10 ? -1 : a / 10 - 1, qual = (k * 4 + Math.floor(k / 9)) % 9, par = base[qual];
    const [x, y] = guarda[Math.max(0, c)].split(' ');
    const pr = a === 75 ? [pzL(1), pzC(100 + nv * 10)] : c >= 0 ? grande(D)[c]
      : a % 5 === 0 ? [{ t: 'runa', e: a < 40 && !D ? 4 : 5, r: D ? 3 : 2 }, pzC(100 + nv * 10)] : a % 2 ? [pzC(40 + nv * 8)] : [pzE(1 + (nv >> 3))];
    if (a % 20 === 15 && a !== 75) pr.push(pzR(D ? 2 : 1));
    if (c >= 0) { if (c !== 7) pr.push(pzK(D ? 300 : 100)); pr.push(pzF(3)); }
    ESCADA[dif].push(pzFase(g, k, dif + '-' + (k + 1) + 'a', { modo: 'escada', sub: dif, n: 'Andar ' + a, cena: 'topo', passo: D ? 3 : 2, peso: D ? 1 : c < 0 ? pesoBase[qual] : pesoChefe[c] },
      c < 0 ? par : [par[0], `${x} ${chefes[dif][c]}* ${y}`], Math.round(10 + nv * 2), [], pr));
  }
}

/* ---------- o que abre quando ---------- */
/* cada item: texto do que falta, e o teste. abre(S, 'pedras') -> null se já abriu, ou o texto */
const LIBERA = {
  runas: { n: 'Gruta dos Ecos', d: 'Vença a fase 1 do mapa.', ok: S => S.mapa.normal >= 1 },
  essencia: { n: 'Poço das Essências', d: 'Vença a fase 3 do mapa.', ok: S => S.mapa.normal >= 3 },
  escada: { n: 'Escada do Farol', d: 'Vença a fase 2 do mapa.', ok: S => S.mapa.normal >= 2 },
  artes: { n: 'Forja Naufragada', d: 'Vença a fase 6 do mapa.', ok: S => S.mapa.normal >= 6 },
  pedras: { n: 'Pedreira da Lua, grinds e gemas', d: 'Vença o andar 5 da Gruta dos Ecos.', ok: S => (S.masm.runas || 0) >= 5 },
  fenda: { n: 'Fenda da Tormenta', d: 'Vença o andar 5 da Pedreira da Lua.', ok: S => (S.masm.pedras || 0) >= 5 },
  rapida: { n: 'Evolução Rápida', d: 'Vença a fase 4 do mapa.', ok: S => S.mapa.normal >= 4 },
  rapidaM: { n: 'Equipe média', d: 'Vença a fase 14 do mapa.', ok: S => S.mapa.normal >= 14 },
  rapidaF: { n: 'Equipe forte', d: 'Vença o mapa normal inteiro.', ok: S => S.mapa.normal >= 24 },
  dificil: { n: 'Mapa difícil', d: 'Vença o mapa normal inteiro.', ok: S => S.mapa.normal >= 24 },
  escadaDificil: { n: 'Escada difícil', d: 'Vença o mapa normal inteiro.', ok: S => S.mapa.normal >= 24 }
};
const abre = (S, k) => S.teste || !pzTem(LIBERA, k) || LIBERA[k].ok(S) ? null : LIBERA[k].d;

const faseDe = x => { const id = typeof x === 'string' ? x : x && x.id; return typeof id === 'string' && pzTem(FASES, id) ? FASES[id] : null; };
/* quantas fases desse caminho já foram vencidas */
const pzFeitas = (S, f) => f.modo === 'rapida' ? 0 : (f.modo === 'mapa' ? S.mapa : f.modo === 'masmorra' ? S.masm : S.torre)[f.sub] || 0;
const venceu = (S, x) => { viraDia(S); const f = faseDe(x); return !!f && pzFeitas(S, f) > f.k; };
/* null se dá para jogar, ou o texto do que falta */
function faltaFase(S, x) {
  viraDia(S);
  const f = faseDe(x);
  if (!f) return 'Esta fase não existe.';
  if (f.modo === 'rapida') return abre(S, 'rapida') || (f.k > 5 ? abre(S, 'rapidaF') : f.k > 2 ? abre(S, 'rapidaM') : null) || (S.teste || passes(S).restam ? null : 'Os passes de hoje acabaram. Voltam à meia-noite.');
  if (S.teste) return null;
  const porta = f.modo === 'mapa' ? (f.sub === 'dificil' ? 'dificil' : '') : f.modo === 'masmorra' ? f.sub : f.sub === 'dificil' ? 'escadaDificil' : 'escada';
  return abre(S, porta) || (pzFeitas(S, f) >= f.k ? null : f.modo === 'mapa' ? 'Vença a fase ' + f.k + ' antes.' : 'Vença o andar ' + f.k + ' antes.');
}
const podeRepetir = (S, x) => venceu(S, x);
/* próxima fase do mapa: normal e depois difícil. null = tudo vencido */
const proximaFase = S => S.mapa.normal < 24 ? 'normal-' + (S.mapa.normal + 1) : S.mapa.dificil < 24 ? 'dificil-' + (S.mapa.dificil + 1) : null;

/* inimigos de uma fase, em cópia nova: [[{ id, lv, desp, hab, vidaX, atkX, chefe }]], direto para simulaLuta */
const inimigosDe = x => faseDe(x).ondas.map(w => w.map(e => ({ ...e, hab: [...e.hab] })));
/* unidades prontas para a batalha */
const montaOnda = (x, n) => faseDe(x).ondas[n].map(e => criaUnidade(1, e, e));
const montaTime = S => S.time.map(i => criaUnidade(0, feraDe(S, i), S));

/* ---------- energia ---------- */
/* volta 1 ponto a cada `minutos`, até o máximo, mesmo com a página fechada. Compra e presente podem passar do máximo.
   S.en = { n: pontos, t: hora em que o último ponto entrou } */
const ENERGIA = { max: 100, minutos: 3, inicio: 200 }, EN_PASSO = ENERGIA.minutos * 60000;
const custoEnergia = (S, x) => { const f = faseDe(x); return !f || S.teste || f.modo === 'rapida' ? 0 : f.abismo ? 12 : f.sub === 'fenda' ? 10 : f.modo === 'mapa' ? (f.sub === 'dificil' ? 7 : 5) : f.modo === 'masmorra' ? (f.k < 5 ? 7 : 8) : f.sub === 'dificil' ? 8 : 5; };
/* põe a conta em dia e devolve os pontos. Relógio atrasado não dá nem tira pontos: a espera recomeça, e nunca passa de uma carga inteira */
function energia(S) {
  const e = S.en, agora = +agoraPremios();
  if (e.t > agora + ENERGIA.max * EN_PASSO) e.t = agora + ENERGIA.max * EN_PASSO;
  if (e.n >= ENERGIA.max) e.t = agora;
  else if (agora > e.t) {
    const g = Math.floor((agora - e.t) / EN_PASSO);
    e.n = Math.min(ENERGIA.max, e.n + g); e.t = e.n >= ENERGIA.max ? agora : e.t + g * EN_PASSO;
  }
  return e.n;
}
/* milissegundos até o próximo ponto e até encher */
function esperaEnergia(S) {
  const n = energia(S), prox = n >= ENERGIA.max ? 0 : S.en.t + EN_PASSO - +agoraPremios();
  return { prox, cheia: prox ? prox + (ENERGIA.max - n - 1) * EN_PASSO : 0 };
}
const temEnergia = (S, x) => S.teste || emDev(S) || energia(S) >= custoEnergia(S, x);

/* ---------- entrega ---------- */
const SORTE_VITORIAS = 15;
/* nas 15 primeiras vitórias do dia, pergaminho, peça e Lumestre caem com a chance cheia; depois, um quarto dela */
function sorteDoDia(S) {
  viraDia(S);
  const n = S.dia.feito.vit || 0;
  const restam = Math.max(0, SORTE_VITORIAS - n);
  return { x: restam ? 1 : .25, restam, total: SORTE_VITORIAS, texto: restam ? `Sorte cheia: mais ${restam} ${restam > 1 ? 'vitórias' : 'vitória'} hoje com chance inteira de pergaminho, peças do chefe e Lumestre.`
    : 'Sorte de hoje usada: pergaminho, peças do chefe e Lumestre caem com um quarto da chance até a meia-noite. Runas, essências, centelhas e experiência não mudam.' };
}
const pzPesoOuFixo = (p, rnd) => Array.isArray(p) ? pzPeso(p, rnd) : p;
/* transforma um prêmio descrito em prêmio entregue */
function entrega(S, p, rnd = Math.random) {
  const n = Array.isArray(p.n) ? pzInt(p.n[0], p.n[1], rnd) : p.n || 1;
  if (['cent', 'cristal', 'essencia', 'lumestre', 'recomeco', 'mare', 'eclipse'].includes(p.t)) { S[p.t] += n; somaReal(S, p.t, '', n); return { t: p.t, k: '', n }; }
  if (p.t === 'xpdobro') { const a = +agoraPremios(); S.xpd = Math.min(a + XPD_TETO, Math.max(a, S.xpd) + n * 36e5); return { t: 'xpdobro', k: '', n }; }
  if (p.t === 'energia') { energia(S); S.en.n += n; somaReal(S, 'energia', '', n); return { t: 'energia', k: '', n }; }
  if (p.t === 'farol') { S.farol = Math.min(FAROL_TETO, S.farol + n); somaReal(S, 'farol', '', n); return { t: 'farol', k: '', n }; }
  if (p.t === 'perg') { const k = p.k === 'elemental' ? pzUm(TRIO, rnd) : p.k; S.perg[k] += n; somaReal(S, 'perg', k, n); return { t: 'perg', k, n }; }
  if (p.t === 'peca') { S.pecas[p.k] = (S.pecas[p.k] || 0) + n; somaReal(S, 'peca', p.k, n); return { t: 'peca', k: p.k, n }; }
  if (p.t === 'fera') return pzNovaFera(S, p.k, true);
  /* equipamento: quem gera é equip.js */
  const e = Array.isArray(p.e) ? pzPeso(p.e, rnd) + 1 : p.e, r = pzPesoOuFixo(p.r, rnd);
  const item = (p.t === 'runa' ? geraRuna : p.t === 'arte' ? geraArte : geraPedra)({ e, r }, rnd), bolsa = p.t + 's';
  item.i = S.seq++;
  if (p.t !== 'pedra') item.on = 0;
  const out = { t: p.t, k: item.k || item.t, n: 1, item };
  /* bolsa cheia: a peça vira centelhas na hora, e a tela avisa pelo campo vendida */
  if (S[bolsa].length < BOLSA[bolsa]) S[bolsa].push(item);
  else { out.vendida = p.t === 'pedra' ? 50 : vende(item); S.cent += out.vendida; somaReal(S, 'cent', '', out.vendida); }
  return out;
}
/* derrota não custa energia, então a experiência dela tem limite: as primeiras do dia consolam, as outras não rendem nada */
const DERROTAS_DIA = 5, consolosHoje = S => { viraDia(S); return Math.max(0, DERROTAS_DIA - (S.dia.feito.perd || 0)); };
/* fecha a batalha. Vitória: tudo; derrota (ok = false): um terço da experiência, nas 5 primeiras do dia.
   Prêmio de primeira vitória vem com primeira: 1. null se a fase está fechada. */
function drops(S, x, ok = true, rnd = Math.random) {
  const f = faseDe(x);
  if (!f || faltaFase(S, f)) return null;
  const rapida = f.modo === 'rapida', p = f.premio, r = [], sorte = sorteDoDia(S), nova = ok && !rapida && !venceu(S, f), consolo = ok || (!rapida && consolosHoje(S) > 0), dobro = xpDobro(S) ? 2 : 1;
  S.timesU[f.modo] = [...S.time]; if (ok) S.times[f.id] = [...S.time];
  /* quem está bem abaixo do nível da fase aprende mais depressa, vencendo ou perdendo */
  for (const i of S.time) if (feraDe(S, i)) r.push(ganhaXp(S, i, !consolo ? 0 : p.xp * (ok ? 1 : .35) * dobro * (rapida ? 1 : pzAlcanca(feraDe(S, i).lv, f.nv))));
  if (!ok) { if (!rapida) conta(S, 'perd'); return r; }
  if (rapida && !S.teste) conta(S, 'rapida');   // o passe do dia: um por vitória
  /* a energia só é gasta na vitória, junto com os prêmios */
  S.en.n = Math.max(0, energia(S) - custoEnergia(S, f));
  r.push(entrega(S, pzC(Math.round(p.cent * (.9 + rnd() * .2)))));
  for (const s of p.sorte) if (rnd() < s.ch * (s.limite ? sorte.x : 1)) r.push(entrega(S, s, rnd));
  if (nova) {
    (f.modo === 'mapa' ? S.mapa : f.modo === 'masmorra' ? S.masm : S.torre)[f.sub] = f.k + 1;
    for (const q of p.primeira) r.push({ ...entrega(S, q, rnd), primeira: 1 });
  }
  conta(S, 'vit');
  if (f.chefe) conta(S, 'chefe');
  if (f.modo === 'masmorra') conta(S, 'masm');
  return r;
}
/* a fase pode dar algo que não cabe na bolsa? Devolve o nome do que está cheio, ou null */
function bolsaCheia(S, x) {
  const f = faseDe(x), n = { runa: ['runas', 'runas'], arte: ['artes', 'armas e relíquias'], pedra: ['pedras', 'pedras'] };
  const t = f && Object.keys(n).find(t => S[n[t][0]].length >= BOLSA[n[t][0]] && f.premio.sorte.some(p => p.t === t));
  return t ? n[t][1] : null;
}
/* repete uma fase vencida, sem cena, até REPETE_MAX vezes. Para antes se a energia acaba, se a bolsa enche ou quando a fera de maior nível
   da equipe sobe REPETE_NIVEIS níveis. null se a fase não pode ser repetida.
   Devolve { feitas, vitorias, turnos (média das vitórias), premios (já somados), parou: '' | 'energia' | 'bolsa' | 'nivel', texto } */
const REPETE_NIVEIS = 2;
function repeteFase(S, x, rnd = Math.random) {
  const f = faseDe(x), time = S.time.filter(i => feraDe(S, i));
  if (!f || !time.length || !podeRepetir(S, f) || faltaFase(S, f)) return null;
  const ondas = inimigosDe(f), topo = () => Math.max(...time.map(i => feraDe(S, i).lv)), nv0 = topo(), ps = [];
  let feitas = 0, vitorias = 0, turnos = 0, parou = '';
  while (feitas < REPETE_MAX) {
    parou = !temEnergia(S, f) ? 'energia' : bolsaCheia(S, f) ? 'bolsa' : topo() - nv0 >= REPETE_NIVEIS ? 'nivel' : '';
    if (parou) break;
    const r = simulaLuta(time, ondas, S, rnd); feitas++;
    if (r.venceu) { vitorias++; turnos += r.turnos; }
    ps.push(...(drops(S, f, r.venceu, rnd) || []));
  }
  return { feitas, vitorias, turnos: vitorias ? Math.round(turnos / vitorias) : 0, premios: somaPremios(ps), parou, texto: {
    energia: 'Parou porque a energia acabou.', bolsa: `Parou porque a bolsa de ${bolsaCheia(S, f)} está cheia. Venda ou use algumas antes de repetir.`,
    nivel: `Parou porque sua equipe subiu ${REPETE_NIVEIS} níveis. Veja se já dá para vencer a próxima fase.` }[parou] || '' };
}
/* junta itens iguais, para o resumo de várias batalhas repetidas */
function somaPremios(lista) {
  const r = [];
  for (const p of lista) {
    const igual = !p.item && r.find(q => q.t === p.t && q.k === p.k && !q.item);
    if (igual) igual.n += p.n;
    else if (p.t === 'xp') { const q = r.find(q => q.t === 'xp' && q.k === p.k); if (q) { q.n += p.n; q.item = { ...q.item, para: p.item.para, cheio: p.item.cheio }; } else r.push({ ...p }); }
    else r.push({ ...p });
  }
  return r;
}

/* ---------- missões ---------- */
/* de: contador; q: quanto precisa; pr: prêmio */
const MISSOES = {
  d1: { n: 'Acender a lanterna', d: 'Vença 3 batalhas.', tipo: 'dia', de: 'vit', q: 3, pr: [pzC(300), pzK(10)] },
  d2: { n: 'Peixe grande', d: 'Vença 1 batalha com chefe.', tipo: 'dia', de: 'chefe', q: 1, pr: [pzE(6), pzK(10)] },
  d3: { n: 'Mão na graxa', d: 'Melhore runas, armas ou relíquias 2 vezes.', tipo: 'dia', de: 'melhora', q: 2, pr: [pzC(300), pzK(10)] },
  d4: { n: 'Ronda completa', d: 'Vença 7 batalhas.', tipo: 'dia', de: 'vit', q: 7, pr: [pzP('mistico')] },
  s1: { n: 'Vigia da semana', d: 'Vença 25 batalhas.', tipo: 'semana', de: 'vit', q: 25, pr: [pzL(1), pzP('elemental', 2), pzF(3)] },
  s2: { n: 'Caça aos gigantes', d: 'Vença 8 batalhas com chefe.', tipo: 'semana', de: 'chefe', q: 8, pr: [pzP('luzesc', 2), pzF(3)] },
  s3: { n: 'Faroleiro de carteirinha', d: 'Receba 14 missões do dia.', tipo: 'semana', de: 'missao', q: 14, pr: [pzP('total'), pzK(100), pzF(3)] }
};
/* de onde vêm os pedaços, para a tela */
const FAROL_FONTES = ['Receber as 4 missões do dia: 2.', 'Cada missão da semana: 3.', 'Andares 10, 20, 30 até 100 da Escada, fácil e difícil, todo mês: 3 cada.', 'Primeira vitória nos andares 5 e 10 de cada masmorra: 3.', 'Primeira vitória no fim de cada ilha, normal e difícil: 5.', 'Loja: 5 por semana.'];
/* completar as 4 do dia rende pedaços do Pergaminho do Farol */
const DIA_COMPLETO = [{ t: 'farol', k: '', n: 2 }];
const pzDois = n => String(n).padStart(2, '0');
const dataLocal = d => d.getFullYear() + '-' + pzDois(d.getMonth() + 1) + '-' + pzDois(d.getDate());
/* a semana leva a data da segunda-feira */
const semanaLocal = d => dataLocal(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7));

const pzLado = (S, m) => m.tipo === 'dia' ? S.dia : S.sem;
/* 'melhora' deve ser contada pela tela ao melhorar equipamento: conta(S, 'melhora') */
function conta(S, k, n = 1) {
  viraDia(S);
  for (const g of [S.dia, S.sem]) g.feito[k] = (g.feito[k] || 0) + n;
}
const pzPronta = (S, id) => { const m = MISSOES[id], g = pzLado(S, m); return !g.pego[id] && (g.feito[m.de] || 0) >= m.q; };
function pzPaga(S, id, rnd) {
  const m = MISSOES[id], r = m.pr.map(p => entrega(S, p, rnd));
  pzLado(S, m).pego[id] = 1;
  if (m.tipo === 'dia') {
    S.sem.feito.missao = (S.sem.feito.missao || 0) + 1;
    if (Object.keys(MISSOES).every(k => MISSOES[k].tipo !== 'dia' || S.dia.pego[k])) r.push(...DIA_COMPLETO.map(p => entrega(S, p, rnd)));
  }
  return r;
}
/* troca de dia, de semana e de ciclo da Escada. Missão pronta que ninguém recebeu é paga sozinha.
   Devolve a lista do que foi pago (vazia na maioria das vezes). */
/* prêmio de ontem entregue em qualquer hora: a próxima tela desenhada avisa */
let avisoDia = 0;
function viraDia(S, rnd = Math.random) {
  const agora = agoraPremios(), dia = dataLocal(agora), pago = [];
  if (S.dia.d === dia) return pago;
  const fecha = tipo => { for (const id in MISSOES) if (MISSOES[id].tipo === tipo && pzPronta(S, id)) pago.push(...pzPaga(S, id, rnd)); };
  const sem = semanaLocal(agora), ciclo = dia.slice(0, 7);
  fecha('dia');
  S.dia = { d: dia, feito: {}, pego: {} };
  if (S.sem.d !== sem) { fecha('semana'); S.sem = { d: sem, feito: {}, pego: {} }; }
  /* a loja nunca volta para uma semana anterior: mexer no relógio não repõe oferta comprada. Data mais de 60 dias à frente é relógio errado:
     volta para a semana de agora sem perder o que já foi comprado, para a loja não ficar parada */
  if (sem > S.loja.d) S.loja = { d: sem, comprado: {}, hoje: {} };
  else { S.loja.hoje = {}; if (new Date(S.loja.d) - new Date(sem) > 60 * 864e5) S.loja.d = sem; }
  if (S.torre.ciclo !== ciclo) S.torre = { ciclo, facil: 0, dificil: 0 };
  if (pago.length) avisoDia = 1;
  return pago;
}
/* ---- três motivos para voltar, todos na mesma lista de missões (tipo: 'passo', 'visita' e 'album') ----
   passo: guia de chegada, uma vez por registro. ir: ação da tela onde se faz (data-a). Receber todos dá PASSOS_FIM */
const PASSOS = {
  p1: { n: 'Primeira chamada', d: 'Invoque uma fera na tela Invocar.', ir: 'ir invocar', ok: S => S.feras.length > 3, pr: [pzK(50)] },
  p2: { n: 'Mesa para quatro', d: 'Leve quatro feras na equipe.', ir: 'ir feras', ok: S => S.time.length >= TIME_MAX, pr: [pzC(400)] },
  p3: { n: 'Pedra que canta', d: 'Encaixe uma runa em uma fera.', ir: 'ir runas', ok: S => S.runas.some(r => r.on), pr: [{ t: 'runa', e: 4, r: 3 }] },
  p4: { n: 'Mão firme', d: 'Melhore uma runa até +3.', ir: 'ir runas', ok: S => S.runas.some(r => r.n >= 3), pr: [pzC(600)] },
  p5: { n: 'Aula de lanterna', d: 'Use um Lumestre para subir uma habilidade.', ir: 'ir feras', ok: S => S.feras.some(somaHab), pr: [pzL(1)] },
  p6: { n: 'Ouvir os ecos', d: 'Vença o andar 1 da Gruta dos Ecos.', ir: 'aba masm', ok: S => S.masm.runas >= 1, pr: [pzP('mistico')] },
  p7: { n: 'Três degraus', d: 'Vença o andar 3 da Escada do Farol.', ir: 'aba escada', ok: S => S.torre.facil >= 3 || S.torre.dificil > 0, pr: [pzK(60)] },
  p8: { n: 'A cidade acorda', d: 'Vença a fase 6 do mapa.', ir: 'aba mapa', ok: S => S.mapa.normal >= 6, pr: [pzP('total')] },
  p9: { n: 'Olhos abertos', d: 'Desperte uma fera de nível ' + DESPERTA_NV + '.', ir: 'ir feras', ok: S => S.feras.some(f => f.desp), pr: [pzL(1), pzK(100)] }
};
const PASSOS_FIM = [pzP('estrelado')];
/* visita: um presente por dia de jogo, em voltas de 7. Faltar um dia não zera nada: a conta espera */
const VISITAS = [[pzC(300)], [pzE(5)], [pzK(30)], [pzC(600)], [pzP('elemental')], [pzK(50)], [pzP('mistico')]];
/* album: juntar feras da mesma família, um prêmio com 3 elementos e outro com os 5 */
const ALBUM = { 3: [pzK(40)], 5: [pzL(1), pzK(100)] };
const pzAlbum = S => { const tem = {}; for (const id of new Set(S.feras.map(f => f.id))) tem[FERAS[id].fam] = (tem[FERAS[id].fam] || 0) + 1;
  return Object.keys(FAMILIA).flatMap(k => { const q = [3, 5].find(x => x > (S.album[k] || 0)), n = tem[k] || 0;
    return q ? [{ id: `a_${k}`, n: `Álbum: ${FAMILIA[k].n}`, d: `Junte ${q === 5 ? 'os 5 elementos' : '3 elementos diferentes'} desta família.`, tipo: 'album', fam: k, q, tem: Math.min(q, n), pronta: n >= q, pega: false, pr: ALBUM[q] }] : []; })
    /* só as prontas e as três mais perto */
    .sort((a, b) => b.pronta - a.pronta || (a.q - a.tem) - (b.q - b.tem)).filter((m, i) => m.pronta || i < 3); };
function pzExtras(S) {
  if (!S.boas) return [];
  const l = [], falta = Object.keys(PASSOS).some(k => !S.passos[k]), hoje = S.visita.d === S.dia.d, v = (S.visita.n + (hoje ? VISITAS.length - 1 : 0)) % VISITAS.length;
  l.push({ id: 'visita', n: 'Luz da visita', d: `Um presente por dia de jogo: ${v + 1} de ${VISITAS.length}. Se faltar um dia, a conta espera.`, tipo: 'visita', q: 1, tem: 1, pronta: !hoje, pega: hoje, pr: VISITAS[v] });
  if (falta) for (const k in PASSOS) { const p = PASSOS[k], ok = !!S.passos[k] || p.ok(S); l.push({ id: k, n: p.n, d: p.d, tipo: 'passo', ir: p.ir, q: 1, tem: ok ? 1 : 0, pronta: ok && !S.passos[k], pega: !!S.passos[k], pr: p.pr }); }
  return [...l, ...pzAlbum(S)];
}
function pzPegaExtra(S, id, rnd) {
  const m = pzExtras(S).find(x => x.id === id && x.pronta);
  if (!m) return null;
  if (m.tipo === 'visita') S.visita = { d: S.dia.d, n: S.visita.n + 1 };
  else if (m.tipo === 'passo') S.passos[id] = 1;
  else S.album[m.fam] = m.q;
  const r = m.pr.map(p => entrega(S, p, rnd));
  if (m.tipo === 'passo' && Object.keys(PASSOS).every(k => S.passos[k])) r.push(...PASSOS_FIM.map(p => entrega(S, p, rnd)));
  return r;
}
const missoes = S => { viraDia(S); return Object.keys(MISSOES).map(id => {
  const m = MISSOES[id], g = pzLado(S, m);
  return { id, n: m.n, d: m.d, tipo: m.tipo, q: m.q, tem: Math.min(m.q, g.feito[m.de] || 0), pronta: pzPronta(S, id), pega: !!g.pego[id], pr: m.pr };
}).concat(pzExtras(S)); };
function pegaMissao(S, id, rnd = Math.random) {
  viraDia(S, rnd);
  return typeof id !== 'string' ? null : pzTem(MISSOES, id) ? (pzPronta(S, id) ? pzPaga(S, id, rnd) : null) : pzPegaExtra(S, id, rnd);
}

/* ---------- loja ---------- */
/* Pedra do Recomeço e XP em Dobro: g 'treino'.
   só moeda ganha jogando. max: compras por semana (dia: 1 = por dia). escolha: o que o jogador aponta na hora. g: seção da tela */
const pzPc = n => ({ t: 'peca', n });
const LOJA = {
  energia40: { g: 'energia', n: '40 de energia', dia: 1, custo: { cristal: 30 }, max: 3, pr: { t: 'energia', k: '', n: 40 } },
  energia100: { g: 'energia', n: '100 de energia', dia: 1, custo: { cristal: 60 }, max: 2, pr: { t: 'energia', k: '', n: 100 } },
  xp12: { g: 'treino', n: 'XP em Dobro por 12 horas', d: 'Toda luta dá o dobro de experiência. Outro igual soma o tempo.', dia: 1, custo: { cristal: 60 }, max: 2, pr: { t: 'xpdobro', k: '', n: 12 } },
  xp24: { g: 'treino', n: 'XP em Dobro por 24 horas', d: 'Toda luta dá o dobro de experiência. Outro igual soma o tempo.', dia: 1, custo: { cristal: 100 }, max: 2, pr: { t: 'xpdobro', k: '', n: 24 } },
  recomeco: { g: 'treino', n: 'Pedra do Recomeço', d: 'Sorteia de novo os atributos secundários de uma runa +12.', custo: { cristal: 200 }, max: 2, pr: { t: 'recomeco', k: '', n: 1 } },
  mistico: { g: 'perg', n: 'Pergaminho místico', custo: { cristal: 300 }, max: 2, pr: pzP('mistico') },
  elemental: { g: 'perg', n: 'Pergaminho de um elemento', d: 'Você escolhe: fogo, água ou vento.', custo: { cristal: 250 }, max: 2, pr: pzP(''), escolha: () => TRIO },
  luzesc: { g: 'perg', n: 'Pergaminho de luz e escuridão', custo: { cristal: 450 }, max: 1, pr: pzP('luzesc') },
  farol: { g: 'perg', n: '5 pedaços do Pergaminho do Farol', d: 'Com 200 pedaços você escolhe uma fera 5 estrelas de fogo, água ou vento.', custo: { cristal: 150 }, max: 1, pr: { t: 'farol', k: '', n: 5 } },
  lumestre: { g: 'perg', n: 'Lumestre', d: 'A luz que ensina: gaste 1 para subir um nível de uma habilidade.', custo: { cristal: 300 }, max: 1, pr: pzL(1) },
  peca3: { g: 'peca', n: '10 peças de uma fera de 3 estrelas', custo: { cristal: 30 }, max: 2, pr: pzPc(10), escolha: () => pzFeras(3, [...TRIO, ...PAR]) },
  peca4: { g: 'peca', n: '10 peças de uma fera de 4 estrelas', custo: { cristal: 80 }, max: 2, pr: pzPc(10), escolha: () => pzFeras(4, [...TRIO, ...PAR]) },
  peca5: { g: 'peca', n: '10 peças de uma fera de 5 estrelas', d: 'Fogo, água ou vento.', custo: { cristal: 200 }, max: 5, pr: pzPc(10), escolha: () => pzFeras(5, TRIO) }
};
/* antes: preço do mesmo item fora da oferta.
   ofertas da semana: 4, sorteadas pela data da segunda-feira. Recarregar a página não muda o sorteio.
   Uma semana em cada quatro, em média, a primeira é de peças de uma fera 5 estrelas de luz ou escuridão */
const OFERTAS = {
  of_rara: r => { const id = pzUm(pzFeras(5, PAR), r); return { n: `5 peças de ${FERAS[id].n}`, d: 'Rara: fera 5 estrelas de luz ou escuridão.', custo: { cristal: 300 }, pr: { ...pzPc(5), k: id } }; },
  of_mistico: () => ({ antes: 300, n: 'Pergaminho místico', custo: { cristal: 220 }, pr: pzP('mistico') }),
  of_elemento: r => { const el = pzUm(TRIO, r); return { antes: 250, n: PERGAMINHOS[el].n, custo: { cristal: 190 }, pr: pzP(el) }; },
  of_total: () => ({ n: 'Pergaminho de todos os elementos', d: 'Só 4 ou 5 estrelas.', custo: { cristal: 900 }, pr: pzP('total') }),
  of_lumestre: () => ({ antes: 300, n: 'Lumestre', d: 'Sobe um nível de uma habilidade.', custo: { cristal: 240 }, pr: pzL(1) }),
  of_essencia: () => ({ n: '20 essências', d: 'Servem para despertar feras.', custo: { cristal: 80 }, pr: pzE(20) }),
  of_centelha: () => ({ n: '2.000 centelhas', d: 'Servem para melhorar runas, armas e relíquias.', custo: { cristal: 80 }, pr: pzC(2000) }),
  of_peca4: r => { const id = pzUm(pzFeras(4, [...TRIO, ...PAR]), r); return { n: `15 peças de ${FERAS[id].n}`, d: 'Fera de 4 estrelas.', custo: { cristal: 90 }, pr: { ...pzPc(15), k: id } }; },
  of_peca5: r => { const id = pzUm(pzFeras(5, TRIO), r); return { n: `10 peças de ${FERAS[id].n}`, d: 'Fera de 5 estrelas.', custo: { cristal: 160 }, pr: { ...pzPc(10), k: id } }; }
};
/* ofertas do dia: as receitas e o sorteio moram em mais-loja.js. OFERTAS_DIA guarda só os nomes, para limpar o registro; ofertasDia(S) devolve as de hoje */
const OFERTAS_DIA = {};
let ofertasDia = () => [];
function ofertasDe(semana) {
  let s = 2166136261; for (const c of semana) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const l = Object.keys(OFERTAS).slice(1), quais = rnd() < .25 ? ['of_rara'] : [];
  while (quais.length < 4) quais.push(l.splice(Math.floor(rnd() * l.length), 1)[0]);
  return quais.map(k => ({ k, max: 1, ...OFERTAS[k](rnd) }));
}
const ofertasSemana = S => { viraDia(S); return ofertasDe(S.loja.d); };
const itemLoja = (S, k) => typeof k !== 'string' ? null : pzTem(LOJA, k) ? LOJA[k] : pzTem(OFERTAS, k) ? ofertasSemana(S).find(o => o.k === k) || null : ofertasDia(S).find(o => o.k === k) || null;
const lojaRestam = (S, k) => { viraDia(S); const L = itemLoja(S, k); return L ? emDev(S) ? L.max : Math.max(0, L.max - ((L.dia ? S.loja.hoje : S.loja.comprado)[k] || 0)) : 0; };
function compra(S, k, escolhido, rnd = Math.random) {
  const L = itemLoja(S, k); if (!L) return null;
  const moedas = Object.keys(L.custo), onde = L.dia ? 'hoje' : 'comprado';
  if (lojaRestam(S, k) < 1 || moedas.some(m => S[m] < L.custo[m]) || (L.escolha && !L.escolha().includes(escolhido))) return null;
  /* os pedaços param em 200: não cobra pelo que não cabe */
  if (L.pr.t === 'farol' && !emDev(S) && S.farol + L.pr.n > FAROL_MAX) return null;
  for (const m of moedas) S[m] -= L.custo[m];
  if (!emDev(S)) S.loja[onde][k] = (S.loja[onde][k] || 0) + 1;
  devCompra = emDev(S);
  try { return [entrega(S, L.escolha ? { ...L.pr, k: escolhido } : L.pr, rnd)]; } finally { devCompra = false; }
}
/* ---------- Loja de Troca ---------- */
/* fera vira pontos pelas estrelas de NASCENÇA (pontosDe); pontos viram fera à escolha ou Lumestre. Nenhuma ida e volta dá lucro: a fera
   comprada devolve no máximo um terço do que custou, e Lumestre não volta a ser ponto. A prova está em testes-trocas.html */
const MOEDA_TROCA = { mare: 'Pontos de Maré', eclipse: 'Pontos de Eclipse' };
const LOJA_TROCA = {
  lumestre: { n: 'Lumestre', d: 'Sobe um nível de uma habilidade.', moeda: 'mare', custo: 20 },
  recomeco: { n: 'Pedra do Recomeço', d: 'Sorteia de novo os secundários de uma runa +12.', moeda: 'mare', custo: 15, pr: pzR(1) },
  mare4: { n: 'Fera de 4 estrelas à escolha', d: 'Fogo, água ou vento.', moeda: 'mare', custo: 40, e: 4, els: TRIO },
  mare5: { n: 'Fera de 5 estrelas à escolha', d: 'Fogo, água ou vento.', moeda: 'mare', custo: 300, e: 5, els: TRIO },
  eclipse4: { n: 'Fera de 4 estrelas à escolha', d: 'Luz ou escuridão.', moeda: 'eclipse', custo: 40, e: 4, els: PAR },
  eclipse5: { n: 'Fera de 5 estrelas à escolha', d: 'Luz ou escuridão.', moeda: 'eclipse', custo: 300, e: 5, els: PAR }
};
/* quais: um número de fera ou uma lista, sem repetir. Vão todas ou nenhuma: null se alguma não existe, está travada, na equipe ou com runa ou
   equipamento, ou se não sobraria nenhuma fera. Fera de 5 estrelas ou de luz e escuridão pede duas confirmações; desperta ou treinada, uma
   (a pergunta de pzPergunta; nada mudou ainda). Feito: { mare, eclipse (pontos ganhos), usadas, premios (no formato de somaPremios) }.
   Clique duplo: na segunda vez as feras já não existem, então devolve null */
function trocaPontos(S, quais, confirmou = 0) {
  const l = [].concat(quais).map(Number), fs = l.map(i => feraDe(S, i));
  if (!l.length || new Set(l).size !== l.length || fs.some(f => !f || motivoFica(S, f)) || fs.length >= S.feras.length) return null;
  const p = pzPergunta(fs, confirmou); if (p) return p;
  const soma = { mare: 0, eclipse: 0 };
  for (const f of fs) { const q = pontosDe(f); soma[q.moeda] += q.n; }
  pzTira(S, fs);
  return { ...soma, usadas: fs, premios: Object.keys(soma).filter(k => soma[k]).map(k => entrega(S, { t: k, k: '', n: soma[k] })) };
}
/* por que este item não pode ser comprado agora: '' se pode */
const motivoTroca = (S, L) => S[L.moeda] < L.custo ? `${L.custo - S[L.moeda] > 1 ? 'Faltam' : 'Falta'} ${L.custo - S[L.moeda]} ${MOEDA_TROCA[L.moeda]}.` : L.e && !pzCabeFera(S) ? 'A bolsa de feras está cheia.' : '';
/* para a tela: { mare, eclipse, itens: [{ k, n, d, moeda, moedaNome, custo, saldo, ok, motivo, escolhas }] }
   escolhas: null no Lumestre; nas feras, [{ id, tem }], com tem = quantas o jogador já possui */
function lojaTroca(S) {
  const tem = {}; for (const f of S.feras) tem[f.id] = (tem[f.id] || 0) + 1;
  return { mare: S.mare, eclipse: S.eclipse, itens: Object.entries(LOJA_TROCA).map(([k, L]) => { const motivo = motivoTroca(S, L);
    return { k, n: L.n, d: L.d, moeda: L.moeda, moedaNome: MOEDA_TROCA[L.moeda], custo: L.custo, saldo: S[L.moeda], ok: !motivo, motivo,
      escolhas: L.e ? pzFeras(L.e, L.els).map(id => ({ id, tem: tem[id] || 0 })) : null }; }) };
}
/* item: chave de LOJA_TROCA; escolha: id da fera (no Lumestre, nada). Fera pede uma confirmação. saldo (opcional, recomendado): os pontos que
   a tela mostrava nessa moeda; se já mudou, devolve null, e clique duplo não compra duas vezes.
   null (nada mudou), a pergunta { confirmar: [{ i: 0, id, motivos }], etapa: 1, vezes: 1 } ou { item, moeda, custo, resta, premios } */
function compraTroca(S, item, escolha, confirmou = 0, saldo) {
  const L = typeof item === 'string' && pzTem(LOJA_TROCA, item) ? LOJA_TROCA[item] : null;
  if (!L || motivoTroca(S, L) || (saldo !== undefined && S[L.moeda] !== saldo) || (L.e && !pzFeras(L.e, L.els).includes(escolha))) return null;
  if (L.e && !pzNum(confirmou, 0, 2)) return { confirmar: [{ i: 0, id: escolha, motivos: [`Custa ${L.custo} ${MOEDA_TROCA[L.moeda]}.`] }], etapa: 1, vezes: 1 };
  S[L.moeda] -= L.custo; devCompra = emDev(S);
  try { return { item, moeda: L.moeda, custo: L.custo, resta: S[L.moeda], premios: [entrega(S, L.e ? { t: 'fera', k: escolha, n: 1 } : L.pr || pzL(1))] }; } finally { devCompra = false; }
}

/* ---------- presente de chegada ---------- */
/* conta nova: 50 pergaminhos, com o sorteio normal */
const BOAS_VINDAS = [pzP('mistico', 10), pzP('fogo', 10), pzP('agua', 10), pzP('vento', 10), pzP('luzesc', 10), pzC(500), pzE(5), pzK(150), pzL(1)];
const PRESENTE_V1 = [pzP('estrelado'), pzP('mistico', 10), pzP('luzesc', 2), pzP('total'), pzC(1000), pzK(300), pzL(2)];
/* uma vez só (S.boas). Quem já recebeu o presente antigo não recebe o novo; quem veio da primeira versão recebe o outro pacote */
function pegaBoasVindas(S, rnd = Math.random) {
  if (S.boas) return null;
  const pacote = S.veio === 1 ? PRESENTE_V1 : BOAS_VINDAS;
  S.boas = 1;
  return pacote.map(p => entrega(S, p, rnd));
}

/* ---------- registro ---------- */
/* além do contrato: boas (presente recebido), veio (1 = versão antiga), teste (1 = modo de teste), perg.estrelado, mare e eclipse (pontos da
   Loja de Troca), dev (modo desenvolvedor: nasce desligado; ver dev.js) */
function novoRegistro() {
  const d = agoraPremios(), dia = dataLocal(d), sem = semanaLocal(d);
  return { v: 2, n: 0, u: null, teste: 0, veio: 0, boas: 0, cent: 300, cristal: 0, essencia: 0, lumestre: 0, recomeco: 0, xpd: 0, hist: [], mare: 0, eclipse: 0, dev: { on: 0 }, seq: 4,
    feras: ['nv_bruxinha_fogo', 'nv_fada_agua', 'nv_bruxinha_vento'].map((id, k) => pzFera(k + 1, id)),
    time: [1, 2, 3], runas: [], artes: [], pedras: [],
    perg: Object.fromEntries(Object.keys(PERGAMINHOS).map(k => [k, 0])), farol: 0, gar: { mistico: 0, luzesc: 0 }, pecas: {},
    mapa: { normal: 0, dificil: 0 }, masm: Object.fromEntries(Object.keys(MASMORRAS).map(k => [k, 0])), torre: { ciclo: dia.slice(0, 7), facil: 0, dificil: 0 },
    dia: { d: dia, feito: {}, pego: {} }, sem: { d: sem, feito: {}, pego: {} }, loja: { d: sem, comprado: {}, hoje: {} }, en: { n: ENERGIA.inicio, t: +d },
    times: {}, timesU: {}, passos: {}, visita: { d: '', n: 0 }, album: {}, op: { auto: false, vel: 1 } };
}
/* modo de teste: registro próprio (CHAVES.teste), pergaminhos sem fim, tudo aberto e o kit abaixo */
const TESTE_TEM = { cent: 1e6, cristal: 1e5, essencia: 1e5, lumestre: 500, recomeco: 200, farol: FAROL_MAX, mare: 5000, eclipse: 5000 }, KIT_TESTE = 1;
function pzTesteVazio() {
  const { dev, ...S } = novoRegistro();
  return { ...S, teste: 1, boas: 1, ...TESTE_TEM, kit: 0 };
}
/* completa o kit do modo de teste sem tirar nada: as 75 feras no nível máximo da estrela em que nascem; uma repetida nova de cada; para cada
   estrela N de 1 a 5, uma fera pronta para evoluir e pelo menos 3 x N feras livres de N estrelas; runas, equipamento, pedras e moedas.
   Feras de 1 e 2 estrelas só existem aqui. Serve também para um botão "repor". null fora do modo de teste. Devolve { feras: quantas entraram } */
function repoeTeste(S, rnd = Math.random) {
  if (!S.teste) return null;
  const antes = S.feras.length, comuns = pzFeras(3, TRIO), novo = !S.kit; let v = 0;
  const poe = (id, o) => { if (!pzCabeFera(S)) return null; const f = pzFera(S.seq++, id, o); S.feras.push(f); return f; };
  for (const id in FERAS) {
    const n = S.feras.filter(f => f.id === id).length;
    if (n < 1) poe(id, { lv: NV_ESTRELA[FERAS[id].e] });
    if (n < 2) poe(id);
  }
  for (let n = 1; n < EST_MAX; n++) {
    if (!S.feras.some(f => estDe(f) === n && !motivoEvolui(f))) poe(comuns[v++ % comuns.length], { est: n, lv: NV_ESTRELA[n] });
    let livres = S.feras.filter(f => estDe(f) === n && f.lv < nvMax(f) && !motivoFica(S, f) && !cuidadosCom(f).vezes).length;
    while (livres++ < 3 * n && poe(comuns[v++ % comuns.length], { est: n }));
  }
  for (let k = S.runas.length; k < 24; k++) S.runas.push({ ...geraRuna({ e: 6, r: 2 + k % 3, s: 1 + k % 6 }, rnd), i: S.seq++, on: 0 });
  for (let k = S.artes.length; k < 6; k++) S.artes.push({ ...geraArte({ e: 6, r: 2 + k % 3, t: k % 2 ? 'arma' : 'reliquia' }, rnd), i: S.seq++, on: 0 });
  for (let k = S.pedras.length; k < 12; k++) S.pedras.push({ ...geraPedra({ r: 2 + k % 3 }, rnd), i: S.seq++ });
  for (const k in TESTE_TEM) S[k] = Math.max(S[k], TESTE_TEM[k]);
  if (novo) {
    /* exemplos de repetida bloqueada: uma travada e uma com runa */
    const ult = id => S.feras.filter(f => f.id === id && f.lv === 1 && estDe(f) === FERAS[id].e && !S.time.includes(f.i)).pop();
    const a = ult('nv_ninja_fogo'), b = ult('nv_panda_agua'), r = S.runas.find(x => !x.on);
    if (a) a.trava = 1; if (b && r) r.on = b.i;
    S.kit = KIT_TESTE;
  }
  return { feras: S.feras.length - antes };
}
function registroTeste(rnd = Math.random) {
  const S = pzTesteVazio(); S.feras = []; S.time = [];
  repoeTeste(S, rnd);
  S.time = ['nv_dragao_fogo', 'nv_rainha_agua', 'nv_valquiria_vento', 'nv_arcanjo_luz'].map(id => S.feras.find(f => f.id === id).i);
  return S;
}
const pzObj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
const pzLista = o => Array.isArray(o) ? o : [];
const pzMapa = (o, chaves, max) => { const r = {}; for (const k of chaves) { const n = pzTem(pzObj(o), k) ? pzNum(o[k], 0, max) : 0; if (n) r[k] = n; } return r; };
/* hab: um número por habilidade. Registro antigo tem 2; a terceira das feras de 4 e 5 estrelas entra em 0 */
/* est: registro de antes da evolução não tem o campo. Ali o teto era 25, ou 40 com despertar; a fera fica com o mesmo nível e com as estrelas
   que o comportam, nunca menos que as de nascença, e a desperta guarda o direito ao nível 40 (leg). Com o campo, vale o que está escrito:
   converter de novo não muda nada. Nível acima do que as estrelas permitem sobe as estrelas, não corta o nível.
   Menos estrelas que as de nascença só no modo de teste */
const pzFeraLimpa = (o, teste = false) => {
  const f = pzFera(0, o.id, { desp: o.desp ? 1 : 0, hab: habNiveis(o.id).map((_, q) => pzNum(pzLista(o.hab)[q], 0, habMax(o.id, q))), trava: o.trava ? 1 : 0 });
  const nova = typeof o.est === 'number' && o.est >= 1, nasce = FERAS[o.id].e;
  f.lv = pzNum(o.lv, 1, nova || f.desp ? NV_ESTRELA[EST_MAX] : 25);
  f.est = Math.max(nova ? pzNum(o.est, teste ? 1 : nasce, EST_MAX) : nasce, estPara(f.lv));
  if (f.desp && f.est < EST_MAX && (!nova || o.leg)) f.leg = 1;
  f.xp = f.lv >= nvMax(f) ? 0 : pzNum(o.xp, 0, xpPara(f.lv) - 1);
  return f;
};
/* confere uma runa ou arte: o principal é recalculado, e os secundários ficam dentro do possível */
function pzItemLimpo(o, runa) {
  if (!o || typeof o !== 'object') return null;
  const op = { e: pzNum(o.e, 1, 6), r: 0, m: pzLista(o.m)[0], x: 0 }, r = pzNum(o.r, 0, 4), n = pzNum(o.n, 0, NIVEL_MAX_ITEM);
  if (runa) { if (typeof o.k !== 'string' || !pzTem(CONJUNTOS, o.k)) return null; op.k = o.k; op.s = pzNum(o.s, 1, 6); }
  else { if (o.t !== 'arma' && o.t !== 'reliquia') return null; op.t = o.t; }
  const item = (runa ? geraRuna : geraArte)(op), serve = a => typeof a === 'string' && pzTem(ATRS, a) && ATRS[a].sub && !!ATRS[a].arte === !runa;
  if (item.m[0] !== op.m) return null;
  if (n) item.m[1] = previaMelhora({ ...item, n: n - 1 }).depois;
  item.r = r; item.n = n; if (o.tr) item.tr = 1;
  const teto = (a, vezes) => ATRS[a].sub[1] * vezes, x = pzLista(o.x);
  if (runa && serve(x[0]) && x[0] !== item.m[0] && x[1] > 0) item.x = [x[0], Math.min(+x[1], teto(x[0], 1))];
  const usados = [item.m[0], ...(item.x ? [item.x[0]] : [])], max = Math.min(4, runa ? r + Math.floor(n / 3) : Math.max(r, Math.floor(n / 3)));
  let gema = false;
  for (const s of pzLista(o.sub)) if (item.sub.length < max && s && serve(s.a) && !usados.includes(s.a) && s.v > 0) {
    const y = { a: s.a, v: Math.min(+s.v, runa && s.j ? teto(s.a, 4) + ATRS[s.a].gema : teto(s.a, 5)) };   // gema posta cedo ainda ganha até 4 aumentos
    if (runa) {
      y.g = s.g > 0 && n >= 12 ? Math.min(+s.g, ATRS[s.a].grind || 0) : 0;
      if (s.j && !gema) { y.j = 1; gema = true; const h = pzLista(s.h).filter(z => Array.isArray(z) && serve(z[0]) && z[1] > 0).slice(0, 4).map(z => [z[0], Math.min(+z[1], teto(z[0], 5))]); if (h.length) y.h = h; }
    }
    usados.push(s.a); item.sub.push(y);
  }
  if (runa && n >= 12 && Array.isArray(o.rv)) { const y = pzItemLimpo({ ...o, rv: 0, sub: o.rv }, true); if (y && y.sub.length) item.rv = y.sub; }   // reavaliação paga e ainda sem escolha
  return item;
}
/* devolve um registro seguro, ou null se não há o que aproveitar.
   teste = true só aceita registro do modo de teste; sem ele, só o progresso normal */
function limpaRegistro(o, teste = false) {
  if (!o || typeof o !== 'object' || o.v !== 2 || !!o.teste !== !!teste) return null;
  const S = teste ? pzTesteVazio() : novoRegistro(), G = 1e8;
  /* ids de feras e de itens são sempre únicos */
  const usados = new Set(), numero = i => { i = pzNum(i, 1, 1e9); while (usados.has(i)) i++; usados.add(i); return i; };
  S.feras = []; S.time = [];
  for (const x of pzLista(o.feras).slice(0, BOLSA.feras + 50)) if (x && typeof x.id === 'string' && (pzTem(FERAS, x.id) || pzTem(TROCA, x.id))) { const f = pzFeraLimpa({ ...x, id: pzTem(TROCA, x.id) ? TROCA[x.id] : x.id }, teste); f.i = numero(x.i); S.feras.push(f); }
  if (!S.feras.length) return null;
  const minha = i => S.feras.some(f => f.i === i);
  S.time = [...new Set(pzLista(o.time))].filter(minha).slice(0, vagasMax());
  for (const [de, para, vale] of [[o.times, S.times, FASES], [o.timesU, S.timesU, VAGAS]]) for (const k of Object.keys(pzObj(de))) if (pzTem(vale, k)) { const t = [...new Set(pzLista(de[k]).filter(i => Number.isInteger(i) && i > 0))].slice(0, vagasMax()); if (t.length) para[k] = t; }
  for (const x of pzLista(o.runas).slice(0, BOLSA.runas)) {
    const r = pzItemLimpo(x, true);
    if (r) { r.i = numero(x.i); r.on = minha(x.on) && !S.runas.some(y => y.on === x.on && y.s === r.s) ? x.on : 0; S.runas.push(r); }
  }
  for (const x of pzLista(o.artes).slice(0, BOLSA.artes)) {
    const a = pzItemLimpo(x, false);
    if (a) { a.i = numero(x.i); a.on = minha(x.on) && !S.artes.some(y => y.on === x.on && y.t === a.t) ? x.on : 0; S.artes.push(a); }
  }
  for (const x of pzLista(o.pedras).slice(0, BOLSA.pedras)) if (x && (x.t === 'grind' || x.t === 'gema') && typeof x.k === 'string' && pzTem(CONJUNTOS, x.k) && typeof x.a === 'string' && pzTem(ATRS, x.a) && ATRS[x.a][x.t])
    S.pedras.push({ i: numero(x.i), t: x.t, k: x.k, a: x.a, r: pzNum(x.r, 0, 4) });
  S.seq = pzNum(o.seq, 1, 2e9);
  for (const i of usados) S.seq = Math.max(S.seq, i + 1);

  S.n = pzNum(o.n, 0, 1e9); S.u = typeof o.u === 'string' ? o.u : null; S.veio = o.veio === 1 ? 1 : 0; S.boas = o.boas ? 1 : 0;
  for (const k of ['cent', 'cristal', 'essencia', 'lumestre', 'recomeco', 'mare', 'eclipse']) S[k] = pzNum(o[k], 0, G);
  S.farol = pzNum(o.farol, 0, FAROL_TETO); S.xpd = pzNum(o.xpd, 0, +agoraPremios() + XPD_TETO);
  S.hist = pzLista(o.hist).filter(h => h && typeof h.id === 'string' && pzTem(FERAS, h.id) && typeof h.k === 'string' && pzTem(PERGAMINHOS, h.k)).slice(0, HIST_MAX).map(h => ({ k: h.k, id: h.id, g: h.g ? 1 : 0, t: pzNum(h.t, 0, 1e14) }));
  for (const k in S.perg) S.perg[k] = pzNum(pzObj(o.perg)[k], 0, G);
  for (const k in S.gar) S.gar[k] = pzNum(pzObj(o.gar)[k], 0, PERGAMINHOS[k].garante - 1);
  S.pecas = pzMapa(o.pecas, Object.keys(FERAS), G);
  for (const [id, n] of Object.entries(pzMapa(o.pecas, Object.keys(TROCA), G))) S.pecas[TROCA[id]] = (S.pecas[TROCA[id]] || 0) + n;
  for (const k in S.mapa) S.mapa[k] = pzNum(pzObj(o.mapa)[k], 0, 24);
  for (const k in S.masm) S.masm[k] = pzNum(pzObj(o.masm)[k], 0, 11);
  const data = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x), CONTA = ['vit', 'chefe', 'masm', 'melhora', 'invoca', 'missao', 'perd', 'rapida', 'passe'];
  const t = pzObj(o.torre), l = pzObj(o.loja);
  if (typeof t.ciclo === 'string' && /^\d{4}-\d\d$/.test(t.ciclo)) S.torre = { ciclo: t.ciclo, facil: pzNum(t.facil, 0, 100), dificil: pzNum(t.dificil, 0, 100) };
  for (const g of ['dia', 'sem']) { const x = pzObj(o[g]); if (data(x.d)) S[g] = { d: x.d, feito: pzMapa(x.feito, CONTA, 1e6), pego: pzMapa(x.pego, Object.keys(MISSOES), 1) }; }
  if (data(l.d)) S.loja = { d: l.d, comprado: pzMapa(l.comprado, [...Object.keys(LOJA), ...Object.keys(OFERTAS)], 1e3), hoje: pzMapa(l.hoje, [...Object.keys(LOJA), ...Object.keys(OFERTAS_DIA)], 1e3) };
  /* registro antigo, sem energia, começa com a carga de presente */
  const en = pzObj(o.en); if (Number.isFinite(en.n) && Number.isFinite(en.t)) S.en = { n: pzNum(en.n, 0, 99999), t: pzNum(en.t, 0, 1e14) };
  S.passos = pzMapa(o.passos, Object.keys(PASSOS), 1); S.album = pzMapa(o.album, Object.keys(FAMILIA), 5);
  const vi = pzObj(o.visita); S.visita = { d: data(vi.d) ? vi.d : '', n: pzNum(vi.n, 0, 1e6) };
  /* o modo ligava sozinho para o dono. Só vale "ligado" quando foi escolha dele (esc, em dev.js); o que ligou sozinho volta desligado */
  if (!teste && pzObj(o.dev).esc) S.dev = { on: o.dev.on === 1 ? 1 : 0, esc: 1 };
  const p = pzObj(o.op);
  S.op = { auto: !!p.auto, vel: pzNum(p.vel, 1, 4) };
  /* modo de teste salvo antes do kit: completa uma vez */
  if (teste) { S.kit = pzNum(o.kit, 0, KIT_TESTE); if (!S.kit) repoeTeste(S); }
  return S;
}
/* registro da versão antiga: feras, equipe e centelhas ficam; âmbar vira essência; lentes viram runas; ecos viram
   Lumestres (até 10). A campanha é nova e começa do zero. O presente sai em pegaBoasVindas. */
function migraV1(o, rnd = Math.random) {
  if (!o || typeof o !== 'object' || (o.v !== undefined && o.v !== 1)) return null;
  const S = novoRegistro(), antigas = pzObj(o.feras), dono = {};
  S.feras = []; S.time = []; S.seq = 1; S.veio = 1;
  let ecos = 0;
  for (const id in TROCA) if (pzTem(antigas, id) && antigas[id] && typeof antigas[id] === 'object') {
    const f = pzFeraLimpa({ id: TROCA[id], lv: antigas[id].lv, xp: antigas[id].xp, desp: antigas[id].desp });
    f.i = S.seq++; dono[id] = f.i; ecos += pzNum(antigas[id].eco, 0, 5); S.feras.push(f);
  }
  if (!S.feras.length) return null;
  S.time = [...new Set(pzLista(o.time))].filter(id => typeof id === 'string' && pzTem(dono, id)).slice(0, TIME_MAX).map(id => dono[id]);
  S.n = pzNum(o.n, 0, 1e9) + 1; S.u = typeof o.u === 'string' ? o.u : null;
  S.cent = pzNum(o.cent, 0, 1e7); S.essencia = pzNum(o.ambar, 0, 1e7); S.lumestre = Math.min(10, ecos);
  S.op = { auto: !!o.auto, vel: o.rapido ? 2 : 1 };
  const LENTE_V1 = { forca: { k: 'garra', s: 4, m: 'atk%' }, casco: { k: 'coracao', s: 5, m: 'hp' }, vento: { k: 'ventania', s: 2, m: 'spd' } };
  for (const l of pzLista(o.lentes).slice(0, BOLSA.runas)) if (l && typeof l.k === 'string' && pzTem(LENTE_V1, l.k)) {
    const r = geraRuna({ ...LENTE_V1[l.k], e: 4, r: pzNum(l.r, 1, 3), n: 3 * pzNum(l.up, 0, 5), i: S.seq++ }, rnd);
    if (typeof l.on === 'string' && pzTem(dono, l.on) && !S.runas.some(y => y.on === dono[l.on] && y.s === r.s)) r.on = dono[l.on];
    S.runas.push(r);
  }
  return S;
}
/* aceita registro novo ou antigo; null se não der para aproveitar nenhum dos dois */
const carregaRegistro = o => limpaRegistro(o) || migraV1(o);
